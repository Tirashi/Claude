/* Piano Hero (lot 6) : les notes tombent, on les joue sur 8 touches en portrait, ou sur 2 octaves avec touches noires
   en paysage (le grand clavier, maquette 3 direction A). Mélodies du domaine public. */
(function(){
"use strict";
var COLS = ["#ff7a59","#ffb703","#e6c000","#4cc9a4","#2fb7c9","#8d6bff","#c06bff","#ff6bb5"];
// ---------- airs (musique/airs.js) : notes écrites « sol3:2 », placées sur 8 touches blanches consécutives ----------
var BL = ["do","ré","mi","fa","sol","la","si"], BS = [0,2,4,5,7,9,11];
function lireNote(tok){   // -> {s: silence, wi: n° de touche blanche, midi, d: durée en temps} ou null
  var m = /^-(?::([\d.]+))?$/.exec(tok); if (m) return {s: true, d: m[1] ? +m[1] : 1};
  m = /^(do|ré|re|mi|fa|sol|la|si)(#|b)?(\d)(?::([\d.]+))?$/.exec(tok); if (!m) return null;
  var i = BL.indexOf(m[1] == "re" ? "ré" : m[1]), o = +m[3];
  return {wi: o * 7 + i, midi: 12 * (o + 1) + BS[i] + (m[2] == "#" ? 1 : m[2] == "b" ? -1 : 0), alt: !!m[2], d: m[4] ? +m[4] : 1};
}
function midiBlanche(w){ return 12 * (Math.floor(w / 7) + 1) + BS[w % 7]; }
var PC = {"do": 0, "ré": 2, "re": 2, "mi": 4, "fa": 5, "sol": 7, "la": 9, "si": 11};
function preparer(air){   // notes = [touche blanche, début, durée, midi, phrase, syllabe] ; lo / hi = touches blanches à afficher au moins
  var t = 0, ns = [], lo = 1e9, hi = -1e9, ph = [], part = [];
  air.notes.forEach(function(phr, p){ var t0 = t, sy = air.paroles && air.paroles[p] ? air.paroles[p].split(/\s+/).filter(Boolean) : [], j = 0, ligne = [];
    phr.split(/\s+/).filter(Boolean).forEach(function(tok){ var x = lireNote(tok); if (!x) return;
      if (x.s) ligne.push({s: true, d: x.d});
      else { var d = x.midi - midiBlanche(x.wi), syl = sy[j++] || "";   // une touche noire demande aussi sa voisine
        ns.push([x.wi, t, x.d, x.midi, p, syl]); ligne.push({nom: BL[x.wi % 7] + (d > 0 ? "♯" : d < 0 ? "♭" : ""), oct: Math.floor(x.wi / 7), d: x.d, m: x.midi, syl: syl});
        lo = Math.min(lo, x.wi + (d < 0 ? -1 : 0)); hi = Math.max(hi, x.wi + (d > 0 ? 1 : 0)); }
      t += x.d; });
    ph.push([t0, t]); part.push(ligne); });
  var alt = ns.some(function(n){ return n[3] != midiBlanche(n[0]); }), vite = ns.filter(function(n){ return n[2] < 1; }).length / ns.length;
  // difficulté : notes par seconde, part de notes rapides, touches noires, plus de 8 touches blanches, longueur (« niv » dans airs.js pour forcer)
  var pts = ns.length / (t * 60 / air.bpm) * 2 + vite * 2 + (alt ? 1.5 : 0) + (hi - lo >= 8 ? 1.5 : 0) + (ns.length > 60 ? 1 : 0);
  var niv = air.niv || (pts < 3.5 ? 1 : pts < 6 ? 2 : pts < 10 ? 3 : 4);
  return {id: air.id, n: air.n, cat: air.cat || "Autres", bpm: air.bpm, notes: ns, lo: lo, hi: hi, alt: alt, niv: niv, pts: pts,
    ph: ph, part: part, paroles: !!air.paroles, perso: !!air.perso, acc: air.acc || accompagner(air, ns, t)};
}
// accompagnement : batterie sur les temps, basse sur l'accord (I, IV ou V) qui contient le plus de notes de la mélodie
function accompagner(air, ns, total){
  if (!ns.length) return [];
  var mes = air.mes || 4, L = mes == 3 ? 3 : 2, ana = air.anacrouse || 0, ton = air.ton ? PC[air.ton] : ns[ns.length - 1][3] % 12;
  var ACC = air.mineur ? [[0, [0, 3, 7]], [5, [5, 8, 0]], [7, [7, 11, 2]]] : [[0, [0, 4, 7]], [5, [5, 9, 0]], [7, [7, 11, 2]]], ev = [], prec = 0;
  for (var b0 = ana; b0 < total - .01; b0 += L){
    var sc = [0, 0, 0];
    ns.forEach(function(n){ var a = Math.max(n[1], b0), z = Math.min(n[1] + n[2], b0 + L); if (z <= a) return;
      var w = (z - a) * (Math.abs(n[1] - b0) < .01 ? 2 : 1), pc = ((n[3] - ton) % 12 + 12) % 12;
      ACC.forEach(function(c, i){ if (c[1].indexOf(pc) >= 0) sc[i] += w; }); });
    var best = prec; ACC.forEach(function(c, i){ if (sc[i] > sc[best] + .01) best = i; }); prec = best;
    var bm = 36 + (ton + ACC[best][0]) % 12; if (bm < 40) bm += 12;
    var dur = Math.min(L, total - b0); ev.push([b0, "b", bm, L == 2 && dur > 1 ? .9 : dur * .9]);
    if (L == 2 && dur > 1) ev.push([b0 + 1, "b", bm + 7, .9]); }
  for (var b = ana; b < total - .01; b += 1){ var k = Math.round(b - ana) % mes;
    ev.push([b, "h", 0, .05]);
    if (k == 0 || (mes == 4 && k == 2)) ev.push([b, "k", 0, .2]); else if (mes == 4 || k == 1) ev.push([b, "s", 0, .1]); }
  return ev.sort(function(x, y){ return x[0] - y[0]; }); }
var NIVEAUX = ["", "Facile", "Moyen", "Difficile", "Expert"];
var CH = {}, ORDRE = [];
(window.MusiqueAirs || []).forEach(function(a){ CH[a.id] = preparer(a); ORDRE.push(a.id); });
// ---------- « Jouer mon morceau » : un morceau du séquenceur devient un air (lot B) ----------
// Séquenceur (app.js) : rangs[r][pas] = durée en pas (croches) de la note qui commence au pas ; rangs 0 à 5 = mélodie (aigu en haut),
// 6 et 7 = basse, 8 charley, 9 caisse claire, 10 grosse caisse ; note = 60 (36 pour la basse) + gamme[deg % 5] + 12 × (deg div 5).
var NOMS12 = ["do","do#","ré","ré#","mi","fa","fa#","sol","sol#","la","la#","si"];
function airDuMorceau(m, i){
  var D = window.Musique.DEFS, sc = window.Musique.AMBIANCES[m.amb] || [0, 2, 4, 7, 9], tot = (m.pages || 1) * 8, mel = [], acc = [], mute = m.mute || {};
  var haut = function(r, base){ var dg = D[r].deg; return base + sc[dg % 5] + 12 * Math.floor(dg / 5); };
  var ls = window.Musique.suite(m), MR = window.Musique.melRangs(m), du = window.Musique.duree; tot = ls.length;   // les pas dans l'ordre de lecture choisi (lot C)
  for (var p = 0; p < tot; p++){ var st = ls[p];
    for (var q = 0; q < MR.length; q++){ var r = MR[q], L = m.rangs[r][st]; if (L > 0){ mel.push([p, du(m, st, L), haut(r, 60)]); break; } }   // la note la plus aiguë qui commence là
    for (var r2 = 6; r2 <= 10; r2++){ var L2 = m.rangs[r2][st]; if (!(L2 > 0) || mute[D[r2].type]) continue;
      if (D[r2].type == "b") acc.push([p / 2, "b", haut(r2, 36), du(m, st, L2) / 2 * .95]); else acc.push([p / 2, ["k", "s", "h"][D[r2].id], 0, .1]); } }
  if (!mel.length || mute.m) return null;
  var phrases = [], t = 0;   // une phrase par page de 8 pas ; une note coupe celle d'avant
  for (var pg = 0; pg < tot / 8; pg++){ var tk = [], deb = pg * 8, fin = deb + 8;
    mel.forEach(function(n, j){ if (n[0] < deb || n[0] >= fin) return;
      if (n[0] > t) tk.push("-:" + (n[0] - Math.max(t, deb)) / 2);
      var d = Math.min(n[1], j + 1 < mel.length ? mel[j + 1][0] - n[0] : n[1]); tk.push(NOMS12[n[2] % 12] + (Math.floor(n[2] / 12) - 1) + ":" + d / 2); t = n[0] + d; });
    if (t < fin && pg < tot / 8 - 1){ tk.push("-:" + (fin - Math.max(t, deb)) / 2); t = fin; }
    if (tk.length) phrases.push(tk.join(" ")); }
  return preparer({id: "moi" + i, n: window.Musique.nomDe ? window.Musique.nomDe(i) : "Mon morceau " + (i + 1), cat: "Mes morceaux", bpm: m.bpm || 100, notes: phrases, acc: acc.sort(function(a, b){ return a[0] - b[0]; }), perso: true}); }
function majMorceaux(){ var b = window.Musique.banque ? window.Musique.banque() : null;
  Object.keys(CH).forEach(function(k){ if (/^moi\d+$/.test(k)) delete CH[k]; });
  for (var i = 0; i < (b ? b.songs.length : 0); i++){ var m = b && b.songs[i], a = null; try { a = m ? airDuMorceau(m, i) : null; } catch(e){ a = null; } if (a) CH["moi" + i] = a; else delete CH["moi" + i]; } }
// ---------- air du jour : le même pour toute la famille, une seule tentative classée (vitesse normale) ----------
function cleJour(){ var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function airDuJour(){ var k = cleJour(), h = k; h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); h ^= h >>> 15; return ORDRE[(h >>> 0) % ORDRE.length]; }
function jourFait(){ var j = {}; try { j = JSON.parse(localStorage.getItem("musique.hero.jour") || "{}") || {}; } catch(e){} return j; }
function jourTente(){ return localStorage.getItem("musique.hero.jourTry") == String(cleJour()) || jourFait()[cleJour()] != null; }
function compterJour(r){   // fin de la tentative classée (finie ou arrêtée : elle compte dès le départ)
  if (r.compte) return; r.compte = true; var j = jourFait(); j[cleJour()] = r.pts; garder("musique.hero.jour", j);
  if (window.LudoScores) Promise.resolve(window.LudoScores.submit("pianohero", "daily:" + cleJour(), r.pts, false)).then(function(x){ if (x && !el.end.hidden) el.endt.textContent += " · classement : " + window.LudoScores.rankText(x); }).catch(function(){}); }
function envoyerEtoiles(){ var n = 0; for (var k in rec) n += +rec[k] || 0; if (n && window.LudoScores) Promise.resolve(window.LudoScores.submit("pianohero", "etoiles", n, false)).catch(function(){}); }
CH.__cal = preparer({id: "__cal", n: "Réglage du décalage", bpm: 90, notes: ["sol4 sol4 sol4 sol4 sol4 sol4 sol4 sol4 sol4 sol4 sol4 sol4"]}); CH.__cal.cal = true;
// ---------- disposition : 8 touches blanches (portrait) ou 15 (paysage), touches noires si besoin ----------
var lay = {grand: false, nb: 8, fen: [28], i: 0, base: 28, id: ""}, touches = [], parMidi = {}, codeK = {};
var CODES8 = ["KeyA","KeyS","KeyD","KeyF","KeyG","KeyH","KeyJ","KeyK"], NOIRES8 = ["KeyW","KeyE","KeyR","KeyT","KeyY","KeyU","KeyI"];
var CODES15 = ["KeyZ","KeyX","KeyC","KeyV","KeyB","KeyN","KeyM","KeyQ","KeyW","KeyE","KeyR","KeyT","KeyY","KeyU","KeyI"],
    NOIRES15 = ["KeyS","KeyD","KeyF","KeyG","KeyH","KeyJ","KeyK","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7","Digit8"];
function fenetres(c, nb){   // premières touches blanches possibles (plusieurs si l'air ne tient pas : bouton d'octave)
  var span = c.hi - c.lo + 1; if (span <= nb) return [c.lo - Math.floor((nb - span) / 2)];   // juste les touches de l'air (5 au moins)
  var f = []; for (var b = c.lo; b + nb - 1 < c.hi; b += 7) f.push(b); f.push(c.hi - nb + 1); return f; }
function fenDe(f, nb, w){ for (var i = 0; i < f.length; i++) if (w >= f[i] && w <= f[i] + nb - 1) return i; return 0; }   // fenêtre qui montre la touche w
function disposer(){
  var c = CH[cur], pays = innerWidth > innerHeight && innerWidth >= 560, doigt = matchMedia("(pointer:coarse)").matches;
  var span = c.hi - c.lo + 1, grand = pays && (doigt || span > 8), nb = Math.max(5, grand ? span : Math.min(span, 8)), f = fenetres(c, nb), i = lay.grand == grand && lay.id == cur ? Math.min(lay.i, f.length - 1) : fenDe(f, nb, c.notes[0][0]);
  lay = {grand: grand, nb: nb, fen: f, i: i, base: f[i], id: cur};
  el.hero.classList.toggle("grand", grand); batirTouches(); }
function batirTouches(){
  var nb = lay.nb, noires = CH[cur].alt, deux = nb > 8, bl = [], no = [];   // touches noires seulement si l'air en a
  for (var i = 0; i < nb; i++){ var w = lay.base + i, m = midiBlanche(w), c = COLS[deux ? w % 7 : i];
    bl.push({m: m, x: i / nb, w: 1 / nb, noir: false, c: c, court: BL[w % 7], nom: BL[w % 7] + (deux && w % 7 == 0 ? Math.floor(w / 7) : ""), code: (deux ? CODES15 : CODES8)[i]});
    if (noires && i < nb - 1 && w % 7 != 2 && w % 7 != 6)
      no.push({m: m + 1, x: (i + .7) / nb, w: .6 / nb, noir: true, c: c, court: BL[w % 7] + "♯", nom: "", code: (deux ? NOIRES15 : NOIRES8)[i]}); }
  touches = bl.concat(no); parMidi = {}; codeK = {}; el.keys.innerHTML = "";
  el.keys.classList.toggle("noires", noires);
  touches.forEach(function(tc, k){ parMidi[tc.m] = k; codeK[tc.code] = k;
    var b = document.createElement("button"); b.className = "key" + (tc.noir ? " noire" : ""); b.type = "button";
    b.style.left = (tc.x * 100) + "%"; b.style.width = (tc.w * 100) + "%"; b.style.setProperty("--k", tc.c);
    b.appendChild(document.createTextNode(tc.nom));
    var kb = document.createElement("small"); kb.className = "kb"; kb.textContent = lib(tc.code); b.appendChild(kb);
    b.addEventListener("pointerdown", function(e){ e.preventDefault(); b.classList.add("p"); appui(k); });
    ["pointerup","pointerleave","pointercancel"].forEach(function(ev){ b.addEventListener(ev, function(){ b.classList.remove("p"); relache(k); }); });
    el.keys.appendChild(b); });
  el.oct.hidden = lay.fen.length < 2; majOct(false); }
function majOct(alerte){ if (el.oct.hidden) return; el.oct.textContent = lay.i < lay.fen.length - 1 ? "▲ Plus aigu" : "▼ Plus grave"; el.oct.classList.toggle("alerte", !!alerte); }
function $(id){ return document.getElementById(id); }
var el = {pass: $("hpass"), part: $("hpart"), pv: $("hpv"), pc: $("hpc"), hero: $("hero"), cv: $("hcv"), keys: $("hkeys"), liste: $("hliste"), sc: $("hsc"), co: $("hco"), st: $("hst"), fb: $("hfb"), end: $("hend"), endt: $("hendt"), go: $("hgo"), demo: $("hdemo"),
  menu: $("hmenu"), jeu: $("hjeu"), titre: $("htitre"), x: $("hx"), oct: $("hoct")};
var tri = "niv"; try { tri = localStorage.getItem("musique.hero.tri") || "niv"; } catch(e){}
var prefs = {entr: false, acc: true, par: true}, decal = 0, scores = {}, passage = -1, jour = false;   // jour : on joue l'air du jour   // décalage en ms : temps entre la tuile sur la ligne et l'appui du joueur
try { var pr = JSON.parse(localStorage.getItem("musique.hero.prefs") || "null"); if (pr) prefs = Object.assign(prefs, pr); } catch(e){}
try { decal = +localStorage.getItem("musique.hero.decal") || 0; scores = JSON.parse(localStorage.getItem("musique.hero.scores") || "{}") || {}; } catch(e){}
function garder(k, v){ try { localStorage.setItem(k, typeof v == "string" ? v : JSON.stringify(v)); } catch(e){} }
var cx = el.cv.getContext("2d"), cur = "clair", lent = prefs.lent !== false, run = null, raf = 0, rec = {}, parts = [], banniere = null, dernier = 0;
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
  puces($("hvit"), [["lent","🐢 Lent"],["normal","🐇 Normal"]], function(){ return lent ? "lent" : "normal"; }, function(v){ lent = v == "lent"; prefs.lent = lent; garder("musique.hero.prefs", prefs); });
  puces($("hmode"), [["jeu","🎮 Jeu"],["entr","🎓 Entraînement"]], function(){ return prefs.entr ? "entr" : "jeu"; }, function(v){ prefs.entr = v == "entr"; garder("musique.hero.prefs", prefs); });
  var bo = $("hopts"); bo.innerHTML = "";
  [["acc","🥁 Accompagnement"],["par","🎤 Paroles"]].forEach(function(o){ var b = document.createElement("button"); b.type = "button"; b.className = "btn" + (prefs[o[0]] ? " on" : ""); b.textContent = o[1];
    b.addEventListener("click", function(){ prefs[o[0]] = !prefs[o[0]]; garder("musique.hero.prefs", prefs); majMenus(); }); bo.appendChild(b); });
  var br = $("hregl"); br.innerHTML = "";
  var bc = document.createElement("button"); bc.type = "button"; bc.className = "btn"; bc.textContent = "⏱ Régler le décalage" + (decal ? " (" + (decal > 0 ? "+" : "") + decal + " ms)" : "");
  bc.addEventListener("click", function(){ cur = "__cal"; versJeu(); }); br.appendChild(bc);
  if (decal){ var b0 = document.createElement("button"); b0.type = "button"; b0.className = "btn"; b0.textContent = "Remettre à 0";
    b0.addEventListener("click", function(){ decal = 0; garder("musique.hero.decal", "0"); majMenus(); }); br.appendChild(b0); }
  puces($("htri"), [["niv","Par difficulté"],["cat","Par thème"]], function(){ return tri; }, function(v){ tri = v; try { localStorage.setItem("musique.hero.tri", v); } catch(e){} });
  el.liste.innerHTML = ""; majMorceaux();
  var dj = airDuJour(), fait = jourFait()[cleJour()], cj = document.createElement("button"); cj.type = "button"; cj.className = "carte jour";
  cj.innerHTML = '<span class="ico">🌞</span><span class="tt">Air du jour : ' + CH[dj].n + '<small>' + (fait != null ? "Joué aujourd'hui : " + fait + " points · rejouer hors classement" : jourTente() ? "Tentative du jour déjà commencée" : "Le même pour toute la famille · une seule tentative classée, en vitesse normale") + '</small></span>';
  cj.addEventListener("click", function(){ cur = dj; jour = true; versJeu(); }); el.liste.appendChild(cj);
  var cle = function(k){ return tri == "niv" ? CH[k].niv : CH[k].cat; }, groupes = [];
  var ordre = ORDRE.slice().sort(function(a, b){ return CH[a].pts - CH[b].pts; });   // du plus simple au plus dur
  ordre.forEach(function(k){ if (groupes.indexOf(cle(k)) < 0) groupes.push(cle(k)); });
  if (tri == "niv") groupes.sort(); else groupes = ORDRE.map(function(k){ return CH[k].cat; }).filter(function(c, i, l){ return l.indexOf(c) == i; });
  groupes.forEach(function(g){ var h = document.createElement("div"); h.className = "hcat"; h.textContent = tri == "niv" ? NIVEAUX[g] + " " + "●●●●".slice(0, g) + "○○○○".slice(0, 4 - g) : g; el.liste.appendChild(h);
  ordre.filter(function(k){ return cle(k) == g; }).forEach(function(k){ var c = CH[k], b = document.createElement("button"); b.type = "button"; b.className = "carte";
    var info = (tri == "niv" ? c.cat : NIVEAUX[c.niv]) + " · " + c.notes.length + " notes" + (c.hi - c.lo >= 8 ? " · 2 octaves" : "") + (c.alt ? " · touches noires" : "");
    b.innerHTML = '<span class="ico">🎵</span><span class="tt">' + c.n + '<small>' + info + '</small></span><span class="et">' + etoiles(rec[k] || 0) + '</span>';
    b.addEventListener("click", function(){ cur = k; versJeu(); }); el.liste.appendChild(b); }); });
  var hm = document.createElement("div"); hm.className = "hcat"; hm.textContent = "Mes morceaux"; el.liste.appendChild(hm); var nm = 0;
  [0, 1, 2].forEach(function(i){ var c = CH["moi" + i]; if (!c) return; nm++; var b = document.createElement("button"); b.type = "button"; b.className = "carte";
    b.innerHTML = '<span class="ico">🎼</span><span class="tt">' + c.n + '<small>Composé dans le séquenceur · ' + c.notes.length + ' notes · ' + NIVEAUX[c.niv] + '</small></span>';
    b.addEventListener("click", function(){ cur = "moi" + i; versJeu(); }); el.liste.appendChild(b); });
  if (!nm){ var p = document.createElement("p"); p.className = "aidek"; p.textContent = "Compose une mélodie dans le Séquenceur : elle se jouera ici, avec ta basse et ta batterie."; el.liste.appendChild(p); } }
function versMenu(){ arreter(); jour = false; el.hero.classList.remove("grand"); el.jeu.hidden = true; el.menu.hidden = false; el.titre.textContent = "Piano Hero"; el.x.textContent = "◀ Atelier"; majMenus(); }
function versJeu(){ arreter(); el.menu.hidden = true; el.jeu.hidden = false; disposer(); passage = -1; majPassage();
  el.demo.hidden = el.part.hidden = !!CH[cur].cal; el.menu.hidden = true; el.jeu.hidden = false; el.end.hidden = true; el.titre.textContent = (jour ? "🌞 " : "") + CH[cur].n; el.x.textContent = "◀ Airs"; majMenus(); dessiner(-2, 0); }
function majPassage(){   // en entraînement : tout l'air, ou une phrase qui tourne en boucle
  var c = CH[cur], on = prefs.entr && !jour && !c.cal && c.ph.length > 1; el.pass.hidden = !on; if (!on) return;
  el.pass.innerHTML = '<option value="-1">Tout l\'air</option>' + c.ph.map(function(p, i){ return '<option value="' + i + '">🔁 Phrase ' + (i + 1) + '</option>'; }).join("");
  el.pass.value = passage; }
function partition(){   // la liste des notes, phrase par phrase
  var c = CH[cur], h = "";
  c.part.forEach(function(l, i){ h += '<div class="prow"><span class="pnum">' + (i + 1) + '</span><div class="pnotes">';
    l.forEach(function(n){ var w = Math.round(26 + Math.min(n.d, 4) * 12);
      if (n.s) h += '<span class="pnote sil" style="min-width:' + w + 'px">·</span>';
      else { var k = parMidi[n.m], col = k !== undefined ? touches[k].c : "var(--faint)";
        h += '<span class="pnote" style="min-width:' + w + 'px;--k:' + col + '"><span>' + n.nom + '<sub>' + n.oct + '</sub></span>' + (prefs.par && n.syl ? '<small>' + n.syl + '</small>' : '') + '</span>'; } });
    h += '</div></div>'; });
  el.pc.innerHTML = h + '<p class="aidek">Notes de la plus grave à la plus aiguë : do ré mi fa sol la si ; le petit chiffre est l\'octave (do4 = do du milieu du piano), ♯ = touche noire. Plus la case est large, plus la note dure.</p>';
  $("hpt").textContent = c.n; el.pv.hidden = false; }
function ouvrir(){ el.hero.hidden = false; document.body.style.overflow = "hidden"; versMenu(); }
function fermer(){ arreter(); el.hero.hidden = true; el.hero.classList.remove("grand"); document.body.style.overflow = ""; }

// ---------- touches : souris, doigt, clavier d'ordinateur (A-K en portrait ; Z-M et Q-I en paysage, noires au-dessus) ----------
function lib(c){ return window.Musique.lib ? window.Musique.lib(c) : c.replace(/^(Key|Digit)/, ""); }
window.addEventListener("musique-etiquettes", function(){ [].forEach.call(el.keys.children, function(b, i){ var k = b.querySelector(".kb"); if (k && touches[i]) k.textContent = lib(touches[i].code); }); });

function afficher(t, bon){ el.fb.textContent = t; el.fb.style.color = bon ? css("--onring") : "#ff5d73"; el.fb.classList.add("on"); clearTimeout(afficher.t); afficher.t = setTimeout(function(){ el.fb.classList.remove("on"); }, 420); }
function etoilesRun(){ var pc = run && run.total ? run.touches / run.total : 0; return pc >= .95 ? 3 : pc >= .75 ? 2 : pc >= .5 ? 1 : 0; }
function maj(){ el.sc.textContent = run ? run.pts : 0; el.co.textContent = run ? run.combo : 0; el.st.textContent = etoiles(etoilesRun()); }

function lancer(auto, encore){
  arreter(); var ch = CH[cur], k = (lent && !ch.cal && !jour ? .7 : 1) * ch.bpm / 60, entr = prefs.entr && !auto && !ch.cal && !jour, p = entr ? passage : -1;   // temps par seconde
  var b0 = p >= 0 ? ch.ph[p][0] : 0, b1 = p >= 0 ? ch.ph[p][1] : 1e9, dans = function(x){ return x >= b0 - .001 && x < b1 - .001; };
  run = {auto: !!auto, entr: entr, cal: !!ch.cal, boucle: p >= 0, t0: performance.now(), lead: encore ? 1.2 : 2.2, pts: 0, combo: 0, parfaits: 0, touches: 0, fin: 0, bas: {}, ecarts: [], ia: 0,
    notes: ch.notes.filter(function(n){ return dans(n[1]); }).map(function(n){ return {w: n[0], m: n[3], syl: n[5], t: (n[1] - b0) / k, d: n[2] / k, long: n[2] >= 1.5, etat: 0, tenue: true, paye: false, flash: 0}; }),
    acc: prefs.acc && !ch.cal ? ch.acc.filter(function(e){ return dans(e[0]); }).map(function(e){ return {t: (e[0] - b0) / k, s: e[1], m: e[2], d: e[3] / k}; }) : []};
  run.total = run.notes.length; if (!run.total){ run = null; return; }
  if (jour && !auto && !jourTente()){ run.classe = true; garder("musique.hero.jourTry", String(cleJour())); }
  var last = run.notes[run.notes.length - 1]; run.fin = last.t + last.d + (run.boucle ? .3 : 1);
  parts = []; banniere = null; dernier = performance.now();
  el.end.hidden = true; el.go.textContent = "■ Arrêter"; maj(); boucle(); }
function arreter(){ if (run && run.classe) compterJour(run); run = null; cancelAnimationFrame(raf); [].forEach.call(el.keys.children, function(b){ b.classList.remove("attendu"); }); if (el.go) el.go.textContent = "▶ Jouer"; maj(); }
function temps(){ return (performance.now() - run.t0) / 1000 - run.lead; }

// ---------- effets ----------
function eclats(k, n, couleur, fort){ var W = el.cv.clientWidth, H = el.cv.clientHeight, tc = touches[k], x = (tc.x + tc.w / 2) * W, y = H - 14;
  for (var i = 0; i < n; i++){ var a = -Math.PI / 2 + (Math.random() - .5) * (fort ? 3.2 : 2), v = (fort ? 160 : 90) + Math.random() * (fort ? 220 : 120);
    parts.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: .5 + Math.random() * .5, max: 1, c: couleur, r: 2 + Math.random() * (fort ? 4 : 3)}); }
  parts.push({anneau: true, x: x, y: y, vie: .35, max: .35, c: couleur}); }
