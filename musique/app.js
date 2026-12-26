/* Atelier de musique : séquenceur à pas, gamme pentatonique (rien ne sonne faux).
   Modèle : rangs[r][s] = durée en pas de la note qui COMMENCE au pas s (0 = rien). Percussions : toujours 1. */
(function(){
"use strict";
var PAS_PAGE = 8, PAGES_MAX = 4;
var AMBIANCES = {"Joyeux":[0,2,4,7,9], "Rêveur":[0,2,3,7,10], "Mystère":[0,1,4,7,8], "Aventure":[0,2,5,7,9]};
// rangs de haut en bas : mélodie aiguë -> grave, basse, percussions
var DEFS = [];
var COUL_MEL = ["#ff6bb5","#e96bd0","#c06bff","#a06bff","#8d6bff","#7f7bff"];
for (var d = 5; d >= 0; d--) DEFS.push({lab: "♪ " + (d + 1), type: "m", deg: d, k: COUL_MEL[5 - d]});
DEFS.push({lab: "Basse haut", type: "b", deg: 3, k: "#2fb7c9"}, {lab: "Basse bas", type: "b", deg: 0, k: "#4cc9a4"},
  {lab: "Charley", type: "d", id: 2, k: "#f2cc00"}, {lab: "Caisse claire", type: "d", id: 1, k: "#ffb703"}, {lab: "Grosse caisse", type: "d", id: 0, k: "#ff7a59"});
// lot C : 4 rangées de mélodie plus aiguës, en option (m.dix) ; rangées 11 à 14 (degrés 6 à 9) pour ne pas déplacer les autres
var COUL_HAUT = ["#ff9ec7","#ffb0a8","#ffc48a","#ffd86b"];
for (var d2 = 6; d2 <= 9; d2++) DEFS.push({lab: "♪ " + (d2 + 1), type: "m", deg: d2, k: COUL_HAUT[d2 - 6]});
var NB = DEFS.length, HAUTS = [14, 13, 12, 11], SLOTS_MAX = 8;
function melRangs(m){ return (m && m.dix ? HAUTS : []).concat([0, 1, 2, 3, 4, 5]); }   // rangées de mélodie, de l'aiguë à la grave
function visibles(m){ return melRangs(m).concat([6, 7, 8, 9, 10]); }
function joue(m, r){ return !(r >= 11 && !m.dix); }   // les rangées aiguës cachées gardent leurs notes mais ne sonnent pas
// ordre de lecture des pages (couplet / refrain) : m.ordre = [0, 1, 0, 2] ; vide = toutes les pages dans l'ordre
function ordre(m){ var o = (m.ordre || []).filter(function(p){ return p < m.pages; }); if (!o.length) for (var p = 0; p < m.pages; p++) o.push(p); return o; }
function suite(m){ var l = []; ordre(m).forEach(function(p){ for (var i = 0; i < PAS_PAGE; i++) l.push(p * PAS_PAGE + i); }); return l; }
// durée d'une note jouée au pas s : avec un ordre choisi, elle s'arrête au bout de sa page
function duree(m, s, L){ return m.ordre && m.ordre.length ? Math.min(L, PAS_PAGE - s % PAS_PAGE) : L; }

function vide(){ var t = []; for (var r = 0; r < NB; r++){ t.push(new Array(PAS_PAGE * PAGES_MAX).fill(0)); } return t; }
function modele(){
  var m = {v: 1, bpm: 104, amb: "Joyeux", pages: 1, mute: {m: false, b: false, d: false}, tim: {m: "8bit", d: "nat"}, vol: {m: 1, b: 1, d: 1}, ordre: [], rangs: vide()};
  var bas = NB - 1, cl = NB - 2, ch = NB - 3, b0 = NB - 4;
  m.rangs[bas][0] = m.rangs[bas][4] = 1; m.rangs[cl][2] = m.rangs[cl][6] = 1;
  for (var i = 1; i < 8; i += 2) m.rangs[ch][i] = 1;
  m.rangs[b0][0] = 2; m.rangs[b0][4] = 2;
  m.rangs[2][1] = 1; m.rangs[3][3] = 2; m.rangs[1][6] = 1;
  return m;
}

// ---------- sauvegarde : jusqu'à 8 morceaux nommés (3 emplacements fixes avant le lot C) ----------
var CLE = "musique.v1";
var banque = {cur: 0, songs: [modele()]};
try { var b = JSON.parse(localStorage.getItem(CLE) || "null"); if (b && b.songs && b.songs.length){
  while (b.songs.length > 1 && !b.songs[b.songs.length - 1] && b.cur < b.songs.length - 1) b.songs.pop();   // emplacements vides de la fin retirés
  b.songs = b.songs.slice(0, SLOTS_MAX).map(function(m){ return m || modele(); }); if (!(b.cur < b.songs.length)) b.cur = 0; banque = b; } } catch (e) {}
function normal(m){
  if (!m.mute) m.mute = {m: false, b: false, d: false}; if (!m.tim) m.tim = {m: "8bit", d: "nat"}; if (!m.vol) m.vol = {m: 1, b: 1, d: 1}; if (!m.ordre) m.ordre = [];
  while (m.rangs.length < NB) m.rangs.push(new Array(PAS_PAGE * PAGES_MAX).fill(0));
  return m; }
function song(){ return normal(banque.songs[banque.cur] || (banque.songs[banque.cur] = modele())); }
function nomDe(i){ var m = banque.songs[i]; return m && m.nom || "Morceau " + (i + 1); }
// annuler / refaire : photos du morceau (notes, pages, ambiance) prises avant chaque changement
var histo = {u: [], r: []};
function photo(){ var m = song(); return JSON.stringify({rangs: m.rangs, pages: m.pages, amb: m.amb, tim: m.tim, bpm: m.bpm, ordre: m.ordre, dix: !!m.dix}); }
function memo(){ histo.u.push(photo()); if (histo.u.length > 60) histo.u.shift(); histo.r = []; majHisto(); }
function reprendre(j){ var o = JSON.parse(j), m = song(); m.rangs = o.rangs; m.pages = o.pages; m.amb = o.amb; if (o.tim) m.tim = o.tim; if (o.bpm) m.bpm = o.bpm; m.ordre = o.ordre || []; var dx = !!o.dix != !!m.dix; m.dix = !!o.dix; if (page >= m.pages) page = m.pages - 1; sauver(); if (dx) bati(); barres(); majVue(); majHisto(); }
function annuler(){ if (!histo.u.length) return; histo.r.push(photo()); reprendre(histo.u.pop()); }
function refaire(){ if (!histo.r.length) return; histo.u.push(photo()); reprendre(histo.r.pop()); }
function majHisto(){ if (el.annuler){ el.annuler.disabled = !histo.u.length; el.refaire.disabled = !histo.r.length; } }
var tSave = 0;
function sauver(){ clearTimeout(tSave); tSave = setTimeout(function(){ try { localStorage.setItem(CLE, JSON.stringify(banque)); } catch (e) {} }, 300); }

// ---------- audio ----------
var ac = null, sortie = null;
function ctxAudio(){ if (!ac){ ac = new (window.AudioContext || window.webkitAudioContext)(); sortie = chaine(ac); } if (ac.state == "suspended") ac.resume(); return ac; }
function pistesGain(ctx, dest, m){   // un gain par piste (mélodie, basse, batterie) : volume réglable
  var g = {}; ["m", "b", "d"].forEach(function(t){ g[t] = ctx.createGain(); g[t].gain.value = m.vol[t]; g[t].connect(dest); }); return g; }
var gains = null;
function gainDe(t){ var m = song(); if (!gains) gains = pistesGain(ac, sortie, m); return gains[t]; }
function majVolumes(){ if (!gains) return; var m = song(); ["m", "b", "d"].forEach(function(t){ gains[t].gain.setTargetAtTime(m.vol[t], ac.currentTime, .02); }); }
function chaine(ctx){ var g = ctx.createGain(); g.gain.value = .8; var c = ctx.createDynamicsCompressor(); g.connect(c); c.connect(ctx.destination); return g; }
function bruit(ctx){ if (ctx._br) return ctx._br; var n = ctx.createBuffer(1, ctx.sampleRate * .2, ctx.sampleRate), d = n.getChannelData(0);
  for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); return ctx._br = n; }
function freq(n){ return 440 * Math.pow(2, (n - 69) / 12); }
function noteMidi(amb, deg, base){ var s = AMBIANCES[amb]; return base + s[deg % 5] + 12 * Math.floor(deg / 5); }
function voix(ctx, dest, t, def, amb, dur, tim){
  var g = ctx.createGain(); g.connect(dest); tim = tim || {m: "8bit", d: "nat"};
  if (def.type == "d" && tim.d == "8bit"){   // batterie 8 bits : coups courts et carrés
    if (def.id == 0){ var k = ctx.createOscillator(); k.type = "square"; k.connect(g); k.frequency.setValueAtTime(130, t); k.frequency.exponentialRampToValueAtTime(40, t + .12);
      g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); k.start(t); k.stop(t + .16); return; }
    var sn = ctx.createBufferSource(), hf = ctx.createBiquadFilter(); hf.type = "highpass"; hf.frequency.value = def.id == 1 ? 700 : 9000; sn.buffer = bruit(ctx); sn.connect(hf); hf.connect(g);
    g.gain.setValueAtTime(def.id == 1 ? .3 : .1, t); g.gain.exponentialRampToValueAtTime(.001, t + (def.id == 1 ? .1 : .035)); sn.start(t);
    if (def.id == 1){ var b = ctx.createOscillator(), bg = ctx.createGain(); b.type = "square"; b.frequency.value = 210; b.connect(bg); bg.connect(dest); bg.gain.setValueAtTime(.1, t); bg.gain.exponentialRampToValueAtTime(.001, t + .06); b.start(t); b.stop(t + .08); }
    return;
  }
  if (def.type == "m" && tim.m != "8bit"){   // mélodie douce ou piano
    var nn = def.midi != null ? def.midi : noteMidi(amb, def.deg, 60), fq = freq(nn), a1 = ctx.createOscillator(), a2 = ctx.createOscillator(), h2 = ctx.createGain(), lp = ctx.createBiquadFilter(), fn;
    a1.type = tim.m == "piano" ? "triangle" : "sine"; a2.type = "sine"; a1.frequency.value = fq; a2.frequency.value = fq * 2; h2.gain.value = tim.m == "piano" ? .4 : .25;
    lp.type = "lowpass"; lp.frequency.value = tim.m == "piano" ? 3200 : 1800; a1.connect(lp); a2.connect(h2); h2.connect(lp); lp.connect(g);
    var d0 = Math.max(dur, .1);
    if (tim.m == "piano"){ var dec = Math.min(d0, 1.2) + .1; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.3, t + .005); g.gain.exponentialRampToValueAtTime(.04, t + dec); g.gain.exponentialRampToValueAtTime(.0005, t + dec + .2); fn = t + dec + .25; }
    else { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .04); g.gain.setValueAtTime(.17, Math.max(t + .05, t + d0 - .06)); g.gain.exponentialRampToValueAtTime(.001, t + d0 + .12); fn = t + d0 + .15; }
    a1.start(t); a2.start(t); a1.stop(fn); a2.stop(fn); return g;
  }
  if (def.type == "d"){
    if (def.id == 0){ var o = ctx.createOscillator(); o.connect(g); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .15);
      g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.start(t); o.stop(t + .2); return; }
    var s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = def.id == 1 ? 1200 : 6000;
    s.buffer = bruit(ctx); s.connect(hp); hp.connect(g); g.gain.setValueAtTime(def.id == 1 ? .4 : .15, t); s.start(t); return;
  }
  var bas = def.type == "b", n = def.midi != null ? def.midi : noteMidi(amb, def.deg, bas ? 36 : 60), o2 = ctx.createOscillator(), v = bas ? .4 : .13;
  o2.type = bas ? "triangle" : "square"; o2.frequency.value = freq(n);
  var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = bas ? 900 : 2400; o2.connect(f); f.connect(g);
  var fin = t + Math.max(dur, .1);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01);
  g.gain.setValueAtTime(v * .85, Math.max(t + .02, fin - .06)); g.gain.exponentialRampToValueAtTime(.001, fin + .06);
  o2.start(t); o2.stop(fin + .08); return g;
}
function liste(m){ if (!boucle) return suite(m); var l = []; for (var i = 0; i < PAS_PAGE; i++) l.push(page * PAS_PAGE + i); return l; }   // les pas joués : tout le morceau (dans l'ordre choisi), ou la page à l'écran
function pasSec(m){ return 60 / m.bpm / 2; }   // un pas = une croche

