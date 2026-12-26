/* Temples : le moteur de salles. Personnages LPC (img/*.png), décor des packs Medieval Dungeon et Medieval Sewer Dungeon (comshadow), boomerang et coeur de Dungeon Crawl (CC0).
   Une salle = 10 x 9 cases de 48 px (canvas 480 x 432) ; les données sont dans donnees.js. Objet de test : window.Temples. */
(function(){
"use strict";
const TS = 48, COLS = 10, ROWS = 9, W = COLS * TS, H = ROWS * TS;
const ROW = {up: 0, left: 1, down: 2, right: 3}, VEC = {up: [0, -1], left: [-1, 0], right: [1, 0], down: [0, 1]};
const BASE = {walk: 0, slash: 512, hurt: 1024, thrust: 1536};
const CLE = "temples.partie";
const TEMPLE = window.TEMPLES.crypte;
const $ = id => document.getElementById(id);
const cv = $("cv"), c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
// ---------- images ----------
const IMG = {};
const src = n => (window.TEMPLES_IMG && window.TEMPLES_IMG[n]) || "img/" + n + ".png";
document.querySelectorAll("img[data-i]").forEach(e => { e.src = src(e.dataset.i); });
document.querySelectorAll(".bt, #bAhint").forEach(e => { e.style.backgroundImage = `url(${src("btn")})`; });
function ajuster(){ const z = $("cmd"); z.style.height = "0px"; const h = Math.max(190, innerHeight - z.getBoundingClientRect().top - 14); z.style.height = h + "px"; }
addEventListener("resize", ajuster); addEventListener("orientationchange", ajuster); addEventListener("load", ajuster); setTimeout(ajuster, 300);
const vib = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e){} };
let attente = 0;
["hero", "zombie", "squelette", "orc", "md1", "md3", "ms1", "boomerang", "coeur", "portes", "cle", "cle_or"].forEach(n => { attente++; const i = new Image(); i.onload = () => { if (!--attente) pret(); }; i.src = src(n); IMG[n] = i; });
function T(s, cx, cy, cw, ch, x, y){ c.drawImage(IMG[s], cx * 48, cy * 48, cw * 48, ch * 48, Math.round(x), Math.round(y), cw * 48, ch * 48); }
// ---------- état ----------
let P = null, cur = null, st = null, ens = [], hero = null, boom = null, bonus = [], coffre = null;
let hurtI = 0, shake = 0, msgT = 0, held = new Set(), mode = "titre", gagne = false, anim = 0, flashT = 0;
const sol = {};
function hash(a){ let h = 2166136261; for (let i = 0; i < a.length; i++){ h ^= a.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function nouvellePartie(){ return {salle: TEMPLE.depart, arr: "S", hp: 5, max: 5, cles: 0, boom: false, grandecle: false, pont: false, ouvertes: {}, salles: {}, vus: {}, fini: false, t: 0, morts: 0}; }
function lire(){ try { const s = JSON.parse(localStorage.getItem(CLE)); return s && s.salle && TEMPLE.salles[s.salle] ? s : null; } catch (e){ return null; } }
function sauver(){ if (mode === "titre") return; try { localStorage.setItem(CLE, JSON.stringify(P)); } catch (e){} }
// ---------- animation ----------
const DT = {walk: .08, slash: .045, hurt: .05, thrust: .03};
class A {
  constructor(p, x, y, sc = 1){ this.p = p; this.x = x; this.y = y; this.sc = sc; this.dir = "down"; this.an = "walk"; this.t = 0; this.stat = true; this.fin = false; this.dtf = null; this.stun = 0; }
  jouer(a, force, dtf){ if (this.an !== a || force){ this.an = a; this.t = 0; this.fin = false; } this.dtf = dtf || null; }
  frame(){
    const n = {walk: 9, slash: 6, hurt: 6, thrust: 8}[this.an], dtf = this.dtf || DT[this.an]; let k = Math.floor(this.t / dtf);
    if (this.an === "walk") return this.stat ? 0 : 1 + k % 8;
    if (k >= n){ this.fin = true; k = n - 1; } return k;
  }
  dessiner(){
    const k = this.frame(), s = this.sc, w = 128 * s;
    if (this.mort) c.globalAlpha = Math.max(0, this.fade == null ? 1 : this.fade); else if (this.clign && Math.floor(performance.now() / 60) % 2) c.globalAlpha = .35;
    c.fillStyle = "#0007"; c.beginPath(); c.ellipse(this.x, this.y, 12 * s, 4.5 * s, 0, 0, 7); c.fill();
    if (this.stun > 0) c.filter = "grayscale(.6) brightness(1.3) hue-rotate(60deg)";
    else if (this.alerte) c.filter = "sepia(1) saturate(5) hue-rotate(-30deg)";
    c.drawImage(IMG[this.p], k * 128, BASE[this.an] + ROW[this.dir] * 128, 128, 128, Math.round(this.x - w / 2), Math.round(this.y - 90 * s), w, w);
    c.filter = "none"; c.globalAlpha = 1;
    if (this.stun > 0 && !this.mort){ c.fillStyle = "#ffe066"; c.font = "bold 11px system-ui"; c.textAlign = "center"; c.fillText("★ ★ ★", this.x, this.y - 74 * s); }
  }
}
// ---------- salles ----------
const salleSt = id => { const s = P.salles[id] || (P.salles[id] = {clear: false, coffre: false}); if (!s.pots) s.pots = {}; return s; };
const potEntier = (col, lig) => (cur.pots || []).some((p, i) => p[0] === col && p[1] === lig && !st.pots[i]);
function porteEtat(cote){
  const t = cur.portes[cote]; if (!t) return "mur";
  if (t === "open") return "ouverte";
  if (t === "shut" || t === "exit") return st.clear ? "ouverte" : "fermee";
  if (t === "lock") return P.ouvertes[cur.id + ":" + cote] ? "ouverte" : "verrou";
  if (t === "boss") return P.grandecle ? "ouverte" : "verrou";
  return "mur";
}
const porteOuverte = cote => porteEtat(cote) === "ouverte";
function tuile(col, lig){
  if (col < 1 || col > 8 || lig < 2 || lig > 7) return "#";
  return cur.carte[lig - 2][col - 1];
}
function coffreVisible(){ return cur.coffre && st.clear; }
function solide(x, y, ennemi){
  const col = Math.floor(x / TS), lig = Math.floor(y / TS);
  if (col < 0 || col >= COLS || lig < 0 || lig >= ROWS) return true;
  if (lig <= 1 && col >= 4 && col <= 5) return !porteOuverte("N");
  if (lig === 8 && col >= 4 && col <= 5) return !porteOuverte("S");
  if (col === 0 && lig >= 3 && lig <= 4) return !porteOuverte("W");
  if (col === 9 && lig >= 3 && lig <= 4) return !porteOuverte("E");
  if (col === 0 || col === 9 || lig <= 1 || lig === 8) return true;
  const t = cur.carte[lig - 2][col - 1];
  if (t === "P" || t === "T" || t === "L" || potEntier(col, lig)) return true;
  if (ennemi && (t === "~" || (t === "b" && !P.pont))) return true;
  if (coffreVisible() && col === cur.coffre.c && lig === cur.coffre.r) return true;
  return false;
}
function libre(x, y, ennemi, demi = 11){ return !(solide(x - demi, y - 4, ennemi) || solide(x + demi, y - 4, ennemi) || solide(x - demi, y + 3, ennemi) || solide(x + demi, y + 3, ennemi)); }
function pointFosse(x, y){ const t = tuile(Math.floor(x / TS), Math.floor(y / TS)); return t === "~" || (t === "b" && !P.pont); }
function entrer(id, depuis){
  cur = TEMPLE.salles[id]; cur.id = id; P.salle = id; P.arr = depuis; st = salleSt(id); P.vus[id] = 1;
  ens = []; bonus = []; boom = null; hero.atk = false; hero.thr = 0;
  const pos = {S: [W / 2, H - 52, "up"], N: [W / 2, 2 * TS + 34, "down"], W: [TS + 28, 4 * TS - 6, "right"], E: [W - TS - 28, 4 * TS - 6, "left"]}[depuis] || [W / 2, H - 52, "up"];
  hero.x = pos[0]; hero.y = pos[1]; hero.dir = pos[2]; hero.stat = true; hero.safe = [hero.x, hero.y];
  if (!st.clear){
    cur.ennemis.forEach(([p, col, lig, sc, pv]) => {
      const e = new A(p, col * TS, lig * TS, sc || 1); placer(e); e.wake = 1.1; e.hp = pv || 3; e.max = e.hp; e.cd = 1 + Math.random(); e.atk = false; e.boss = !!cur.boss; e.stat = false; e.cdc = 2.5 + Math.random() * 2; ens.push(e);
    });
    if (!ens.length) st.clear = true;
  }
  if (cur.boss && !st.clear) msg("Le gardien de la Crypte !", 3); else msg(cur.nom, 2.2);
  sauver(); maj_hud();
}
// un ennemi ne naît ni dans le décor ni près du héros qui arrive : on cherche la case libre la plus proche de la place prévue, à plus de 190 px du héros
function placer(e){
  const ok = (x, y) => libre(x, y, true, 16 * e.sc) && Math.hypot(x - hero.x, y - hero.y) > (e.boss ? 150 : 190);
  if (ok(e.x, e.y)) return;
  let best = null, bd = 1e9;
  for (let x = 72; x <= W - 72; x += 24) for (let y = 150; y <= H - 80; y += 24){ if (!ok(x, y)) continue; const d = Math.hypot(x - e.x, y - e.y); if (d < bd){ bd = d; best = [x, y]; } }
  if (best){ e.x = best[0]; e.y = best[1]; }
}
function msg(t, d = 3){ const m = $("msg"); m.textContent = t; m.classList.add("on"); msgT = d; }
// ---------- interface ----------
function maj_hud(){
  let h = ""; for (let i = 0; i < P.max; i++) h += `<img src="${src("coeur")}" class="${i < P.hp ? "" : "vide"}" alt="">`;
  $("coeurs").innerHTML = h;
  $("objets").innerHTML = (P.cles ? `<span><img src="${src("cle")}" alt="">x${P.cles}</span>` : "") + (P.grandecle ? `<span><img src="${src("cle_or")}" alt="">GRANDE</span>` : "") + (P.boom ? `<span><img src="${src("boomerang")}" alt=""></span>` : "");
  $("bB").hidden = !P.boom;
  const p = $("plan").getContext("2d"); p.clearRect(0, 0, 60, 60);
  for (const id in TEMPLE.salles){ const s = TEMPLE.salles[id]; if (!P.vus[id]) continue; p.fillStyle = id === cur.id ? "#ffe066" : (P.salles[id] && P.salles[id].clear ? "#6a7a99" : "#3a4254"); p.fillRect(4 + s.gx * 18, 2 + s.gy * 14, 15, 11); }
}
const ECRANS = ["eTitre", "ePause", "eAide", "eConfirm", "eFin"];
function ecran(nom){ document.body.classList.toggle("sanshud", nom === "eTitre" || nom === "eConfirm" || (nom === "eAide" && retourAide === "titre")); ECRANS.forEach(e => $(e).hidden = e !== nom); $("bPause").hidden = nom !== null; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
const hms = t => { t = Math.floor(t || 0); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
const nbSalles = p => Object.values(p.salles || {}).filter(x => x && x.clear).length;
function stats(p){
  const tot = Object.keys(TEMPLE.salles).length;
  return `<div>SALLES<b>${nbSalles(p)} / ${tot}</b></div><div>COEURS<b>${p.hp} / ${p.max}</b></div><div>TEMPS<b>${hms(p.t)}</b></div><div>CHUTES<b>${p.morts || 0}</b></div>`;
}
// décor de l'écran titre : le vestibule, un héros qui s'entraîne, deux monstres immobiles
function decor(){
  P = nouvellePartie(); P.salles[TEMPLE.depart] = {clear: true, coffre: true};
  hero = new A("hero", W / 2, H / 2); entrer(TEMPLE.depart, "S");
  hero.x = W / 2; hero.y = H / 2 + 30; hero.dir = "down"; $("msg").classList.remove("on"); msgT = 0;
  const z = new A("zombie", 130, 300); z.dir = "right"; const q = new A("squelette", 350, 290); q.dir = "left"; ens = [z, q]; coffre = null; decorT = 0;
}
let decorT = 0, retourAide = "titre";
function titre(){
  mode = "titre"; const s = lire();
  decor();
  $("bContinuer").hidden = !s;
  if (s) $("cInfo").textContent = s.fini ? "Crypte terminée · " + hms(s.t) : `${TEMPLE.salles[s.salle].nom} · ${s.hp}/${s.max} cœurs · ${hms(s.t)}`;
  ecran("eTitre");
}
function pauser(){ if (mode !== "jeu") return; mode = "pause"; sauver(); $("pStats").innerHTML = stats(P); ecran("ePause"); }
function reprendre(){ if (mode !== "pause") return; mode = "jeu"; ecran(null); }
function aide(de){ retourAide = de; ecran("eAide"); }
function fin(titreTxt, texte, rejouer){ mode = "fin"; $("fTitre").textContent = titreTxt; $("fTexte").textContent = texte; $("fStats").innerHTML = stats(P); $("bRejouer").textContent = rejouer ? "REESSAYER" : "REJOUER LA CRYPTE"; ecran("eFin"); }
function commencer(p){ P = p; mode = "jeu"; hero = new A("hero", W / 2, H - 52); hero.dir = "up"; hero.safe = [hero.x, hero.y]; held.clear(); hurtI = 0; coffre = null; entrer(P.salle, P.arr || "S"); ecran(null); maj_hud(); }
// ---------- actions ----------
function frapper(){
  if (mode !== "jeu" || hero.thr > 0) return;
  if (hero.atk){ hero.buf = .25; return; }
  // aide à la visée : on se tourne vers le monstre le plus proche à portée d'épée
  let b = null, bd = 78; ens.forEach(e => { if (e.mort) return; const d = Math.hypot(e.x - hero.x, e.y - hero.y); if (d < bd){ bd = d; b = e; } });
  if (b) hero.dir = dirDe(b.x - hero.x, b.y - hero.y);
  hero.atk = true; hero.hit = false; hero.atkT = 0; hero.jouer("slash", true, .045); vib(8);
}
function lancer(){
  if (mode !== "jeu" || !P.boom || boom || hero.atk) return;
  const [vx, vy] = VEC[hero.dir]; hero.thr = .22; hero.jouer("thrust", true, .03);
  boom = {x: hero.x + vx * 20, y: hero.y - 22 + vy * 20, vx, vy, d: 0, ret: false, a: 0, hits: new Set()};
}
function casser(x, y, r){
  (cur.pots || []).forEach((p, i) => { if (st.pots[i]) return; const px = (p[0] + .5) * TS, py = (p[1] + .5) * TS; if (Math.hypot(px - x, py - y) < r){ st.pots[i] = 1; shake = .08; if (Math.random() < .4) bonus.push({x: px, y: py + 6, t: 0}); } });
}
function degat(e, n, stun){
  e.hp -= n; e.clign = true; e.hurtT = .25; if (stun) e.stun = 2.2;
  if (e.hp <= 0){ e.mort = true; e.stun = 0; e.fade = 1; e.jouer("hurt", true); e.atk = false; e.ch = null; e.alerte = false; if (!e.boss && Math.random() < .3) bonus.push({x: e.x, y: e.y, t: 0}); verifier(); }
  else if (!stun){ e.jouer("hurt", true); e.atk = false; e.ch = null; e.alerte = false; }
}
function verifier(){
  if (st.clear || !ens.every(e => e.mort)) return;
  st.clear = true;
  if (cur.boss){ P.max++; P.hp = P.max; P.fini = true; msg("Gardien vaincu ! Un coeur de plus. La sortie est ouverte.", 5); }
  else if (cur.coffre) msg("Un coffre apparait !", 3);
  else msg("La voie est libre.", 2.5);
  sauver(); maj_hud();
}
function ouvrirCoffre(){
  const o = cur.coffre.objet; st.coffre = true;
  if (o === "cle"){ P.cles++; msg("Petite clé ! Elle ouvre une porte verrouillée.", 4); }
  else if (o === "boom"){ P.boom = true; msg("Le BOOMERANG ! Bouton bleu : il étourdit les monstres et actionne les leviers.", 5); }
  else if (o === "grandecle"){ P.grandecle = true; msg("La GRANDE CLE : elle ouvre la salle du gardien.", 4); }
  coffre = {t: 0, o}; sauver(); maj_hud();
}
function perdre(){ mode = "mort"; P.morts = (P.morts || 0) + 1; hero.jouer("hurt", true); setTimeout(() => { if (mode === "mort"){ const s = lire(); if (s){ s.morts = P.morts; s.t = P.t; try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e){} } fin("TOMBE…", "Tu reprends à l'entrée de la salle, cœurs refaits.", true); } }, 900); }
function toucher(n){ if (hurtI > 0) return; vib(40); P.hp -= n; hurtI = 1; shake = .14; maj_hud(); if (P.hp <= 0){ P.hp = 0; maj_hud(); perdre(); } }
// ---------- boucle ----------
function dirDe(dx, dy){ return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"); }
function bouger(o, dx, dy, ennemi, demi){ if (libre(o.x + dx, o.y, ennemi, demi)) o.x += dx; if (libre(o.x, o.y + dy, ennemi, demi)) o.y += dy; }
function maj(dt){
  anim += dt; flashT = Math.max(0, flashT - dt);
  if (msgT > 0){ msgT -= dt; if (msgT <= 0) $("msg").classList.remove("on"); }
  if (hero.buf > 0) hero.buf -= dt;
  hurtI = Math.max(0, hurtI - dt); shake = Math.max(0, shake - dt); if (mode === "jeu") P.t = (P.t || 0) + dt;
  hero.t += dt; ens.forEach(e => e.t += dt); if (coffre) coffre.t += dt;
  if (mode === "mort") return;
  if (hero.thr > 0){ hero.thr -= dt; if (hero.thr <= 0){ hero.thr = 0; hero.jouer("walk", true); hero.stat = true; } }
  let dx = (held.has("right") ? 1 : 0) - (held.has("left") ? 1 : 0), dy = (held.has("down") ? 1 : 0) - (held.has("up") ? 1 : 0);
  if (hero.atk){
    hero.atkT += dt;
    if (!hero.hit && hero.atkT > .12){
      hero.hit = true; const [vx, vy] = VEC[hero.dir];
      ens.forEach(e => { if (e.mort) return; const ex = e.x - hero.x, ey = e.y - hero.y, d = Math.hypot(ex, ey), r = 46 * e.sc; if (d < r && (ex * vx + ey * vy) / (d || 1) > .15){ degat(e, e.stun > 0 ? 2 : 1, false); e.x += vx * 10; e.y += vy * 10; shake = .08; } });
      casser(hero.x + vx * 30, hero.y - 8 + vy * 30, 40);
      if (cur.carte.some(r => r.includes("L"))) cur.carte.forEach((r, i) => { const j = r.indexOf("L"); if (j >= 0 && !P.pont && Math.hypot((j + 1.5) * TS - hero.x - vx * 20, (i + 2.5) * TS - hero.y - vy * 20) < 56) baisserPont(); });
    }
    if (hero.atkT > .3){ hero.atk = false; hero.jouer("walk", true); hero.stat = true; if (hero.buf > 0){ hero.buf = 0; frapper(); } }
  } else if (!hero.thr && (dx || dy)){
    const l = Math.hypot(dx, dy); dx /= l; dy /= l;
    bouger(hero, dx * 92 * dt, dy * 92 * dt, false, 11); hero.dir = dirDe(dx, dy); hero.stat = false; if (hero.an !== "walk") hero.jouer("walk", true);
  } else if (!hero.atk && !hero.thr){ hero.stat = true; if (hero.an !== "walk") hero.jouer("walk", true); }
  // fosse et pointes
  if (pointFosse(hero.x, hero.y)){ toucher(1); hero.x = hero.safe[0]; hero.y = hero.safe[1]; msg("Tu es tombé dans le fossé !", 2); }
  else if (tuile(Math.floor(hero.x / TS), Math.floor(hero.y / TS)) === "S") toucher(1);
  else if (!(hero.x < 60 || hero.x > W - 60 || hero.y < 130 || hero.y > H - 60)) hero.safe = [hero.x, hero.y];
  // portes verrouillées
  for (const cote of ["N", "S", "E", "W"]){
    const e = porteEtat(cote); if (e !== "verrou") continue;
    const proche = {N: hero.y < 2 * TS + 14 && Math.abs(hero.x - W / 2) < 50, S: hero.y > H - TS - 4 && Math.abs(hero.x - W / 2) < 50, W: hero.x < TS + 14 && Math.abs(hero.y - 3.8 * TS) < 60, E: hero.x > W - TS - 14 && Math.abs(hero.y - 3.8 * TS) < 60}[cote];
    if (!proche) continue;
    if (cur.portes[cote] === "lock"){
      if (P.cles > 0){ P.cles--; P.ouvertes[cur.id + ":" + cote] = true; const o = voisine(cur, cote); if (o) P.ouvertes[o.id + ":" + {N: "S", S: "N", E: "W", W: "E"}[cote]] = true; msg("La porte s'ouvre.", 2); maj_hud(); sauver(); }
      else if (msgT <= 0) msg("Porte verrouillée : il faut une petite clé.", 2.5);
    } else if (msgT <= 0) msg("Il faut la grande clé.", 2.5);
  }
  // coffre
  if (coffreVisible() && !st.coffre && Math.hypot(hero.x - (cur.coffre.c + .5) * TS, hero.y - (cur.coffre.r + 1) * TS) < 52) ouvrirCoffre();
  // boomerang
  if (boom){
    const sp = 300 * dt, rx = hero.x - boom.x, ry = hero.y - 22 - boom.y;
    if (!boom.ret){ boom.x += boom.vx * sp; boom.y += boom.vy * sp; boom.d += sp; if (boom.d > 260 || boom.x < TS || boom.x > W - TS || boom.y < 2 * TS || boom.y > H - TS || solide(boom.x, boom.y + 14, true) && !pointFosse(boom.x, boom.y + 14)) boom.ret = true; }
    else { const d = Math.hypot(rx, ry); if (d < 16) boom = null; else { boom.x += rx / d * sp * 1.1; boom.y += ry / d * sp * 1.1; } }
    if (boom){
      boom.a += dt * 20;
      ens.forEach(e => { if (e.mort || boom.hits.has(e)) return; if (Math.hypot(e.x - boom.x, e.y - 22 - boom.y) < 34 * e.sc){ boom.hits.add(e); degat(e, 1, true); shake = .06; boom.ret = true; } });
      casser(boom.x, boom.y, 30);
      cur.carte.forEach((r, i) => { const j = r.indexOf("L"); if (j >= 0 && !P.pont && Math.hypot((j + 1.5) * TS - boom.x, (i + 2.5) * TS - boom.y) < 34){ baisserPont(); boom.ret = true; } });
    }
  }
  // bonus (coeurs)
  bonus = bonus.filter(b => { b.t += dt; if (Math.hypot(b.x - hero.x, b.y - hero.y) < 28){ P.hp = Math.min(P.max, P.hp + 1); maj_hud(); return false; } return b.t < 12; });
  // ennemis
  for (const e of ens){
    if (e.mort){ if (e.fin) e.fade -= dt * 1.4; continue; }
    e.hurtT = Math.max(0, (e.hurtT || 0) - dt); if (e.hurtT <= 0) e.clign = false;
    if (e.wake > 0){ e.wake -= dt; e.stat = true; continue; }
    if (e.stun > 0){ e.stun -= dt; e.stat = true; e.jouer("walk"); continue; }
    const ex = hero.x - e.x, ey = hero.y - e.y, d = Math.hypot(ex, ey) || 1;
    if (e.an === "hurt" && !e.fin) continue;
    if (e.ch){ chargeBoss(e, dt, ex, ey, d); continue; }
    e.dir = dirDe(ex, ey);
    const reach = e.boss ? 56 : 34;
    if (e.atk){
      e.atkT += dt;
      if (!e.did && e.atkT > .36){ e.did = true; if (Math.hypot(hero.x - e.x, hero.y - e.y) < reach + 14) { toucher(1); const k = 14 / d; bouger(hero, ex * k, ey * k, false, 11); } }
      if (e.atkT > .6){ e.atk = false; e.alerte = false; e.cd = .9 + Math.random() * .8; e.jouer("walk", true); e.stat = true; }
    } else if (e.boss && (e.cdc -= dt) <= 0 && d > 110){ e.ch = {phase: "wind", t: 0}; e.alerte = true; e.stat = true; e.jouer("walk", true); }
    else if (d > reach){ const sp = {zombie: 30, squelette: 48, orc: P.hp <= 4 ? 52 : 42}[e.p]; e.stat = false; bouger(e, ex / d * sp * dt, ey / d * sp * dt, true, 12); if (e.an !== "walk") e.jouer("walk", true); }
    else { e.stat = true; if (e.an !== "walk") e.jouer("walk", true); e.cd -= dt; if (e.cd <= 0){ e.atk = true; e.did = false; e.atkT = 0; e.alerte = true; e.jouer("slash", true, .09); } }
  }
  // sorties
  const sorties = [["N", hero.y < 2 * TS - 2 && Math.abs(hero.x - W / 2) < 34, "S"], ["S", hero.y > H - 18 && Math.abs(hero.x - W / 2) < 34, "N"], ["W", hero.x < TS - 2 && hero.y > 2.9 * TS && hero.y < 5.2 * TS, "E"], ["E", hero.x > W - TS + 2 && hero.y > 2.9 * TS && hero.y < 5.2 * TS, "W"]];
  for (const [cote, ok, arrivee] of sorties) if (ok && porteOuverte(cote)){
    if (cur.portes[cote] === "exit"){ P.fini = true; sauver(); fin("CRYPTE VAINCUE", "Le boomerang ouvre de nouveaux passages dans le monde… à suivre.", false); mode = "fin"; return; }
    const v = voisine(cur, cote); if (cote === "S" && cur.id === TEMPLE.depart){ hero.y = H - 60; return; }
    if (v){ entrer(v.id, arrivee); return; }
  }
}
function voisine(s, cote){ const d = {N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0]}[cote]; for (const id in TEMPLE.salles){ const o = TEMPLE.salles[id]; if (o.gx === s.gx + d[0] && o.gy === s.gy + d[1]){ o.id = id; return o; } } return null; }
function baisserPont(){ P.pont = true; msg("Un pont se baisse sur le fossé !", 3); sauver(); }
function chargeBoss(e, dt, ex, ey, d){
  const q = e.ch; q.t += dt;
  if (q.phase === "wind"){ e.dir = dirDe(ex, ey); if (q.t > .75){ q.phase = "dash"; q.t = 0; q.v = [ex / d, ey / d]; e.alerte = false; e.stat = false; e.jouer("walk", true); } return; }
  if (q.phase === "dash"){
    const mx = q.v[0] * 260 * dt, my = q.v[1] * 260 * dt, x0 = e.x, y0 = e.y; bouger(e, mx, my, true, 16); e.dir = dirDe(q.v[0], q.v[1]);
    if (Math.hypot(hero.x - e.x, hero.y - e.y) < 46) toucher(2);
    if (Math.hypot(e.x - x0, e.y - y0) < Math.hypot(mx, my) * .5){ e.stun = 2.8; e.ch = null; e.cdc = 3 + Math.random() * 2; shake = .25; msg("Le gardien s'est assommé contre le mur !", 2.5); return; }
    if (q.t > .75){ q.phase = "rec"; q.t = 0; e.stat = true; } return;
  }
  e.stat = true; if (q.t > .6){ e.ch = null; e.cdc = 3 + Math.random() * 2; }
}
// ---------- dessin ----------
const DECO = {web: ["md3", 0, 4, 2, 2], skulls: ["md3", 6, 0, 1, 1], bonesA: ["md3", 7, 0, 1, 1], bonesB: ["md3", 6, 1, 1, 1], mound: ["md3", 7, 1, 1, 1], skel: ["md3", 4, 2, 2, 2], ribs: ["md3", 2, 2, 2, 2], pile: ["md3", 6, 4, 2, 2],
  pot: ["md3", 10, 14, 1, 1], blood: ["md3", 14, 14, 1, 1], blood2: ["md3", 15, 14, 1, 1], rubble: ["md3", 13, 14, 1, 1], sherd: ["md3", 11, 15, 1, 1], sherd2: ["md3", 12, 15, 1, 1], brazier: ["md3", 11, 14, 1, 1], amphore: ["md3", 14, 15, 1, 1]};
function deco(sol){ (cur.deco || []).forEach(([n, col, lig, flip]) => { const d = DECO[n]; if ((n === "web") === sol) return; c.save(); if (flip){ c.translate(Math.round((col + d[3]) * TS), 0); c.scale(-1, 1); T(d[0], d[1], d[2], d[3], d[4], 0, lig * TS); } else T(d[0], d[1], d[2], d[3], d[4], col * TS, lig * TS); c.restore(); }); }
function dessinerSalle(){
  const k0 = hash(cur.id);
  for (let j = 2; j < ROWS - 1; j++) for (let i = 1; i < COLS - 1; i++){ const v = hash(cur.id + i + "," + j) & 3; T("ms1", v % 2, (v >> 1) * 2, 1, 1, i * TS, j * TS); }
  cur.carte.forEach((r, j) => { for (let i = 0; i < 8; i++){
    const t = r[i], x = (i + 1) * TS, y = (j + 2) * TS;
    if (t === "~" || (t === "b" && !P.pont)) T("ms1", 4 + (i % 2), 9, 1, 1, x, y);
    else if (t === "b") T("ms1", 6, 10, 1, 1, x, y);
    else if (t === "S") T("md3", 12, 6, 1, 1, x, y);
  } });
  for (let i = 0; i < COLS; i++){ T("md1", 12 + (i & 1), 4, 1, 2, i * TS, 0); T("ms1", 4 + (i % 2), 2, 1, 1, i * TS, (ROWS - 1) * TS); }
  for (let j = 2; j < ROWS - 1; j++){ T("ms1", 4 + (j % 2), 2, 1, 1, 0, j * TS); T("ms1", 4 + (j % 2), 2, 1, 1, (COLS - 1) * TS, j * TS); }
  T("md1", 4, 2, 1, 2, 2 * TS, 0); T("md1", 4, 2, 1, 2, 7 * TS, 0); T("md1", 7, 2, 1, 2, 1 * TS, 0); T("md1", 7, 2, 1, 2, 8 * TS, 0);
  // portes : ouverte = la salle d'à côté se devine dans un passage sombre ; fermée = grille ; verrouillée = grille à serrure et cadenas doré qui palpite
  const N = porteEtat("N"), S = porteEtat("S"), E = porteEtat("E"), Wd = porteEtat("W");
  const sol2 = (x, y, w, h) => { for (let jj = 0; jj < h; jj++) for (let ii = 0; ii < w; ii++){ const v = hash("p" + x + "," + y + ii + jj) & 3; T("ms1", v % 2, (v >> 1) * 2, 1, 1, x + ii * TS, y + jj * TS); } };
  const ombre = (x, y, w, h, dir) => { const g = dir === "v" ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "rgba(4,5,9,.8)"); g.addColorStop(1, "rgba(4,5,9,0)"); return g; };
  const lueur = (x, y, r) => { const a = .12 + .1 * Math.sin(anim * 2.4), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,238,200,${a * 2.2})`); g.addColorStop(1, "rgba(255,238,200,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  [["N", N], ["S", S]].forEach(([cote, e]) => {
    if (e === "mur") return; const t = cur.portes[cote], haut = cote === "N", y = haut ? 0 : (ROWS - 1) * TS, h = haut ? 2 * TS : TS, sy = haut ? 0 : 1, x0 = 4 * TS;
    if (e === "ouverte"){
      // le sol de la salle voisine se devine sous l'arche, dans la forme de l'arche seulement (sinon il déborde sur le mur)
      c.save(); c.beginPath(); if (haut){ c.moveTo(x0 + 12, y + h); c.lineTo(x0 + 12, y + 38); c.arc(x0 + 48, y + 38, 36, Math.PI, 0); c.lineTo(x0 + 84, y + h); } else c.rect(x0 + 12, y, 72, h); c.closePath(); c.clip();
      sol2(x0, y, 2, haut ? 2 : 1); const g = haut ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, "rgba(4,5,9,.8)"); g.addColorStop(1, "rgba(4,5,9,0)"); c.fillStyle = g; c.fillRect(x0, y, 2 * TS, h); c.restore();
      T("md1", t === "boss" || t === "exit" ? 8 : 12, haut ? 0 : 1, 2, haut ? 2 : 1, x0, y);
    } else {
      const k = e === "fermee" ? 0 : (t === "boss" ? 2 : 1);
      c.drawImage(IMG.portes, k * 96, haut ? 0 : 48, 96, haut ? 96 : 48, x0, y, 96, haut ? 96 : 48);
      if (e === "verrou") lueur(x0 + (t === "boss" ? 47 : 66), haut ? 59 : y + 11, t === "boss" ? 20 : 15);
    }
  });
  [["E", E, (COLS - 1) * TS], ["W", Wd, 0]].forEach(([cote, e, x]) => {
    if (e === "mur") return; const t = cur.portes[cote];
    if (e === "ouverte"){ sol2(x, 3 * TS, 1, 2); const g = c.createLinearGradient(x, 0, x + TS, 0); const sens = cote === "E"; g.addColorStop(sens ? 1 : 0, "rgba(4,5,9,.6)"); g.addColorStop(sens ? 0 : 1, "rgba(4,5,9,0)"); c.fillStyle = g; c.fillRect(x, 3 * TS, TS, 2 * TS); c.fillStyle = "#3b4150"; c.fillRect(x, 3 * TS - 3, TS, 5); c.fillRect(x, 5 * TS - 2, TS, 5); c.fillStyle = "#1a1d26"; c.fillRect(x, 3 * TS + 2, TS, 3); c.fillRect(x, 5 * TS - 5, TS, 3); }
    else { c.drawImage(IMG.portes, (e === "fermee" ? 0 : t === "boss" ? 2 : 1) * 96 + 12, 4, 72, 90, x, 3 * TS + 3, TS, 2 * TS - 8); if (e === "verrou") lueur(x + TS / 2, 4 * TS + 6, 26); }
  });
  deco(true);
  (cur.pots || []).forEach((p, i) => { if (st.pots[i]) T("md3", 11, 15, 1, 1, p[0] * TS, p[1] * TS); else T("md3", 10, 14, 1, 1, p[0] * TS, p[1] * TS - 2); });
  // décor
  cur.carte.forEach((r, j) => { for (let i = 0; i < 8; i++){
    const t = r[i], x = (i + 1) * TS, y = (j + 2) * TS;
    if (t === "P") T("md3", 8, 2, 1, 2, x, y - TS + 6);
    else if (t === "T") T("md3", 8, 12, 1, 2, x, y - TS + 44);
    else if (t === "L") T("md3", P.pont ? 11 : 13, 4, 1, 2, x, y - TS + 6);
  } });
  if (coffreVisible()){ const cx = cur.coffre.c * TS, cy = cur.coffre.r * TS; const cv_ = {cle: [0, 3], boom: [2, 3], grandecle: [4, 5]}[cur.coffre.objet] || [0, 3]; T("md3", cv_[st.coffre ? 1 : 0], 0, 1, 1, cx, cy);
    if (coffre && coffre.t < 2.2){ const yy = cy - 26 - Math.min(coffre.t, 1) * 30; if (coffre.o === "boom") c.drawImage(IMG.boomerang, cx + 8, yy, 32, 32); else { const im = coffre.o === "cle" ? IMG.cle : IMG.cle_or; c.drawImage(im, cx + 24 - im.width * .3, yy + 4, im.width * .6, im.height * .6); } } }
}
function dessiner(){ 
  c.save(); if (shake > 0) c.translate((Math.random() - .5) * 3, (Math.random() - .5) * 3);
  c.fillStyle = "#07090d"; c.fillRect(0, 0, W, H); dessinerSalle();
  bonus.forEach(b => c.drawImage(IMG.coeur, b.x - 12, b.y - 24 + Math.sin(b.t * 6) * 2, 24, 24));
  deco(false);
  const L = [hero, ...ens]; L.sort((a, b) => (a.mort ? -1 : 0) - (b.mort ? -1 : 0) || a.y - b.y);
  hero.clign = hurtI > 0 && mode === "jeu"; L.forEach(a => a.dessiner());
  if (boom){ c.save(); c.translate(boom.x, boom.y); c.rotate(boom.a); c.drawImage(IMG.boomerang, -16, -16); c.restore(); }
  const b = ens.find(e => e.boss && !e.mort); if (b){ c.fillStyle = "#000a"; c.fillRect(90, H - 22, W - 180, 8); c.fillStyle = "#d94b4b"; c.fillRect(91, H - 21, (W - 182) * b.hp / b.max, 6); }
  c.restore();
}
let dernier = 0;
function boucle(n){
  const dt = Math.min(.05, (n - dernier) / 1000); dernier = n;
  if (mode === "jeu" || mode === "mort") maj(dt);
  else if (mode === "titre" && hero){ decorT += dt; hero.t += dt; ens.forEach(e => e.t += dt); if (decorT > 2.2){ decorT = 0; hero.jouer("slash", true, .06); } else if (hero.an === "slash" && hero.fin){ hero.jouer("walk", true); hero.stat = true; } }
  if (cur) dessiner();
  requestAnimationFrame(boucle);
}
// ---------- entrées ----------
const TOUCHES = {ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", z: "up", s: "down", a: "left", q: "left", d: "right"};
addEventListener("keydown", e => {
  const k = TOUCHES[e.key];
  if (k){ held.add(k); e.preventDefault(); } else if (e.key === " "){ frapper(); e.preventDefault(); } else if (e.key === "x" || e.key === "X") lancer();
  else if (e.key === "Escape" || e.key === "p" || e.key === "P"){ if (mode === "jeu") pauser(); else if (mode === "pause") reprendre(); else if (mode === "aide") $("bRetourAide").click(); }
});
addEventListener("keyup", e => { const k = TOUCHES[e.key]; if (k) held.delete(k); });
// commandes tactiles : toute la zone de gauche est une croix flottante (elle se pose sous le pouce), toute la zone de droite frappe
const zg = $("zg"), zd = $("zd"), stick = $("stick"); let sp = null, org = null;
const BR = ["up", "down", "left", "right"];
function poserCroix(){ const r = zg.getBoundingClientRect(); stick.style.left = (org.x - r.left - 70) + "px"; stick.style.top = (org.y - r.top - 70) + "px"; }
function pousser(e){
  let vx = e.clientX - org.x, vy = e.clientY - org.y; const d = Math.hypot(vx, vy);
  if (d > 56){ org.x += vx / d * (d - 56); org.y += vy / d * (d - 56); vx = e.clientX - org.x; vy = e.clientY - org.y; poserCroix(); }   // la croix suit le pouce qui s'éloigne
  BR.forEach(k => held.delete(k));
  if (vx > 14) held.add("right"); if (vx < -14) held.add("left"); if (vy > 14) held.add("down"); if (vy < -14) held.add("up");
  BR.forEach(k => $("hl-" + k).classList.toggle("on", held.has(k)));
}
function lacher(){ sp = null; org = null; stick.classList.remove("act"); stick.style.left = stick.style.top = ""; BR.forEach(k => { held.delete(k); $("hl-" + k).classList.remove("on"); }); }
zg.addEventListener("pointerdown", e => { e.preventDefault(); if (sp !== null) return; sp = e.pointerId; zg.setPointerCapture(sp); org = {x: e.clientX, y: e.clientY}; poserCroix(); stick.classList.add("act"); pousser(e); });
zg.addEventListener("pointermove", e => { if (e.pointerId === sp) pousser(e); });
["pointerup", "pointercancel"].forEach(ev => zg.addEventListener(ev, e => { if (e.pointerId === sp) lacher(); }));
zd.addEventListener("pointerdown", e => { e.preventDefault(); frapper(); zd.classList.add("act"); setTimeout(() => zd.classList.remove("act"), 110); });
$("bB").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); lancer(); });
const nouvelle = () => commencer(nouvellePartie());
$("bNouvelle").onclick = () => { if (lire()){ mode = "confirm"; ecran("eConfirm"); } else nouvelle(); };
$("bOui").onclick = nouvelle;
$("bNon").onclick = titre;
$("bContinuer").onclick = () => { const s = lire(); if (s) commencer(s); };
$("bAide").onclick = () => { mode = "aide"; aide("titre"); };
$("bAide2").onclick = () => { mode = "aide"; aide("pause"); };
$("bRetourAide").onclick = () => { if (retourAide === "pause"){ mode = "pause"; ecran("ePause"); } else titre(); };
$("bPause").onclick = pauser;
$("bReprendre").onclick = reprendre;
$("bTitre").onclick = $("bTitre2").onclick = titre;
$("bRejouer").onclick = () => { if (P.fini && mode === "fin" && $("bRejouer").textContent.startsWith("REJOUER")) return nouvelle(); const s = lire(); const base = s || nouvellePartie(); base.hp = base.max; commencer(base); };
document.addEventListener("visibilitychange", () => { if (document.hidden) pauser(); });
function pret(){ titre(); requestAnimationFrame(t => { dernier = t; boucle(t); }); }
window.Temples = {tuer: () => ens.forEach(e => { if (!e.mort) degat(e, 99, false); }), etat: () => ({P, cur, st, ens, hero, mode}), commencer, nouvellePartie, entrer, frapper, lancer, lire, titre};
})();
