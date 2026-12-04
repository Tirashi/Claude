#!/usr/bin/env python3
"""Temples : écrit temples/img/<perso>.png (planche d'un personnage LPC : marche à y = 0, coup à 512, blessure à 1024, lancer à 1536 ; cases de 128 px, lignes haut / gauche / bas / droite)
à partir du JSON de lpc-temple.py, et copie les planches de tuiles. Usage : python3 -I exporter-img.py <lpc.json> <dossier Medieval Dungeon> <dossier Medieval Sewer> <boomerang.png> <heart.png> <sortie temples/img>"""
import sys,json,base64,io,shutil,pathlib
from PIL import Image
J,MD,MS,BM,HE,OUT=sys.argv[1],pathlib.Path(sys.argv[2]),pathlib.Path(sys.argv[3]),sys.argv[4],sys.argv[5],pathlib.Path(sys.argv[6])
d=json.load(open(J));BASE={'walk':0,'slash':512,'hurt':1024,'thrust':1536}
for p,anims in d.items():
    at=Image.new('RGBA',(1152,2048))
    for a,y in BASE.items():at.alpha_composite(Image.open(io.BytesIO(base64.b64decode(anims[a]['png']))).convert('RGBA'),(0,y))
    at.save(OUT/f'{p}.png',optimize=True)
shutil.copy(MD/'tile-B-01.png',OUT/'md1.png');shutil.copy(MD/'tile-B-03.png',OUT/'md3.png');shutil.copy(MS/'tile-B-01.png',OUT/'ms1.png')
shutil.copy(BM,OUT/'boomerang.png');shutil.copy(HE,OUT/'coeur.png')