// ---------- lecture ----------
var pasT = 0, boucle = false, jouer = false, iLu = 0, iVu = -1, tProch = 0, file = [], tmr = 0, raf = 0, page = 0, pasVu = -1;
function planifier(){
  var m = song(), sec = pasSec(m);
  if (tProch < ac.currentTime - .05) tProch = ac.currentTime + .02;   // retard (appli en arrière-plan) : on saute les notes perdues au lieu de les jouer d'un coup
  while (tProch < ac.currentTime + .12){
    var ls = liste(m); if (iLu >= ls.length) iLu = 0; var pasLu = ls[iLu];
    for (var r = 0; r < NB; r++){ var L = m.rangs[r][pasLu]; if (L > 0 && !m.mute[DEFS[r].type] && joue(m, r)) voix(ac, gainDe(DEFS[r].type), tProch, DEFS[r], m.amb, duree(m, pasLu, L) * sec, m.tim); }
    file.push({t: tProch, s: pasLu, i: iLu}); tProch += sec; iLu = (iLu + 1) % ls.length;
  }
}
function boucleVisu(){
  if (!jouer) return;
  while (file.length && file[0].t <= ac.currentTime){ var e = file.shift(); if (e.s != pasVu || e.i != iVu){ var avant = pasVu; pasVu = e.s; iVu = e.i; pasT = e.t;
    var p = Math.floor(e.s / PAS_PAGE); if (!boucle && p != page && (avant < 0 || Math.floor(avant / PAS_PAGE) != p)) page = p; majVue(); } }
  raf = requestAnimationFrame(boucleVisu);
}
function lancer(){ ctxAudio(); jouer = true; iLu = 0; pasVu = -1; iVu = -1; file = []; tProch = ac.currentTime + .05; planifier(); tmr = setInterval(planifier, 25);
  raf = requestAnimationFrame(boucleVisu); el.jouer.textContent = "■ Stop"; }
