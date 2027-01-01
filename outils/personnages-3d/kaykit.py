"""Mouvements de KayKit Character Animations (CC0) portés sur notre squelette : chaque os garde l'écart de rotation qu'il a avec sa pose bras en croix.
Appelé par anims.py (4e argument : dossier Rig_Medium). Les mains ne sont qu'approchées : la page les pose sur l'arme (arc.js)."""
from forge import *
from scipy.spatial.transform import Rotation as Ro, Slerp
DE = dict(pelvis='hips', spine_02='spine', spine_03='chest', Head='head'); COTE = dict(upperarm='upperarm', lowerarm='lowerarm', hand='wrist', thigh='upperleg', calf='lowerleg', foot='foot', ball='toes')
for k, v in COTE.items():
    for c in 'lr': DE[f'{k}_{c}'] = f'{v}.{c}'
class Kay:
    def __init__(s, f):
        s.j, s.b = lire_glb(f); N = s.j['nodes']; s.N = N; s.ix = {n['name']: i for i, n in enumerate(N)}; s.par = {c: i for i, n in enumerate(N) for c in n.get('children', [])}; s.rep = s.monde({}); s.an = {}
        for a in s.j['animations']: s.an[a['name']] = {(c['target']['node'], c['target']['path']): (acces(s.j, s.b, a['samplers'][c['sampler']]['input']).astype(float).ravel(), acces(s.j, s.b, a['samplers'][c['sampler']]['output']).astype(float)) for c in a['channels']}
    def monde(s, loc):
        W = {}
        def va(i):
            if i in W: return W[i]
            n = s.N[i]; q, p = loc.get((i, 'rotation'), n.get('rotation', [0, 0, 0, 1])), loc.get((i, 'translation'), n.get('translation', [0, 0, 0])); R, P = va(s.par[i]) if i in s.par else (Ro.identity(), np.zeros(3)); W[i] = (R * Ro.from_quat(q), P + R.apply(p)); return W[i]
        for i in s.ix.values(): va(i)
        return {k: W[i] for k, i in s.ix.items()}
    def pose(s, nom, t):
        L = {}
        for k, (T, V) in s.an[nom].items():
            t_ = min(max(t, T[0]), T[-1]); i = min(max(0, np.searchsorted(T, t_) - 1), max(0, len(T) - 2))
            if len(T) == 1: L[k] = V[0]; continue
            u = (t_ - T[i]) / (T[i + 1] - T[i]); a, b = V[i], V[i + 1]; b = -b if k[1] == 'rotation' and a @ b < 0 else b; v = a + (b - a) * u; L[k] = v / np.linalg.norm(v) if k[1] == 'rotation' else v
        return s.monde(L)
def entre(a, b, u): return Slerp([0, 1], Ro.concatenate([a, b]))(u)
def porte(rig, kay, suite, jambes=.70, ips=30):
    """suite : [(clip, début, fin, durée, fondu)] -> temps, {os: rotations locales}, positions du bassin (repère de son parent)"""
    N = rig.j['nodes']; ix = {n['name']: i for i, n in enumerate(N)}; Rr = {n: Ro.from_matrix(rig.monde(i)[:3, :3]) for n, i in ix.items()}; loc = {n: matrice(N[i])[:3, 3] for n, i in ix.items()}; par = {n: N[rig.par[i]]['name'] for n, i in ix.items() if i in rig.par}
    os = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'] + [f'{k}_{c}' for c in 'lr' for k in ('clavicle', 'upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball')]; T = []; D = []; t0 = 0; pre = None
    ecart = lambda P: {k: P[v][0] * kay.rep[v][0].inv() for k, v in DE.items()} | dict(_h=P['hips'][1] - kay.rep['hips'][1])
    for nom, a, b, d, f in suite:
        n = max(2, round(d * ips)); L = [ecart(kay.pose(nom, mix(a, b, i / n))) for i in range(n)]
        if pre and f:
            for i in range(min(n, int(f * ips))): u = float(ls(0, 1, (i + 1) / (f * ips + 1))); L[i] = {k: (pre[k] + (L[i][k] - pre[k]) * u if k == '_h' else entre(pre[k], L[i][k], u)) for k in L[i]}
        T += [t0 + i / ips for i in range(n)]; D += L; pre = L[-1]; t0 += n / ips
    T.append(t0); D.append(D[0]); R_ = {k: [] for k in os}; B = []; I = Ro.identity(); ech = (rig.pos['thigh_l'][1]) / (kay.rep['upperleg.l'][1][1]); inv = np.linalg.inv(rig.monde(ix[par['pelvis']])); sol = min(rig.pos['foot_l'][1], rig.pos['foot_r'][1])
    for d in D:
        W = {}; P = {}
        for k in os:
            if k in d: q = d[k]
            elif k == 'spine_01': q = entre(d['pelvis'], d['spine_02'], .5)
            elif k == 'neck_01': q = entre(d['spine_03'], d['Head'], .55)
            else: q = entre(d['spine_03'], entre(d['spine_03'], d['upperarm_' + k[-1]], .16), 1)   # la clavicule suit un peu le bras
            if k[:-2] in ('thigh', 'calf'): q = entre(d['pelvis'], q, jambes)   # appui un peu moins écarté que chez KayKit
            W[k] = q * Rr[k]; p = par[k]; R_[k].append(((W[p] if p in W else Rr[p]).inv() * W[k]).as_quat()); P[k] = P[p] + W[p].apply(loc[k]) if p in P else np.zeros(3)
        h = d['_h'] * ech; h[1] = sol - min(P['foot_l'][1], P['foot_r'][1]); h[[0, 2]] += rig.pos['pelvis'][[0, 2]]; B.append((inv @ np.r_[h, 1])[:3])
    for k in os:
        q = np.array(R_[k])
        for i in range(1, len(q)): q[i] *= 1 if q[i] @ q[i - 1] >= 0 else -1
        R_[k] = q
    return np.array(T), R_, np.array(B)
ARC = dict(Arc_Attente=[('Ranged_Bow_Idle', 0, 1.56, 2.6, 0)], Arc_Tir=[('Ranged_Bow_Idle', 0, .35, .35, 0), ('Ranged_Bow_Draw', .38, 1.05, .87, .2), ('Ranged_Bow_Aiming_Idle', 0, .7, .7, .1), ('Ranged_Bow_Release', .0, 1.33, 1.66, .05)])
