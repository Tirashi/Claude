/* Piano Hero (lot 6) : les notes tombent, on les joue sur 8 touches (do à do). Mélodies du domaine public. */
(function(){
"use strict";
var NM = ["do","ré","mi","fa","sol","la","si","do"], SEMI = [0,2,4,5,7,9,11,12];
var COLS = ["#ff7a59","#ffb703","#e6c000","#4cc9a4","#2fb7c9","#8d6bff","#c06bff","#ff6bb5"];
// [colonne, début en temps, durée en temps]
function suite(l, d0){ var t = 0; return l.map(function(e){ var n = [e[0], t, e[1]]; t += e[1]; return n; }); }
// Au clair de la lune en entier (A A B A). Les notes graves de B tiennent sur les 8 colonnes : la tonique est sur « fa ».
var AU_A = [[3,1],[3,1],[3,1],[4,1],[5,2],[4,2],[3,1],[5,1],[4,1],[4,1],[3,4]];
var AU_B = [[4,1],[4,1],[4,1],[4,1],[1,2],[1,2],[4,1],[3,1],[2,1],[1,1],[0,4]];
var AU_CLAIR = AU_A.concat(AU_A, AU_B, AU_A);
// Ode à la joie en entier (A A' pont A A')
var ODE_A = [[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[2,1.5],[1,.5],[1,2]];
var ODE_A2 = [[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[1,1.5],[0,.5],[0,2]];
var ODE_PONT = [[1,1],[1,1],[2,1],[0,1],[1,1],[2,.5],[3,.5],[2,1],[0,1],[1,1],[2,.5],[3,.5],[2,1],[1,1],[0,1],[1,1],[4,2]];
var CH = {
  clair: {n: "Au clair de la lune", bpm: 100, notes: suite(AU_CLAIR)},
  frere: {n: "Frère Jacques", bpm: 112, notes: suite([[0,1],[1,1],[2,1],[0,1],[0,1],[1,1],[2,1],[0,1],[2,1],[3,1],[4,2],[2,1],[3,1],[4,2],[4,.5],[5,.5],[4,.5],[3,.5],[2,1],[0,1],[4,.5],[5,.5],[4,.5],[3,.5],[2,1],[0,1],[0,1],[4,1],[0,2],[0,1],[4,1],[0,2]])},
  ode: {n: "Ode à la joie", bpm: 108, notes: suite(ODE_A.concat(ODE_A2, ODE_PONT, ODE_A, ODE_A2))},
  maman: {n: "Ah ! vous dirai-je maman", bpm: 104, notes: suite([[0,1],[0,1],[4,1],[4,1],[5,1],[5,1],[4,2],[3,1],[3,1],[2,1],[2,1],[1,1],[1,1],[0,2],[4,1],[4,1],[3,1],[3,1],[2,1],[2,1],[1,2],[4,1],[4,1],[3,1],[3,1],[2,1],[2,1],[1,2],[0,1],[0,1],[4,1],[4,1],[5,1],[5,1],[4,2],[3,1],[3,1],[2,1],[2,1],[1,1],[1,1],[0,2]])},
  vent: {n: "Vive le vent", bpm: 116, notes: suite([[2,1],[2,1],[2,2],[2,1],[2,1],[2,2],[2,1],[4,1],[0,1.5],[1,.5],[2,4],[3,1],[3,1],[3,1],[3,1],[3,1],[2,1],[2,1],[2,.5],[2,.5],[2,1],[1,1],[1,1],[2,1],[1,2],[4,2]])}
};
var ORDRE = ["clair","frere","ode","maman","vent"];
function $(id){ return document.getElementById(id); }
var el = {hero: $("hero"), cv: $("hcv"), keys: $("hkeys"), liste: $("hliste"), sc: $("hsc"), co: $("hco"), st: $("hst"), fb: $("hfb"), end: $("hend"), endt: $("hendt"), go: $("hgo"), demo: $("hdemo"),
  menu: $("hmenu"), jeu: $("hjeu"), titre: $("htitre"), x: $("hx")};
var cx = el.cv.getContext("2d"), cur = "clair", lent = true, run = null, raf = 0, rec = {}, parts = [], banniere = null, dernier = 0;
try { rec = JSON.parse(localStorage.getItem("musique.hero") || "{}") || {}; } catch(e){ rec = {}; }
function css(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function vitesse(){ return lent ? 150 : 230; }   // px par seconde
function etoiles(n){ return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }

// ---------- menus : son, vitesse, liste des airs ----------
var SONS = [["8bit","8 bits"],["doux","Doux"],["piano","Piano"]];
function puces(box, liste, actif, choisir){ box.innerHTML = "";
  liste.forEach(function(o){ var b = document.createElement("button"); b.type = "button"; b.className = "btn" + (actif() == o[0] ? " on" : ""); b.textContent = o[1];
    b.addEventListener("click", function(){ choisir(o[0]); majMenus(); }); box.appendChild(b); }); }
function majMenus(){
  [$("hson"), $("hson2")].forEach(function(b){ puces(b, SONS.map(function(s){ return [s[0], "🎹 " + s[1]]; }), function(){ return window.Musique.timbre(); }, function(v){ window.Musique.timbre(v); window.Musique.note(4, .4); }); });
  puces($("hvit"), [["lent","🐢 Lent"],["normal","🐇 Normal"]], function(){ return lent ? "lent" : "normal"; }, function(v){ lent = v == "lent"; });
  el.liste.innerHTML = "";
  ORDRE.forEach(function(k){ var c = CH[k], b = document.createElement("button"); b.type = "button"; b.className = "carte";
    var n = c.notes.length, niv = n <= 32 ? "Facile" : n <= 45 ? "Moyen" : "Long";
    b.innerHTML = '<span class="ico">🎵</span><span class="tt">' + c.n + '<small>' + niv + ' · ' + n + ' notes</small></span><span class="et">' + etoiles(rec[k] || 0) + '</span>';
    b.addEventListener("click", function(){ cur = k; versJeu(); }); el.liste.appendChild(b); }); }
function versMenu(){ arreter(); el.jeu.hidden = true; el.menu.hidden = false; el.titre.textContent = "Piano Hero"; el.x.textContent = "◀ Atelier"; majMenus(); }
function versJeu(){ arreter(); el.menu.hidden = true; el.jeu.hidden = false; el.end.hidden = true; el.titre.textContent = CH[cur].n; el.x.textContent = "◀ Airs"; majMenus(); dessiner(-2, 0); }
function ouvrir(){ el.hero.hidden = false; document.body.style.overflow = "hidden"; versMenu(); }
function fermer(){ arreter(); el.hero.hidden = true; document.body.style.overflow = ""; }

// ---------- touches (souris, doigt, clavier d'ordinateur : A S D F G H J K) ----------
var CODES = ["KeyA","KeyS","KeyD","KeyF","KeyG","KeyH","KeyJ","KeyK"];
function lib(c){ return window.Musique.lib ? window.Musique.lib(c) : c.replace("Key", ""); }
window.addEventListener("musique-etiquettes", function(){ [].forEach.call(el.keys.children, function(b, i){ var k = b.querySelector(".kb"); if (k) k.textContent = lib(CODES[i]); }); });
for (var i = 0; i < 8; i++) (function(i){
  var b = document.createElement("button"); b.className = "key"; b.type = "button"; b.textContent = NM[i]; b.style.setProperty("--k", COLS[i]);
  var kb = document.createElement("small"); kb.className = "kb"; kb.textContent = lib(CODES[i]); b.appendChild(kb);
  b.addEventListener("pointerdown", function(e){ e.preventDefault(); b.classList.add("p"); appui(i); });
  ["pointerup","pointerleave","pointercancel"].forEach(function(ev){ b.addEventListener(ev, function(){ b.classList.remove("p"); relache(i); }); });
  el.keys.appendChild(b); })(i);

function afficher(t, bon){ el.fb.textContent = t; el.fb.style.color = bon ? css("--onring") : "#ff5d73"; el.fb.classList.add("on"); clearTimeout(afficher.t); afficher.t = setTimeout(function(){ el.fb.classList.remove("on"); }, 420); }
function etoilesRun(){ var pc = run && run.total ? run.touches / run.total : 0; return pc >= .95 ? 3 : pc >= .75 ? 2 : pc >= .5 ? 1 : 0; }
function maj(){ el.sc.textContent = run ? run.pts : 0; el.co.textContent = run ? run.combo : 0; el.st.textContent = etoiles(etoilesRun()); }

function lancer(auto){
  arreter(); var ch = CH[cur], k = (lent ? .7 : 1) * ch.bpm / 60;   // temps par seconde
  run = {auto: !!auto, t0: performance.now(), lead: 2.2, pts: 0, combo: 0, parfaits: 0, touches: 0, total: ch.notes.length, fin: 0, bas: {},
    notes: ch.notes.map(function(n){ return {l: n[0], t: n[1] / k, d: n[2] / k, long: n[2] >= 1.5, etat: 0, tenue: true, paye: false, flash: 0}; })};
  var last = run.notes[run.notes.length - 1]; run.fin = last.t + last.d + 1;
  parts = []; banniere = null; dernier = performance.now();
  el.end.hidden = true; el.go.textContent = "■ Arrêter"; maj(); boucle(); }
function arreter(){ run = null; cancelAnimationFrame(raf); if (el.go) el.go.textContent = "▶ Jouer"; maj(); }
function temps(){ return (performance.now() - run.t0) / 1000 - run.lead; }

// ---------- effets ----------
function eclats(l, n, couleur, fort){ var W = el.cv.clientWidth, H = el.cv.clientHeight, x = (l + .5) * W / 8, y = H - 14;
  for (var i = 0; i < n; i++){ var a = -Math.PI / 2 + (Math.random() - .5) * (fort ? 3.2 : 2), v = (fort ? 160 : 90) + Math.random() * (fort ? 220 : 120);
    parts.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: .5 + Math.random() * .5, max: 1, c: couleur, r: 2 + Math.random() * (fort ? 4 : 3)}); }
  parts.push({anneau: true, x: x, y: y, vie: .35, max: .35, c: couleur}); }
function fete(serie){
  var W = el.cv.clientWidth, H = el.cv.clientHeight;
  for (var i = 0; i < 40 + Math.min(serie, 30) * 2; i++) parts.push({x: Math.random() * W, y: H * .15 + Math.random() * 30, vx: (Math.random() - .5) * 120, vy: 40 + Math.random() * 160, g: 220, vie: 1 + Math.random() * .8, max: 1.8, c: COLS[i % 8], r: 3 + Math.random() * 3, carre: true});
  banniere = {txt: serie >= 20 ? "SÉRIE LÉGENDAIRE !" : serie >= 10 ? "SUPER SÉRIE ×" + serie : "SÉRIE ×" + serie, t: performance.now()}; }

function appui(l){
  window.Musique.note(SEMI[l], .45);
  if (!run || run.auto) return;
  var t = temps(), meilleur = null, mg = .3;
  run.notes.forEach(function(n){ if (n.l != l || n.etat) return; var e = Math.abs(n.t - t); if (e < mg){ mg = e; meilleur = n; } });
  if (!meilleur){ run.combo = 0; run.parfaits = 0; afficher("Raté", false); maj(); return; }
  var par = mg < .11;
  meilleur.etat = par ? 2 : 1; meilleur.flash = performance.now(); run.bas[l] = meilleur; run.touches++; run.combo++;
  run.parfaits = par ? run.parfaits + 1 : 0;
  run.pts += Math.round((par ? 100 : 60) * (1 + Math.min(run.combo, 20) / 20));
  window.Musique.note(SEMI[l], Math.max(meilleur.d, .3));   // la note dure autant que la tuile
  eclats(l, par ? 14 : 6, COLS[l], par); afficher(par ? "Parfait !" : "Bien", true);
  if (par && run.parfaits >= 5 && run.parfaits % 5 == 0) fete(run.parfaits);
  maj(); }
function relache(l){ if (!run || run.auto) return; var n = run.bas[l]; if (n && !n.paye && temps() < n.t + n.d * .8) n.tenue = false; run.bas[l] = null; }

function boucle(){ if (!run) return; var t = temps();
  run.notes.forEach(function(n){
    if (run.auto && !n.etat && t >= n.t){ n.etat = 2; n.flash = performance.now(); window.Musique.note(SEMI[n.l], Math.max(n.d, .3)); eclats(n.l, 8, COLS[n.l], false);
      var b = el.keys.children[n.l]; b.classList.add("p"); setTimeout(function(){ b.classList.remove("p"); }, Math.min(n.d * 1000, 400)); }
    else if (!run.auto && !n.etat && t > n.t + .3){ n.etat = -1; run.combo = 0; run.parfaits = 0; afficher("Raté", false); maj(); }
    if (!run.auto && n.etat > 0 && n.long && !n.paye && t >= n.t + n.d){ n.paye = true; if (n.tenue){ run.pts += 50; afficher("Tenue ! +50", true); maj(); } } });
  dessiner(t, 1);
  if (t > run.fin) return fin();
  raf = requestAnimationFrame(boucle); }

function fin(){
  var r = run, e = etoilesRun(); arreter(); el.end.hidden = false;
  if (r.auto) el.endt.textContent = "Voilà comment ça se joue. À toi !";
  else { el.endt.textContent = "Score " + r.pts + " · " + r.touches + " / " + r.total + " notes · " + etoiles(e);
    if (e > (rec[cur] || 0)){ rec[cur] = e; try { localStorage.setItem("musique.hero", JSON.stringify(rec)); } catch(x){} }
    if (e == 3) fete(r.parfaits || 10); } }

// ---------- dessin ----------
function tuile(x, y0, ww, h, l, bg, lum){
  cx.fillStyle = COLS[l]; cx.beginPath(); cx.roundRect ? cx.roundRect(x, y0, ww, h, 9) : cx.rect(x, y0, ww, h); cx.fill();
  cx.lineWidth = 2; cx.strokeStyle = bg; cx.stroke();
  if (lum > 0){ cx.fillStyle = "rgba(255,255,255," + (.7 * lum) + ")"; cx.beginPath(); cx.roundRect ? cx.roundRect(x, y0, ww, h, 9) : cx.rect(x, y0, ww, h); cx.fill(); }
  cx.fillStyle = "rgba(255,255,255,.45)"; cx.beginPath(); cx.roundRect ? cx.roundRect(x + 4, y0 + 3, ww - 8, 5, 3) : cx.rect(x + 4, y0 + 3, ww - 8, 5); cx.fill();
  cx.fillStyle = "rgba(0,0,0,.3)"; cx.fillRect(x + 3, y0 + h - 4, ww - 6, 3);
  cx.fillStyle = "#fff"; cx.font = "700 12px sans-serif"; cx.textAlign = "center"; cx.fillText(NM[l], x + ww / 2, y0 + h - 9); }
function dessiner(t, anime){
  var dpr = window.devicePixelRatio || 1, W = el.cv.clientWidth, H = el.cv.clientHeight, now = performance.now(), dt = Math.min(.05, (now - dernier) / 1000); dernier = now;
  if (!W) return;
  if (el.cv.width != Math.round(W * dpr)){ el.cv.width = Math.round(W * dpr); el.cv.height = Math.round(H * dpr); }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  var bg = css("--bg"), ly = H - 14, w = W / 8, v = vitesse(), serie = run ? run.parfaits : 0;
  cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
  for (var i = 1; i < 8; i++){ cx.fillStyle = css("--padline"); cx.fillRect(i * w - .5, 0, 1, H); }
  if (serie >= 3){ var g = cx.createLinearGradient(0, ly - 120, 0, ly); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, css("--onring")); cx.globalAlpha = Math.min(.35, serie / 40); cx.fillStyle = g; cx.fillRect(0, ly - 120, W, 120); cx.globalAlpha = 1; }
  cx.fillStyle = css("--onring"); cx.fillRect(0, ly, W, 3 + Math.min(serie, 20) / 4);
  if (!run){ cx.fillStyle = css("--dim"); cx.font = "600 14px sans-serif"; cx.textAlign = "center"; cx.fillText("Touche ▶ Jouer", W / 2, H / 2); }
  else run.notes.forEach(function(n){
    var yb = ly - (n.t - t) * v, yt = yb - n.d * v, lum = 0, x = n.l * w + 4, ww = w - 8, GAP = 7;
    if (n.etat > 0){   // jouée : la tuile reste tant que la note dure, et se vide par le bas (tenue)
      if (t > n.t + n.d + .05) return;
      yb = Math.min(yb, ly); lum = Math.max(0, 1 - (now - n.flash) / 260);
      if (n.long && !n.tenue) cx.globalAlpha = .45; }
    else if (yb < 0 || yt > H) return;
    else if (n.etat < 0) cx.globalAlpha = .3;
    var h = yb - yt - GAP; if (n.etat <= 0 && h < 22) h = 22; if (h < 6){ cx.globalAlpha = 1; return; } var y0 = yb - GAP - h;
    if (n.etat > 0){   // petit rebond à l'appui et halo tant que la note est tenue
      var s = 1 + .08 * lum; cx.save(); cx.translate(x + ww / 2, y0 + h); cx.scale(s, 1); cx.translate(-(x + ww / 2), -(y0 + h));
      cx.shadowColor = COLS[n.l]; cx.shadowBlur = 16; tuile(x, y0, ww, h, n.l, bg, lum); cx.restore(); }
    else tuile(x, y0, ww, h, n.l, bg, 0);
    cx.globalAlpha = 1; });
  // éclats, confettis, anneaux
  for (var j = parts.length - 1; j >= 0; j--){ var p = parts[j]; p.vie -= dt; if (p.vie <= 0){ parts.splice(j, 1); continue; }
    var a = Math.max(0, p.vie / p.max);
    if (p.anneau){ cx.globalAlpha = a; cx.strokeStyle = p.c; cx.lineWidth = 3; cx.beginPath(); cx.arc(p.x, p.y, 8 + (1 - a) * 34, 0, 6.3); cx.stroke(); }
    else { p.vy += (p.g || 260) * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = a; cx.fillStyle = p.c;
      if (p.carre) cx.fillRect(p.x, p.y, p.r * 1.6, p.r); else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.3); cx.fill(); } }
    cx.globalAlpha = 1; }
  if (banniere){ var e = (now - banniere.t) / 1100; if (e >= 1) banniere = null; else {
    var sc = e < .15 ? .5 + e / .15 * .7 : 1.2 - Math.min(.2, (e - .15) * .5); cx.save(); cx.globalAlpha = e > .7 ? (1 - e) / .3 : 1; cx.translate(W / 2, H * .16); cx.scale(sc, sc);
    cx.font = "800 28px sans-serif"; cx.textAlign = "center"; cx.lineWidth = 6; cx.strokeStyle = bg; cx.strokeText(banniere.txt, 0, 0); cx.fillStyle = css("--onring"); cx.fillText(banniere.txt, 0, 0); cx.restore(); } }
  if (!run && (parts.length || banniere)) requestAnimationFrame(function(){ if (!run) dessiner(-2, 0); });
}

el.x.addEventListener("click", function(){ if (!el.jeu.hidden) versMenu(); else fermer(); });
el.go.addEventListener("click", function(){ if (run) arreter(); else lancer(false); });
el.demo.addEventListener("click", function(){ lancer(true); });
var presse = {};
document.addEventListener("keydown", function(e){
  if (el.hero.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code == "Escape"){ e.preventDefault(); el.x.click(); return; }
  if (el.jeu.hidden) return;
  if (e.code == "Space"){ e.preventDefault(); if (!e.repeat) el.go.click(); return; }
  var l = CODES.indexOf(e.code); if (l < 0 || e.repeat || presse[e.code]) return;
  e.preventDefault(); presse[e.code] = 1; var b = el.keys.children[l]; b.classList.add("p"); appui(l); });
document.addEventListener("keyup", function(e){ var l = CODES.indexOf(e.code); if (l < 0 || !presse[e.code]) return; delete presse[e.code]; el.keys.children[l].classList.remove("p"); relache(l); });
window.addEventListener("resize", function(){ if (!el.hero.hidden && !run && !el.jeu.hidden) dessiner(-2, 0); });
window.MusiqueHero = {CH: CH, ORDRE: ORDRE, ouvrir: ouvrir};
})();