function fete(serie){
  var W = el.cv.clientWidth, H = el.cv.clientHeight;
  for (var i = 0; i < 40 + Math.min(serie, 30) * 2; i++) parts.push({x: Math.random() * W, y: H * .15 + Math.random() * 30, vx: (Math.random() - .5) * 120, vy: 40 + Math.random() * 160, g: 220, vie: 1 + Math.random() * .8, max: 1.8, c: COLS[i % 8], r: 3 + Math.random() * 3, carre: true});
  banniere = {txt: serie >= 20 ? "SÉRIE LÉGENDAIRE !" : serie >= 10 ? "SUPER SÉRIE ×" + serie : "SÉRIE ×" + serie, t: performance.now()}; }

function appui(l){
  var tc = touches[l]; if (!tc) return;
  if (!run || run.auto){ window.Musique.note(tc.m - 60, .45); return; }
  var brut = temps(), t = run.cal ? brut : brut - decal / 1000, meilleur = null, mg = run.cal ? .5 : .3;
  run.notes.forEach(function(n){ if (n.m != tc.m || n.etat) return; var e = Math.abs(n.t - t); if (e < mg){ mg = e; meilleur = n; } });
  if (!meilleur){ window.Musique.note(tc.m - 60, .45); run.combo = 0; run.parfaits = 0; afficher(run.entr ? "Pas celle-là" : "Raté", false); maj(); return; }
  if (run.cal) run.ecarts.push(brut - meilleur.t);
  var par = mg < .11;
  meilleur.etat = par ? 2 : 1; meilleur.flash = performance.now(); run.bas[l] = meilleur; run.touches++; run.combo++;
  run.parfaits = par ? run.parfaits + 1 : 0;
  run.pts += Math.round((par ? 100 : 60) * (1 + Math.min(run.combo, 20) / 20));
  meilleur.coupe = window.Musique.note(meilleur.m - 60, Math.max(meilleur.d, .3));   // un seul son, qui dure autant que la tuile
  eclats(l, par ? 14 : 6, tc.c, par); afficher(par ? "Parfait !" : "Bien", true);
  if (par && run.parfaits >= 5 && run.parfaits % 5 == 0) fete(run.parfaits);
  maj(); }
