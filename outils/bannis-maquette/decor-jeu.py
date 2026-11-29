"""Fabrique le décor du jeu Les Bannis (bannis/decor.js, bannis/decor-atlas.js, bannis/img/decor-*.png, bannis/img/feux.png) à partir de la maquette 12 validée.
Usage : python3 -I outils/bannis-maquette/decor-jeu.py <dossier fabriqué par atlas12.py>
Le code de dessin est extrait de source12.html (de « function rng » à la fin de animer) ; le reste du fichier (chargement des images, API) est ici.
Les packs d'origine ne sont pas dans le dépôt : seules les planches découpées et recolorées le sont (Cainos, Idylwild : voir credits/index.html)."""
import sys, os, shutil, json
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(os.path.dirname(ICI)); D = sys.argv[1].rstrip("/") + "/"
src = open(os.path.join(ICI, "source12.html"), encoding="utf8").read()
a = src.index("function rng("); b = src.index("/* ---------- la scène")
code = src[a:b]
for k in "vfltcb": shutil.copy(D + f"atlas12-{k}.png", os.path.join(RAC, f"bannis/img/decor-{k}.png"))
shutil.copy(D + "feux12.png", os.path.join(RAC, "bannis/img/feux.png"))
open(os.path.join(RAC, "bannis/decor-atlas.js"), "w", encoding="utf8").write("/* Rectangles des pièces de bannis/img/decor-*.png (fabriqué par outils/bannis-maquette/decor-jeu.py) */\nwindow.Bannis = window.Bannis || {};\nwindow.Bannis.ATLAS_DECOR = " + json.dumps(json.load(open(D + "atlas12.json")), separators=(",", ":")) + ";\n")
tete = '''/* Les Bannis : décors des sept cercles de fortifications (maquette 12, 28/11). Pixel art vu de dessus : tuiles « Pixel Art Top Down - Basic » (Cainos) recolorées,
   torches et feux de camp d'Idylwild (CC0), le reste dessiné ici. Fabriqué par outils/bannis-maquette/decor-jeu.py : ne pas modifier à la main.
   API : Bannis.Decor.pret(), .nb, .conf(i) {nom, teinte}, .fond(i) (calque 1520 x 720 mis en cache), .animer(ctx, i, t) (torches, feux, braises, brume en coordonnées 760 x 360). */
(function(){
"use strict";
const ATLAS = window.Bannis.ATLAS_DECOR;
const W = 760, H = 360, K = 2, T = 54, E = T/32, Y0 = 28;
const VAR = ["v", "f", "t", "l", "c", "b"], AT = {}; let chargees = 0; const imF = new Image();
const fini = () => { chargees++; };
const imgSrc = n => (window.BANNIS_IMG && window.BANNIS_IMG[n]) || "img/" + n + ".png";   // l'artefact embarque les images en data:
VAR.forEach(k => { const im = new Image(); im.onload = fini; im.src = imgSrc("decor-" + k); AT[k] = im; });
imF.onload = fini; imF.src = imgSrc("feux");
'''
queue = '''
const cache = [];
window.Bannis.Decor = {
  nb: CONF.length,
  pret: () => chargees >= VAR.length + 1,
  conf: i => CONF[i],
  fond: i => cache[i] || (cache[i] = decor(i)),
  animer: (g, i, t) => animer(g, i, t)
};
})();
'''
open(os.path.join(RAC, "bannis/decor.js"), "w", encoding="utf8").write(tete + code + queue)
print("ok", len(code) // 1024, "Ko de code")
