# Page de la vitrine Kenney : étire les rendus de vitrine_kenney.py (cases carrées), les range en WebP, écrit index.html.
# python3 vitrine_page.py <sortie> <titre du pack>=<dossier des rendus> ...
import sys, os, json, html
from PIL import Image

out = sys.argv[1]; os.makedirs(os.path.join(out, 'img'), exist_ok=True)
packs = []
for arg in sys.argv[2:]:
    titre, d = arg.split('=', 1)
    j = json.load(open(os.path.join(d, 'vitrine.json'))); cle = os.path.basename(d.rstrip('/'))
    items = []
    for n, v in j.items():
        im = Image.open(os.path.join(d, n + '.png')).convert('RGBA').resize(tuple(v['taille']), Image.LANCZOS)
        b = im.getchannel('A').point(lambda a: 255 if a > 6 else 0).getbbox()
        if b: im = im.crop(b)
        f = '%s-%s.webp' % (cle, n); im.save(os.path.join(out, 'img', f), quality=86, method=6)
        items.append((n, f, im.size, v['dim']))
    packs.append((titre, items))

cartes = []
for titre, items in packs:
    cartes.append('<h2>%s <small>%d modèles</small></h2><div class="grille">' % (html.escape(titre), len(items)))
    for n, f, (w, h), dim in items:
        cartes.append('<figure><div class="cadre"><img src="img/%s" width="%d" height="%d" alt="%s" loading="lazy"></div>'
                      '<figcaption>%s<small>%s × %s × %s</small></figcaption></figure>' % (f, w // 2, h // 2, html.escape(n), html.escape(n), *dim))
    cartes.append('</div>')
page = """<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Usine 2D, vitrine Kenney</title>
<meta name="claude:search" content="Vitrine des modèles 3D de Kenney (Factory Kit, City Kit Industrial, Car Kit, CC0) rendus sous l'angle du jeu d'usine 2D, pour choisir ceux de la maquette 9.">
<style>
:root{color-scheme:dark;--fond:#c4a06e}
*{box-sizing:border-box}
body{margin:0;background:#1b1c20;color:#e8e4dc;font:15px/1.35 system-ui,sans-serif}
header{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px 16px;background:#25262c;border-bottom:1px solid #34353d}
h1{margin:0;font-size:18px;color:#f0a020}
header p{margin:0;color:#a8a49c;font-size:13px;flex:1 1 300px}
.sols{display:flex;gap:6px}
.sols button{width:26px;height:26px;border-radius:50%;border:2px solid #555;cursor:pointer}
.sols button[aria-pressed=true]{border-color:#fff}
main{padding:8px 16px 40px}
h2{font-size:17px;margin:22px 0 10px;color:#f0a020}h2 small{color:#8f8b84;font-weight:400;margin-left:6px}
.grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
figure{margin:0;background:#25262c;border-radius:8px;overflow:hidden;cursor:zoom-in}
.cadre{background:var(--fond);height:150px;display:grid;place-items:center;padding:8px}
.cadre img{max-width:100%;max-height:134px;width:auto;height:auto}
figcaption{padding:6px 8px;font-size:13px;display:flex;flex-direction:column}
figcaption small{color:#8f8b84;font-size:11px}
dialog{border:0;border-radius:10px;padding:0;background:var(--fond);max-width:92vw}
dialog img{display:block;max-width:92vw;max-height:80vh;margin:16px}
dialog p{margin:0;padding:8px 14px;background:#25262c;color:#e8e4dc}
</style></head><body>
<header><h1>Usine 2D · vitrine Kenney</h1>
<p>Modèles des packs Factory Kit, City Kit Industrial et Car Kit de Kenney (CC0), rendus dans Blender sous l'angle du jeu, même soleil. Taille relative respectée dans chaque pack (1 unité = 1 case). Toucher un modèle pour l'agrandir.</p>
<div class="sols" aria-label="Couleur du sol">
<button style="background:#c4a06e" aria-pressed="true" data-c="#c4a06e" title="Ocre"></button>
<button style="background:#7d8a5a" aria-pressed="false" data-c="#7d8a5a" title="Herbe"></button>
<button style="background:#6f7378" aria-pressed="false" data-c="#6f7378" title="Béton"></button>
<button style="background:#3d3f52" aria-pressed="false" data-c="#3d3f52" title="Nuit"></button></div></header>
<main>""" + '\n'.join(cartes) + """</main>
<dialog id="zoom"><img alt=""><p></p></dialog>
<script>
const z=document.getElementById('zoom');
document.querySelectorAll('figure').forEach(f=>f.addEventListener('click',()=>{const i=f.querySelector('img');z.querySelector('img').src=i.src;
  z.querySelector('img').style.width=i.width*2+'px';z.querySelector('p').textContent=f.querySelector('figcaption').firstChild.textContent;z.showModal()}));
z.addEventListener('click',()=>z.close());
document.querySelectorAll('.sols button').forEach(b=>b.addEventListener('click',()=>{document.documentElement.style.setProperty('--fond',b.dataset.c);
  document.querySelectorAll('.sols button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}));
</script></body></html>"""
open(os.path.join(out, 'index.html'), 'w').write(page)
print(sum(len(i) for _, i in packs), 'modèles')