function relache(l){ if (!run || run.auto) return; var n = run.bas[l], t = temps();
  if (n && t < n.t + n.d - .05 && n.coupe) n.coupe();   // lâcher la touche arrête le son
  if (n && !n.paye && t < n.t + n.d * .8) n.tenue = false; run.bas[l] = null; }

function boucle(){ if (!run) return; var t = temps();
  if (run.entr){   // l'air attend la bonne note : le temps s'arrête quand la tuile touche la ligne
    var att = null; for (var i = 0; i < run.notes.length; i++) if (!run.notes[i].etat){ att = run.notes[i]; break; }
    if (att && t > att.t){ run.t0 += (t - att.t) * 1000; t = att.t; }
    var ka = att && t >= att.t - .25 ? parMidi[att.m] : -1;
    [].forEach.call(el.keys.children, function(b, j){ b.classList.toggle("attendu", j === ka); }); }
  while (run.ia < run.acc.length && run.acc[run.ia].t <= t + .08){ var ev = run.acc[run.ia++]; if (ev.t >= t - .05) window.Musique.acc(ev.s, ev.m, ev.d, ev.t - t); }   // un peu à l'avance
  run.notes.forEach(function(n){
    if ((run.auto || run.entr) && !n.etat && t >= n.t - .6 && parMidi[n.m] === undefined && lay.fen.length > 1){   // « voir comment » et l'entraînement suivent l'air d'une octave à l'autre
      var w = n.w; lay.i = fenDe(lay.fen, lay.nb, w); lay.base = lay.fen[lay.i]; batirTouches(); }
    if (run.auto && !n.etat && t >= n.t){ n.etat = 2; n.flash = performance.now(); window.Musique.note(n.m - 60, Math.max(n.d, .3)); var k = parMidi[n.m];
      if (k !== undefined){ eclats(k, 8, touches[k].c, false); var b = el.keys.children[k]; b.classList.add("p"); setTimeout(function(){ b.classList.remove("p"); }, Math.min(n.d * 1000, 400)); } }
    else if (!run.auto && !run.entr && !n.etat && t > n.t + .3){ n.etat = -1; run.combo = 0; run.parfaits = 0; afficher("Raté", false); maj(); }
    if (!run.auto && n.etat > 0 && n.long && !n.paye && t >= n.t + n.d){ n.paye = true; if (n.tenue){ run.pts += 50; afficher("Tenue ! +50", true); maj(); } } });
  dessiner(t, 1);
  if (t > run.fin) return fin();
  raf = requestAnimationFrame(boucle); }

