/* Piano Hero (lot 6) : les notes tombent, on les joue sur 8 touches (do à do). Mélodies du domaine public. */
(function(){
"use strict";
var NM = ["do","ré","mi","fa","sol","la","si","do"], SEMI = [0,2,4,5,7,9,11,12];
var COLS = ["#ff7a59","#ffb703","#e6c000","#4cc9a4","#2fb7c9","#8d6bff","#c06bff","#ff6bb5"];
// [colonne, début en temps, durée en temps]
function suite(l, d0){ var t = 0; return l.map(function(e){ var n = [e[0], t, e[1]]; t += e[1]; return n; }); }
var CH = {
  clair: {n: "Au clair de la lune", bpm: 100, notes: suite([[0,1],[0,1],[0,1],[1,1],[2,2],[1,2],[0,1],[2,1],[1,1],[1,1],[0,4]])},
  frere: {n: "Frère Jacques", bpm: 112, notes: suite([[0,1],[1,1],[2,1],[0,1],[0,1],[1,1],[2,1],[0,1],[2,1],[3,1],[4,2],[2,1],[3,1],[4,2],[4,.5],[5,.5],[4,.5],[3,.5],[2,1],[0,1],[4,.5],[5,.5],[4,.5],[3,.5],[2,1],[0,1],[0,1],[4,1],[0,2],[0,1],[4,1],[0,2]])},
  ode: {n: "Ode à la joie", bpm: 108, notes: suite([[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[2,1.5],[1,.5],[1,2],[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[1,1.5],[0,.5],[0,2]])},
  maman: {n: "Ah ! vous dirai-je maman", bpm: 104, notes: suite([[0,1],[0,1],[4,1],[4,1],[5,1],[5,1],[4,2],[3,1],[3,1],[2,1],[2,1],[1,1],[1,1],[0,2],[4,1],[4,1],[3,1],[3,1],[2,1],[2,1],[1,2],[4,1],[4,1],[3,1],[3,1],[2,1],[2,1],[1,2],[0,1],[0,1],[4,1],[4,1],[5,1],[5,1],[4,2],[3,1],[3,1],[2,1],[2,1],[1,1],[1,1],[0,2]])},
  vent: {n: "Vive le vent", bpm: 116, notes: suite([[2,1],[2,1],[2,2],[2,1],[2,1],[2,2],[2,1],[4,1],[0,1.5],[1,.5],[2,4],[3,1],[3,1],[3,1],[3,1],[3,1],[2,1],[2,1],[2,.5],[2,.5],[2,1],[1,1],[1,1],[2,1],[1,2],[4,2]])}
};
var ORDRE = ["clair","frere","ode","maman","vent"];
function $(id){ return document.getElementById(id); }
var el = {hero: $("hero"), cv: $("hcv"), keys: $("hkeys"), songs: $("hsongs"), sc: $("hsc"), co: $("hco"), st: $("hst"), fb: $("hfb"), end: $("hend"), endt: $("hendt"), go: $("hgo"), demo: $("hdemo"), vit: $("hvit")};
var cx = el.cv.getContext("2d"), cur = "clair", lent = true, run = null, raf = 0, rec = {};
try { rec = JSON.parse(localStorage.getItem("musique.hero") || "{}") || {}; } catch(e){ rec = {}; }
function css(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function vitesse(){ return lent ? 150 : 230; }   // px par seconde
function etoiles(n){ return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }

// touches
for (var i = 0; i < 8; i++) (function(i){
  var b = document.createElement("button"); b.className = "key"; b.type = "button"; b.textContent = NM[i]; b.style.setProperty("--k", COLS[i]);
  b.addEventListener("pointerdown", function(e){ e.preventDefault(); b.classList.add("p"); appui(i); });
  ["pointerup","pointerleave","pointercancel"].forEach(function(ev){ b.addEventListener(ev, function(){ b.classList.remove("p"); }); });
  el.keys.appendChild(b); })(i);
// morceaux
ORDRE.forEach(function(k){ var b = document.createElement("button"); b.className = "btn" + (k == cur ? " on" : ""); b.type = "button"; b.textContent = CH[k].n + (rec[k] ? " " + etoiles(rec[k]) : "");
  b.dataset.k = k; b.addEventListener("click", function(){ cur = k; majPuces(); arreter(); dessiner(-2); }); el.songs.appendChild(b); });
function majPuces(){ [].forEach.call(el.songs.children, function(b){ var k = b.dataset.k; b.classList.toggle("on", k == cur); b.textContent = CH[k].n + (rec[k] ? " " + etoiles(rec[k]) : ""); }); }

function afficher(t, bon){ el.fb.textContent = t; el.fb.style.color = bon ? css("--onring") : "#ff5d73"; el.fb.classList.add("on"); clearTimeout(afficher.t); afficher.t = setTimeout(function(){ el.fb.classList.remove("on"); }, 420); }
function maj(){ el.sc.textContent = run ? run.pts : 0; el.co.textContent = run ? run.combo : 0;
  var pc = run && run.total ? run.touches / run.total : 0; el.st.textContent = etoiles(pc >= .95 ? 3 : pc >= .75 ? 2 : pc >= .5 ? 1 : 0); }

function lancer(auto){
  arreter(); var ch = CH[cur], k = (lent ? .7 : 1) * ch.bpm / 60;   // temps par seconde
  window.Musique.song();   // s'assure que l'atelier est chargé
  run = {auto: !!auto, t0: performance.now(), lead: 2.2, pts: 0, combo: 0, touches: 0, total: ch.notes.length, fin: 0,
    notes: ch.notes.map(function(n){ return {l: n[0], t: n[1] / k, d: n[2] / k, etat: 0}; })};
  run.fin = run.notes[run.notes.length - 1].t + run.notes[run.notes.length - 1].d + 1;
  el.end.hidden = true; el.go.textContent = "■ Arrêter"; maj(); boucle(); }
function arreter(){ run = null; cancelAnimationFrame(raf); el.go.textContent = "▶ Jouer"; maj(); }
function temps(){ return (performance.now() - run.t0) / 1000 - run.lead; }

function appui(l){
  window.Musique.note(SEMI[l], .45);
  if (!run || run.auto) return;
  var t = temps(), meilleur = null, mg = .3;
  run.notes.forEach(function(n){ if (n.l != l || n.etat) return; var e = Math.abs(n.t - t); if (e < mg){ mg = e; meilleur = n; } });
  if (!meilleur){ run.combo = 0; afficher("Raté", false); maj(); return; }
  meilleur.etat = mg < .11 ? 2 : 1; run.touches++; run.combo++; run.pts += (mg < .11 ? 100 : 60) * (1 + Math.min(run.combo, 20) / 20);
  run.pts = Math.round(run.pts); afficher(mg < .11 ? "Parfait !" : "Bien", true); maj(); }

function boucle(){ if (!run) return; var t = temps();
  run.notes.forEach(function(n){
    if (run.auto && !n.etat && t >= n.t){ n.etat = 2; window.Musique.note(SEMI[n.l], Math.min(n.d, 1.2)); var b = el.keys.children[n.l]; b.classList.add("p"); setTimeout(function(){ b.classList.remove("p"); }, 120); }
    else if (!run.auto && !n.etat && t > n.t + .3){ n.etat = -1; run.combo = 0; afficher("Raté", false); maj(); } });
  dessiner(t);
  if (t > run.fin) return fin();
  raf = requestAnimationFrame(boucle); }

function fin(){
  var r = run, pc = r.touches / r.total, e = pc >= .95 ? 3 : pc >= .75 ? 2 : pc >= .5 ? 1 : 0; arreter();
  el.end.hidden = false;
  if (r.auto) el.endt.textContent = "Voilà comment ça se joue. À toi !";
  else { el.endt.textContent = "Score " + r.pts + " · " + r.touches + " / " + r.total + " notes · " + etoiles(e);
    if (e > (rec[cur] || 0)){ rec[cur] = e; try { localStorage.setItem("musique.hero", JSON.stringify(rec)); } catch(x){} majPuces(); } } }

function dessiner(t){
  var dpr = window.devicePixelRatio || 1, W = el.cv.clientWidth, H = el.cv.clientHeight;
  if (el.cv.width != Math.round(W * dpr)){ el.cv.width = Math.round(W * dpr); el.cv.height = Math.round(H * dpr); }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  var bg = css("--bg"), ly = H - 14, w = W / 8, v = vitesse(), clair = document.documentElement.classList.contains("clair");
  cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
  for (var i = 1; i < 8; i++){ cx.fillStyle = css("--padline"); cx.fillRect(i * w - .5, 0, 1, H); }
  cx.fillStyle = css("--onring"); cx.fillRect(0, ly, W, 3);
  if (!run){ cx.fillStyle = css("--dim"); cx.font = "600 14px sans-serif"; cx.textAlign = "center"; cx.fillText("Touche ▶ Jouer", W / 2, H / 2); return; }
  run.notes.forEach(function(n){
    if (n.etat > 0 && t > n.t + .15) return;
    var yb = ly - (n.t - t) * v, yt = yb - n.d * v; if (yb < 0 || yt > H) return;
    var x = n.l * w + 4, ww = w - 8, GAP = 7, h = Math.max(22, yb - yt - GAP), y0 = yb - GAP - h;
    cx.globalAlpha = n.etat < 0 ? .3 : 1; cx.fillStyle = COLS[n.l];
    cx.beginPath(); cx.roundRect ? cx.roundRect(x, y0, ww, h, 9) : cx.rect(x, y0, ww, h); cx.fill();
    cx.lineWidth = 2; cx.strokeStyle = bg; cx.stroke();
    cx.fillStyle = "rgba(255,255,255,.45)"; cx.beginPath(); cx.roundRect ? cx.roundRect(x + 4, y0 + 3, ww - 8, 5, 3) : cx.rect(x + 4, y0 + 3, ww - 8, 5); cx.fill();
    cx.fillStyle = "rgba(0,0,0,.3)"; cx.fillRect(x + 3, y0 + h - 4, ww - 6, 3);
    cx.fillStyle = "#fff"; cx.font = "700 12px sans-serif"; cx.textAlign = "center"; cx.fillText(NM[n.l], x + ww / 2, y0 + h - 9);
    cx.globalAlpha = 1; });
}

$("herotog").addEventListener("click", function(){ el.hero.hidden = false; document.body.style.overflow = "hidden"; el.end.hidden = true; dessiner(-2); });
$("hx").addEventListener("click", function(){ arreter(); el.hero.hidden = true; document.body.style.overflow = ""; });
el.go.addEventListener("click", function(){ if (run) arreter(); else lancer(false); });
el.demo.addEventListener("click", function(){ lancer(true); });
el.vit.addEventListener("click", function(){ lent = !lent; el.vit.textContent = lent ? "Lent" : "Normal"; if (run) arreter(); });
window.addEventListener("resize", function(){ if (!el.hero.hidden && !run) dessiner(-2); });
window.MusiqueHero = {CH: CH, ORDRE: ORDRE};
})();