function arreter(){ jouer = false; if (enreg){ enreg = false; el.rec.classList.remove("recon"); el.rec.textContent = "● Enregistrer"; } clearInterval(tmr); cancelAnimationFrame(raf); pasVu = -1; iVu = -1; el.jouer.textContent = "▶ Jouer"; majVue(); }

// ---------- interface ----------
var el = {}; ["grille","slots","renom","ordre","ordreb","melr","vols","partager","coller","suppr","pistes","pages","ambiances","jouer","bpm","bpmv","hasard","wav","json","vider","toast","annuler","refaire","copier","boucle","modeles","timm","timd","accomp","regl","voile","fermer","clavier","gam","rec","pk","themes"].forEach(function(id){ el[id] = document.getElementById(id); });
var cells = [];   // cells[r][i] (i = colonne 0..7 de la page)
function bati(){
  var mm = song(); el.grille.innerHTML = ""; cells = []; el.grille.classList.toggle("dix", !!mm.dix);
  var nums = document.createElement("div"); nums.className = "rang nums"; nums.innerHTML = '<div class="lab"></div><div class="cells"></div>';
  for (var i = 0; i < PAS_PAGE; i++){ var n = document.createElement("div"); n.className = "c"; n.textContent = i + 1; nums.lastChild.appendChild(n); }
  el.grille.appendChild(nums);
  visibles(mm).forEach(function(r){ var def = DEFS[r];
    var row = document.createElement("div"); row.className = "rang" + (r == 6 || r == 8 ? " sep" : ""); row.dataset.t = def.type; // espace avant la basse et les percussions
    var lab = document.createElement("div"); lab.className = "lab"; lab.textContent = def.lab; row.appendChild(lab);
    var cs = document.createElement("div"); cs.className = "cells"; cells[r] = [];
    for (var i = 0; i < PAS_PAGE; i++){ var c = document.createElement("div"); c.className = "c" + (i % 4 == 0 ? " beat" : ""); c.style.setProperty("--k", def.k);
      c.dataset.r = r; c.dataset.i = i; cs.appendChild(c); cells[r].push(c); }
    row.appendChild(cs); el.grille.appendChild(row);
  });
}
// qui couvre le pas s sur le rang r ? renvoie le pas de départ de la note, ou -1
function couvre(m, r, s){ for (var a = s; a >= 0; a--){ var L = m.rangs[r][a]; if (L > 0) return a + L > s ? a : -1; } return -1; }
function majVue(){
  var m = song(), base = page * PAS_PAGE;
  for (var r = 0; r < NB; r++) if (cells[r]) for (var i = 0; i < PAS_PAGE; i++){
    var s = base + i, c = cells[r][i], dep = s < m.pages * PAS_PAGE ? couvre(m, r, s) : -1, L = dep >= 0 ? m.rangs[r][dep] : 0;
    var sur = dep == s, queue = dep >= 0 && dep != s;
    c.classList.toggle("on", sur); c.classList.toggle("tail", queue);
    c.classList.toggle("suite", sur && L > 1 && i < PAS_PAGE - 1);
    c.classList.toggle("cur", s == pasVu);
  }
  var ns = el.grille.firstChild.lastChild.children; for (var j = 0; j < PAS_PAGE; j++){ ns[j].textContent = base + j + 1; ns[j].classList.toggle("cur", base + j == pasVu); }
  el.pages.querySelectorAll(".btn").forEach(function(b, k){ if (b.dataset.p !== undefined) b.classList.toggle("on", +b.dataset.p == page); });
  el.slots.querySelectorAll(".btn[data-k]").forEach(function(b){ b.classList.toggle("on", +b.dataset.k == banque.cur); });
  el.melr.querySelectorAll(".btn").forEach(function(b){ b.classList.toggle("on", (b.dataset.v == "10") == !!m.dix); });
  el.vols.querySelectorAll("input").forEach(function(i){ i.value = Math.round(m.vol[i.dataset.t] * 100); });
  el.ordreb.classList.toggle("on", !el.ordre.hidden || !!(m.ordre && m.ordre.length));
  el.ambiances.querySelectorAll(".btn").forEach(function(b){ b.classList.toggle("on", b.textContent == m.amb); });
  el.bpm.value = m.bpm; el.bpmv.textContent = m.bpm;
  el.grille.querySelectorAll(".rang[data-t]").forEach(function(row){ row.classList.toggle("coupe", !!m.mute[row.dataset.t]); });
  el.pistes.querySelectorAll(".btn").forEach(function(b){ b.classList.toggle("coupee", !!m.mute[b.dataset.t]); });
  el.boucle.classList.toggle("on", boucle); if (el.clavier && !el.clavier.hidden && clavCle != m.amb + "|" + gamme) bati_clavier();
  el.timm.querySelectorAll(".btn").forEach(function(b){ b.classList.toggle("on", b.dataset.v == m.tim.m); });
  el.timd.querySelectorAll(".btn").forEach(function(b){ b.classList.toggle("on", b.dataset.v == m.tim.d); });
}
function barres(){
  var m = song(); el.pages.innerHTML = "";
  for (var p = 0; p < m.pages; p++){ var b = document.createElement("button"); b.className = "btn"; b.dataset.p = p; b.textContent = p + 1; b.type = "button";
    b.onclick = (function(p){ return function(){ page = p; majVue(); }; })(p); el.pages.appendChild(b); }
  if (m.pages < PAGES_MAX){ var plus = document.createElement("button"); plus.className = "btn"; plus.type = "button"; plus.textContent = "+ 8 pas"; plus.title = "Ajouter 8 pas";
    plus.onclick = function(){ memo(); m.pages++; page = m.pages - 1; sauver(); barres(); majVue(); }; el.pages.appendChild(plus); }
  if (m.pages > 1){ var moins = document.createElement("button"); moins.className = "btn"; moins.type = "button"; moins.textContent = "−"; moins.title = "Retirer la dernière page";
    moins.onclick = function(){ var d = (m.pages - 1) * PAS_PAGE, plein = m.rangs.some(function(rg){ return rg.slice(d).some(function(x){ return x; }); });
      if (plein && !confirm("Retirer la page " + m.pages + " et ses notes ?")) return;
      memo();
      m.rangs.forEach(function(rg){ rg.fill(0, d); rg.forEach(function(L, s){ if (s < d && L && s + L > d) rg[s] = d - s; }); });
      m.pages--; m.ordre = m.ordre.filter(function(p){ return p < m.pages; }); if (page >= m.pages) page = m.pages - 1; sauver(); barres(); majVue(); }; el.pages.appendChild(moins); }
  bOrdre();
}
// ordre de lecture : on touche les pages dans l'ordre voulu (1 2 1 3…), on touche une puce pour la retirer
function bOrdre(){
  var m = song(); el.ordre.innerHTML = "";
  var t = document.createElement("span"); t.className = "olab"; t.textContent = "Ordre :"; el.ordre.appendChild(t);
  var seq = document.createElement("span"); seq.className = "oseq";
  if (!m.ordre.length){ seq.textContent = "normal (" + ordre(m).map(function(p){ return p + 1; }).join(" → ") + ")"; }
  else m.ordre.forEach(function(p, k){ var b = document.createElement("button"); b.type = "button"; b.className = "btn opce"; b.textContent = p + 1; b.title = "Retirer";
    b.onclick = function(){ memo(); m.ordre.splice(k, 1); sauver(); bOrdre(); majVue(); }; seq.appendChild(b); });
  el.ordre.appendChild(seq);
  for (var p = 0; p < m.pages; p++){ var a = document.createElement("button"); a.type = "button"; a.className = "btn"; a.textContent = "+ " + (p + 1);
    a.onclick = (function(p){ return function(){ if (m.ordre.length >= 16){ toast("16 pages au plus dans l'ordre"); return; } memo(); m.ordre.push(p); sauver(); bOrdre(); majVue(); }; })(p); el.ordre.appendChild(a); }
  if (m.ordre.length){ var z = document.createElement("button"); z.type = "button"; z.className = "btn"; z.textContent = "Normal";
    z.onclick = function(){ memo(); m.ordre = []; sauver(); bOrdre(); majVue(); }; el.ordre.appendChild(z); }
}
function toast(t){ el.toast.textContent = t; el.toast.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function(){ el.toast.classList.remove("on"); }, 2000); }

