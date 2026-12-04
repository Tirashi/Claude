#!/usr/bin/env python3
"""Maquette 4 du temple : Tiny Tileset (héros, monstres), Pixel_Poem (héros), Pixel Crawler (salle).
Usage : python3 -I fabriquer4.py <dossier des packs> <sortie.html>
Le dossier contient tt/x, mo/x, pp/x, pc/x (voir le mémo)."""
import sys,base64,io,json
from PIL import Image
D,OUT=sys.argv[1].rstrip('/')+'/',sys.argv[2]
def uri(im):
    b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def strip(p):
    im=Image.open(p).convert('RGBA');return {'src':uri(im),'h':im.height,'n':im.width//im.height}
DIRS=['down','up','left','right']
S={}
def tt(pack,nom,anims):
    S[nom]={a:{d:strip(f"{D}{pack}/x/spritesheets\\strips\\{nom}_{a}_{d}.png") for d in DIRS} for a in anims}
tt('tt','knight',['idle','walk','attack1','attack2','hurt','death'])
tt('tt','rogue',['idle','walk','attack1','attack2','hurt','death'])
for m in ['slime','skeleton','sporeling']:tt('mo',m,['idle','move','attack1','hurt','death'])
S['poem']={}
for a,k in [('idle','idle'),('walk','run'),('attack1','attack'),('hurt','death'),('death','death')]:
    S['poem'][a]={d:strip(f"{D}pp/x/RPG_Hero/{k}/{k}_{d}_40x40.png") for d in DIRS}
T=Image.open(D+'pc/x/Pixel Crawler - Free Pack/Environment/Tilesets/Dungeon_Tiles.png').convert('RGBA').crop((0,0,176,224))
ancre=open(__file__.replace('fabriquer4.py','modele4.html')).read()
html=ancre.replace('/*SPRITES*/{}',json.dumps(S)).replace('/*TUILES*/""','"'+uri(T)+'"')
open(OUT,'w').write(html);print(len(html)//1024,'Ko')
