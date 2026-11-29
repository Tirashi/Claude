/* Les Bannis : décors des sept cercles de fortifications (maquette 12, 28/11). Pixel art vu de dessus : tuiles « Pixel Art Top Down - Basic » (Cainos) recolorées,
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
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hach(a, b){ let h = (a*374761393 + b*668265263) | 0; h = (h ^ (h >>> 13))*1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0)/4294967296; }
const calque = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const rr = (g,x,y,w,h,r) => { g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
const txt = (g,t,x,y,px,c,al="left",gras=700) => { g.font = `${gras} ${px}px "Titillium Web",sans-serif`; g.textAlign = al; g.fillStyle = c; g.fillText(t,x,y); };
/* sprite de l'atlas : nom, variante de couleur, position en px CSS (coin haut gauche), échelle */
function spr(g, nom, v, x, y, e = E){ const r = ATLAS[nom]; if (!r) return; g.drawImage(AT[v], r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), r[2]*e, r[3]*e); }
/* sprite posé « au sol » : (x, y) = milieu des pieds ; ombre portée */
function pose(g, nom, v, x, y, e = E, ombre = true){ const r = ATLAS[nom]; if (ombre){ g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(x, y, r[2]*e*.42, r[2]*e*.11, 0, 0, 7); g.fill(); } spr(g, nom, v, x - r[2]*e/2, y - r[3]*e, e); }
function couleurMoy(v, nom){ const r = ATLAS[nom], c = calque(r[2], r[3]), g = c.getContext("2d"); g.drawImage(AT[v], r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); const d = g.getImageData(0, 0, r[2], r[3]).data; let R = 0, G = 0, B = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i+3] > 200){ R += d[i]; G += d[i+1]; B += d[i+2]; n++; } return [R/n, G/n, B/n]; }
const teinteCss = ([r,g,b], k) => `rgb(${Math.min(255,Math.round(r*k))},${Math.min(255,Math.round(g*k))},${Math.min(255,Math.round(b*k))})`;
function ombreSol(g, x, y, rx, ry){ g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }

/* ---------- briques communes ---------- */
function sol(g, v, fn){ for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 15; tx++) fn(tx*T, Y0 + ty*T, tx, ty); }
function herbe(g, v, fleurs = .15){ sol(g, v, (x, y, tx, ty) => { const h = hach(tx, ty); spr(g, h < fleurs ? "fleur" + Math.floor(hach(ty, tx)*8) : "herbe" + Math.floor(h*16), v, x, y); }); }
function dalles(g, v, tx0 = 0, tx1 = 15, ty0 = 0, ty1 = 8){ for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) spr(g, "dalle" + Math.floor(hach(tx + 3, ty + 9)*4), v, tx*T, Y0 + ty*T); }
function chemin(g, vSol, centre, demi = 1){ for (let tx = 1; tx < 15; tx++){ const cy = centre(tx*T); for (let k = -demi; k <= demi; k++){ const ty = Math.round((cy - Y0)/T - .5) + k; spr(g, "herbe" + Math.floor(hach(tx, ty + 40)*16), vSol, tx*T, Y0 + ty*T); } } }
function veines(g, R, col, n, glow){ g.lineCap = "round"; for (let i = 0; i < n; i++){ let x = 90 + R()*(W - 120), y = 40 + R()*260; g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); const pts = [[x,y]]; for (let j = 0; j < 5; j++){ x += R()*18 - 3; y += R()*12 - 4; pts.push([x,y]); g.lineTo(x,y); } g.stroke(); if (glow){ g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); pts.forEach(([a,b],j) => j ? g.lineTo(a,b) : g.moveTo(a,b)); g.stroke(); } } }
function arbreMort(g, x, y, col = "#1c1030"){ ombreSol(g, x, y + 2, 16, 5); g.fillStyle = col; g.fillRect(x - 3, y - 24, 6, 26); g.fillRect(x - 13, y - 32, 3, 14); g.fillRect(x - 13, y - 20, 11, 3); g.fillRect(x + 9, y - 36, 3, 16); g.fillRect(x + 2, y - 24, 11, 3); g.fillRect(x - 8, y - 42, 3, 14); g.fillRect(x - 6, y - 32, 9, 3); g.fillRect(x + 6, y - 44, 3, 10); }