function fin(){
  var r = run, e = etoilesRun(); arreter();
  if (r.boucle){ lancer(false, true); return; }   // phrase en boucle : on recommence aussitôt
  el.end.hidden = false;
  if (r.cal){ var ec = r.ecarts.slice(2).sort(function(a, b){ return a - b; });
    if (ec.length >= 5){ decal = Math.round(ec[Math.floor(ec.length / 2)] * 1000); garder("musique.hero.decal", String(decal));
      el.endt.textContent = "Décalage réglé : " + (decal > 0 ? "+" : "") + decal + " ms. " + (Math.abs(decal) < 30 ? "Presque rien, tout va bien." : decal > 0 ? "Tu tapes un peu après la ligne : Piano Hero en tiendra compte." : "Tu tapes un peu avant la ligne : Piano Hero en tiendra compte."); }
    else el.endt.textContent = "Pas assez de notes jouées : recommence en tapant quand chaque tuile touche la ligne.";
    return; }
  if (r.auto) el.endt.textContent = "Voilà comment ça se joue. À toi !";
  else if (r.entr) el.endt.textContent = "Bravo, tu as joué l'air en entier ! Passe en mode 🎮 Jeu (menu des airs) pour gagner des étoiles.";
  else if (CH[cur].perso) el.endt.textContent = "Score " + r.pts + " · " + r.touches + " / " + r.total + " notes · " + etoiles(e) + " (ton morceau : pas de record)";
  else { el.endt.textContent = (r.classe ? "🌞 Air du jour : " : jour ? "Air du jour, hors classement : " : "") + "Score " + r.pts + " · " + r.touches + " / " + r.total + " notes · " + etoiles(e);
    if (r.classe) compterJour(r);
    if (e > (rec[cur] || 0)){ rec[cur] = e; garder("musique.hero", rec); envoyerEtoiles(); }
    var cle = cur + "|" + (lent && !jour ? "lent" : "normal"), av = scores[cle];
    if (!av || r.pts > av.pts){ scores[cle] = {n: CH[cur].n, pts: r.pts, et: e}; garder("musique.hero.scores", scores); if (av) el.endt.textContent += " · nouveau record !"; }
    if (e == 3) fete(r.parfaits || 10); } }

