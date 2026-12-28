#!/usr/bin/env python3
"""Données de la maquette « Île en blocs » : blocs de KayKit Block Bits, pioche et personnage (CC0), couleurs lues dans la texture et gardées par sommet.
   python3 -I outils/blocs-maquette/donnees.py <dossier dézippé de The Complete KayKit Collection> <sortie.js>"""
import sys, os, re, json, struct, base64, glob
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]; R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BLOCS = 'dirt_with_grass dirt sand_A sand_with_grass gravel gravel_with_snow stone stone_dark stone_with_copper stone_with_silver stone_with_gold lava wood tree tree_with_snow bricks_A bricks_B glass crate chest dynamite decorative_block_yellow melon hay_bale colored_block_red snow'.split()
GESTES = {'General': ['Idle_A', 'Interact', 'PickUp'], 'MovementBasic': ['Running_A', 'Jump_Idle', 'Walking_A', 'Running_B'], 'Tools': ['Pickaxing', 'Working_A', 'Digging'], 'Simulation': ['Waving', 'Cheering', 'Sit_Chair_Idle', 'Lie_Idle']}
T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('<i2', 2)}; DIM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def acces(j, bi, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t, z = T[a['componentType']]; k = DIM[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', z * k)
    return np.stack([np.frombuffer(bi, t, k, o + q * st) for q in range(a['count'])]).astype(float if t == '<f4' else int)
def modele(f, j=None):
    j = j or json.load(open(f)); d = os.path.dirname(f); bi = open(os.path.join(d, j['buffers'][0]['uri']), 'rb').read(); im = np.array(Image.open(os.path.join(d, j['images'][0]['uri'])).convert('RGB')); h, w = im.shape[:2]; P, N, C, I = [], [], [], []; base = 0
    for p in j['meshes'][0]['primitives']:
        A = p['attributes']; pos = acces(j, bi, A['POSITION']); uv = acces(j, bi, A['TEXCOORD_0']); P.append(pos); N.append(acces(j, bi, A['NORMAL'])); C.append(im[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)]); I.append(acces(j, bi, p['indices']).ravel() + base); base += len(pos)
    return map(np.concatenate, (P, N, C, I))
def loin(P, C, I):   # couleurs moyennes du bloc vu de loin : dessus, dessous, haut et bas des côtés
    t = I.reshape(-1, 3); a, b, c = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]; n = np.cross(b - a, c - a); s = np.linalg.norm(n, axis=1) + 1e-12; n = n / s[:, None]; col = C[t].mean(1); cy = (a + b + c)[:, 1] / 3
    def m(q): return [int(v) for v in (col[q] * s[q, None]).sum(0) / s[q].sum()] if q.any() else None
    cote = np.abs(n[:, 1]) < .5; haut = m(cote & (cy > .16)); bas = m(cote & (cy < .16)); return [m(n[:, 1] > .5), m(n[:, 1] < -.5), haut or bas, bas or haut]