/* ---------- volcan (vue de loin à vue de près) ---------- */
function volcan(g, n){   // n : 0 lointain brumeux … 3 la bouche
  const s = [.55, .7, .9, 1.15][n], bx = 640, by = [46, 54, 62, 74][n];
  g.save(); g.translate(bx, by); g.scale(s, s);
  const pente = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.closePath(); g.fill(); };
  const col = ["#4a4a72", "#403060", "#34224e", "#2c1a40"][n];
  pente([[-190,0],[-120,-34],[-70,-52],[70,-52],[125,-34],[190,0]], col); pente([[-120,-34],[-70,-52],[-40,-40],[-90,-8],[-140,-8]], "rgba(255,255,255,.07)");
  g.fillStyle = "#e0743a"; g.beginPath(); g.ellipse(0, -52, 62, 12, 0, 0, 7); g.fill(); g.fillStyle = "#ffd36a"; g.beginPath(); g.ellipse(-3, -53, 28, 5, 0, 0, 7); g.fill();
  if (n >= 1){ g.strokeStyle = "#ff7a2a"; g.lineWidth = 3; g.lineCap = "round"; [[-30,-48,-52,-30,-70,-8],[30,-48,55,-26,66,-4]].forEach(([a,b,c,d,e2,f]) => { g.beginPath(); g.moveTo(a,b); g.lineTo(c,d); g.lineTo(e2,f); g.stroke(); }); }
  g.restore();
  g.fillStyle = "rgba(210,200,230,.40)"; for (let i = 0; i < 5; i++){ g.beginPath(); g.arc(bx + Math.sin(i)*12*s, by - 56*s - i*8, (12 + i*3)*s, 0, 7); g.fill(); }
}
function bouche(g, rivieres){   // cratère et rivières de lave de la dernière zone
  const croute = "#3a1a26", lave = "#ff7a2a", lave2 = "#ffd36a", dy = 14; g.save(); g.translate(0, dy); g.lineCap = "round"; g.lineJoin = "round";
  const onde = (x0, y0, pts) => { const out = []; let px = x0, py = y0; pts.forEach(([x,y]) => { for (let i = 1; i <= 8; i++){ const u = i/8; out.push([px + (x - px)*u + Math.sin(u*Math.PI*3 + x*.07)*7, py + (y - py)*u + Math.cos(u*Math.PI*2 + y*.05)*3]); } px = x; py = y; }); return out; };
  const coulees = rivieres ? [[610,40,[[560,70],[520,108],[470,150],[420,196],[380,230]]],[640,42,[[670,80],[690,130],[690,180],[640,226],[600,262]]],[590,38,[[560,70],[580,120],[540,170],[500,214],[470,260]]]] : [[610,44,[[560,64],[520,92],[470,104]]],[640,46,[[670,70],[690,100],[730,120]]]];
  coulees.forEach(([x0,y0,pts0]) => { const pts = onde(x0, y0, pts0); [[croute,12],[lave,7],[lave2,3]].forEach(([col,wd]) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, y0); pts.forEach(([x,y]) => g.lineTo(x,y)); g.stroke(); });
    const [lx, ly] = pts0[pts0.length - 1]; g.fillStyle = croute; g.beginPath(); g.ellipse(lx, ly, 22, 11, 0, 0, 7); g.fill(); g.fillStyle = lave; g.beginPath(); g.ellipse(lx, ly, 15, 7, 0, 0, 7); g.fill(); g.fillStyle = lave2; g.beginPath(); g.ellipse(lx - 2, ly - 1, 6, 3, 0, 0, 7); g.fill(); });
  g.fillStyle = croute; g.beginPath(); g.ellipse(615, 34, 70, 18, 0, 0, 7); g.fill(); g.fillStyle = lave; g.beginPath(); g.ellipse(615, 35, 60, 13, 0, 0, 7); g.fill(); g.fillStyle = lave2; g.beginPath(); g.ellipse(612, 34, 32, 7, 0, 0, 7); g.fill(); g.restore();
}

