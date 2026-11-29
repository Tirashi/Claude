/* Allées et Venues : sons synthétisés, musique douce et vibrations (rien à télécharger), avec trois réglages : son, musique, vibrations */
(function(){
const lire = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch(e){ return d; } };
const reg = Object.assign({son: true, musique: true, vibre: true}, lire("allees.reg", {}));
let geste = false, ac = null, sortie = null, gMus = null, musOn = false, tmus = 0, pas = 0, intensite = 0;
const NOTE = n => 440 * Math.pow(2, (n - 9) / 12);   // n = demi-tons au-dessus du do
const PENTA = [0, 2, 4, 7, 9];

function ctx(){
  if (ac) return ac;
  if (!geste) return null;   // pas de son avant le premier toucher (et jamais dans les tests)
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  try { ac = new C(); sortie = ac.createGain(); sortie.gain.value = .9; sortie.connect(ac.destination);
    gMus = ac.createGain(); gMus.gain.value = reg.musique ? 1 : 0; gMus.connect(sortie); } catch(e){ ac = null; }
  return ac;
}
function reveiller(){ const c = ctx(); if (c && c.state === "suspended") c.resume(); }
// une note : fréquence (ou départ → arrivée), durée, forme, volume, retard
function ton(f0, f1, dur, type, vol, retard, dest){
  const c = ctx(); if (!c) return;
  const t = c.currentTime + (retard || 0), o = c.createOscillator(), g = c.createGain();
  o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || sortie); o.start(t); o.stop(t + dur + .03);
}
const son = (f0, f1, dur, type, vol, retard) => { if (reg.son) ton(f0, f1, dur, type, vol, retard); };
function vibre(p){ if (reg.vibre && navigator.vibrate){ try { navigator.vibrate(p); } catch(e){} } }

/* ---------- musique : accords tendres et quelques notes qui tombent, un peu plus animée quand le village s'agite ---------- */
const ACCORDS = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [4, 7, 11]];   // do, fa, sol, mi mineur
function tickMusique(){
  const c = ctx(); if (!c || !musOn) return;
  const t = c.currentTime;
  if (tmus < t + .3){
    const a = ACCORDS[Math.floor(pas / 8) % 4], i = pas % 8, base = 48;
    if (i === 0) for (const n of a) ton(NOTE(base + n), 0, 3.6, "sine", .045, tmus - t, gMus);
    if (i % 2 === 0 || intensite > .5){ const n = a[(i * 2 + (pas >> 3)) % 3] + 12 + (i % 4 === 3 ? 12 : 0); ton(NOTE(base + n), 0, .9, "triangle", .03 + intensite * .02, tmus - t + (i % 2) * .02, gMus); }
    if (intensite > .25 && i % 4 === 2) ton(NOTE(base - 12 + a[0]), 0, .5, "sine", .05, tmus - t, gMus);
    tmus += .45 - intensite * .08; pas++;
  }
}
let timer = 0;
function lancerMusique(){ if (musOn) return; musOn = true; reveiller(); const c = ctx(); if (!c) return; tmus = c.currentTime + .1; pas = 0; clearInterval(timer); timer = setInterval(tickMusique, 120); }
function stopperMusique(){ musOn = false; clearInterval(timer); }

const calme = {};
window.Fx = {
  reg,
  regler(cle, v){
    reg[cle] = v; try { localStorage.setItem("allees.reg", JSON.stringify(reg)); } catch(e){}
    if (cle === "musique" && gMus) gMus.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .1);
    if (cle === "vibre" && v) vibre(30);
    if (cle === "son" && v){ reveiller(); son(NOTE(60), NOTE(64), .15, "sine", .15); }
  },
  reveiller, musique: lancerMusique, stopMusique: stopperMusique,
  calme(b){ if (b !== calme.b && gMus && ac){ calme.b = b; gMus.gain.setTargetAtTime(reg.musique ? (b ? .3 : 1) : 0, ac.currentTime, .2); } },
  intensite(x){ intensite = Math.max(0, Math.min(1, x)); },
  suspendre(){ if (ac && ac.state === "running") ac.suspend(); }, reprendre(){ if (ac && ac.state === "suspended") ac.resume(); },
  // une case de route : la hauteur monte le long du tracé (gamme pentatonique)
  pose(n){ const g = PENTA[n % 5] + 12 * Math.min(2, Math.floor(n / 5)); son(NOTE(60 + g), 0, .12, "sine", .1); vibre(7); },
  gomme(){ son(300, 180, .09, "triangle", .08); vibre(5); },
  bloque(){ son(160, 120, .14, "square", .05); vibre([18, 30, 18]); },
  connecte(){ son(NOTE(72), 0, .16, "sine", .13); son(NOTE(79), 0, .24, "sine", .13, .09); vibre([12, 25, 18]); },
  relie(){ son(NOTE(67), 0, .14, "sine", .12); son(NOTE(72), 0, .14, "sine", .12, .08); son(NOTE(76), 0, .3, "sine", .14, .16); vibre([15, 20, 15, 20, 30]); },
  apparition(){ son(280, 560, .16, "sine", .1); vibre(12); },
  servi(){ son(NOTE(76), 0, .1, "triangle", .09); son(NOTE(83), 0, .22, "triangle", .09, .07); vibre(10); },
  klaxon(){ son(330, 0, .1, "square", .04); son(330, 0, .12, "square", .04, .16); vibre([30, 40, 30]); },
  rate(){ son(NOTE(55), NOTE(48), .4, "sawtooth", .07); vibre([40, 50, 60]); },
  semaine(){ [60, 64, 67, 72].forEach((n, i) => son(NOTE(n), 0, .35, "triangle", .12, i * .1)); vibre([20, 40, 20, 40, 60]); },
  fin(){ [67, 62, 58, 55].forEach((n, i) => son(NOTE(n), 0, .5, "sine", .13, i * .22)); vibre(200); },
  clic(){ son(NOTE(72), 0, .06, "sine", .08); vibre(8); }
};
document.addEventListener("pointerdown", () => { geste = true; reveiller(); }, {passive: true});
document.addEventListener("visibilitychange", () => { if (document.hidden) window.Fx.suspendre(); else window.Fx.reprendre(); });
})();
