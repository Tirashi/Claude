#!/usr/bin/env python3
"""Ennemis et temple de la maquette « Île en blocs » : squelettes, épées, clé, gestes de combat et blocs du temple (KayKit, CC0), au format de blocs-donnees.js.
   python3 -I outils/blocs-maquette/ennemis.py <dossier dézippé de The Complete KayKit Collection> <maquettes/blocs-donnees2.js>"""
import sys, os, re, json, base64
import numpy as np
src, sortie = sys.argv[1], sys.argv[2]; ICI = os.path.dirname(os.path.abspath(__file__)); fin = sortie
# les fonctions des deux autres outils, sans leurs listes
t = open(os.path.join(ICI, 'donnees.py')).read(); a = {'__file__': os.path.join(ICI, 'donnees.py')}
exec(t[t.index('import sys, os'):t.index("D = {'blocs': {}}")] + '\n' + '\n'.join(l for l in t.split('\n') if re.match(r'(trouve =|def bloc\(|def meuble\(|def ombre\()', l)), a)
modele, trouve, bloc, meuble, ombre = (a[k] for k in ('modele', 'trouve', 'bloc', 'meuble', 'ombre'))
p = open(os.path.join(ICI, '../atelier-noel/kaykit-persos.py')).read()
p = re.sub(r"(?m)^PERSOS = .*", "PERSOS = ['Skeleton_Minion', 'Skeleton_Warrior']", p); p = re.sub(r"(?ms)^PIECES = \{.*?\}\n", "PIECES = {}\n", p); p = re.sub(r"(?m)^OBJETS = .*", "OBJETS = {}", p)
p = re.sub(r"(?m)^GESTES = .*", "GESTES = {'Special': ['Skeletons_Walking', 'Skeletons_Idle', 'Skeletons_Awaken_Floor', 'Skeletons_Death'], 'CombatMelee': ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_Blocking', 'Melee_Block_Hit'], 'General': ['Hit_A']}", p)
b = {'__file__': os.path.join(ICI, '../atelier-noel/kaykit-persos.py')}; exec(p[:p.index("open(sortie, 'w')")], b)
D = {'squelette': {k: v for k, v in b['pieces'].items() if k.startswith('Skeleton_Minion')}, 'gardien': {k: v for k, v in b['pieces'].items() if k.startswith('Skeleton_Warrior')}, 'armes': {}}
print({k: round(sum(len(base64.b64decode(q['i'])) for q in D[k].values()) / 6) for k in ('squelette', 'gardien')}, 'triangles')
def arme(nom, k=1):
    P, N, C, I = modele(trouve(nom + '.gltf')); print(nom, P.min(0).round(2), P.max(0).round(2), len(I) // 3); return P * k, N, C.astype(float), I
for cle, nom in (('lame', 'Skeleton_Blade'), ('hache', 'Skeleton_Axe'), ('bouclier', 'Skeleton_Shield_Large_A'), ('cle', 'key_gold')): P, N, C, I = arme(nom); D['armes'][cle] = meuble(P, N, C.round(), I)
# l'épée d'Adventurers : le métal clair prend la couleur du cuivre, de l'argent ou de l'or
P, N, C, I = arme('sword_1handed'); gris = (C.max(1) - C.min(1) < 40) & (C.mean(1) > 95); D['epees'] = {}
for cle, teinte in (('cuivre', [255, 164, 104]), ('argent', [235, 242, 252]), ('or', [255, 212, 84])):
    K = C.copy(); K[gris] = np.array(teinte) * (.55 + .45 * C[gris].mean(1) / 255)[:, None]; D['epees'][cle] = meuble(P, N, K.clip(0, 255).round(), I)
D['temple'] = {}
for cle, nom, fait in (('sacre', 'metal', lambda C: C * [.94, 1.02, .98]), ('poussoir', 'decorative_block_blue', None), ('sceau', 'decorative_block_red', None), ('serrure', 'vault', None), ('remise', 'decorative_block_green', None), ('dalle', 'striped_block_blue', None)):
    P, N, C, I = modele(trouve('KayKit Block Bits 1.0/Assets/gltf/' + nom + '.gltf')); P = P * .5; print(nom, P.min(0).round(2), P.max(0).round(2), len(I) // 3)
    if fait: C = fait(C.astype(float)).clip(0, 255).round()
    if cle == 'dalle': P = P * [.86, .1, .86]; P[:, 1] -= P[:, 1].min() + .5
    D['temple'][cle] = bloc(P, N, C, I)
open(fin, 'w').write('// KayKit de Kay Lousberg (CC0) : squelettes et leurs armes (Skeletons), épée (Adventurers), clé (Dungeon Pack), blocs du temple (Block Bits), gestes de combat (Character Animations) ; fabriqué par outils/blocs-maquette/ennemis.py\nObject.assign(KIT, ' + json.dumps(D, separators=(',', ':')) + ');\nObject.assign(KIT.blocs, KIT.temple);\nKIT.clips.push(...' + json.dumps(b['clips'], separators=(',', ':')) + ');\n')
print([c['n'] + ' ' + str(c['d']) for c in b['clips']], os.path.getsize(fin) // 1024, 'Ko')
