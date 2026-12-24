#!/usr/bin/env python3
"""Compacte les modèles KayKit (CC0, versions gratuites) de L'atelier en pagaille, au format de modeles.py (couleurs lues dans la texture, posées sur les sommets).
   python3 -I outils/atelier-noel/kaykit.py <dossier contenant les packs dézippés : <pack>/z/…> <sortie.js> [--tailles]"""
import sys, os, json, base64, glob
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]
LISTE = {
  'holiday': 'christmas_tree_decorated chair_large_red chair_large_green footstool_red present_A_red present_A_green present_B_blue present_B_red present_C_yellow present_D_green present_E_white present_F_red present_sphere_A_yellow present_sphere_B_blue '
             'gingerbread_house_decorated gingerbread_man hot_chocolate_decorated milk cookie plate_decorated_A lantern_decorated lantern_mini bell_decorated wreath mistletoe_A snowman_B stool train_locomotive basketball football candycane_small train_tender_coal train_tender_presents_A train_tender_presents_B train_wagon',
  'furniture': 'book_set book_single shelf_B_large_decorated shelf_A_big cabinet_medium_decorated cabinet_small_decorated pictureframe_large_A pictureframe_medium pictureframe_small_A lamp_table lamp_standing cactus_small_A cactus_medium_A table_low couch_pillows',
  'restaurant': 'kitchencounter_straight_A_backsplash kitchencounter_straight_B_backsplash kitchencounter_sink_backsplash kitchencounter_straight_A_decorated kitchencounter_straight_decorated kitchencabinet kitchencabinet_half stove_multi_decorated oven extractorhood '
                'fridge_A_decorated shelf_papertowel_decorated crate_carrots crate_tomatoes crate_potatoes crate_cheese crate_buns crate_lettuce crate_onions table_round_A_decorated table_round_A chair_A chair_B chair_stool jar_A_large jar_B_large jar_C_large jar_A_medium jar_B_medium jar_C_medium jar_D_medium '
                'pot_large pot_A pot_B pan_A pan_B dishrack_plates cuttingboard knife papertowel towelrail menu food_burger food_ingredient_carrot food_ingredient_tomato food_ingredient_cheese food_dinner food_stew stew_pot ketchup kitchentable_A_large_decorated floor_kitchen food_ingredient_onion food_ingredient_lettuce',
  'tools': 'anvil axe bucket_metal chisel file grindstone hammer handdrill handplane saw scissors screwdriver_A_long_color screwdriver_B_long_color wrench_A wrench_B mallet lantern journal_open pencil_A_long pencil_B_long rope_bundle_A magnifying_glass drafting_compass tongs shovel',
  'resource': 'Wood_Planks_Stack_Medium Wood_Plank_B Wood_Log_Stack Textiles_Stack_Large_Colored Textiles_A Textiles_B Textiles_C Parts_Pile_Medium Parts_Cog Pallet_Wood',
  'dungeon': 'barrel_large barrel_small box_small_decorated box_large box_stacked shelf_small shelf_large shelves candle_triple candle_lit banner_patternA_red banner_patternC_green keg_decorated table_long table_medium trunk_medium_A trunk_large_A bottle_A_labeled_green bottle_B_brown plate_stack stool crates_stacked sword_shield stairs_wood',
  'city': 'car_taxi car_police car_sedan car_hatchback car_stationwagon',
  'platformer': 'ball_red heart_red star_yellow',
}
T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1)}; DIM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def mat(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    m = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1])
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    m[:3, :3] = R * np.array(n.get('scale', [1, 1, 1])); m[:3, 3] = n.get('translation', [0, 0, 0]); return m
images = {}
def lire(f):
    d = os.path.dirname(f); j = json.load(open(f)); bufs = [open(os.path.join(d, os.path.basename(b['uri'].replace('%20', ' '))), 'rb').read() for b in j['buffers']]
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
                    g = os.path.join(d, os.path.basename(j['images'][j['textures'][pbr['baseColorTexture']['index']]['source']]['uri'].replace('%20', ' ')))
                    if g not in images: images[g] = np.array(Image.open(g).convert('RGB'))
                    img = images[g]; uv = acc(A['TEXCOORD_0']); h, w = img.shape[:2]; C.append(img[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h-1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w-1)])
                else: C.append(np.tile(np.round(np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]) ** (1 / 2.2) * 255), (len(pos), 1)))
                I.append(ix.astype(int) + base); base += len(pos)
        for c in n.get('children', []): noeud(c, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: noeud(r, np.eye(4))
    return np.vstack(P), np.vstack(N), np.vstack(C), np.concatenate(I)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
out = {}
for kit, noms in LISTE.items():
    for nom in noms.split():
        f = [x for x in glob.glob(os.path.join(src, kit, 'z', '**', nom + '.gltf*'), recursive=True) if x.endswith('.gltf')]
        if not f: print('  absent :', kit, nom); continue
        P, N, C, I = lire(f[0]); mn, mx = P.min(0), P.max(0); assert len(P) < 65536
        if '--tailles' in sys.argv: print(f"{kit[:4]} {nom}: x{mn[0]:.2f}..{mx[0]:.2f} y{mn[1]:.2f}..{mx[1]:.2f} z{mn[2]:.2f}..{mx[2]:.2f} t{len(I)//3}")
        q = np.round((P - mn) / np.maximum(mx - mn, 1e-9) * 65535).astype('<u2')
        out['k:' + nom] = {'mn': [round(float(v), 4) for v in mn], 'mx': [round(float(v), 4) for v in mx], 'p': b64(q), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2'))}
open(sortie, 'w').write('// Modèles KayKit de Kay Lousberg (CC0), versions gratuites : Holiday, Furniture, Restaurant, RPG Tools, Resource, City Builder Bits, Dungeon et Platformer Pack ; fabriqué par outils/atelier-noel/kaykit.py\nObject.assign(window.MODELES, ' + json.dumps(out, separators=(',', ':')) + ');\n')
print(len(out), 'modèles', os.path.getsize(sortie) // 1024, 'Ko')
