#!/usr/bin/env python3
"""Maquette 5 du temple : personnages LPC (lpc-temple.py) + tuiles Dungeon Crawl Stone Soup (CC0).
Usage : python3 -I fabriquer5.py <lpc.json> <dossier rltiles de DCSS> <sortie.html>"""
import sys,json,base64,pathlib
J,R,OUT=sys.argv[1],pathlib.Path(sys.argv[2]),sys.argv[3]
T={'sol0':'dngn/floor/crypt0','sol1':'dngn/floor/crypt1','sol2':'dngn/floor/crypt2','sol3':'dngn/floor/crypt3',
 'mur0':'dngn/wall/brick_dark_1_0','mur1':'dngn/wall/brick_dark_1_1','mur2':'dngn/wall/brick_dark_1_2','mur3':'dngn/wall/brick_dark_1_3',
 'porte':'dngn/doors/closed_door','porte_ouv':'dngn/doors/open_door','grille':'dngn/doors/gate_closed_middle','grille_ouv':'dngn/doors/gate_open_middle',
 'autel':'dngn/altars/ecumenical','boomerang':'item/weapon/ranged/boomerang1','fosse':'dngn/traps/shaft','pont':'dngn/grate',
 'cristal':'dngn/vaults/bedevilled_crystal_pan_0','cristal_on':'dngn/vaults/bedevilled_crystal_pan_2','statue':'dngn/statues/statue_angel','colonne':'dngn/statues/crumbled_column_1','plaque':'dngn/traps/pressure_plate'}
t={k:'data:image/png;base64,'+base64.b64encode((R/(v+'.png')).read_bytes()).decode() for k,v in T.items()}
h=open(__file__.replace('fabriquer5.py','modele5.html')).read()
h=h.replace('/*LPC*/{}',open(J).read()).replace('/*TUILES*/{}',json.dumps(t))
open(OUT,'w').write(h);print(len(h)//1024,'Ko')