// ---------- dessin ----------
function tuile(x, y0, ww, h, tc, bg, lum, syl){
  var r = tc.noir ? 6 : 9;
  function forme(){ cx.beginPath(); cx.roundRect ? cx.roundRect(x, y0, ww, h, r) : cx.rect(x, y0, ww, h); }
  cx.fillStyle = tc.c; forme(); cx.fill();
  if (tc.noir){ cx.fillStyle = "rgba(20,14,40,.42)"; cx.fill(); }   // touche noire : même couleur que sa voisine, plus foncée
  cx.lineWidth = 2; cx.strokeStyle = bg; cx.stroke();
  if (lum > 0){ cx.fillStyle = "rgba(255,255,255," + (.7 * lum) + ")"; forme(); cx.fill(); }
  cx.fillStyle = "rgba(255,255,255,.45)"; cx.beginPath(); cx.roundRect ? cx.roundRect(x + 4, y0 + 3, ww - 8, 5, 3) : cx.rect(x + 4, y0 + 3, ww - 8, 5); cx.fill();
  cx.fillStyle = "rgba(0,0,0,.3)"; cx.fillRect(x + 3, y0 + h - 4, ww - 6, 3);
  cx.fillStyle = "#fff"; cx.textAlign = "center";
  if (syl){ cx.font = "800 " + (ww < 40 ? 11 : 13) + "px sans-serif"; cx.fillText(syl, x + ww / 2, y0 + h - 9, ww - 4);   // paroles : la syllabe en grand, la note au-dessus si la place le permet
    if (h >= 40){ cx.font = "600 10px sans-serif"; cx.globalAlpha *= .75; cx.fillText(tc.court, x + ww / 2, y0 + h - 25); cx.globalAlpha /= .75; } }
  else { cx.font = "700 " + (tc.noir || ww < 40 ? 11 : 12) + "px sans-serif"; cx.fillText(tc.court, x + ww / 2, y0 + h - 9); } }