D = {'blocs': {}}
trouve = lambda n: glob.glob(os.path.join(src, '**', n), recursive=True)[0]
for nom in BLOCS:
    P, N, C, I = modele(trouve('KayKit Block Bits 1.0/Assets/gltf/' + nom + '.gltf')); P = P * .5
    if nom in ('chest', 'dynamite', 'melon', 'hay_bale'): P = P * .94; P[:, 1] -= P[:, 1].min() + .5
    D['blocs'][nom] = {'p': b64(np.round(P * 32768 / .7).clip(-32767, 32767).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'l': loin(P, C, I)}
# terre retournée : trois sillons sur le bloc de terre, bords à la hauteur des voisins ; claire (sèche) ou foncée (arrosée)
def labour(teinte):
    P, N, C, I = modele(trouve('KayKit Block Bits 1.0/Assets/gltf/dirt.gltf')); base = np.array(loin(P * .5, C, I)[3], float) * teinte; P, N, C, I = [], [], [], []
    X = [-.5, -.43, -.2, .2, .43, .5]; Z = [-.5] + [-.44 + .88 * k / 18 for k in range(19)] + [.5]
    haut = lambda x, z: .5 - (0 if abs(x) > .49 or abs(z) > .49 else .075 * (.5 + .5 * np.cos((z / .88 + .5) * 6 * np.pi)) + (.012 if abs(x) > .4 else 0))
    for x in X:
        for z in Z:
            y = haut(x, z); g = (haut(x, z + .02) - haut(x, z - .02)) / .04 if abs(z) < .46 else 0; n = np.array([0, 1, -g]); P.append([x, y, z]); N.append(n / np.linalg.norm(n)); C.append(base * (.62 + .5 * (y - .425) / .075))
    m = len(Z)
    for a in range(len(X) - 1):
        for b in range(m - 1): q = a * m + b; I += [q, q + 1, q + m + 1, q, q + m + 1, q + m]
    for ax, s in ((0, 1), (0, -1), (2, 1), (2, -1), (1, -1)):
        u, v = [k for k in range(3) if k != ax]; o = len(P); n = [0, 0, 0]; n[ax] = s
        for a, b in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)): p = [0, 0, 0]; p[ax] = .5 * s; p[u] = a; p[v] = b; P.append(p); N.append(n); C.append(base * .95)
        d = np.cross(np.array(P[o + 1]) - P[o], np.array(P[o + 2]) - P[o])[ax] * s > 0; I += [o, o + 1, o + 2, o, o + 2, o + 3] if d else [o, o + 2, o + 1, o, o + 3, o + 2]
    return np.array(P, float), np.array(N, float), np.array(C).clip(0, 255), np.array(I)
