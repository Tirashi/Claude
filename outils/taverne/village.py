# Le village autour de la taverne : KayKit Medieval Hexagon Pack 1.0 (gratuit, CC0). python3 village.py <.gltf, .bin et hexagons_medieval.png du pack, à plat> <sortie>
# Les ailes du moulin sont mises à part, pour tourner.
import json, os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from kaykit_tasse import decor
E = sys.argv[1]; j = json.load(open(os.path.join(E, 'building_windmill_yellow.gltf'))); n = j['nodes']; aile = next(i for i, q in enumerate(n) if 'fan' in q['name'])
for q in n:
    if aile in q.get('children', []): q['children'] = [c for c in q['children'] if c != aile] or None; q.update(children=q['children']) if q['children'] else q.pop('children')
json.dump(dict(j, nodes=[q for i, q in enumerate(n) if i != aile] if aile == len(n) - 1 else n, scenes=[{'nodes': [next(i for i, q in enumerate(n) if q['name'] == 'building_windmill_yellow')]}]), open(os.path.join(E, 'moulin.gltf'), 'w'))
f = dict(n[aile]); f.pop('translation', 0); json.dump(dict(j, nodes=[f], scenes=[{'nodes': [0]}]), open(os.path.join(E, 'ailes.gltf'), 'w'))
decor(['building_home_A_red', 'building_home_A_yellow', 'building_home_B_yellow', 'building_home_B_green', 'building_church_yellow', 'moulin', 'ailes', 'building_well_yellow', 'building_grain', 'fence_wood_straight', 'cloud_big', 'cloud_small', 'hills_A_trees', 'hills_B_trees', 'mountain_A_grass_trees', 'mountain_B_grass', 'trees_A_large', 'trees_B_medium', 'wheelbarrow'], 'village.glb')
