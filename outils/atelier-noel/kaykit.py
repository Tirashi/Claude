#!/usr/bin/env python3
"""Compacte les modèles KayKit (CC0) de L'atelier en pagaille, au format de modeles.py (couleurs lues dans la texture, posées sur les sommets).
   python3 -I outils/atelier-noel/kaykit.py <dossier dézippé de The Complete KayKit Collection> <sortie.js> [--tailles]"""
import sys, os, io, json, base64, glob
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]
LISTE = {
  'Holiday Bits': 'christmas_tree_decorated chair_large_red chair_large_green footstool_red present_A_red present_A_green present_B_blue present_B_red present_C_yellow present_D_green present_E_white present_F_red present_sphere_A_yellow present_sphere_B_blue '
             'gingerbread_house_decorated gingerbread_man hot_chocolate_decorated milk cookie plate_decorated_A lantern_decorated lantern_mini bell_decorated wreath mistletoe_A snowman_B stool train_locomotive basketball football candycane_small train_tender_coal train_tender_presents_A train_tender_presents_B train_wagon',
  'Furniture Bits': 'book_set book_single shelf_B_large_decorated shelf_A_big cabinet_medium_decorated cabinet_small_decorated pictureframe_large_A pictureframe_medium pictureframe_small_A lamp_table lamp_standing cactus_small_A cactus_medium_A table_low couch_pillows',
  'Restaurant Bits': 'kitchencounter_straight_A_backsplash kitchencounter_straight_B_backsplash kitchencounter_sink_backsplash kitchencounter_straight_A_decorated kitchencounter_straight_decorated kitchencabinet kitchencabinet_half stove_multi_decorated oven extractorhood '
                'fridge_A_decorated shelf_papertowel_decorated crate_carrots crate_tomatoes crate_potatoes crate_cheese crate_buns crate_lettuce crate_onions table_round_A_decorated table_round_A chair_A chair_B chair_stool jar_A_large jar_B_large jar_C_large jar_A_medium jar_B_medium jar_C_medium jar_D_medium '
                'pot_large pot_A pot_B pan_A pan_B dishrack_plates cuttingboard knife papertowel towelrail menu food_burger food_ingredient_carrot food_ingredient_tomato food_ingredient_cheese food_dinner food_stew stew_pot ketchup kitchentable_A_large_decorated_A floor_kitchen floor_kitchen_styleB pizza_oven food_ingredient_onion food_ingredient_lettuce',
  'RPG Tools': 'anvil axe bucket_metal chisel file grindstone hammer handdrill handplane saw scissors screwdriver_A_long_color screwdriver_B_long_color wrench_A wrench_B mallet lantern journal_open fishing_rod fishing_tacklebox map map_rolled compass_base blueprint blueprint_stacked pencil_A_long pencil_B_long rope_bundle_A magnifying_glass drafting_compass tongs shovel',
  'Resource Bits': 'Wood_Planks_Stack_Medium Wood_Plank_B Wood_Log_Stack Wood_Log_A Wood_Log_B Textiles_Stack_Large_Colored Textiles_A Textiles_B Textiles_C Food_Barrel_Fish Fuel_A_Barrels Fuel_B_Jerrycan Gold_Bars Parts_Pile_Medium Parts_Cog Pallet_Wood',
  'Dungeon Pack': 'barrel_large barrel_small box_small_decorated box_large box_stacked shelf_small shelf_large shelves candle_triple candle_lit banner_patternA_red banner_patternC_green keg_decorated table_long table_medium trunk_medium_A trunk_large_A bottle_A_labeled_green bottle_B_brown plate_stack stool crates_stacked sword_shield stairs_wood post scaffold_beam_wall scaffold_pillar_wall floor_wood_large_dark wall_inset pillar bookcase_single_decoratedA bookcase_single_decoratedB bed_A_stacked chest_large_gold chest_gold coin_stack_large coin_stack_medium sword_shield_gold barrel_small_stack keg crate_large_decorated floor_tile_large floor_wood_large table_medium_decorated_A',
  'City Builder': 'car_taxi car_police car_sedan car_hatchback car_stationwagon trafficlight_A',
  'Medieval Hexagon': 'ship_red_accent boat anchor',
  'Series 4 (1.1)/2': 'car cone',
  'Series 4 (1.1)/12': 'Robot_ChargingStation',
  'Mixed Bag 1': 'toolcart toolcart_tall bicycle fire_extinguisher arcademachine_A skateboard_B chain_hanging_B',
  'Platformer': 'ball_red heart_red star_yellow',
  'Series 5 (1.1)/6': 'Toy_Workbench Toy_Workbench_decorated Toy_Train_Wood Toy_Train_Paint Glue_A Glue_B',
  'Mixed Bag 2': 'sled lighthouse bicycle_helmet',
}
# morceaux détachés d'un modèle : nom → (pack, modèle, garder(boîte du morceau : mn, mx, couleur moyenne))
MORCEAUX = {
  'bib_socle': ('Dungeon Pack', 'bookcase_double', lambda a, b, c: b[1] < .5), 'bib_dessus': ('Dungeon Pack', 'bookcase_double', lambda a, b, c: a[1] > 2.7),
  'bib_planche': ('Dungeon Pack', 'bookcase_double', lambda a, b, c: 1.4 < a[1] < 1.7), 'bib_montant': ('Dungeon Pack', 'bookcase_double', lambda a, b, c: a[0] < -1.8 and b[0] < 0),
  'fenetre_rouge': ('Restaurant Bits', 'wall_window_closed_curtains_red', lambda a, b, c: b[0] - a[0] < 2.5 and not c[2] > 190), 'fenetre_verte': ('Restaurant Bits', 'wall_window_closed_curtains_green', lambda a, b, c: b[0] - a[0] < 2.5 and not c[2] > 190),
  'fenetre_bleue': ('Restaurant Bits', 'wall_window_closed_curtains_red', lambda a, b, c: b[0] - a[0] < 2.5 and not c[2] > 190),
  'flamme': ('Dungeon Pack', 'torch_lit', lambda a, b, c: c[0] > 200 and c[2] < 150),   # la flamme de la torche
  'jambe': ('Dungeon Pack', 'scaffold_pillar_wall', lambda a, b, c: a[0] < -1 and b[0] < .5),
}
T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1)}; DIM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def mat(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    m = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1])
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    m[:3, :3] = R * np.array(n.get('scale', [1, 1, 1])); m[:3, 3] = n.get('translation', [0, 0, 0]); return m
images = {}
def lire(f):
    d = os.path.dirname(f); glb = f.endswith('.glb'); brut = open(f, 'rb').read(); lj = int.from_bytes(brut[12:16], 'little') if glb else 0; j = json.loads(brut[20:20 + lj] if glb else brut); bufs = [brut[28 + lj:]] if glb else [open(os.path.join(d, os.path.basename(b['uri'].replace('%20', ' '))), 'rb').read() for b in j['buffers']]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t, s = T[a['componentType']]; k = DIM[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', s * k); bi = bufs[v['buffer']]
        if st == s * k: return np.frombuffer(bi, t, a['count'] * k, o).reshape(-1, k)
        return np.stack([np.frombuffer(bi, t, k, o + q * st) for q in range(a['count'])])
    P, N, C, I = [], [], [], []; base = 0
    def noeud(i, M):
        nonlocal base
        n = j['nodes'][i]; M = M @ mat(n)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                A = p['attributes']; pos = acc(A['POSITION']).astype(float); nor = acc(A['NORMAL']).astype(float); ix = acc(p['indices']).ravel()
                pbr = j['materials'][p['material']].get('pbrMetallicRoughness', {}) if 'material' in p else {}
                P.append(pos @ M[:3, :3].T + M[:3, 3]); nn = nor @ np.linalg.inv(M[:3, :3]); N.append(nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9))
                if 'baseColorTexture' in pbr:
                    im = j['images'][j['textures'][pbr['baseColorTexture']['index']]['source']]
                    if glb: g = f; v = j['bufferViews'][im['bufferView']]; src_im = io.BytesIO(bufs[0][v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])
                    else: g = src_im = os.path.join(d, os.path.basename(im['uri'].replace('%20', ' ')))
                    if g not in images: images[g] = np.array(Image.open(src_im).convert('RGB'))
                    img = images[g]; uv = acc(A['TEXCOORD_0']); h, w = img.shape[:2]; C.append(img[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h-1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w-1)])
                else: C.append(np.tile(np.round(np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]) ** (1 / 2.2) * 255), (len(pos), 1)))
                I.append(ix.astype(int) + base); base += len(pos)
        for c in n.get('children', []): noeud(c, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: noeud(r, np.eye(4))
    return np.vstack(P), np.vstack(N), np.vstack(C), np.concatenate(I)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
out = {}
def trouve(kit, nom): return [x for x in sorted(glob.glob(os.path.join(src, '**', nom + '.gl*'), recursive=True)) if kit in x and x.endswith(('.gltf', '.glb'))]
def ajoute(kit, nom, P, N, C, I):
    mn, mx = P.min(0), P.max(0); assert len(P) < 65536
    if '--tailles' in sys.argv: print(f"{kit[:4]} {nom}: x{mn[0]:.2f}..{mx[0]:.2f} y{mn[1]:.2f}..{mx[1]:.2f} z{mn[2]:.2f}..{mx[2]:.2f} t{len(I)//3}")
    q = np.round((P - mn) / np.maximum(mx - mn, 1e-9) * 65535).astype('<u2')
    out['k:' + nom] = {'mn': [round(float(v), 4) for v in mn], 'mx': [round(float(v), 4) for v in mx], 'p': b64(q), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2'))}
for kit, noms in LISTE.items():
    for nom in noms.split():
        f = trouve(kit, nom)
        if not f: print('  absent :', kit, nom); continue
        ajoute(kit, nom, *lire(f[0]))
for nom, (kit, mod, garder) in MORCEAUX.items():
    P, N, C, I = lire(trouve(kit, mod)[0]); num = {}; par = []
    r = [num.setdefault(tuple(p), len(num)) for p in np.round(P, 3)]; par = list(range(len(num)))
    def fd(a):
        while par[a] != a: a = par[a]
        return a
    for a, b, c in I.reshape(-1, 3): par[fd(r[a])] = fd(r[b]); par[fd(r[b])] = fd(r[c])
    g = np.array([fd(x) for x in r]); ok = np.isin(g, [k for k in set(g) if garder(P[g == k].min(0), P[g == k].max(0), C[g == k].mean(0))]); assert ok.any(), nom
    if nom == 'fenetre_bleue': C = C.astype(int); k = (C[:, 0] > C[:, 1] * 1.4) & (C[:, 2] >= C[:, 1]); C = C.copy(); C[k] = C[k][:, [1, 2, 0]] + np.array([0, 40, 0], C.dtype)
    nv = np.cumsum(ok) - 1; t = I.reshape(-1, 3); ajoute(kit, nom, P[ok], N[ok], C[ok], nv[t[ok[t[:, 0]]]].ravel())
open(sortie, 'w').write('// Modèles KayKit de Kay Lousberg (CC0), collection The Complete KayKit, achetée par l’auteur du site ; fabriqué par outils/atelier-noel/kaykit.py\nObject.assign(window.MODELES, ' + json.dumps(out, separators=(',', ':')) + ');\n')
print(len(out), 'modèles', os.path.getsize(sortie) // 1024, 'Ko')
