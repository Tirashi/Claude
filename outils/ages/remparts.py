# Maquette des tours et remparts : décor, armes, gestes et homme des cavernes. python3 -I outils/ages/remparts.py <dossier kaykit à plat, Caveman compris> <sortie>
import json, os, shutil, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Pièces mobiles : une maille par nœud, son pivot à l'origine (la page les replace)
MOBILES = {'wall_straight_gate': ['porte_gauche', 'porte_droite', 'porte_mur'], 'catapult_blue_accent': ['catapulte_bras', 'catapulte_avant', 'catapulte_arriere', 'catapulte_corps']}
E, S = sys.argv[1:3]; tmp = tempfile.mkdtemp(); sys.argv[1] = tmp
for f in os.listdir(E): os.symlink(os.path.join(os.path.abspath(E), f), os.path.join(tmp, f))
for f, noms in MOBILES.items():
    j = json.load(open(os.path.join(E, f + '.gltf')))
    for i, n in enumerate(noms): k = json.loads(json.dumps(j)); k['nodes'] = [{'mesh': j['nodes'][i]['mesh'], 'name': n}]; k['scenes'] = [{'nodes': [0]}]; json.dump(k, open(os.path.join(tmp, n + '.gltf'), 'w'))
from kaykit_tasse import perso, mouvements, decor
decor(sum(MOBILES.values(), []) + ['wall_straight', 'building_tower_base_blue', 'ladder', 'cannon_blue_accent', 'projectile_catapult', 'rock_single_A', 'rock_single_C', 'trees_A_large', 'trees_B_medium', 'tree_single_A', 'tree_single_B', 'building_barracks_blue', 'building_home_A_blue', 'tent', 'barrel', 'crate_A_big', 'weaponrack', 'flag_blue',
  'axe_1handed', 'shield_round_barbarian', 'sword_1handed', 'shield_badge_color', 'paladin_hammer', 'paladin_shield', 'spear_A', 'halberd', 'bow_withString', 'crossbow_2handed', 'ToySoldier_Rifle', 'pitchfork', 'druid_staff', 'Cleric_Mace', 'engineer_Wrench'], 'remparts.glb')
perso('Caveman.glb', 'p-Caveman.glb')
mouvements({'General': ['Idle_A', 'Idle_B', 'Hit_A', 'Death_A', 'Death_B', 'Throw'], 'MovementBasic': ['Walking_A', 'Running_A', 'Jump_Idle'], 'MovementAdvanced': ['Crawling', 'Running_HoldingBow', 'Running_HoldingRifle'],
  'CombatMelee': ['Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Chop', 'Melee_1H_Attack_Stab', 'Melee_2H_Attack_Stab', 'Melee_2H_Attack_Chop'],
  'CombatRanged': ['Ranged_2H_Aiming', 'Ranged_2H_Shoot', 'Ranged_Bow_Draw', 'Ranged_Bow_Aiming_Idle', 'Ranged_Bow_Release', 'Ranged_Magic_Raise'], 'Simulation': ['Cheering', 'Waving'], 'Tools': ['Digging', 'Hammering']}, 'gestes-remparts.glb')
shutil.rmtree(tmp)