// ---------- toucher : poser, faire durer, effacer ----------
var geste = null;
function sonCourt(r){ ctxAudio(); voix(ac, sortie, ac.currentTime + .01, DEFS[r], song().amb, .25, song().tim); }
function celluleSous(x, y){ var e = document.elementFromPoint(x, y); return e && e.dataset && e.dataset.r !== undefined && e.classList.contains("c") ? e : null; }
function tronquer(m, r, s){ var dep = couvre(m, r, s); if (dep >= 0 && dep < s) m.rangs[r][dep] = s - dep; }  // une note qui en recouvre une autre la raccourcit
el.grille.addEventListener("pointerdown", function(ev){
  var c = celluleSous(ev.clientX, ev.clientY); if (!c) return; ev.preventDefault();
  var m = song(), r = +c.dataset.r, s = page * PAS_PAGE + +c.dataset.i, def = DEFS[r];
  if (s >= m.pages * PAS_PAGE) return;
  var dep = couvre(m, r, s);
  if (def.type == "d"){ memo(); if (dep >= 0) m.rangs[r][s] = 0; else { m.rangs[r][s] = 1; sonCourt(r); } majVue(); sauver(); return; }
  if (dep >= 0){ geste = {mode: "effacer", r: r, dep: dep, x: ev.clientX, y: ev.clientY}; return; }   // effacé au relâchement si on n'a pas glissé
  memo(); tronquer(m, r, s); m.rangs[r][s] = 1; sonCourt(r); geste = {mode: "tracer", r: r, s: s}; majVue(); sauver();
});
el.grille.addEventListener("pointermove", function(ev){
  if (!geste) return;
  if (geste.mode == "effacer"){ if (Math.abs(ev.clientX - geste.x) + Math.abs(ev.clientY - geste.y) > 12) geste.mode = "rien"; return; }
  if (geste.mode != "tracer") return;
  var c = celluleSous(ev.clientX, ev.clientY); if (!c || +c.dataset.r != geste.r) return;
  var m = song(), fin = page * PAS_PAGE + +c.dataset.i, L = Math.max(1, fin - geste.s + 1), tot = m.pages * PAS_PAGE;
  for (var a = geste.s + 1; a < geste.s + L && a < tot; a++) if (m.rangs[geste.r][a] > 0){ L = a - geste.s; break; }   // s'arrête avant la note suivante
  L = Math.min(L, tot - geste.s);
  if (m.rangs[geste.r][geste.s] != L){ m.rangs[geste.r][geste.s] = L; majVue(); sauver(); }
});
function fin(){ if (geste && geste.mode == "effacer"){ memo(); song().rangs[geste.r][geste.dep] = 0; majVue(); sauver(); } geste = null; }
window.addEventListener("pointerup", fin); window.addEventListener("pointercancel", function(){ geste = null; });

// ---------- boutons ----------
function choisir(k){ if (jouer) arreter(); banque.cur = k; page = 0; histo = {u: [], r: []}; majHisto(); sauver(); bati(); bSlots(); barres(); majVue(); majVolumes(); }
function bSlots(){ el.slots.innerHTML = "";
  banque.songs.forEach(function(m, k){ var b = document.createElement("button"); b.className = "btn slot"; b.type = "button"; b.dataset.k = k; b.textContent = nomDe(k);
    b.onclick = function(){ if (k == banque.cur) renommer(); else choisir(k); }; el.slots.appendChild(b); });
  if (banque.songs.length < SLOTS_MAX){ var p = document.createElement("button"); p.className = "btn"; p.type = "button"; p.textContent = "＋"; p.title = "Nouveau morceau";
    p.onclick = function(){ var m = modele(); m.nom = "Morceau " + (banque.songs.length + 1); banque.songs.push(m); choisir(banque.songs.length - 1); toast("Nouveau morceau : touche son nom pour le renommer"); }; el.slots.appendChild(p); }
  majVue(); }
function renommer(){ var n = prompt("Nom du morceau :", nomDe(banque.cur)); if (n == null) return; n = n.trim().slice(0, 24); song().nom = n || null; sauver(); bSlots(); }
Object.keys(AMBIANCES).forEach(function(a){ var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.textContent = a;
  b.onclick = function(){ if (song().amb != a) memo(); song().amb = a; sauver(); majVue(); var m = song(); ctxAudio(); voix(ac, sortie, ac.currentTime + .01, DEFS[2], a, .3, m.tim); voix(ac, sortie, ac.currentTime + .25, DEFS[0], a, .3, m.tim); }; el.ambiances.appendChild(b); });
