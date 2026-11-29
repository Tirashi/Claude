"""Planche d'assets de la maquette 12 des Bannis (28/11) : découpe « Pixel Art Top Down - Basic » (Cainos, 32x32) et fabrique des variantes recolorées.
Usage : python3 -I outils/bannis-maquette/atlas12.py <dossier Texture du pack Cainos> <dossier de sortie> <campfires_PNG.png d'Idylwild>
Sortie : <sortie>/feux12.png (torches et feux de camp d'Idylwild, CC0 : https://idylwild.itch.io/campfires), <sortie>/atlas12-<variante>.png (même disposition pour toutes les variantes) et <sortie>/atlas12.json (rectangles).
Le pack se télécharge avec `python3 -I .claude/skills/packs-itch/itch.py https://cainos.itch.io/pixel-art-top-down-basic . <dossier>` (le dépôt ne contient pas le pack).
Variantes : v vert d'origine, f forêt sombre, t terre, l landes brûlées, c cendres, b bouche (roche rouge sombre)."""
import sys, json, os
import numpy as np
from PIL import Image
D = sys.argv[1].rstrip("/") + "/"; OUT = sys.argv[2].rstrip("/") + "/"
tex = {n: Image.open(D + f"TX {n}.png").convert("RGBA") for n in ["Struct", "Props", "Plant", "Tileset Wall", "Tileset Grass", "Tileset Stone Ground"]}
P = []   # (nom, texture, x, y, w, h)
def add(nom, t, x, y, w, h): P.append((nom, t, x, y, w, h))
for i in range(16): add(f"herbe{i}", "Tileset Grass", (i % 4)*32, (i // 4)*32, 32, 32)
for i, (cx, cy) in enumerate([(4,0),(5,0),(6,0),(6,1),(5,1),(4,1),(7,0),(7,3)]): add(f"fleur{i}", "Tileset Grass", cx*32, cy*32, 32, 32)
for i, (cx, cy) in enumerate([(1,1),(4,1),(6,3),(7,1),(1,0),(4,2)]): add(f"dalle{i}", "Tileset Stone Ground", cx*32, cy*32, 32, 32)
add("dalles", "Tileset Stone Ground", 0, 0, 96, 96)
add("mur1", "Struct", 32, 32, 96, 128); add("mur2", "Struct", 224, 32, 96, 128); add("mur3", "Struct", 32, 160, 96, 128); add("mur4", "Struct", 224, 160, 96, 128)
add("esc0", "Struct", 48, 288, 88, 96); add("esc1", "Struct", 176, 288, 88, 96); add("esc2", "Struct", 56, 384, 88, 96); add("esc3", "Struct", 184, 384, 88, 96)
add("arche0", "Struct", 408, 27, 80, 66); add("arche1", "Struct", 408, 128, 80, 66)
add("briques", "Tileset Wall", 32, 192, 128, 64); add("fenetre", "Tileset Wall", 192, 192, 32, 64); add("brique2", "Tileset Wall", 32, 288, 64, 64); add("brique3", "Tileset Wall", 128, 288, 64, 64)
add("statue", "Props", 445, 20, 38, 75); add("stele0", "Props", 227, 9, 26, 52); add("stele1", "Props", 227, 92, 26, 66); add("pierre", "Props", 227, 185, 26, 40); add("tombe", "Props", 225, 238, 28, 42); add("croix", "Props", 226, 302, 26, 40)
add("cercueil", "Props", 289, 155, 30, 58); add("fontaine", "Props", 352, 270, 92, 70); add("ruinecercle", "Props", 418, 357, 58, 50)
add("piedestal", "Props", 352, 172, 32, 80); add("pilier", "Props", 415, 192, 34, 58); add("banc", "Props", 289, 19, 62, 42); add("autel", "Props", 289, 86, 62, 36)
add("caisse", "Props", 160, 18, 32, 46); add("tonneau", "Props", 162, 152, 28, 40); add("pot0", "Props", 165, 215, 22, 45); add("pot1", "Props", 165, 285, 22, 26); add("coffre", "Props", 96, 32, 32, 36)
add("panneau0", "Props", 96, 160, 28, 32); add("panneau1", "Props", 96, 225, 28, 32)
add("gros", "Props", 2, 430, 58, 40)
for i, (x, y, w, h) in enumerate([(8,482,20,16),(40,480,24,18),(68,486,38,22),(98,486,40,24),(128,484,40,26),(160,482,40,34),(232,484,36,20),(262,486,32,24),(288,488,50,26)]): add(f"roc{i}", "Props", x, y, w, h)
add("arbre0", "Plant", 25, 14, 112, 140); add("arbre1", "Plant", 161, 16, 95, 138); add("arbre2", "Plant", 295, 30, 80, 121)
for i, (x, y, w, h) in enumerate([(37,194,24,20),(97,194,28,28),(157,190,36,33),(216,186,46,40),(284,186,40,42),(346,190,40,36)]): add(f"buisson{i}", "Plant", x, y, w, h)
for i in range(12): add(f"herbette{i}", "Plant", (i % 4)*32, 384 + (i // 4)*32, 32, 32)
# disposition en étagères
x = y = hh = 0; LARG = 512; R = {}
for nom, t, sx, sy, w, h in P:
    if x + w > LARG: x = 0; y += hh + 1; hh = 0
    R[nom] = [x, y, w, h]; x += w + 1; hh = max(hh, h)
HAUT = y + hh + 1
base = Image.new("RGBA", (LARG, HAUT), (0, 0, 0, 0))
for nom, t, sx, sy, w, h in P: base.alpha_composite(tex[t].crop((sx, sy, sx + w, sy + h)), (R[nom][0], R[nom][1]))
def teinte(im, dh, sm, vm, rgb, mix):
    a = np.asarray(im).astype(np.float32); al = a[..., 3:]; hsv = np.asarray(Image.fromarray(a[..., :3].astype(np.uint8), "RGB").convert("HSV")).astype(np.float32)
    hsv[..., 0] = (hsv[..., 0] + dh*256/360) % 256; hsv[..., 1] = np.clip(hsv[..., 1]*sm, 0, 255); hsv[..., 2] = np.clip(hsv[..., 2]*vm, 0, 255)
    c = np.asarray(Image.fromarray(hsv.astype(np.uint8), "HSV").convert("RGB")).astype(np.float32)
    c = c*(1 - mix) + c*np.array(rgb, np.float32)/255*mix
    return Image.fromarray(np.concatenate([np.clip(c, 0, 255), al], axis=2).astype(np.uint8), "RGBA")
V = {"v": (14, .85, .92, (235,245,225), .4), "f": (22, .95, .62, (170,205,200), .5), "t": (-24, .75, .9, (255,235,215), .35), "l": (-18, .4, .58, (255,215,185), .6),
     "c": (-28, .12, .55, (200,200,235), .6), "b": (-45, .28, .42, (255,170,185), .7)}
for k, args in V.items(): teinte(base, *args).save(f"{OUT}atlas12-{k}.png", optimize=True)
json.dump(R, open(OUT + "atlas12.json", "w")); print(len(R), "pièces,", LARG, "x", HAUT)
# torches (16x20, 4 images) et feux de camp (48x48, 4 images) d'Idylwild : orange, ambre, feu de camp orange
cf = Image.open(sys.argv[3]).convert("RGBA"); feux = Image.new("RGBA", (192, 88), (0, 0, 0, 0))
for k in range(4):
    feux.alpha_composite(cf.crop((192 + k*16, 160, 208 + k*16, 180)), (k*16, 0)); feux.alpha_composite(cf.crop((192 + k*16, 180, 208 + k*16, 200)), (64 + k*16, 0)); feux.alpha_composite(cf.crop((k*48, 144, k*48 + 48, 192)), (k*48, 40))
feux.save(OUT + "feux12.png", optimize=True)
