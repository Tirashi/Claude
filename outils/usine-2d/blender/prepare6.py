# Prépare les sprites de la maquette 6 d'Usine 2D (48 px par case) à partir des images de Nano Banana 3
# et des rendus Blender du camion : recadrage, réduction, puis UNE palette commune appliquée à tout
# (c'est elle qui verrouille la cohérence des teintes d'une image à l'autre).
# python3 prepare6.py <dossier des images> <dossier de sortie>
# Les originaux de Nano Banana 3 sont gardés en WebP dans peint6/ (les reconvertir en PNG avant de relancer) ;
# les rendus du camion sortent de camion.py.
import sys, os, json, math
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from detoure import composants
SRC, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
T = 48

def rgba(f): return Image.open(os.path.join(SRC, f)).convert('RGBA')
def recadre(im, seuil=12):
    b = im.getchannel('A').point(lambda v: 255 if v > seuil else 0).getbbox(); return im.crop(b)
def reduit(im, w=None, h=None):
    W, H = im.size
    if w is None: w = round(W * h / H)
    if h is None: h = round(H * w / W)
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
def net(im):  # alpha franc, ombres gardées à demi transparentes
    A = np.asarray(im).astype(int); a = A[..., 3]
    sombre = A[..., :3].max(-1) < 70
    A[..., 3] = np.where(a > 200, 255, np.where(a < 24, 0, np.where(sombre, np.minimum(a, 120), np.where(a > 110, 255, 0))))
    return Image.fromarray(A.clip(0, 255).astype(np.uint8), 'RGBA')

S = {}  # nom -> image RGBA réduite
# --- bâtiments (largeur visée en pixels) ---
for nom, f, w in [('haut-fourneau', 'hf.png', 287), ('concasseur', 'co.png', 192), ('centrale', 'ce.png', 226),
                  ('entrepot', 'en.png', 264), ('chevalement', 'ch.png', 222), ('garage', 'ga2.png', 188)]:
    im = reduit(recadre(rgba(f)), w=w)
    S[nom] = net(im.filter(ImageFilter.UnsharpMask(.8, 50, 2)))
# --- planches : bras + marchandises, chantier ---
def pieces(f):
    im = rgba(f); a = np.asarray(im)[..., 3] > 30
    cs = composants(a); cs.sort(key=lambda c: (round(c[1] / (im.size[1] / 2.5)), c[0]))
    return [recadre(im.crop(c[:4])) for c in cs]
br = pieces('br.png'); print('bras', len(br), [p.size for p in br])
for nom, p, w in zip(['bras-socle', 'bras-1', 'bras-2', 'bras-pince', 'minerai', 'concasse', 'charbon', 'fonte'], br, [30, 36, 30, 16, 15, 15, 14, 15]):
    S[nom] = net(reduit(p, w=w))
cn = pieces('cn.png'); print('chantier', len(cn), [p.size for p in cn])
cn.sort(key=lambda p: -p.size[0] * p.size[1])
# plus grand = échafaudage ; ensuite on reconnaît par la forme
noms = {}
for p in cn:
    W, H = p.size; A = np.asarray(p); r, g, b = [A[..., i][A[..., 3] > 100].mean() for i in range(3)]
    if 'echafaudage' not in noms: noms['echafaudage'] = p; continue
    if r > 170 and g > 150 and b > 120 and 'poussiere' not in noms: noms['poussiere'] = p; continue
    if r > g + 40 and b < 90 and 'barriere' not in noms: noms['barriere'] = p; continue
    if 'dalle' not in noms and abs(W / H - 1.6) < .7 and (r + g + b) / 3 > 120: noms['dalle'] = p; continue
    noms.setdefault('palette', p)
print({k: v.size for k, v in noms.items()})
for nom, w in [('echafaudage', 140), ('dalle', 54), ('palette', 46), ('barriere', 30), ('poussiere', 40)]:
    if nom in noms: S[nom] = net(reduit(noms[nom], w=w))
_na = rgba('na.png'); _k = _na.size[0] / 900          # boîtes repérées sur la planche réduite à 900 px
na = [recadre(_na.crop(tuple(round(v * _k) for v in bx))) for bx in [(15, 30, 280, 290), (280, 70, 475, 285), (490, 15, 670, 285), (690, 35, 885, 282),
      (35, 345, 215, 460), (245, 350, 375, 460), (415, 285, 640, 490), (655, 310, 862, 490)]]
for nom, p, w in zip(['chene', 'arbre', 'sapin', 'bouleau', 'buisson', 'rocher', 'maison', 'maison2'], na, [84, 66, 54, 60, 42, 40, 104, 104]):
    S[nom] = net(reduit(p, w=w))