el.jouer.onclick = function(){ jouer ? arreter() : lancer(); };
el.bpm.oninput = function(){ song().bpm = +el.bpm.value; el.bpmv.textContent = el.bpm.value; sauver(); };
el.hasard.onclick = function(){
  memo(); var m = song(), tot = m.pages * PAS_PAGE; m.rangs = vide();
  var proba = [.18,.15,.12,.12,.15,.2, .22,.2, .45,.2,.2].concat(m.dix ? [.06,.07,.08,.1] : [0,0,0,0]);
  for (var r = 0; r < NB; r++) for (var s = 0; s < tot; s++){ if (Math.random() < proba[r]){
    var L = DEFS[r].type == "d" ? 1 : 1 + Math.floor(Math.random() * 3); L = Math.min(L, tot - s);
    for (var a = s + 1; a < s + L; a++) if (m.rangs[r][a]) L = a - s; m.rangs[r][s] = L; s += L - 1; } }
  m.rangs[NB - 1][0] = 1; sauver(); majVue();
};
el.vider.onclick = function(){ if (!confirm("Tout effacer dans ce morceau ?")) return; memo(); var m = song(); m.rangs = vide(); sauver(); majVue(); };

el.annuler.onclick = annuler; el.refaire.onclick = refaire;
[["m", el.timm, [["8bit", "8 bits"], ["doux", "Doux"], ["piano", "Piano"]], 5], ["d", el.timd, [["nat", "Naturelle"], ["8bit", "8 bits"]], 0]].forEach(function(g){
  g[2].forEach(function(o){ var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.dataset.v = o[0]; b.textContent = o[1];
    b.onclick = function(){ var m = song(); if (m.tim[g[0]] != o[0]) memo(); m.tim[g[0]] = o[0]; sauver(); majVue(); sonCourt(g[0] == "m" ? 2 : 10); };
    g[1].appendChild(b); }); });
// accompagnement automatique : toutes les 4 croches, la basse prend l'accord (do ou sol) qui va le mieux avec les notes de la mélodie
function accorder(style){
  var m = song(), tot = m.pages * PAS_PAGE, sc = AMBIANCES[m.amb];
  var C = [0, 3, 4, 7], G = [7, 10, 11, 2], accord = 0;   // 0 = do (basse bas), 1 = sol (basse haut)
  var plein = m.rangs.slice(6, 11).some(function(rg){ return rg.slice(0, tot).some(function(x){ return x; }); });
  if (plein && !confirm("Remplacer la basse" + (style == "basse" ? "" : " et la batterie") + " par un accompagnement ? (↶ pour revenir)")) return;
  memo(); if (jouer) arreter();
  var rangs = style == "basse" ? [6, 7] : [6, 7, 8, 9, 10];
  rangs.forEach(function(r){ m.rangs[r] = new Array(PAS_PAGE * PAGES_MAX).fill(0); });
  for (var g = 0; g < tot; g += 4){
    var sC = 0, sG = 0;
    for (var s = g; s < g + 4; s++) melRangs(m).forEach(function(r){ if (m.rangs[r][s] > 0){ var pc = sc[DEFS[r].deg % 5];
      if (C.indexOf(pc) >= 0) sC++; if (G.indexOf(pc) >= 0) sG++; } });
    if (sC || sG) accord = sG > sC ? 1 : 0;   // égalité ou rien : on garde l'accord d'avant (do au départ)
    var rb = accord ? 6 : 7;
    if (style == "rythme") { m.rangs[rb][g] = 1; m.rangs[rb][g + 2] = 1; } else m.rangs[rb][g] = 4;
  }
  if (style != "basse") for (var s2 = 0; s2 < tot; s2++){ var k = s2 % 8;
    if (style == "rythme"){ if (k == 0 || k == 4) m.rangs[10][s2] = 1; if (k == 2 || k == 6) m.rangs[9][s2] = 1; if (k % 2) m.rangs[8][s2] = 1; }
    else { if (k == 0) m.rangs[10][s2] = 1; if (k == 2 || k == 6) m.rangs[8][s2] = 1; } }
  sauver(); majVue(); toast("Accompagnement posé");
}
[["calme", "Calme"], ["rythme", "Rythmé"], ["basse", "Seulement la basse"]].forEach(function(o){ var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.textContent = o[1];
  b.onclick = function(){ accorder(o[0]); }; el.accomp.appendChild(b); });
// morceaux modèles : [rang, [[pas, durée], ...]] ; rangs 0 à 5 = mélodie (aigu en haut), 6 et 7 = basse, 8 charley, 9 caisse claire, 10 grosse caisse
var pairs = function(a){ return a.map(function(s){ return [s, 1]; }); };
var MODELES = [
  {n: "Rock", bpm: 124, amb: "Aventure", tim: {m: "8bit", d: "nat"}, r: {1: [[6,2],[14,2]], 2: [[0,2],[2,2],[8,2],[10,2]], 3: [[4,2],[6,2],[12,2],[14,2]],
    6: pairs([2,6,10,14]), 7: [[0,3],[3,1],[4,3],[7,1],[8,3],[11,1],[12,3],[15,1]], 8: pairs([0,2,4,6,8,10,12,14]), 9: pairs([4,12]), 10: pairs([0,3,6,8,11,14])}},
  {n: "Berceuse", bpm: 76, amb: "Rêveur", tim: {m: "doux", d: "nat"}, r: {1: [[0,4],[8,2],[10,2]], 2: [[4,2],[6,2],[12,4]], 6: [[4,4],[12,4]], 7: [[0,8],[8,8]], 8: pairs([4,12]), 10: pairs([0,8])}},
  {n: "Jeu vidéo", bpm: 138, amb: "Joyeux", tim: {m: "8bit", d: "8bit"}, r: {0: pairs([0,8]), 1: pairs([1,9]), 2: pairs([2,10]), 3: pairs([3,11]), 4: pairs([4,12]), 5: pairs([5,13]),
    6: pairs([2,6,10,14]), 7: [[0,2],[4,2],[8,2],[12,2]], 8: pairs([0,2,4,6,8,10,12,14]), 9: pairs([4,12]), 10: pairs([0,8])}},
  {n: "Mystère", bpm: 96, amb: "Mystère", tim: {m: "piano", d: "nat"}, r: {1: [[0,2],[3,1],[6,2],[11,1]], 3: [[4,2],[10,2],[14,2]], 5: [[0,4],[8,4]],
    6: [[6,2],[14,2]], 7: [[0,4],[8,4]], 8: pairs([2,6,10,14]), 9: pairs([12]), 10: pairs([0,7,8])}}
];
MODELES.forEach(function(mo){ var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.textContent = mo.n;
  b.onclick = function(){ var m = song(), plein = m.rangs.some(function(rg){ return rg.some(function(x){ return x; }); });
    if (plein && !confirm("Remplacer ce morceau par le modèle « " + mo.n + " » ? (↶ pour revenir)")) return;
    memo(); if (jouer) arreter();
    m.rangs = vide(); Object.keys(mo.r).forEach(function(r){ mo.r[r].forEach(function(n){ m.rangs[+r][n[0]] = n[1]; }); });
    m.pages = 2; m.ordre = []; m.bpm = mo.bpm; m.amb = mo.amb; m.tim = {m: mo.tim.m, d: mo.tim.d}; page = 0; sauver(); barres(); majVue(); };
  el.modeles.appendChild(b); });