function dessiner(t, anime){
  var dpr = window.devicePixelRatio || 1, W = el.cv.clientWidth, H = el.cv.clientHeight, now = performance.now(), dt = Math.min(.05, (now - dernier) / 1000); dernier = now;
  if (!W) return;
  if (el.cv.width != Math.round(W * dpr)){ el.cv.width = Math.round(W * dpr); el.cv.height = Math.round(H * dpr); }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  var bg = css("--bg"), ly = H - 14, w = W / lay.nb, v = vitesse(), serie = run ? run.parfaits : 0, line = css("--padline");
  cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
  for (var i = 1; i < lay.nb; i++){ cx.fillStyle = line; cx.fillRect(i * w - .5, 0, 1, H); }
  touches.forEach(function(tc){ if (!tc.noir) return; cx.globalAlpha = .35; cx.fillStyle = line; cx.fillRect(tc.x * W, 0, tc.w * W, ly); cx.globalAlpha = 1; });
  if (serie >= 3){ var g = cx.createLinearGradient(0, ly - 120, 0, ly); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, css("--onring")); cx.globalAlpha = Math.min(.35, serie / 40); cx.fillStyle = g; cx.fillRect(0, ly - 120, W, 120); cx.globalAlpha = 1; }
  cx.fillStyle = css("--onring"); cx.fillRect(0, ly, W, 3 + Math.min(serie, 20) / 4);
  if (!run){ cx.fillStyle = css("--dim"); cx.font = "600 14px sans-serif"; cx.textAlign = "center";
    if (CH[cur].cal){ cx.fillText("Touche ▶ Jouer, puis tape la touche", W / 2, H / 2 - 20); cx.fillText("pile quand chaque tuile touche la ligne.", W / 2, H / 2); cx.font = "600 12px sans-serif"; cx.fillText("Utile avec un casque ou une enceinte Bluetooth.", W / 2, H / 2 + 24); }
    else cx.fillText(prefs.entr ? "🎓 Entraînement : l'air t'attend. Touche ▶ Jouer" : "Touche ▶ Jouer", W / 2, H / 2);
    if (lay.fen.length > 1 && !lay.grand){ cx.font = "600 12px sans-serif"; cx.fillText("Air sur deux octaves : tourne le téléphone ⟳", W / 2, H / 2 + 24); cx.fillText("ou change d'octave avec le bouton ▲ ▼", W / 2, H / 2 + 42); } }
  else { var haut = false, bas = false, hi = touches.length ? touches[lay.nb - 1].m : 0;
  [false, true].forEach(function(noires){ run.notes.forEach(function(n){
    var k = parMidi[n.m], tc = touches[k];
    if (!tc){ if (!noires && !n.etat && n.t - t < 2.5 && t < n.t + .3){ if (n.m > hi) haut = true; else bas = true; } return; }   // hors du clavier affiché
    if (tc.noir != noires) return;   // les touches noires par-dessus
    var yb = ly - (n.t - t) * v, yt = yb - n.d * v, lum = 0, x = tc.x * W + (tc.noir ? 1 : 4), ww = tc.w * W - (tc.noir ? 2 : 8), GAP = 7;
    if (n.etat > 0){   // jouée : la tuile reste tant que la note dure, et se vide par le bas (tenue)
      if (t > n.t + n.d + .05) return;
      yb = Math.min(yb, ly); lum = Math.max(0, 1 - (now - n.flash) / 260);
      if (n.long && !n.tenue) cx.globalAlpha = .45; }
    else if (yb < 0 || yt > H) return;
    else if (n.etat < 0) cx.globalAlpha = .3;
    var h = yb - yt - GAP; if (n.etat <= 0 && h < 22) h = 22; if (h < 6){ cx.globalAlpha = 1; return; } var y0 = yb - GAP - h;
    if (n.etat > 0){   // petit rebond à l'appui et halo tant que la note est tenue
      var s = 1 + .08 * lum; cx.save(); cx.translate(x + ww / 2, y0 + h); cx.scale(s, 1); cx.translate(-(x + ww / 2), -(y0 + h));
      cx.shadowColor = tc.c; cx.shadowBlur = 16; tuile(x, y0, ww, h, tc, bg, lum, prefs.par && n.syl); cx.restore(); }
    else tuile(x, y0, ww, h, tc, bg, 0, prefs.par && n.syl);
    cx.globalAlpha = 1; }); });
  if (haut || bas){ cx.globalAlpha = .5 + .5 * Math.sin(now / 120); cx.fillStyle = css("--onring"); cx.fillRect(haut ? W - 6 : 0, 0, 6, ly); cx.globalAlpha = 1; }
  majOct(haut || bas); }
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

