"""Fabrique maquettes/temple-zelda-3.html : python3 -I outils/temple-maquette/fabriquer3.py <dossier du pack extrait « Tiny Dungeon Pack »> <sortie.html>
Pack : Tiny Dungeon Pack de vryell (itch.io, acheté), héros à 4 directions, ennemis, salles en 5 couleurs."""
import sys, os, io, json, base64
from PIL import Image
pack, sortie = sys.argv[1], sys.argv[2]
def L(p): return Image.open(os.path.join(pack, p)).convert('RGBA')
def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def feuille(p, fw, fh=None):
    im = L(p); return {'src': b64(im), 'fw': fw, 'fh': fh or im.height, 'n': im.width // fw}
S = {}
for d in ['down', 'up', 'left', 'right']:
    S['idle_' + d] = feuille(f'Character/Char_one/Idle/Char_idle_{d}.png', 16)
    S['walk_' + d] = feuille(f'Character/Char_one/Walk/Char_walk_{d}.png', 16)
    S['atk_' + d] = feuille(f'Character/Char_one/Attack/Char_atk_{d}.png', 23 if d in ('down', 'up') else 16)
    S['boom_' + d] = feuille(f'Character/Char_one/Attack/Boomerang/Char_Throw_boomerang_{d}.png', 16)
    S['skidle_' + d] = feuille(f'Enemies/Skeleton/Idle/Skel_idle_{d}.png', 16)
    S['skwalk_' + d] = feuille(f'Enemies/Skeleton/Walk/Skel_walk_{d}.png', 16)
S['pickup'] = feuille('Character/Char_one/Pick_up/Char_pickup_down.png', 16)
S['slime_bleu'] = feuille('Enemies/Slime/Normal/Slime_blue_down.png', 13)
S['slime_vert'] = feuille('Enemies/Slime/Normal/Slime_green_down.png', 13)
S['chauve_g'] = feuille('Enemies/Bat/Bat_left.png', 16)
S['chauve_d'] = feuille('Enemies/Bat/Bat_right.png', 16)
S['coffre'] = feuille('Misc/Chest.png', 16)
S['grand_coffre'] = feuille('Misc/Big_treasure_chest.png', 16)
S['interrupteur'] = feuille('Misc/Switches/Switch_press.png', 14)
S['torche'] = feuille('Misc/Torch.png', 8)
S['coeur'] = feuille('Misc/Heart.png', 7)
S['cle'] = feuille('Misc/Golden_key.png', 11)
S['caisse'] = feuille('Misc/Box.png', 15)
# salles : une couleur par temple
def crop(im, x, y, w, h): return im.crop((x, y, x + w, y + h))
temples = {}
for nom, col in [('eau', 'blue'), ('feu', 'red'), ('foret', 'green')]:
    im = L(f'Tilesets/Room/Room_{col}.png')
    # porte fermée : emprise de toutes les cases (6..8, 1..2), rognée sur l'alpha
    porte = crop(im, 6 * 16, 16, 48, 32); bb = porte.getbbox(); porte = porte.crop(bb)
    ouv = crop(im, 12 * 16, 16, 16, 32)
    temples[nom] = {
        'sol': b64(crop(im, 16, 0, 16, 16)),
        'coin_hg': b64(crop(im, 0, 16, 16, 16)), 'coin_hd': b64(crop(im, 64, 16, 16, 16)),
        'barre_h': b64(crop(im, 16, 16, 16, 16)), 'face_h': b64(crop(im, 16, 32, 16, 16)),
        'barre_g': b64(crop(im, 0, 32, 16, 16)), 'barre_d': b64(crop(im, 64, 32, 16, 16)),
        'coin_bg': b64(crop(im, 0, 80, 16, 16)), 'coin_bd': b64(crop(im, 64, 80, 16, 16)),
        'barre_b': b64(crop(im, 16, 80, 16, 16)), 'face_b': b64(crop(im, 16, 96, 16, 16)),
        'porte': b64(porte), 'ouverte': b64(ouv),
    }
fosse = L('Tilesets/Pit.png')
FOSSE = {k: b64(crop(fosse, x * 16, y * 16, 16, 16)) for k, (x, y) in
         {'hg': (1, 0), 'h': (2, 0), 'hd': (3, 0), 'g': (1, 1), 'c': (2, 1), 'd': (3, 1), 'bg': (1, 2), 'b': (2, 2), 'bd': (3, 2)}.items()}
assets = {'s': S, 'temples': temples, 'fosse': FOSSE}
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modele3.html')).read()
open(sortie, 'w').write(src.replace('/*ASSETS*/', 'const ASSETS=' + json.dumps(assets) + ';'))
print(sortie, os.path.getsize(sortie) // 1024, 'Ko')
