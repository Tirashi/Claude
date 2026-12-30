# Vitrine des âges : tasse les modèles des packs en quelques .glb (voir specs/ages.md).
# python3 -I outils/ages/modeles.py <dossier de travail> <sortie>
# Dossier de travail : kaykit/ (fichiers du Complete KayKit, à plat), pirate/ castle/ watercraft/ (GLB de Kenney + colormap.png, à plat),
# rts.bin (paquet Ultimate Fantasy RTS sorti de maquettes/clan-du-fjord-7.html).
import base64, gzip, json, os, re, struct, sys
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(ICI))
W, S = sys.argv[1:3]; quoi = sys.argv[3] if len(sys.argv) > 3 else ''
DECOR = {
 'kaykit': ['building_' + n + '_blue' for n in 'castle townhall barracks archeryrange stables blacksmith church market home_A home_B windmill watermill tavern mine lumbermill workshop shipyard docks well tent watchtower tower_A tower_B tower_base tower_catapult tower_cannon shrine'.split()]
  + ['building_stage_A', 'building_stage_B', 'building_stage_C', 'building_scaffolding', 'building_destroyed', 'wall_straight', 'wall_straight_gate', 'wall_corner_A_outside', 'fence_wood_straight', 'fence_wood_straight_gate', 'fence_stone_straight', 'fence_stone_straight_gate',
     'ship_blue_accent', 'catapult_blue_accent', 'cannon_blue_accent', 'cart_blue_accent', 'cart_merchant_blue_accent', 'horse_A', 'boat', 'trees_A_large', 'trees_B_large', 'tree_single_A', 'rock_single_A', 'mountain_A_grass_trees', 'resource_stone', 'resource_lumber',
     'building_A', 'building_C', 'building_E', 'building_G', 'watertower',
     'axe_1handed', 'axe_2handed', 'shield_round_barbarian', 'bow_withString', 'spear_A', 'dagger', 'druid_staff', 'pitchfork', 'sword_1handed', 'shield_badge_color', 'halberd', 'crossbow_2handed', 'paladin_hammer', 'paladin_shield', 'Cleric_Mace', 'ToySoldier_Rifle', 'ToySoldier_Trumpet', 'Marksman_Rifle', 'engineer_Wrench'],
 'pirate': 'boat-row-small boat-row-large ship-small ship-medium ship-large ship-pirate-large cannon cannon-mobile castle-wall castle-gate castle-window tower-complete-small tower-complete-large tower-watch structure-platform-dock'.split(),
 'castle': 'wall wall-corner wall-narrow-gate wall-doorway tower-square tower-slant-roof tower-hexagon-base siege-ram siege-tower siege-trebuchet siege-ballista siege-catapult'.split(),
 'watercraft': 'boat-sail-a ship-cargo-a'.split(),
}
PERSOS = 'Farmer_A Farmer_B Barbarian Ranger Rogue Rogue_Hooded Druid Knight Paladin_with_Helmet Cleric ToySoldier Marksman Engineer'.split()
GESTES = {'General': ['Idle_A'], 'MovementBasic': ['Walking_A', 'Running_A'], 'CombatMelee': ['Melee_1H_Attack_Chop', 'Melee_2H_Attack_Chop', 'Melee_2H_Attack_Stab', 'Melee_1H_Attack_Slice_Diagonal'], 'CombatRanged': ['Ranged_2H_Aiming', 'Ranged_2H_Shoot', 'Ranged_Bow_Idle', 'Ranged_Bow_Draw', 'Ranged_Bow_Release', 'Ranged_Magic_Raise'], 'Simulation': ['Sit_Chair_Idle', 'Waving'], 'Tools': ['Digging']}
AGES = r'^(?!.*(Mountain|Resource_(PineTree|Tree)|Crate|Barrel|^Rock|_Level2))'
def rts(sortie):
    d = open(os.path.join(W, 'rts.bin'), 'rb').read(); n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + n]); o0 = 4 + n + (-(4 + n)) % 4
    b = bytearray(); j = {'asset': {'version': '2.0'}, 'scene': 0, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'materials': [{'name': k, 'pbrMetallicRoughness': {'baseColorFactor': c + [1], 'metallicFactor': 0}} for k, c in h['col'].items()]}; M = list(h['col'])
    def vue(x, **k):
        while len(b) % 4: b.append(0)
        j['bufferViews'].append(dict(buffer=0, byteOffset=len(b), byteLength=len(x), **k)); b.extend(x); return len(j['bufferViews']) - 1
    for m in h['mod']:
        if not re.search(AGES, m['n']): continue
        lo, hi = np.array(m['lo']), np.array(m['hi']); P = []
        for mat, o, nv, oi, ni, big in m['p']:
            q = np.frombuffer(d, '<i2', nv * 3, o0 + o).reshape(-1, 3); ix = d[o0 + oi:o0 + oi + ni * (4 if big else 2)]; v = np.zeros((nv, 4), '<i2'); v[:, :3] = q
            j['accessors'] += [{'bufferView': vue(v.tobytes(), byteStride=8), 'componentType': 5122, 'count': nv, 'type': 'VEC3', 'min': q.min(0).tolist(), 'max': q.max(0).tolist()}, {'bufferView': vue(ix), 'componentType': 5125 if big else 5123, 'count': ni, 'type': 'SCALAR'}]
            P.append({'attributes': {'POSITION': len(j['accessors']) - 2}, 'indices': len(j['accessors']) - 1, 'material': M.index(mat)})
        e = (hi - lo) / 65535; j['meshes'].append({'name': m['n'], 'primitives': P}); j['nodes'].append({'name': m['n'], 'mesh': len(j['meshes']) - 1, 'scale': e.tolist(), 'translation': (lo + 32768 * e).tolist()}); j['scenes'][0]['nodes'].append(len(j['nodes']) - 1)
    while len(b) % 4: b.append(0)
    j['buffers'] = [{'byteLength': len(b)}]; t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    open(os.path.join(S, sortie), 'wb').write(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(t) + len(b), len(t), b'JSON') + t + struct.pack('<I4s', len(b), b'BIN\0') + b); print(sortie, len(b) // 1024, 'Ko', len(j['nodes']), 'modèles')
if quoi == 'rts': rts('quaternius.glb'); sys.exit()
if quoi:
    sys.argv = [sys.argv[0], os.path.join(W, 'kaykit' if quoi == 'persos' else quoi), S]
    from kaykit_tasse import perso, mouvements, decor
    if quoi == 'persos':
        for f in PERSOS: perso(f + '.glb', 'p-' + f + '.glb')
        mouvements(GESTES, 'gestes.glb')
    else: decor(DECOR[quoi], quoi + '.glb')
