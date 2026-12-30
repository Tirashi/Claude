# Essai de cavalerie : gestes et armes des cavaliers. python3 -I outils/ages/cavalerie.py <dossier kaykit à plat> <sortie>
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kaykit_tasse import mouvements, decor
mouvements({'General': ['Idle_A', 'Hit_A', 'Death_A'], 'MovementBasic': ['Walking_A', 'Running_A'], 'CombatMelee': ['Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Stab', 'Melee_2H_Attack_Stab', 'Melee_1H_Attack_Chop'], 'CombatRanged': ['Ranged_2H_Aiming', 'Ranged_2H_Shoot', 'Ranged_Bow_Draw', 'Ranged_Bow_Aiming_Idle', 'Ranged_Bow_Release']}, 'gestes-cavalerie.glb')
decor(['sword_1handed', 'shield_badge_color', 'halberd', 'bow_withString', 'ToySoldier_Rifle'], 'armes-cavalerie.glb')