/* ---------- la Muraille de chaque cercle ---------- */
function palissade(g, pierre){
  for (let y = 34; y < 302; y += 24) for (let x = 6; x < 46; x += 10){ g.fillStyle = hach(x, y) < .5 ? "#6b4a2e" : "#5a3c26"; g.fillRect(x, y, 9, 23); g.fillStyle = "#3a2618"; g.fillRect(x + 9, y, 1, 23); }
  g.fillStyle = "#3a2618"; g.fillRect(0, 34, 6, 268); g.fillStyle = "#7a5636"; g.fillRect(0, 34, 3, 268);
  for (let y = 90; y < 250; y += 14){ ombreSol(g, 66, y + 8, 8, 3); g.fillStyle = "#4a3220"; g.fillRect(46, y, 14, 12); g.fillStyle = "#7a5636"; g.fillRect(46, y, 14, 3); g.fillStyle = "#c8b890"; g.fillRect(52, y - 4, 2, 5); }
  const tour = y => { ombreSol(g, 78, y + 34, 16, 8);
    if (pierre){ for (let k = 0; k < 2; k++) for (let x = 0; x < 64; x += 32) g.drawImage(AT.f, ATLAS.dalle0[0], ATLAS.dalle0[1], 32, 32, x, y + 34 + k*0, 32, 22); }
    g.fillStyle = "#5a3c26"; g.fillRect(0, y, 64, 34); g.fillStyle = "#6b4a2e"; for (let x = 0; x < 64; x += 8) g.fillRect(x, y, 7, 34); g.fillStyle = "#3a2618"; g.fillRect(0, y + 17, 64, 2);
    if (pierre){ const c = couleurMoy("f", "dalle0"); g.fillStyle = teinteCss(c, 1.1); g.fillRect(0, y + 34, 64, 18); g.fillStyle = teinteCss(c, .6); for (let x = 0; x < 64; x += 14) g.fillRect(x, y + 34, 1, 18); }
    else { g.fillStyle = "#3a2618"; g.fillRect(0, y + 34, 64, 18); g.fillStyle = "#4a3220"; for (let x = 0; x < 64; x += 8) g.fillRect(x, y + 34, 7, 18); }
    g.fillStyle = "#2a1a10"; g.fillRect(28, y + 40, 6, 10); };
  tour(34); tour(246);
  for (let i = 0; i < 6; i++){ g.fillStyle = i % 2 ? "#5a3c26" : "#6b4a2e"; g.fillRect(46, 150 + i*8, 26 - i*2, 7); }
}
function rempart(g, v, o){   // o : {ruine, tours}
  const c = couleurMoy(v, "dalle0"), clair = teinteCss(c, 1.55), dessus = teinteCss(c, 1.2), face = teinteCss(c, .62), sombre = teinteCss(c, .34);
  const ombre = g.createLinearGradient(80, 0, 112, 0); ombre.addColorStop(0, "rgba(0,0,0,.55)"); ombre.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = ombre; g.fillRect(80, 34, 32, 270);
  g.save(); g.beginPath(); g.rect(0, 34, 56, 268); g.clip(); g.fillStyle = sombre; g.fillRect(0, 34, 56, 268);
  for (let ty = 0; ty < 6; ty++) for (let tx = 0; tx < 2; tx++) spr(g, "dalle" + Math.floor(hach(tx, ty + 5)*4), v, tx*T - 4, 34 + ty*T - 4);
  g.fillStyle = "rgba(0,0,0,.42)"; g.fillRect(0, 34, 56, 268); g.restore();
  g.fillStyle = clair; g.fillRect(0, 34, 4, 268);
  g.fillStyle = sombre; g.fillRect(52, 34, 6, 268);
  for (let y = 38; y < 300; y += 22){ const casse = o.ruine && hach(y, 7) < .45, h = casse ? 8 : 18; ombreSol(g, 76, y + 12, 8, 7);
    g.fillStyle = face; g.fillRect(56, y, 20, h); g.fillStyle = clair; g.fillRect(56, y, 20, 4); g.fillStyle = dessus; g.fillRect(56, y + 4, 3, h - 4); g.fillStyle = sombre; g.fillRect(56, y + h, 20, 3); }
  const tour = y => { ombreSol(g, 86, y + 44, 20, 12); g.fillStyle = sombre; g.fillRect(0, y - 8, 84, 62);
    g.save(); g.beginPath(); g.rect(0, y - 4, 80, 38); g.clip(); for (let tx = 0; tx < 2; tx++) spr(g, "dalle" + (tx + 1), v, tx*T - 2, y - 8); g.restore();
    g.fillStyle = clair; for (let x = 2; x < 80; x += 20) g.fillRect(x, y - 10, 15, 9); g.fillStyle = face; for (let x = 2; x < 80; x += 20) g.fillRect(x, y - 1, 15, 4);
    g.drawImage(AT[v], ATLAS.briques[0], ATLAS.briques[1] + 4, 128, 56, 0, y + 33, 84, 22); g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, y + 46, 84, 9);
    g.fillStyle = "#07040c"; g.fillRect(32, y + 38, 7, 12); g.fillRect(56, y + 38, 7, 12); };
  if (o.tours){ tour(34); tour(246); }
  for (let i = 0; i < 6; i++){ g.fillStyle = i % 2 ? face : dessus; g.fillRect(76, 150 + i*8, 26 - i*3, 7); }
  if (o.ruine){ [[64,266,"roc3"],[50,76,"roc6"],[80,196,"roc7"]].forEach(([x,y,n]) => pose(g, n, v, x, y, 1.3)); }
}
function murDe(g, i, v){ if (i === 0) palissade(g, false); else if (i === 1) palissade(g, true); else rempart(g, v, {ruine: i === 2, tours: i !== 2}); }