el.boucle.onclick = function(){ boucle = !boucle; majVue(); };
[["m", "Mélodie"], ["b", "Basse"], ["d", "Batterie"]].forEach(function(t){ var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.dataset.t = t[0]; b.textContent = t[1];
  b.title = "Couper ou remettre"; b.onclick = function(){ var m = song(); m.mute[t[0]] = !m.mute[t[0]]; sauver(); majVue(); }; el.pistes.appendChild(b); });
el.copier.onclick = function(){   // la page à l'écran est recopiée sur la suivante (créée si besoin)
  var m = song(), b0 = page * PAS_PAGE, b1 = b0 + PAS_PAGE;
  if (page >= PAGES_MAX - 1){ toast("4 pages au maximum"); return; }
  var existe = page < m.pages - 1, plein = existe && m.rangs.some(function(rg){ return rg.slice(b1, b1 + PAS_PAGE).some(function(x){ return x; }); });
  if (plein && !confirm("Remplacer la page " + (page + 2) + " par une copie de la page " + (page + 1) + " ?")) return;
  memo();
  if (!existe) m.pages = page + 2;
  m.rangs.forEach(function(rg, r){
    var dep = couvre(m, r, b1); if (dep >= 0 && dep < b1) rg[dep] = b1 - dep;
    for (var i = 0; i < PAS_PAGE; i++){ rg[b1 + i] = 0; }
    for (var j = 0; j < PAS_PAGE; j++){ var L = rg[b0 + j]; if (L > 0) rg[b1 + j] = Math.min(L, PAS_PAGE - j); }
  });
  page++; sauver(); barres(); majVue(); toast("Page copiée");
};

// ---------- clavier : une octave, do à do ----------
var BLANCHES = [0, 2, 4, 5, 7, 9, 11, 12], NOIRES = [1, 3, 6, 8, 10], NOMS = ["do","do♯","ré","ré♯","mi","fa","fa♯","sol","sol♯","la","la♯","si","do"];
var gamme = true, enreg = false, tenues = {}, clavCle = "";
function degDe(m, x){ var sc = AMBIANCES[m.amb]; if (x == 12) return 5; var i = sc.indexOf(x); return i; }   // degré de la touche dans la gamme (-1 : hors gamme)
// clavier d'ordinateur : rangée du milieu = touches blanches, rangée du dessus = touches noires (positions physiques)
var CODES = {KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12}, etiq = {};
function codeDe(x){ for (var c in CODES) if (CODES[c] == x) return c; return null; }
function lib(c){ return etiq[c] || c.replace(/^(Key|Digit)/, ""); }
if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(function(mp){
  mp.forEach(function(v, c){ if (v) etiq[c] = v.toUpperCase(); });
  if (!el.clavier.hidden) bati_clavier(); window.dispatchEvent(new Event("musique-etiquettes")); }).catch(function(){});
window.Musique_lib = lib;
var enBas = {};
function touchePc(e, bas){
  var heroOuvert = !document.getElementById("hero").hidden; if (heroOuvert || e.ctrlKey || e.metaKey || e.altKey) return;
  var t = e.target, tag = t && t.tagName; if (tag == "INPUT" && t.type != "range" || tag == "TEXTAREA") return;
  if (e.code == "Space" && !el.voile.hidden == false && tag != "BUTTON"){ if (bas && !e.repeat){ e.preventDefault(); el.jouer.click(); } return; }
  if (el.clavier.hidden || !(e.code in CODES)) return;
  var x = CODES[e.code], b = el.pk.querySelector('[data-x="' + x + '"]'); if (!b) return;
  e.preventDefault();
  if (bas){ if (e.repeat || enBas[e.code]) return; enBas[e.code] = 1; b.dispatchEvent(new PointerEvent("pointerdown", {bubbles: true, cancelable: true, pointerId: 1000 + x})); }
  else { if (!enBas[e.code]) return; delete enBas[e.code]; b.dispatchEvent(new PointerEvent("pointerup", {bubbles: true, cancelable: true, pointerId: 1000 + x})); }
}
document.addEventListener("keydown", function(e){ touchePc(e, true); });
document.addEventListener("keyup", function(e){ touchePc(e, false); });
function bati_clavier(){
  var m = song(); el.pk.innerHTML = ""; clavCle = m.amb + "|" + gamme;
  function touche(x, cl, gauche, large){
    var b = document.createElement("button"); b.type = "button"; b.className = cl; b.style.left = gauche + "%"; b.style.width = large + "%"; b.dataset.x = x;
    if (cl == "w") b.textContent = NOMS[x];
    var cd = codeDe(x); if (cd){ var k = document.createElement("small"); k.className = "kb"; k.textContent = lib(cd); b.appendChild(k); }
    if (degDe(m, x) < 0 && gamme) b.classList.add("off");
    el.pk.appendChild(b);
  }
  var lw = 100 / BLANCHES.length;
  BLANCHES.forEach(function(x, i){ touche(x, "w", i * lw, lw); });
  NOIRES.forEach(function(x){ var i = BLANCHES.findIndex(function(y){ return y > x; }) - 1; touche(x, "b", (i + 1) * lw - lw * .3, lw * .6); });
}
function jouerTouche(x, dur){ var m = song(), d = degDe(m, x); ctxAudio();
  voix(ac, sortie, ac.currentTime + .01, d >= 0 ? {type: "m", deg: d} : {type: "m", midi: 60 + x}, m.amb, dur || .4, m.tim); }
