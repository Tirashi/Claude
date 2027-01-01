"""Arc, flèche, carquois et corde en un seul modèle : python arc.py <UAL1.glb> <dossier> <anny/data>  ->  arc.glb
Chaque objet suit un « os » que la page déplace (arc.js) : hand_l = arc, hand_r = flèche, pelvis = carquois, foot_l / foot_r = bouts des branches, Head = encoche de la corde.
Forme « tire » : les branches pliées à pleine allonge. Extras : allonge, bouts des branches, et pour chaque sexe la place du manche et la pose des doigts."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ornements import *
from tete import Tete
import prise
UAL, D, DATA = sys.argv[1:4]; rig = Rig(UAL); h = Perso(rig, .2); h.ech_m = 1; BOIS_, CUIR_A, ROUGE_ = '6a3b20', '5a3420', '9c2f2a'
class Nu:   # aucun changement d'échelle : l'objet est écrit en mètres, à l'origine
    a = b = rig; E = {'Head': A(1, 1, 1)}; hanche = 1
    def __call__(s, V, W): return V
AY = A(0, .10, .25, .42, .55, .615, .645, .655); REPOS = A(.004, .014, .004, -.060, -.130, -.168, -.166, -.150); PY = A(0, .10, .242, .392, .482, .520, .545, .558); PLI = A(.004, .012, -.022, -.118, -.222, -.296, -.305, -.293)
from scipy.interpolate import CubicSpline
S_ = np.r_[0, np.cumsum(np.hypot(np.diff(AY), np.diff(REPOS)))]; S_ /= S_[-1]; C4 = [CubicSpline(S_, q, bc_type=((1, 0) if k % 2 else 'not-a-knot', 'not-a-knot')) for k, q in enumerate((AY, REPOS, PY, PLI))]
def ame(s, plie, e=0):
    u = abs(s); y, z = (C4[2 if plie else 0](u), C4[3 if plie else 1](u)); return A(e, math.copysign(y, s), z)
def branche(nom, ss, rr, coul, mat, seg=12, e=0, **k):
    a, b = (tuyau([ame(s, q, e) for s in ss], rr, seg, (1, 0, 0)) for q in (0, 1)); h.piece(nom, *a, coul, os='hand_l', tri=10 ** 9, mat=mat, morph={'tire': b[0] - a[0]}, **k)
def piece(nom, v, T, coul, os, mat, **k): h.piece(nom, v, T, coul, os=os, tri=10 ** 9, mat=mat, morph={'tire': np.zeros_like(v)}, **k)
# section : large et plate sur les branches, ronde à la poignée, fine au bout
sec = lambda s: (float(np.interp(abs(s), [0, .09, .14, .30, .75, .92, 1], [.0135, .0135, .0175, .0190, .0125, .0085, .0060])), float(np.interp(abs(s), [0, .09, .14, .30, .75, .92, 1], [.0135, .0135, .0130, .0095, .0068, .0070, .0060])))
q = np.linspace(-1, 1, 81); branche('bois', q, [sec(s) for s in q], BOIS_, 'bois', bord=.5)
q = np.linspace(-.085, .085, 31); branche('poignee', q, [.0160 + .0008 * (i % 2) for i in range(31)], CUIR_A, 'cuir', bord=.5)
for c in (1, -1):
    for a, b, g in ((.088, .112, .0035), (.300, .318, .0028), (.56, .575, .0026), (.895, .945, .0024)): q = np.linspace(a, b, 5); branche('bague', q * c, [(sec(s)[0] + g * k, sec(s)[1] + g * k) for s, k in zip(q, (.4, 1, .8, 1, .4))], OR, 'metal', bord=.5)
    q = np.linspace(.125, .29, 12); branche('plaque', q * c, [(sec(s)[0] * .80, sec(s)[1] + .0016) for s in q], OR if 0 else '2f6f72', 'cuir', bord=.5)
    q = np.linspace(.945, 1, 6); branche('corne', q * c, [(k, k) for k in (.0085, .0088, .0080, .0070, .0058, .003)], 'd8c9a4', 'os', bord=.4)
# corde : deux brins, chacun entre le bout d'une branche et l'encoche
BOUT0 = [ame(c * .935, 0) + A(0, 0, -.004) for c in (1, -1)]; BOUT1 = [ame(c * .935, 1) + A(0, 0, -.004) for c in (1, -1)]; N0 = A(0, 0, BOUT0[0][2])
for o, p in zip(('foot_l', 'foot_r'), BOUT0): v, T = tuyau([p, mix(p, N0, .5), N0], [.0019, .0016, .0019], 5, (1, 0, 0), False); piece('corde', v, T, 'cdbb92', lambda V, o=o, p=p: (lambda W, u: [W.__setitem__((slice(None), rig.ix[o]), 1 - u), W.__setitem__((slice(None), rig.ix['Head']), u), W][-1])(np.zeros((len(V), len(rig.noms))), np.clip(np.linalg.norm(V - p, axis=1) / np.linalg.norm(N0 - p), 0, 1)), 'tissu')
# flèche : encoche à l'origine, pointe vers +z
LF = .735
def fleche(nom, os, M=lambda P: P, lf=LF, pointe=True):
    f = lambda v: np.array([M(x) for x in v]); v, T = tuyau([(0, 0, z) for z in (-.012, -.008, .02, lf)], [.0030, .0044, .0036, .0036], 8); piece(nom, f(v), T, 'b98d55', os, 'bois')
    for k in range(3):
        a = math.radians(120 * k + 90); d = A(math.cos(a), math.sin(a), 0); n = A(-math.sin(a), math.cos(a), 0); P = [(.018, .003), (.010, .016), (.045, .0175), (.110, .003)]; v = np.array([d * r + A(0, 0, z) + n * s for s in (.0009, -.0009) for z, r in P]); T = np.array([(0, 2, 1), (0, 3, 2), (4, 5, 6), (4, 6, 7)] + [t for i in range(4) for t in ((i, (i + 1) % 4, 4 + (i + 1) % 4), (i, 4 + (i + 1) % 4, 4 + i))]); piece('plume', f(v), T, ROUGE_ if k else 'e6dcc2', os, 'tissu', bord=.1)
    if pointe: v, T = tuyau([(0, 0, lf + z) for z in (-.018, -.002, .006, .024, .062)], [(.0050, .0050), (.0048, .0048), (.0125, .0032), (.0100, .0030), (.0006, .0006)], 8); piece('pointe', f(v), T, 'aab4bf', os, 'metal', bord=.6)
fleche('fut', 'hand_r')
# carquois : ouverture à l'origine, fond vers -y
pr = [(-.012, .047), (0, .052), (.03, .050), (.18, .046), (.34, .041), (.44, .036), (.462, .020)]; fc = lambda a, t: (lambda y, r: A(math.sin(2 * math.pi * a) * r, -y, math.cos(2 * math.pi * a) * r * .86))(float(np.interp(t, np.linspace(0, 1, 7), [p[0] for p in pr])), float(np.interp(t, np.linspace(0, 1, 7), [p[1] for p in pr])))
def nap(nom, n, m, f, coul, **k):
    o = len(h.L); plaque(h, nom, n, m, f, 'pelvis', coul, miroir=False, **k)
    for p in h.L[o:]: p['morph'] = {'tire': np.zeros_like(p['V'])}
nap('carquois', 40, 22, fc, CUIR_A, e=.004, rebord=(0, 1, 0, 0), r=.0052, ferme=True, mat='cuir', bord=.4)
for t0, t1, co in ((.20, .27, OR), (.62, .67, OR), (.86, .99, OR)): nap('cercle', 40, 3, lambda a, t: fc(a, mix(t0, t1, t)) * A(1.07, 1, 1.07), co, e=.003, rebord=(0, 0, 0, 0), ferme=True, mat='metal', bord=.5)
for y in (.03, .15): v, T = tuyau([(.048 + .050 * u, -y + .015 * math.sin(3 * u), .012 - .02 * u) for u in np.linspace(0, 1, 7)], [(.013, .0035)] * 7, 8); piece('attache', v, T, CUIR_A, 'pelvis', 'cuir', bord=.6)
v, T = dome((0, -.030, 0), (.046, .002, .040), 0, 360, 90, 20, 3); piece('fond', v, T, '1d1410', 'pelvis', 'mat')
R_ = np.random.RandomState(4)
for k in range(6): a = k * 1.047 + .3; c = A(math.sin(a) * .025, 0, math.cos(a) * .021); y = .105 + .035 * R_.rand(); b = A(math.sin(a) * .09, -1, math.cos(a) * .07); b = un_(b); u1 = un_(np.cross(b, (0, 0, 1))); u2 = np.cross(b, u1); fleche('reste', 'pelvis', lambda P, c=c, y=y, b=b, u1=u1, u2=u2: c + A(0, y, 0) + u1 * P[0] + u2 * P[1] + b * P[2], .17, False)
# prise : doigts autour de la poignée (gauche), crochet sur la corde (droite)
from heroique import *
def doigts(rig, pr, main):
    G = pr.noeuds(('l',)); cr = {f'{d}_0{k}': rot('z', -a) for d, L in dict(index=(38, 74, 34), middle=(42, 78, 36), ring=(46, 80, 36), pinky=(64, 84, 40)).items() for k, a in zip((1, 2, 3), L)}; M = pr.M; cr.update({k: M[k] for k in ('thumb_01', 'thumb_02', 'thumb_03')}); pr.M = cr; G.update(pr.noeuds(('r',))); pr.M = M
    O = rig.pos; L = [O[f'middle_0{k}_l'] for k in (1, 2, 3)] + [O['middle_04_leaf_l']]; R = np.eye(3); p = L[0].copy()
    for k in (1, 2): R = R @ cr[f'middle_0{k}']; p = p + R @ (L[k] - L[k - 1])
    return dict(doigts={k: np.round(v, 4).tolist() for k, v in G.items()}, manche=np.round((pr.H - O['hand_l']) * main, 4).tolist(), crochet=np.round((p + R @ (L[3] - L[2]) * .0 + A(-.006, -.004, 0) - O['hand_l']) * main * 1, 4).tolist())
t = Tete(DATA, 'f1', True); co = Corps(t, rig, .102); O = co.rig.pos; print('mains', rig.pos['hand_l'], O['hand_l'])
pose = dict(h=doigts(rig, prise.Prise(rig, manche=.0162 / 1.20), 1.20), f=doigts(co.rig, prise.Prise(co.rig, manche=.0162 / 1.16, doigt=.0084, pouce=.0094, paume=.0100, axe=(O['hand_l'][1], O['hand_l'][2])), 1.16)); print(pose['h']['manche'], pose['f']['manche'], pose['h']['crochet'], pose['f']['crochet'])
def tx_car(x, c, H, ph): u, v = x.uv[:, 0], x.uv[:, 1]; m = motif((u * 2) % 1 * 2 - 1, 1 - 2 * (v - .29) / .32); return grave(x, c, H, ph, m)
fabrique_peinte(h, Nu(), f'{D}/arc.glb', Z=1024, tex=dict(carquois=tx_car), dens=dict(bois=1.3, corde=.5, fond=.4), extra=dict(arc=dict(pose=pose, repos=np.round(BOUT0, 4).tolist(), plie=np.round(BOUT1, 4).tolist(), fleche=LF)), BM=.01)
