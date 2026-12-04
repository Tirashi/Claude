#!/usr/bin/env python3
"""Maquette 5 du temple : compose le héros, le squelette, le zombie et l'orc avec les calques du Universal LPC Spritesheet Character Generator
(dépôt LiberatedPixelCup, CC-BY-SA 3.0 / GPL 3.0 / OGA-BY, auteurs dans son CREDITS.csv).
Sortie : un JSON { perso: { anim: {n, png(base64)} } } ; chaque image fait 128 px (le corps de 64 px est posé au centre, pour laisser la place à l'épée),
lignes dans l'ordre LPC : haut, gauche, bas, droite.
Usage : python3 -I lpc-temple.py <dépôt LPC> <sortie.json>"""
import json,sys,io,base64,pathlib
from PIL import Image
L=pathlib.Path(sys.argv[1]);S=L/'spritesheets'
pal=lambda m,n:json.load(open(L/f'palette_definitions/{m}/{n}_ulpc.json'))
PEAU,CHEV,TISSU=pal('body','body'),pal('hair','hair'),pal('cloth','cloth')
hx=lambda h:tuple(int(h.lstrip('#')[i:i+2],16) for i in (0,2,4))
def teinte(im,base,cible):
    m={hx(a):hx(b) for a,b in zip(base,cible)};px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if p[3] and p[:3] in m:px[x,y]=m[p[:3]]+(p[3],)
    return im
NB={'walk':9,'slash':6,'hurt':6,'thrust':8}
def charge(cands,pal_=None):
    for f in cands:
        if f.exists():
            im=Image.open(f).convert('RGBA')
            return teinte(im,*pal_) if pal_ else im
    return None
def corps(chemin,anim,pal_=None,col=None):
    c=[S/chemin/f'{anim}.png']
    if col:c=[S/chemin/anim/f'{col}.png',S/chemin/f'{col}.png']+c
    return charge(c,pal_)
def poser(out,im,anim,deplace):
    if im is None:return
    if im.width//NB[anim]==128 or im.width==128*NB[anim]:out.alpha_composite(im.crop((0,0,min(im.width,out.width),min(im.height,out.height))),(0,0))
    else:
        # 64 px : une ligne (hurt) est répétée sur les 4 directions
        lignes=im.height//64
        for r in range(4):
            src=im.crop((0,(r if lignes>1 else 0)*64,im.width,((r if lignes>1 else 0)+1)*64))
            for k in range(src.width//64):out.alpha_composite(src.crop((k*64,0,k*64+64,64)),(k*128+32,r*128+32))
def arme(nom,col,anim):
    """(derrière, devant) pour l'arme au corps à corps ; None si absente."""
    if nom is None:return None,None
    b=S/'weapon'/nom
    if anim=='slash':
        return charge([b/'attack_slash/bg'/f'{col}.png',b/'attack_slash/bg.png']),charge([b/'attack_slash/fg'/f'{col}.png',b/'attack_slash/fg.png'])
    if anim in('walk','hurt'):
        u=b/'universal' if (b/'universal').exists() else b
        return charge([u/'bg'/anim/f'{col}.png',b/'behind'/anim/f'{col}.png',b/anim/f'{col}.png']),charge([u/'fg'/anim/f'{col}.png',b/anim/f'{col}.png'])
    return None,None
def bouclier(nom,anim):
    if nom is None or anim not in('walk','slash','hurt'):return None,None
    b=S/'shield'/nom
    return charge([b/'bg'/f'{anim}.png']),charge([b/'fg'/f'{anim}.png',b/'fg'/'male'/f'{anim}.png'])
def fabrique(spec):
    res={}
    for anim,n in NB.items():
        out=Image.new('RGBA',(128*n,512))
        abg,afg=arme(spec.get('arme'),spec.get('metal','steel'),anim);sbg,sfg=bouclier(spec.get('bouclier'),anim)
        for im in (abg,sbg):poser(out,im,anim,0)
        for chemin,col,pa in spec['couches']:poser(out,corps(chemin,anim,pa,col),anim,0)
        for im in (afg,sfg):poser(out,im,anim,0)
        b=io.BytesIO();out.save(b,'PNG',optimize=True);res[anim]={'n':n,'png':base64.b64encode(b.getvalue()).decode()}
    return res
def pcol(p,n):return (p['light'],p[n])
persos={
 'hero':dict(arme='sword/arming',bouclier='crusader',couches=[('body/bodies/male',None,pcol(PEAU,'light')),('feet/shoes/revised/male',None,(TISSU['white'],TISSU['brown'])),('legs/pants/male',None,(TISSU['white'],TISSU['forest'])),('torso/clothes/longsleeve/longsleeve/male',None,(TISSU['white'],TISSU['green'])),('head/heads/human/male',None,pcol(PEAU,'light')),('eyes/human/adult/default','brown',None),('hair/plain/adult',None,(CHEV['orange'],CHEV['ginger'])),('hat/cloth/hood/adult',None,(TISSU['white'],TISSU['forest']))]),
 'squelette':dict(arme='sword/arming',metal='iron',bouclier='crusader',couches=[('body/bodies/skeleton',None,None),('head/heads/skeleton/adult',None,None)]),
 'zombie':dict(couches=[('body/bodies/zombie',None,None),('legs/pants/male',None,(TISSU['white'],TISSU['brown'])),('torso/clothes/longsleeve/longsleeve/male',None,(TISSU['white'],TISSU['slate'])),('head/heads/zombie/adult',None,None)]),
 'orc':dict(arme='blunt/waraxe',metal='iron',couches=[('body/bodies/muscular',None,pcol(PEAU,'dark_green')),('legs/pants/male',None,(TISSU['white'],TISSU['charcoal'])),('torso/armour/leather/male',None,None),('head/heads/orc/male',None,None)]),
}
res={}
for k,s in persos.items():
    print(k);res[k]=fabrique(s)
json.dump(res,open(sys.argv[2],'w'))