function pasCourant(m){
  var ls = liste(m), sec = pasSec(m), k = iVu < 0 ? 0 : iVu;
  if (ac && iVu >= 0 && ac.currentTime - pasT > sec / 2) k++;   // en retard de plus d'une demi-croche : le pas suivant
  return ls[k % ls.length];
}
el.pk.addEventListener("pointerdown", function(ev){
  var b = ev.target.closest("button"); if (!b) return; ev.preventDefault();
  var x = +b.dataset.x, m = song(), d = degDe(m, x);
  if (gamme && d < 0) return;   // note interdite : rien ne se passe
  b.classList.add("p"); jouerTouche(x, .45);
  if (enreg && jouer){
    if (d < 0){ toast("Cette note n'est pas dans la gamme : jouée mais pas posée"); return; }
    var r = 5 - d, s = pasCourant(m); tronquer(m, r, s); m.rangs[r][s] = 1; tenues[ev.pointerId] = {r: r, s: s, t: ac.currentTime}; majVue(); sauver();
  }
  try { b.setPointerCapture(ev.pointerId); } catch (e) {}   // pas de capture pour les touches du clavier d'ordinateur
});
function lacher(ev){
  var b = ev.target.closest && ev.target.closest("button"); if (b) b.classList.remove("p");
  var h = tenues[ev.pointerId]; if (!h) return; delete tenues[ev.pointerId];
  var m = song(), tot = m.pages * PAS_PAGE, L = Math.max(1, Math.round((ac.currentTime - h.t) / pasSec(m)));
  for (var a = h.s + 1; a < h.s + L && a < tot; a++) if (m.rangs[h.r][a] > 0){ L = a - h.s; break; }
  L = Math.min(L, tot - h.s); m.rangs[h.r][h.s] = L; majVue(); sauver();
}
el.pk.addEventListener("pointerup", lacher); el.pk.addEventListener("pointercancel", lacher);
function reglages(v){ el.voile.hidden = !v; }
el.regl.onclick = function(){ reglages(true); }; el.fermer.onclick = function(){ reglages(false); };
el.voile.addEventListener("click", function(e){ if (e.target == el.voile) reglages(false); else if (e.target.closest("#modeles .btn, #hasard")) reglages(false); });
document.getElementById("phmoi").onclick = function(){ reglages(false); if (!window.MusiqueHero || !window.MusiqueHero.jouerMorceau(banque.cur)) toast("Pose d'abord des notes de mélodie (les 6 rangées du haut)."); };
function onglet(o){ if (o == "hero"){ if (window.MusiqueHero) window.MusiqueHero.ouvrir(); return; }
  el.clavier.hidden = o != "clav"; if (o == "clav") bati_clavier();
  [].forEach.call(document.querySelectorAll("#onglets button"), function(b){ b.classList.toggle("on", b.dataset.o == o); }); }
[].forEach.call(document.querySelectorAll("#onglets button"), function(b){ b.onclick = function(){ onglet(b.dataset.o); }; });
el.gam.onclick = function(){ gamme = !gamme; el.gam.classList.toggle("on", gamme); el.gam.textContent = gamme ? "Gamme seulement" : "Toutes les notes"; bati_clavier(); };
el.rec.onclick = function(){
  enreg = !enreg; el.rec.classList.toggle("recon", enreg); el.rec.textContent = enreg ? "■ Arrêter" : "● Enregistrer";
  if (enreg){ memo(); if (!jouer) lancer(); if (!gamme){ gamme = true; el.gam.classList.add("on"); el.gam.textContent = "Gamme seulement"; bati_clavier(); } }
};
// thème : Auto · Clair · Sombre
var thSys = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null, theme = "auto";
try { theme = JSON.parse(localStorage.getItem("musique.theme") || '"auto"'); } catch (e) {}
function appliquerTheme(){
  var clair = theme == "clair" || (theme == "auto" && !!(thSys && thSys.matches));
  document.documentElement.classList.toggle("clair", clair);
  var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = clair ? "#fff6e8" : "#0b0d17";
  el.themes.querySelectorAll(".btn").forEach(function(b){ b.classList.toggle("on", b.dataset.t == theme); });
}
el.themes.querySelectorAll(".btn").forEach(function(b){ b.onclick = function(){ theme = b.dataset.t; try { localStorage.setItem("musique.theme", JSON.stringify(theme)); } catch (e) {} appliquerTheme(); }; });
if (thSys){ if (thSys.addEventListener) thSys.addEventListener("change", appliquerTheme); else if (thSys.addListener) thSys.addListener(appliquerTheme); }
appliquerTheme();