for nom, k in (('labour', np.array([1, 1, 1])), ('labour_mouille', np.array([.6, .56, .56]))):
    P, N, C, I = labour(k); D['blocs'][nom] = {'p': b64(np.round(P * 32768 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'l': loin(P, C, I)}
D['legumes'] = {}
for cle, f in {'carotte': 'KayKit Restaurant Bits 1.0/Assets/gltf/food_ingredient_carrot', 'laitue': 'KayKit Restaurant Bits 1.0/Assets/gltf/food_ingredient_lettuce', 'tomate': 'KayKit Restaurant Bits 1.0/Assets/gltf/food_ingredient_tomato', 'oignon': 'KayKit Restaurant Bits 1.0/Assets/gltf/food_ingredient_onion', 'patate': 'KayKit Restaurant Bits 1.0/Assets/gltf/food_ingredient_potato', 'citrouille': 'KayKit Halloween Bits 1.0/Assets/gltf/pumpkin_orange'}.items():
    P, N, C, I = modele(trouve(f + '.gltf')); m = np.abs(P).max() / .7; print(cle, P.min(0).round(2), P.max(0).round(2))
    D['legumes'][cle] = {'p': b64(np.round(P / m * 32767 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'k': float(m)}
# le blé de Nature Kit (Kenney, CC0) : une seule maille pour tous les âges ; à la place de la couleur, la hauteur dans la tige (le jeu en tire le vert, l'or et l'épi)
b = open(trouve('GLTF format/crops_wheatStageB.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bi = b[28 + n:]; P, N, I, base = [], [], [], 0
for p in j['meshes'][0]['primitives']: q = acces(j, bi, p['attributes']['POSITION']); P.append(q); N.append(acces(j, bi, p['attributes']['NORMAL'])); I.append(acces(j, bi, p['indices']).ravel() + base); base += len(q)
P, N, I = map(np.concatenate, (P, N, I)); _, u = np.unique(P.round(4), axis=0, return_inverse=True); u = u.ravel(); g = np.arange(u.max() + 1)
for _ in range(60):
    for t in u[I].reshape(-1, 3): g[t] = g[t].min()
C = np.zeros((len(P), 3)); g = g[u]
for q in np.unique(g): y = P[g == q, 1]; C[g == q] = (((y - y.min()) / (y.max() - y.min())) * 255)[:, None]
print('blé :', len(np.unique(g)), 'tiges', len(I) // 3, 'triangles'); D['ble'] = {'p': b64(np.round(P * 32767 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.round().astype('u1')), 'i': b64(I.astype('<u2'))}
# la marmite sur son feu de camp (un bloc) et les pièces des plats
def bloc(P, N, C, I): return {'p': b64(np.round(P * 32768 / .7).clip(-32767, 32767).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'l': loin(P, C, I)}
Q, base = [[], [], [], []], 0
for f, k, y in (('Campfire_Base', .57, -.5), ('Campfire_Logs', .5, -.47), ('Cauldron', .62, -.27)):
    P, N, C, I = modele(trouve(f + '.gltf')); P = P * k; P[:, 1] += y - P[:, 1].min(); P[:, [0, 2]] -= (P[:, [0, 2]].max(0) + P[:, [0, 2]].min(0)) / 2; I = I + base; base += len(P)
    for q, v in zip(Q, (P, N, C, I)): q.append(v)
D['blocs']['marmite'] = bloc(*map(np.concatenate, Q)); D['cuisine'] = {}
for cle, f in {'ragout': 'food_stew', 'bol': 'bowl', 'assiette': 'plate', 'poele': 'pan_A', 'sauce': 'food_ingredient_tomato_sauce', 'feuille': 'food_ingredient_lettuce_slice', 'tomates': 'food_ingredient_tomato_slices', 'puree': 'food_ingredient_potato_mashed', 'carottes': 'food_ingredient_carrot_pieces', 'oignons': 'food_ingredient_onion_rings'}.items():
    P, N, C, I = modele(trouve('KayKit Restaurant Bits 1.0/Assets/gltf/' + f + '.gltf')); P[:, 1] -= P[:, 1].min(); m = np.abs(P).max() / .7
    D['cuisine'][cle] = {'p': b64(np.round(P / m * 32767 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'k': float(m)}
# les meubles : l'avant regarde +z ; un meuble de deux cases a sa deuxième case derrière (lit, tapis) ou au-dessus (porte, bibliothèque). « k » : échelle, car ils dépassent d'un bloc
def meuble(P, N, C, I, **o): m = np.abs(P).max() / .7; return {'p': b64(np.round(P / m * 32767 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'l': loin(P, C, I), 'k': float(m), **o}
def ajusteHache(P): h = P[:, 1].max() - P[:, 1].min(); P = P * (1.5 / h); return (P - [0, P[:, 1].min() + .68, 0]) * [-1, 1, -1]
def ajuste(P, taille, z=0):   # aux dimensions voulues, posé par terre, centré ; z : décalage du milieu
    P = P * (np.array(taille) / (P.max(0) - P.min(0))); c = (P.max(0) + P.min(0)) / 2; return P - [c[0], P[:, 1].min() + .5, c[2] - z]
F, G = 'KayKit Furniture Bits 1.0/Assets/gltf/', 'KayKit Dungeon Pack 1.1/Assets/gltf/'
for cle, f, taille, z in (('lit', F + 'bed_single_A', (.96, .72, 1.94), -.5), ('table', F + 'table_small', (1, .74, 1), 0), ('chaise', F + 'chair_A_wood', (.58, .98, .64), 0), ('commode', F + 'cabinet_small', (.94, .96, .8), -.06),
        ('biblio', G + 'bookcase_single_decoratedA', (.98, 1.9, .5), -.22), ('fauteuil', F + 'armchair', (.98, .8, .9), 0), ('tapis', F + 'rug_rectangle_stripes_A', (.96, .05, 1.92), -.5), ('lampadaire', F + 'lamp_standing', (.62, 1.5, .62), 0)):
    P, N, C, I = modele(trouve(f + '.gltf'))
    if cle == 'tapis': P, N = P[:, [2, 1, 0]] * [1, 1, -1], N[:, [2, 1, 0]] * [1, 1, -1]
    D['blocs'][cle] = meuble(ajuste(P, taille, z), N, C, I)
# la porte de Prototype Bits remplit toute l'ouverture : pas de cadre (« nc » : indices fixes) ; charnière en x = -« ch »
P, N, C, I = modele(trouve('KayKit Prototype Bits 1.1/Assets/gltf/Door_A.gltf')); D['blocs']['porte'] = meuble(ajuste(P, (.98, 1.98, .2)), N, C, I, nc=0, ch=.49)
# la torche murale (le mur est derrière, en z = -.5) n'a pas de flamme : on prend celle de la torche allumée, un peu agrandie
P, N, C, I = modele(trouve(G + 'torch_mounted.gltf')); p, n, c, i = modele(trouve(G + 'torch_lit.gltf')); f = (c[:, 0] > 200) & (c[:, 0] - c[:, 2] > 60); t = i.reshape(-1, 3); t = t[f[t].all(1)]
p = (p - [0, .31, 0]) * [1.3, 1.5, 1.3] + [0, .3, .32]; P = np.concatenate([P, p]) * .78 + [0, -.08, -.5]; D['blocs']['torche'] = meuble(P, np.concatenate([N, n]), np.concatenate([C, c]), np.concatenate([I, t.ravel() + len(N)]))
P, N, C, I = modele(trouve('KayKit Halloween Bits 1.0/Assets/gltf/lantern_standing.gltf')); D['blocs']['lanterne'] = meuble(ajuste(P, (.5, .72, .5)), N, C, I)
P, N, C, I = modele(trouve('props/bucket_water.gltf')); print('seau', P.min(0), P.max(0)); m = np.abs(P).max(); D['seau'] = meuble(P / m * .5, N, C, I)   # le seau de l'habitant, un demi-bloc
P, N, C, I = modele(trouve('KayKit Dungeon Pack 1.1/Assets/gltf/pickaxe.gltf')); print('pioche', P.min(0), P.max(0)); m = np.abs(P).max() / .7
D['pioche'] = {'p': b64(np.round(P / m * 32767 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'k': float(m)}
# l'établi : deux cases de large (la seconde à droite), l'étau devant (celui de Prototype Bits porte des pistolets en jouet) ; les pioches de l'établi : cuivre et argent = la tête de la pioche recolorée, or = celle du pack
P, N, C, I = modele(trouve('Helpers/assets/gltf/Toy_Workbench.gltf')); D['blocs']['etabli'] = meuble(ajuste(P, (1.94, 1.02, 1.1), .04) + [.5, 0, 0], N, C, I)
D['pioches'] = {}
for cle, f, t in (('cuivre', 'pickaxe', (1.75, .84, .5)), ('argent', 'pickaxe', (1.62, 1.66, 1.72)), ('or', 'pickaxe_gold', None)):
    P, N, C, I = modele(trouve('KayKit Dungeon Pack 1.1/Assets/gltf/' + f + '.gltf')); C = C.astype(float); q = C[:, 2] >= C[:, 0]
    if t: C[q] = (C[q] * t).clip(0, 250)
    D['pioches'][cle] = meuble(P, N, C.round(), I)
# les haches (RPG Tools Bits), à l'échelle et dans le sens de la pioche : manche debout, tranchant vers l'avant ; cuivre, argent et or = le fer recoloré
P0, N0, C0, I0 = modele(trouve('KayKit RPG Tools Bits 1.0/Assets/gltf/axe.gltf')); D['haches'] = {}
for cle, t in (('pierre', None), ('cuivre', (1.75, .84, .5)), ('argent', (1.62, 1.66, 1.72)), ('or', (1.95, 1.5, .55))):
    C = C0.astype(float); q = C[:, 2] >= C[:, 0]
    if t: C[q] = (C[q] * t).clip(0, 250)
    D['haches'][cle] = meuble(ajusteHache(P0), N0 * [-1, 1, -1], C.round(), I0)
# la pelle, le seau, l'enclos et les bêtes : KayKit (RPG Tools Bits, Medieval Hexagon, Mixed Bag, Restaurant Bits) et Kenney (Cube Pets, Food Kit : dossiers dézippés à côté des packs KayKit)
def modele2(f, maille=0):   # comme « modele », mais une maille au choix, et aussi les .glb (texture à côté)
    b = open(f, 'rb').read(); d = os.path.dirname(f)
    if f.endswith('.glb'): n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bi = b[28 + n:]
    else: j = json.loads(b); bi = open(os.path.join(d, j['buffers'][0]['uri']), 'rb').read()
    im = np.array(Image.open(os.path.join(d, j['images'][0]['uri'])).convert('RGB')); h, w = im.shape[:2]; P, N, C, I = [], [], [], []; base = 0
    for p in j['meshes'][maille]['primitives']:
        A = p['attributes']; pos = acces(j, bi, A['POSITION']); uv = acces(j, bi, A['TEXCOORD_0']); P.append(pos); N.append(acces(j, bi, A['NORMAL'])); C.append(im[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)]); I.append(acces(j, bi, p['indices']).ravel() + base); base += len(pos)
    return (*map(np.concatenate, (P, N, C, I)), j)
centre = lambda P, haut: (lambda k: P * k - [(P[:, 0].max() + P[:, 0].min()) / 2 * k, P[:, 1].min() * k, (P[:, 2].max() + P[:, 2].min()) / 2 * k])(haut / (P[:, 1].max() - P[:, 1].min()))   # posé en y = 0, à la hauteur voulue
P0, N0, C0, I0 = modele(trouve('KayKit RPG Tools Bits 1.0/Assets/gltf/shovel.gltf')); D['pelles'] = {}; tourne = lambda V: np.stack([V[:, 2], -V[:, 1], V[:, 0]], 1)   # lame en haut, à plat vers l'avant, comme la tête de la pioche
for cle, t in (('pierre', None), ('cuivre', (1.75, .84, .5)), ('argent', (1.62, 1.66, 1.72))):
    C = C0.astype(float); q = C[:, 2] >= C[:, 0]; P = tourne(P0); P = P * (1.5 / (P[:, 1].max() - P[:, 1].min())); P = P - [0, P[:, 1].min() + .68, 0]
    if t: C[q] = (C[q] * t).clip(0, 250)
    D['pelles'][cle] = meuble(P, tourne(N0), C.round(), I0)
P, N, C, I = modele(trouve('KayKit Resource Bits 1.0/Assets/gltf/Gems_Pile_Large.gltf')); D['blocs']['cristal'] = meuble(ajuste(P, (.94, .8, .94)), N, C, I)   # les cristaux qui éclairent
D['ferme'] = {}; H = 'KayKit Medieval Hexagon Pack 1.0.1/Assets/gltf/'
eau = lambda C: (C[:, 2].astype(int) > 170) & (C[:, 2].astype(int) - C[:, 0] > 50)
P, N, C, I = modele(trouve(H + 'decoration/props/bucket_empty.gltf')); D['ferme']['seau'] = meuble(centre(P, .62) - [0, .31, 0], N, C, I)
P, N, C, I = modele(trouve(H + 'decoration/props/bucket_water.gltf')); P = centre(P, .53) - [0, .31, 0]; D['ferme']['seauEau'] = meuble(P, N, C, I); C = C.copy(); C[eau(C)] = [250, 246, 235]; D['ferme']['lait'] = meuble(P, N, C, I)
P, N, C, I = modele(trouve(H + 'decoration/props/trough_long.gltf')); C = C.copy(); C[eau(C)] = [104, 62, 44]; D['blocs']['auge'] = meuble(ajuste(P, (.96, .4, .56)), N, C, I)
# la palissade : une demi-longueur (z de 0 à .5) que le jeu tourne vers ses voisines ; le portillon : le battant du pack, une fois de chaque côté (« nc » : rien de fixe)
# le panneau de Nature Kit (Kenney, CC0), retourné (planche vers l'avant) et teint aux bois de KayKit
b = open(trouve('GLTF format/sign.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bi = b[28 + n:]; P, N, C, I, base = [], [], [], [], 0
for p in j['meshes'][0]['primitives']: q = acces(j, bi, p['attributes']['POSITION']); P.append(q * [-1, 1, -1]); N.append(acces(j, bi, p['attributes']['NORMAL']) * [-1, 1, -1]); C.append(np.tile([128, 78, 52] if p['material'] == 1 else [214, 160, 108], (len(q), 1))); I.append(acces(j, bi, p['indices']).ravel() + base); base += len(q)
P, N, C, I = map(np.concatenate, (P, N, C, I)); D['blocs']['panneau'] = meuble(ajuste(P, (.78, 1.063, .182)), N, C, I)
P, N, C, I, _ = modele2(trouve(H + 'buildings/neutral/fence_wood_straight.gltf')); P = (P + [1, .05, 0]) * [1.2, 1.55, .5 / P[:, 2].max()] - [0, .5, 0]; t = I.reshape(-1, 3); t = t[P[t][:, :, 2].mean(1) > 0]; P[:, 2] = P[:, 2].clip(-.02, .5); D['blocs']['cloture'] = meuble(P, N, C, t.ravel())
P, N, C, I, _ = modele2(trouve(H + 'buildings/neutral/fence_wood_straight_gate.gltf'), 0); P, N = P[:, [2, 1, 0]] * [1, 1, -1], N[:, [2, 1, 0]] * [1, 1, -1]; P = (P - P.min(0)) * [.48, .8, .11] / (P.max(0) - P.min(0)) - [0, .46, .055]; D['ferme']['battant'] = meuble(P, N, C, I)
D['blocs']['portillon'] = meuble(np.concatenate([P - [.48, 0, 0], P * [-1, 1, -1] + [.48, 0, 0]]), np.concatenate([N, N * [-1, 1, -1]]), np.concatenate([C, C]), np.concatenate([I, I + len(P)]), nc=0)
P, N, C, I = modele(trouve('KayKit Restaurant Bits 1.0/Assets/gltf/food_ingredient_mushroom.gltf')); D['ferme']['champignon'] = meuble(centre(P, .5) - [0, .25, 0], N, C, I)
P, N, C, I, _ = modele2(trouve('GLB format/egg.glb')); D['ferme']['oeuf'] = meuble(centre(P, .5) - [0, .25, 0], N, C, I)
# les bêtes : corps et patte à part, plus sombres vers le bas (les couleurs de Kenney sont plates)
def ombre(P, N, C, bas=0): y = (P[:, 1] + bas); y = ((y - y.min()) / (y.max() - y.min() + 1e-9)); return (C * (.7 + .3 * y ** .7)[:, None] * (.9 + .1 * N[:, 1])[:, None]).clip(0, 255)
D['betes'] = {}
for cle, f, k in (('vache', 'animal-cow', .68), ('cochon', 'animal-pig', .56)):
    *_, j = modele2(trouve('GLB format/' + f + '.glb')); b = {'pattes': []}
    for n in j['nodes']:
        if 'mesh' not in n: continue
        P, N, C, I, _ = modele2(trouve('GLB format/' + f + '.glb'), n['mesh']); depl = np.array(n.get('translation', [0, 0, 0]))
        if n['name'] == 'body': b['corps'] = meuble((P + depl) * k, N, ombre(P, N, C), I)
        else: b['pattes'].append([round(float(v), 3) for v in depl * k]); b['patte'] = meuble(P * k, N, C * .8, I)
    D['betes'][cle] = b
P, N, C, I = modele(trouve('KayKit Mixed Bag 1/Assets/gltf/chicken_plushie_A.gltf')); D['betes']['poule'] = {'corps': meuble(centre(P, .62), N, ombre(P, N, C), I), 'pattes': []}
P, N, C, I = modele(trouve('KayKit Resource Bits 1.0/Assets/gltf/Textiles_C.gltf')); C = C.astype(float); q = C.mean(1); C = np.where((q > 105)[:, None], np.array([255, 248, 232]) * (.72 + .28 * (q / q.max()))[:, None], C); D['ferme']['laine'] = meuble(centre(P, .5) - [0, .25, 0], N, C.round(), I)   # le ballot de tissu, éclairci en laine
D['betes']['mouton'] = (lambda m: {**m['flocons'], 'nu': m['tondu']['corps']})(json.load(open(os.path.join(R, 'maquettes/blocs-vitrine/moutons.json'))))   # fabriqué par mouton.py
s = open(os.path.join(R, 'atelier-noel/lourd/lutins.js')).read(); D['os'] = json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))['kay']['os']; OS = [o['n'] for o in D['os']]
s = open(os.path.join(R, 'atelier-noel/lourd/kaykit-persos.js')).read(); a = s.index('PERSOS.kay.pieces,') + 18; persos = json.JSONDecoder().raw_decode(s[a:])[0]; D['pieces'] = {k: v for k, v in persos.items() if k.startswith('Hiker/')}; D['gens'] = {k: v for k, v in persos.items() if k.startswith('Farmer_A/')}; D['mineur'] = {k: v for k, v in persos.items() if k.startswith('Engineer/') and 'Goggles' not in k or k.startswith('mining_helmet/')}
propre = lambda n: re.sub(r'[\[\].:/]', '', n.replace(' ', '_')); D['clips'] = []
for f, noms in GESTES.items():
    b = open(trouve('KayKit Character Animations 1.1/Animations/gltf/Rig_Medium/Rig_Medium_' + f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bi = b[28 + n:]
    for a in j['animations']:
        if a['name'] not in noms: continue
        t, d = [], 0
        for c in a['channels']:
            n = propre(j['nodes'][c['target']['node']]['name']); q = c['target']['path']; e = a['samplers'][c['sampler']]; X = acces(j, bi, e['input']).ravel(); d = max(d, float(X[-1]))
            if n not in OS or q == 'scale' or q == 'translation' and n not in ('root', 'hips') or e.get('interpolation', 'LINEAR') == 'CUBICSPLINE': continue
            V = acces(j, bi, e['output'])
            if np.abs(V - V[0]).max() < 1e-4: X, V = X[:1] * 0, V[:1]
            t.append([n + ('.quaternion' if q == 'rotation' else '.position'), b64(np.round(X * 1000).astype('<u2')), b64(np.round(V.ravel() * 10000).astype('<i2'))])
        D['clips'].append({'n': a['name'], 'd': round(d, 4), 't': t})
open(sortie, 'w').write('// KayKit de Kay Lousberg (CC0) : Block Bits, pioche, torche et bibliothèque du Dungeon Pack, hache et pelle de RPG Tools Bits, porte de Prototype Bits, meubles de Furniture Bits, légumes et vaisselle de Restaurant Bits, citrouille et lanterne de Halloween Bits, seaux, auge et palissade du Medieval Hexagon Pack, poule de Mixed Bag, laine et cristaux (Resource Bits), marmite, feu de camp et établi de Mystery Monthly, randonneur, fermier, ingénieur au casque de mineur et gestes ; vache, cochon, mouton tiré de la vache (Cube Pets) et œuf (Food Kit), blé et panneau (Nature Kit) de Kenney (CC0) ; fabriqué par outils/blocs-maquette/donnees.py\nconst KIT = ' + json.dumps(D, separators=(',', ':')) + ';\n')
print(len(D['blocs']), 'blocs', list(D['pieces']), [c['n'] for c in D['clips']], os.path.getsize(sortie) // 1024, 'Ko', {k: v['l'] for k, v in D['blocs'].items()})