/* ---------- les sept décors ---------- */
const CONF = [
  {nom:"LA LISIÈRE",   v:"v", teinte:"rgba(30,34,80,.28)",  vol:0, brume:"#dce8e0", braise:"#d8e8a0", feux:1},
  {nom:"LA FORÊT",     v:"f", teinte:"rgba(10,30,50,.40)",  vol:0, brume:"#c8dcd4", braise:"#b8e8a0", feux:1},
  {nom:"LES RUINES",   v:"f", teinte:"rgba(30,30,70,.34)",  vol:1, brume:"#d0d8e0", braise:"#e8d8a0", feux:1},
  {nom:"LA CEINTURE DE PIERRE", v:"c", teinte:"rgba(30,20,60,.26)", vol:1, brume:"#d8d0e0", braise:"#ffc88a", feux:1},
  {nom:"LES LANDES BRÛLÉES", v:"l", teinte:"rgba(70,20,10,.34)", vol:2, brume:"#d8b8a0", braise:"#ff9a5a", feux:0},
  {nom:"LES CENDRES",  v:"c", teinte:"rgba(60,20,40,.32)",  vol:2, brume:"#c8b8c0", braise:"#ff8a4a", feux:0},
  {nom:"LA BOUCHE",    v:"b", teinte:"rgba(90,10,20,.30)",  vol:3, brume:"#d8a8a8", braise:"#ffae6a", feux:0}];