// ---------- sorties : fichier audio et format pour les jeux ----------
function telecharge(blob, nom){ var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
function ecrireWav(buf){
  var d = buf.getChannelData(0), n = d.length, out = new DataView(new ArrayBuffer(44 + n * 2)), sr = buf.sampleRate;
  function t(o, s){ for (var i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); }
  t(0, "RIFF"); out.setUint32(4, 36 + n * 2, true); t(8, "WAVEfmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, sr, true); out.setUint32(28, sr * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); t(36, "data"); out.setUint32(40, n * 2, true);
  for (var i = 0; i < n; i++){ var v = Math.max(-1, Math.min(1, d[i])); out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
  return new Blob([out], {type: "audio/wav"});
}
el.wav.onclick = function(){
  var m = song(), sec = pasSec(m), ls = suite(m), tot = ls.length, SR = 44100, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var dureeBoucle = tot * sec, ctx = new Off(1, Math.ceil(SR * (dureeBoucle * 2 + .5)), SR), dest = pistesGain(ctx, chaine(ctx), m);
  for (var tour = 0; tour < 2; tour++) for (var k = 0; k < tot; k++) for (var r = 0; r < NB; r++){ var s = ls[k], L = m.rangs[r][s];
    if (L > 0 && !m.mute[DEFS[r].type] && joue(m, r)) voix(ctx, dest[DEFS[r].type], tour * dureeBoucle + k * sec, DEFS[r], m.amb, duree(m, s, L) * sec, m.tim); }
  toast("Fabrication du fichier…");
  var fait = function(buf){ telecharge(ecrireWav(buf), fichier() + ".wav"); toast("Fichier audio prêt (2 tours)"); };
  var p = ctx.startRendering(); if (p && p.then) p.then(fait); else ctx.oncomplete = function(e){ fait(e.renderedBuffer); };
};
el.json.onclick = function(){
  var m = song(), pistes = DEFS.map(function(def, r){ var notes = []; m.rangs[r].forEach(function(L, s){ if (L > 0 && s < m.pages * PAS_PAGE) notes.push(def.type == "d" ? [s] : [s, L]); });
    return {type: def.type, id: def.id, deg: def.deg, notes: notes}; }).filter(function(p, r){ return p.notes.length && joue(m, r); });
  var o = {format: "ludotheque-musique", v: 1, nom: nomDe(banque.cur), bpm: m.bpm, ambiance: m.amb, gamme: AMBIANCES[m.amb], timbres: m.tim, volumes: m.vol, pas: m.pages * PAS_PAGE, ordre: ordre(m), pistes: pistes};
  telecharge(new Blob([JSON.stringify(o)], {type: "application/json"}), fichier() + ".musique.json"); toast("Morceau enregistré pour les jeux");
};

function fichier(){ return nomDe(banque.cur).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "morceau"; }
[["6", "6 rangées"], ["10", "10 rangées"]].forEach(function(o){ var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.dataset.v = o[0]; b.textContent = o[1];
  b.onclick = function(){ var m = song(), dix = o[0] == "10"; if (!!m.dix == dix) return;
    var cache = !dix && HAUTS.some(function(r){ return m.rangs[r].some(function(x){ return x; }); });
    memo(); m.dix = dix; sauver(); bati(); majVue(); if (cache) toast("Les notes des 4 rangées aiguës sont gardées mais ne sonnent plus"); }; el.melr.appendChild(b); });
[["m", "Mélodie"], ["b", "Basse"], ["d", "Batterie"]].forEach(function(t){ var l = document.createElement("label"); l.className = "vol";
  l.innerHTML = "<span>" + t[1] + "</span>"; var i = document.createElement("input"); i.type = "range"; i.min = 0; i.max = 150; i.step = 5; i.dataset.t = t[0];
  i.oninput = function(){ song().vol[t[0]] = +i.value / 100; majVolumes(); sauver(); }; l.appendChild(i); el.vols.appendChild(l); });
el.ordreb.onclick = function(){ el.ordre.hidden = !el.ordre.hidden; bOrdre(); majVue(); };
el.suppr.onclick = function(){
  if (banque.songs.length < 2){ toast("Il faut garder au moins un morceau"); return; }
  if (!confirm("Supprimer « " + nomDe(banque.cur) + " » ? On ne pourra pas revenir en arrière.")) return;
  banque.songs.splice(banque.cur, 1); reglages(false); choisir(Math.min(banque.cur, banque.songs.length - 1)); toast("Morceau supprimé"); };
// partage par code texte : MUS1- puis le morceau en base64 (notes en triplets rangée, pas, durée)
function versCode(m){
  var N = []; m.rangs.forEach(function(rg, r){ rg.forEach(function(L, s){ if (L > 0 && s < m.pages * PAS_PAGE) N.push(r, s, L); }); });
  var o = {n: m.nom || "", b: m.bpm, a: m.amb, p: m.pages, t: [m.tim.m, m.tim.d], v: [m.vol.m, m.vol.b, m.vol.d], o: m.ordre, x: m.dix ? 1 : 0, u: [m.mute.m ? 1 : 0, m.mute.b ? 1 : 0, m.mute.d ? 1 : 0], N: N};
  return "MUS1-" + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function depuisCode(c){
  c = (c || "").replace(/\s+/g, ""); var i = c.indexOf("MUS1-"); if (i < 0) return null; c = c.slice(i + 5).replace(/-/g, "+").replace(/_/g, "/");
  while (c.length % 4) c += "=";
  var o = JSON.parse(decodeURIComponent(escape(atob(c)))), m = modele(); m.rangs = vide();
  if (!AMBIANCES[o.a] || !(o.p >= 1 && o.p <= PAGES_MAX) || !Array.isArray(o.N)) return null;
  m.nom = String(o.n || "").slice(0, 24) || null; m.bpm = Math.max(70, Math.min(160, +o.b || 104)); m.amb = o.a; m.pages = o.p; m.dix = !!o.x;
  if (o.t) m.tim = {m: ["8bit", "doux", "piano"].indexOf(o.t[0]) >= 0 ? o.t[0] : "8bit", d: o.t[1] == "8bit" ? "8bit" : "nat"};
  if (o.v) m.vol = {m: +o.v[0] || 0, b: +o.v[1] || 0, d: +o.v[2] || 0};
  if (o.u) m.mute = {m: !!o.u[0], b: !!o.u[1], d: !!o.u[2]};
  m.ordre = (o.o || []).filter(function(p){ return p >= 0 && p < m.pages; }).slice(0, 16);
  var tot = m.pages * PAS_PAGE;
  for (var k = 0; k + 2 < o.N.length; k += 3){ var r = o.N[k], s = o.N[k + 1], L = o.N[k + 2];
    if (r >= 0 && r < NB && s >= 0 && s < tot && L >= 1) m.rangs[r][s] = DEFS[r].type == "d" ? 1 : Math.min(L, tot - s); }
  return m; }
el.partager.onclick = function(){ var c = versCode(song());
  var fini = function(){ toast("Code copié : colle-le dans un message"); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(fini, function(){ prompt("Copie ce code :", c); });
  else prompt("Copie ce code :", c); };
el.coller.onclick = function(){
  var c = prompt("Colle ici le code du morceau (il commence par MUS1-) :"); if (!c) return;
  var m = null; try { m = depuisCode(c); } catch (e) { m = null; }
  if (!m){ toast("Ce code n'est pas un morceau valide"); return; }
  if (banque.songs.length < SLOTS_MAX){ banque.songs.push(m); reglages(false); choisir(banque.songs.length - 1); toast("Morceau ajouté : « " + nomDe(banque.cur) + " »"); return; }
  if (!confirm("8 morceaux au plus : remplacer « " + nomDe(banque.cur) + " » par le morceau reçu ?")) return;
  banque.songs[banque.cur] = m; reglages(false); choisir(banque.cur); toast("Morceau remplacé"); };

window.Musique = {lib: lib, timbre: function(v){ var m = song(); if (v && v != m.tim.m){ m.tim.m = v; sauver(); majVue(); } return m.tim.m; }, note: function(x, dur){   // joue une note ; renvoie de quoi l'arrêter plus tôt
    var m = song(); ctxAudio(); var g = voix(ac, sortie, ac.currentTime + .01, {type: "m", midi: 60 + x}, m.amb, dur || .4, m.tim);
    return function(){ if (!g) return; var t = ac.currentTime, p = g.gain;
      if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); }
      p.setTargetAtTime(0, t, .03); g = null; }; }, acc: function(sorte, midi, dur, dt){   // accompagnement de Piano Hero : "k" grosse caisse, "s" caisse claire, "h" charley, "b" basse (midi) ; dt = dans combien de secondes
    var m = song(); ctxAudio(); if (!ac._acc){ ac._acc = ac.createGain(); ac._acc.gain.value = .5; ac._acc.connect(sortie); }
    var def = sorte == "b" ? {type: "b", midi: midi} : {type: "d", id: sorte == "k" ? 0 : sorte == "s" ? 1 : 2};
    voix(ac, ac._acc, ac.currentTime + .01 + Math.max(0, dt || 0), def, m.amb, dur || .3, m.tim); },
  AMBIANCES: AMBIANCES, DEFS: DEFS, song: song, banque: function(){ return banque; }, nomDe: nomDe, melRangs: melRangs, suite: function(m){ return suite(normal(m)); }, duree: duree, code: versCode, depuisCode: depuisCode};   // pour les tests
bati(); bSlots(); barres(); majVue(); majHisto();
})();