# --- camion : rendu Blender en projection cisaillée (camion.py), repeint vue par vue par Nano Banana 3
# (peint6/camion/peint-<k>), puis découpé par la silhouette exacte du rendu : les 8 vues gardent la même forme.
CAM = os.path.join(SRC, 'camion2'); PC = os.path.join(SRC, 'pc'); info = json.load(open(os.path.join(CAM, 'camion.json'))); ss = info['ss']
fus = []
for k in range(8):
    g = Image.open(os.path.join(CAM, 'camion-%d.png' % k)).convert('RGBA'); G = np.asarray(g).astype(np.float32)
    ob = G[..., 3] > 245; ys, xs = np.nonzero(ob); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    m = max(x1 - x0, y1 - y0); pad = int(m * .35); Sg = m + 2 * pad; cx = (Sg - (x1 - x0)) // 2; cy = (Sg - (y1 - y0)) // 2
    pe = Image.open(os.path.join(PC, 'peint-%d.png' % k)).convert('RGB').resize((Sg, Sg), Image.LANCZOS)
    P = np.zeros_like(G[..., :3]); P[y0:y1, x0:x1] = np.asarray(pe)[cy:cy + y1 - y0, cx:cx + x1 - x0]
    mag = (np.minimum(P[..., 0], P[..., 2]) - P[..., 1]) > 60
    F = np.zeros_like(G)
    F[..., :3] = np.where((ob & ~mag)[..., None], P, G[..., :3])
    F[..., 3] = np.where(ob, 255, np.minimum(G[..., 3] * .42, 95))
    F[..., :3] = np.where((~ob)[..., None], np.array([20, 16, 12]), F[..., :3])
    im = Image.fromarray(F.clip(0, 255).astype(np.uint8), 'RGBA').convert('RGBa')
    fus.append(im.resize((im.width // ss, im.height // ss), Image.LANCZOS).convert('RGBA'))
bb = None
for im in fus:
    b = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
def contour(im):  # contour sombre d'un pixel autour de la silhouette, comme sur les sprites peints
    A = np.asarray(im).astype(int); op = A[..., 3] == 255; v = np.zeros_like(op)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): v |= np.roll(op, (dy, dx), (0, 1))
    bord = v & ~op
    A[..., :3] = np.where(bord[..., None], np.array([30, 24, 20]), A[..., :3]); A[..., 3] = np.where(bord, 255, A[..., 3])
    return Image.fromarray(A.astype(np.uint8), 'RGBA')
for k, im in enumerate(fus): S['camion-%d' % k] = contour(net(im.crop(bb).filter(ImageFilter.UnsharpMask(.8, 40, 2))))
centre_camion = [round(info['centre'][0] / ss - bb[0], 1), round(info['centre'][1] / ss - bb[1], 1)]
# --- sol : raccord sans couture (fondu avec l'image décalée d'une demi-largeur), 512 px ---
so = Image.open(os.path.join(SRC, 'so.png')).convert('RGB').resize((512, 512), Image.LANCZOS)
A = np.asarray(so).astype(float); D = np.roll(A, (256, 256), (0, 1))
y, x = np.mgrid[0:512, 0:512]; w = np.minimum(np.minimum(x, 511 - x), np.minimum(y, 511 - y)) / 256
w = np.clip(w * 3, 0, 1)[..., None]
sol = Image.fromarray((A * w + D * (1 - w)).astype(np.uint8))
# --- tapis : bande réduite à 42 px de large, tranche de 48 px dont le motif se raccorde ---
ta = recadre(rgba('ta.png'), 60); ta = reduit(ta, w=42)
A = np.asarray(ta).astype(float); lum = A[..., :3].mean(-1)[:, 14:28].mean(1); lum -= lum.mean()
best = None
for p in range(4, 14):                      # période des nervures
    c = (lum[:-p] * lum[p:]).mean()
    if best is None or c > best[1]: best = (p, c)
per = best[0]; n = max(1, round(48 / per)); L = n * per
y0 = len(lum) // 2; tr = ta.crop((0, y0, 42, y0 + L)).resize((42, 48), Image.LANCZOS)
tapis = Image.new('RGBA', (48, 48)); tapis.alpha_composite(tr, (3, 0)); S['tapis'] = net(tapis)
print('période des nervures', per, '→', 48 / n)
# --- palette commune ---
plan = []
for k, im in S.items():
    A = np.asarray(im); plan.append(A[A[..., 3] == 255][:, :3])
Aso = np.asarray(sol).reshape(-1, 3); plan.append(Aso[::3])
px = np.concatenate(plan); side = int(math.ceil(math.sqrt(len(px))))
mont = np.zeros((side * side, 3), np.uint8); mont[:len(px)] = px; mont[len(px):] = px[0]
pal = Image.fromarray(mont.reshape(side, side, 3)).quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
def palette(im):
    q = im.convert('RGB').quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB')
    out = q.convert('RGBA'); out.putalpha(im.getchannel('A')); return out
meta = {}
for k, im in S.items():
    im = palette(im); im.save(os.path.join(OUT, k + '.png'), optimize=True)
    op = im.getchannel('A').point(lambda v: 255 if v == 255 else 0).getbbox()  # boîte de la partie opaque (sans l'ombre)
    meta[k] = [im.size[0], im.size[1], *op]
palette(sol.convert('RGBA')).convert('RGB').save(os.path.join(OUT, 'sol.png'), optimize=True)
meta['_camion_centre'] = centre_camion; meta['_tapis_periode'] = 48 / n
json.dump(meta, open(os.path.join(OUT, 'sprites.json'), 'w'), separators=(',', ':'))
print(json.dumps(meta))