function quitterJour(){ return !(run && run.classe && !run.auto) || confirm("Arrêter l'air du jour ? Ta seule tentative classée comptera avec " + run.pts + " points."); }
el.x.addEventListener("click", function(){ if (!quitterJour()) return; el.pv.hidden = true; if (!el.jeu.hidden) versMenu(); else fermer(); });
el.go.addEventListener("click", function(){ if (run){ if (quitterJour()) arreter(); } else lancer(false); });
el.demo.addEventListener("click", function(){ lancer(true); });
el.pass.addEventListener("change", function(){ passage = +el.pass.value; if (run) lancer(false); });
el.part.addEventListener("click", partition);
$("hpf").addEventListener("click", function(){ el.pv.hidden = true; });
el.pv.addEventListener("click", function(e){ if (e.target == el.pv) el.pv.hidden = true; });
el.oct.addEventListener("click", function(){ lay.i = (lay.i + 1) % lay.fen.length; lay.base = lay.fen[lay.i]; batirTouches(); if (!run) dessiner(-2, 0); });
var pauseA = 0;
document.addEventListener("visibilitychange", function(){
  if (!run) return;
  if (document.hidden){ pauseA = performance.now(); cancelAnimationFrame(raf); }
  else if (pauseA){ run.t0 += performance.now() - pauseA + 1500; pauseA = 0; dernier = performance.now(); boucle(); }   // on reprend 1,5 s avant l'endroit quitté
});
var presse = {};
document.addEventListener("keydown", function(e){
  if (el.hero.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code == "Escape"){ e.preventDefault(); if (!el.pv.hidden) el.pv.hidden = true; else el.x.click(); return; }
  if (el.jeu.hidden) return;
  if (e.code == "Space"){ e.preventDefault(); if (!e.repeat) el.go.click(); return; }
  var l = codeK[e.code]; if (l === undefined || e.repeat || presse[e.code] !== undefined) return;
  e.preventDefault(); presse[e.code] = l; var b = el.keys.children[l]; b.classList.add("p"); appui(l); });
document.addEventListener("keyup", function(e){ var l = presse[e.code]; if (l === undefined) return; delete presse[e.code]; var b = el.keys.children[l]; if (b) b.classList.remove("p"); relache(l); });
window.addEventListener("resize", function(){ if (el.hero.hidden || el.jeu.hidden) return;   // tourner le téléphone change de clavier
  var g = lay.grand; disposer(); if (!run || g != lay.grand) dessiner(run ? temps() : -2, 0); });
function jouerMorceau(i){ ouvrir(); majMorceaux(); if (CH["moi" + i]){ cur = "moi" + i; versJeu(); return true; } return false; }
if (location.hash == "#jour") setTimeout(function(){ ouvrir(); cur = airDuJour(); jour = true; versJeu(); }, 0);
window.MusiqueHero = {CH: CH, ORDRE: ORDRE, ouvrir: ouvrir, jouerMorceau: jouerMorceau, airDuJour: airDuJour};
})();