function decor(i){
  const c = calque(W*K, H*K), g = c.getContext("2d"); g.scale(K, K); g.imageSmoothingEnabled = false; const R = rng(40 + i*7), v = CONF[i].v; const objets = [];
  const cible = (n, x, y, e = E) => objets.push({n, x, y, e}); const arbre = (n, x, y, e = 1.15, vv = v) => objets.push({n, x, y, e, a: 1, v: vv});
  if (i === 0 || i === 1){
    herbe(g, v, i === 0 ? .18 : .08); chemin(g, "t", x => 176 + Math.sin(x*.011)*16);
    g.fillStyle = "rgba(0,0,0,.14)"; for (let k = 0; k < 50; k++) g.fillRect(70 + R()*(W - 80), 40 + R()*260, 4, 2);
  } else if (i === 2){
    herbe(g, "f", .06); for (let k = 0; k < 5; k++){ const cx = 3 + Math.floor(R()*9), cy = Math.floor(R()*4) + 1; dalles(g, "f", cx, cx + 1 + Math.floor(R()*3), cy, cy + 1 + Math.floor(R()*2)); } for (let tx = 1; tx < 15; tx++) spr(g, "dalle" + Math.floor(hach(tx, 3)*4), "f", tx*T, Y0 + 3*T);
  } else if (i === 3){
    dalles(g, "c"); for (let tx = 1; tx < 15; tx++) for (let k = 2; k < 4; k++) spr(g, "dalle" + Math.floor(hach(tx, k)*4), "v", tx*T, Y0 + k*T);
    g.fillStyle = "rgba(0,0,0,.2)"; for (let x = 0; x < W; x += T) g.fillRect(x, 0, 1, H); for (let y = Y0; y < H; y += T) g.fillRect(0, y, W, 1);
  } else if (i === 4){
    herbe(g, "l", .22); veines(g, R, "#ff7a2a", 10, true); chemin(g, "t", x => 178 + Math.sin(x*.012)*14, 1);
  } else if (i === 5){
    herbe(g, "c", .22); veines(g, R, "#ff7a2a", 14, true);
  } else {
    herbe(g, "b", .18); veines(g, R, "#ff7a2a", 16, true);
  }
  if (CONF[i].vol >= 0) volcan(g, CONF[i].vol);
  if (i === 6) bouche(g, true); else if (i === 5){ bouche(g, false); }
  // décor posé selon le cercle
  if (i === 0){
    [["arbre0",130,92],["arbre2",250,78],["arbre1",360,92],["arbre0",470,70],["arbre2",560,100],["arbre1",690,92]].forEach(a => arbre(a[0], a[1], a[2]));
    [["buisson2",170,124],["buisson3",300,118],["buisson1",420,118],["buisson4",520,124],["buisson0",610,128]].forEach(([n,x,y]) => cible(n, x, y, 1.5));
    [["roc3",250,320],["roc4",520,318],["roc2",690,300]].forEach(([n,x,y]) => cible(n, x, y, 1.5)); cible("buisson5", 150, 336, 1.5); cible("buisson3", 640, 340, 1.5);
    for (let k = 0; k < 14; k++) cible("herbette" + (k % 12), 90 + R()*620, 130 + R()*170, 1.5);
  } else if (i === 1){
    [["arbre0",110,86],["arbre1",190,106],["arbre2",270,80],["arbre0",350,100],["arbre1",430,82],["arbre2",510,104],["arbre0",590,84],["arbre1",670,100],["arbre2",730,80],["arbre1",230,330],["arbre0",470,336],["arbre2",660,330]].forEach(a => arbre(a[0], a[1], a[2], 1.15, "f"));
    [["buisson3",150,128],["buisson2",330,124],["buisson4",560,130],["buisson1",700,126],["gros",420,320],["roc3",300,320],["roc7",620,310]].forEach(([n,x,y]) => cible(n, x, y, 1.5));
  } else if (i === 2){
    [["mur3",300,100],["mur4",520,96]].forEach(([n,x,y]) => cible(n, x, y, 1.1)); cible("fontaine", 420, 330, 1.2);
    [["statue",250,128,1.35],["stele0",350,118,1.5],["tombe",470,126,1.5],["croix",560,126,1.5],["pilier",640,120,1.5],["piedestal",700,124,1.4],["pierre",190,126,1.5],["banc",420,106,1.2],["roc6",320,318,1.6],["roc8",640,322,1.5],["buisson4",160,336,1.5],["buisson3",700,334,1.5]].forEach(([n,x,y,e]) => cible(n, x, y, e));
    [["arbre1",130,86],["arbre0",740,90]].forEach(a => arbre(a[0], a[1], a[2], 1.15, "f"));
  } else if (i === 3){
    [["statue",250,126,1.35],["statue",460,126,1.35],["piedestal",350,122,1.3],["caisse",560,118,1.4],["tonneau",600,118,1.4],["tonneau",640,124,1.4],["pot0",690,120,1.4],["coffre",520,120,1.3],["autel",390,330,1.3],["banc",230,330,1.2],["caisse",630,330,1.4],["pot1",580,330,1.4]].forEach(([n,x,y,e]) => cible(n, x, y, e));
  } else if (i === 4){
    [["arbre0",150,90],["arbre2",330,84],["arbre1",460,100]].forEach(a => arbre(a[0], a[1], a[2], 1.15, "c")); [[260,106],[400,96],[560,110],[680,104]].forEach(([x,y]) => objets.push({mort: 1, x, y}));
    [["roc4",230,320],["roc2",350,312],["roc7",520,322],["gros",640,318],["pilier",300,122],["croix",600,126],["stele1",720,122],["roc6",460,330]].forEach(([n,x,y]) => cible(n, x, y, 1.5));
  } else if (i === 5){
    [["gros",200,318],["roc4",330,312],["roc3",480,322],["roc8",590,312],["gros",700,330],["roc2",150,330],["pilier",280,122],["stele0",400,120],["pierre",150,124],["roc7",540,124]].forEach(([n,x,y]) => cible(n, x, y, 1.6)); [[200,100],[360,96]].forEach(([x,y]) => objets.push({mort: 1, x, y}));
  } else {
    [["gros",190,326],["roc4",300,320],["gros",430,330],["roc3",560,322],["roc8",700,330],["pilier",260,124],["stele1",370,120],["roc2",150,128]].forEach(([n,x,y]) => cible(n, x, y, 1.6)); [[220,104]].forEach(([x,y]) => objets.push({mort: 1, x, y}));
  }
  murDe(g, i, v === "v" ? "c" : v === "f" ? "f" : v === "l" ? "l" : v);
  objets.sort((a, b) => a.y - b.y).forEach(o => { if (o.mort) arbreMort(g, o.x, o.y, i === 6 ? "#2a0c14" : "#1a1018"); else if (o.a){ const r = ATLAS[o.n]; ombreSol(g, o.x, o.y + 2, r[2]*o.e*.22, 7); spr(g, o.n, o.v, o.x - r[2]*o.e/2, o.y - r[3]*o.e, o.e); } else pose(g, o.n, v === "v" ? "v" : v === "f" ? "f" : v, o.x, o.y, o.e); });
  return c;
}
let FONDS = [];

