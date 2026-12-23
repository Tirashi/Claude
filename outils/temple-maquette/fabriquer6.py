#!/usr/bin/env python3
"""Maquette 6 du temple : personnages LPC (lpc-temple.py) + planches Medieval Dungeon et Medieval Sewer Dungeon de comshadow (packs achetés) + boomerang de Dungeon Crawl.
Usage : python3 -I fabriquer6.py <lpc.json> <dossier Medieval Dungeon (tile-B-01.png, tile-B-03.png)> <dossier Medieval Sewer (tile-B-01.png)> <boomerang.png> <sortie.html>"""
import sys,json,base64,pathlib
J,MD,MS,BM,OUT=sys.argv[1],pathlib.Path(sys.argv[2]),pathlib.Path(sys.argv[3]),pathlib.Path(sys.argv[4]),sys.argv[5]
u=lambda p:'data:image/png;base64,'+base64.b64encode(pathlib.Path(p).read_bytes()).decode()
t={'md':u(MD/'tile-B-01.png'),'md3':u(MD/'tile-B-03.png'),'ms':u(MS/'tile-B-01.png'),'boomerang':u(BM)}
h=open(__file__.replace('fabriquer6.py','modele6.html')).read()
h=h.replace('/*LPC*/{}',open(J).read()).replace('/*TUILES*/{}',json.dumps(t))
open(OUT,'w').write(h);print(len(h)//1024,'Ko')
