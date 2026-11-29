"""Maquette 12 des Bannis (28/11, sept cercles de fortifications, assets Cainos recolorés) : source12.html -> maquettes/bannis-12.html.
Usage : python3 -I outils/bannis-maquette/fabriquer12.py <dossier des atlas12-*.png et atlas12.json>
Le dossier est fabriqué par atlas12.py à partir du pack Cainos téléchargé (voir specs/bannis.md § 29). Les héros et monstres viennent de bannis/img/."""
import sys, os, io, base64, json
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(os.path.dirname(ICI)); D = sys.argv[1].rstrip("/") + "/"
def uri(chemin):
    b = io.BytesIO(); Image.open(chemin).convert("RGBA").save(b, "PNG", optimize=True); return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()
src = open(os.path.join(ICI, "source12.html"), encoding="utf8").read()
imgs = {"heros": uri(os.path.join(RAC, "bannis/img/heros.png")), "monstres": uri(os.path.join(RAC, "bannis/img/monstres.png")), "feux": uri(D + "feux12.png"), "atlas": {k: uri(D + f"atlas12-{k}.png") for k in "vfltcb"}}
out = src.replace("/*IMAGES*/{}", json.dumps(imgs)).replace("/*ATLAS*/{}", open(D + "atlas12.json").read())
open(os.path.join(RAC, "maquettes/bannis-12.html"), "w", encoding="utf8").write(out)
print(len(out) // 1024, "Ko")
