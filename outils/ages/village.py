# Maquette du village : bâtiments, chantiers, ressources, outils et gestes. python3 -I outils/ages/village.py <dossier kaykit à plat> <sortie>
import json, os, shutil, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
E, S = sys.argv[1:3]; tmp = tempfile.mkdtemp(); sys.argv[1] = tmp; MOB = []
for f in os.listdir(E): os.symlink(os.path.join(os.path.abspath(E), f), os.path.join(tmp, f))
for f, n0 in (('building_windmill_blue', 'moulin'), ('building_lumbermill_blue', 'scierie')): # ailes et roues : une maille par nœud, pivot à l'origine (la page les replace)
    j = json.load(open(os.path.join(E, f + '.gltf')))
    for i, q in enumerate(j['nodes']):
        if 'mesh' not in q: continue
        n = f'{n0}_{i}'; k = json.loads(json.dumps(j)); k['nodes'] = [{'mesh': q['mesh'], 'name': n}]; k['scenes'] = [{'nodes': [0]}]; json.dump(k, open(os.path.join(tmp, n + '.gltf'), 'w')); MOB.append(n)
from kaykit_tasse import mouvements, decor
decor(MOB + ['building_townhall_blue', 'building_home_A_blue', 'building_home_B_blue', 'building_tavern_blue', 'building_barracks_blue', 'building_tower_A_blue', 'building_well_blue', 'building_stage_A', 'building_stage_B', 'building_stage_C', 'building_scaffolding', 'tree_single_A', 'tree_single_B', 'tree_single_A_cut', 'trees_A_large', 'trees_B_medium', 'rock_single_A', 'rock_single_C', 'barrel', 'crate_A_big', 'sack', 'fence_wood_straight',
  'Wood_Log_A', 'Wood_Log_Stack', 'Wood_Planks_Stack_Small', 'Wood_Planks_Stack_Medium', 'Wood_Planks_Stack_Large', 'Stone_Brick', 'Stone_Chunks_Small', 'Stone_Chunks_Large', 'Stone_Bricks_Stack_Small', 'Stone_Bricks_Stack_Medium', 'Stone_Bricks_Stack_Large', 'Gold_Nuggets', 'Gold_Nugget_Large', 'Gold_Bars_Stack_Small', 'Gold_Bars_Stack_Medium', 'Gold_Bars_Stack_Large',
  'haybale', 'Food_Flour', 'Food_Pile_Small', 'Food_Pile_Medium', 'Food_Pile_Large', 'Food_Basket_A_Empty', 'Food_Basket_A_Berries', 'Food_Berry_Orange', 'axe_1handed', 'pitchfork', 'hammer_A', 'shovel', 'scythe'], 'village.glb')
mouvements({'General': ['Idle_A', 'Idle_B', 'PickUp', 'Interact'], 'MovementBasic': ['Walking_A', 'Running_A'], 'Simulation': ['Cheering', 'Waving'], 'Tools': ['Chopping', 'Pickaxing', 'Digging', 'Sawing', 'Hammering', 'Working_A', 'Working_B', 'Holding_A', 'Holding_B', 'Holding_C']}, 'gestes-village.glb')
shutil.rmtree(tmp)