/* ---------- animations par-dessus ---------- */
function flamme(g, x, y, t, s = 1){ [["#ff5a1a",1,9],["#ffa535",.75,6],["#fff0a0",.45,3.5]].forEach(([col,k,w],j) => { const h = (20 + 6*Math.sin(t*14 + j*2))*s*k, ww = w*s, dx = Math.sin(t*10 + j)*1.6*s; g.fillStyle = col; g.beginPath(); g.moveTo(x - ww, y); g.bezierCurveTo(x - ww*1.2, y - h*.5, x - ww*.3 + dx, y - h*.7, x + dx, y - h); g.bezierCurveTo(x + ww*.3 + dx, y - h*.7, x + ww*1.2, y - h*.5, x + ww, y); g.closePath(); g.fill(); }); }
/* torches (16x20) et feux de camp (48x48) d'Idylwild, 4 images animées */
function torche(g, x, y, t, amb){ const k = Math.floor(t*7) % 4, e = 3.4; ombreSol(g, x, y + 1, 12, 4); g.drawImage(imF, (amb ? 64 : 0) + k*16, 0, 16, 20, Math.round(x - 8*e), Math.round(y - 20*e + 4), 16*e, 20*e); }
function feuCamp(g, x, y, t){ const k = Math.floor(t*7) % 4, e = 1.7; g.drawImage(imF, k*48, 40, 48, 48, Math.round(x - 24*e), Math.round(y - 36*e), 48*e, 48*e); }
function animer(g, n, t){
  const cf = CONF[n], f = .8 + .2*Math.sin(t*9) + .06*Math.sin(t*23);
  const lum = [[92,112],[92,232]].concat(cf.feux ? [[745,130],[745,250]] : []);
  g.save(); g.globalCompositeOperation = "lighter";
  lum.forEach(([x,y]) => { const r = (x > 400 ? 70 : 95)*f; const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, "rgba(255,170,70,.26)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(x - 110, y - 110, 220, 220); });
  if (n >= 2){ const a = n === 6 ? .42 : n === 5 ? .30 : n === 4 ? .18 : .1; const gr = g.createRadialGradient(630, 60, 4, 630, 60, 300); gr.addColorStop(0, `rgba(255,130,50,${a + .08*Math.sin(t*1.7)})`); gr.addColorStop(1, "rgba(255,110,40,0)"); g.fillStyle = gr; g.fillRect(280, 0, 480, 360); }
  if (n === 6) [[380,260],[470,300],[600,282]].forEach(([x,y],i) => { const gr = g.createRadialGradient(x, y, 2, x, y, 60); gr.addColorStop(0, `rgba(255,140,60,${.35 + .12*Math.sin(t*2 + i)})`); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(x - 60, y - 60, 120, 120); });
  g.restore();
  lum.forEach(([x,y]) => { if (x < 400) torche(g, x, y + 24, t + x*.01, n >= 4); else feuCamp(g, x, y + 22, t + y*.01); });
  for (let i = 0; i < 40; i++){ const s = i*13.7, x = (s*37 + t*(12 + i%5*5)) % (W + 40) - 20, y = H - ((s*17 + t*(26 + i%7*9)) % (H + 20)); g.globalAlpha = .25 + .45*((i*7)%5)/5; g.fillStyle = cf.braise; g.fillRect(Math.round(x/2)*2, Math.round(y/2)*2, 2, 2); } g.globalAlpha = 1;
  for (let k = 0; k < 3; k++){ const y = 150 + k*60, o = (t*(14 + k*7)) % 400; g.save(); g.globalAlpha = n === 1 ? .16 : .09; g.fillStyle = cf.brume; for (let i = -1; i < 4; i++){ g.beginPath(); g.ellipse(i*300 + o, y, 170, 14 + k*3, 0, 0, 7); g.fill(); } g.restore(); }
}


const cache = [];
window.Bannis.Decor = {
  nb: CONF.length,
  pret: () => chargees >= VAR.length + 1,
  conf: i => CONF[i],
  fond: i => cache[i] || (cache[i] = decor(i)),
  animer: (g, i, t) => animer(g, i, t)
};
})();
