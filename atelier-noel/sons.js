/* Sons synthétisés et boîte à musique (« Jingle Bells », Pierpont, 1857, domaine public). */
'use strict';
const Sons = (() => {
  let A, sfx, mus, salle, bruit, vs = .8, vm = .5, niveau = 0, prochain = 0, pas = 0;
  const NOTES = 'mi mi mi:2 mi mi mi:2 mi sol do:1.5 ré:.5 mi:4 fa fa fa:1.5 fa:.5 fa mi mi mi:.5 mi:.5 mi ré ré mi ré:2 sol:2 mi mi mi:2 mi mi mi:2 mi sol do:1.5 ré:.5 mi:4 fa fa fa:1.5 fa:.5 fa mi mi mi:.5 mi:.5 sol sol fa ré do:4 -:8';
  const G = { do: 72, ré: 74, mi: 76, fa: 77, sol: 79 }, hz = m => 440 * 2 ** ((m - 69) / 12);
  const AIR = []; { let t = 0; for (const x of NOTES.split(' ')) { const [n, d = 1] = x.split(':'); AIR.push([t, n === '-' ? 0 : G[n]]); t += +d; } AIR.duree = t; }
  const BASSE = [48, 48, 48, 48, 53, 48, 50, 43, 48, 48, 48, 48, 53, 48, 43, 48, 48, 48];
  function demarrer() {
    if (A) { A.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C();
    sfx = A.createGain(); mus = A.createGain(); sfx.connect(A.destination); mus.connect(A.destination); volumes();
    bruit = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // une petite réverbération pour les sons de réussite : un souffle qui s'éteint sert d'écho
    { const n = A.sampleRate * 1.8 | 0, r = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const x = r.getChannelData(c); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } const v = A.createConvolver(), w = A.createGain(); v.buffer = r; w.gain.value = .5; salle = A.createGain(); salle.connect(sfx); salle.connect(v).connect(w).connect(sfx); }
    prochain = A.currentTime + .6; setInterval(musique, 150);
  }
  function volumes(s = vs, m = vm) { vs = s; vm = m; if (A) { sfx.gain.value = vs * .5; mus.gain.value = vm * .16; } }
  function ton(f, t, d, v, type = 'sine', f2, dest = sfx) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02); }
  function souffle(t, d, v, f, q = 1, f2) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = bruit; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b).connect(g).connect(sfx); s.start(t, Math.random() * .5); s.stop(t + d); }
  const cloche = (m, t, v, dest) => { ton(hz(m), t, 1.3, v, 'sine', 0, dest); ton(hz(m) * 3.01, t, .35, v * .22, 'sine', 0, dest); };
  function musique() {
    if (!A || A.state !== 'running') { if (A) prochain = Math.max(prochain, A.currentTime); return; }
    const bt = 60 / 92; if (prochain < A.currentTime - 1) prochain = A.currentTime;
    while (prochain < A.currentTime + .4) {   // un temps à la fois
      const b = pas % AIR.duree; for (const [t, n] of AIR) if (n && t >= b && t < b + 1) cloche(n, prochain + (t - b) * bt, .5, mus);
      const acc = BASSE[Math.min(BASSE.length - 1, b / 4 | 0)];
      if (niveau >= .33 && b % 2 === 0) ton(hz(acc), prochain, .9, .55, 'triangle', 0, mus);
      if (niveau >= .66) ton(hz(acc + [12, 19, 16, 19][b % 4]), prochain, .5, .28, 'sine', 0, mus);
      pas++; prochain += bt;
    }
  }
  const GAMME = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const S = {
    prendre: () => { const t = A.currentTime; ton(330 + Math.random() * 60, t, .09, .35, 'sine', 620); },
    ranger: k => { const t = A.currentTime; souffle(t, .05, .5, 420, 2); cloche(67 + GAMME[Math.min(k, 10)], t, .3, sfx); },
    refus: () => { const t = A.currentTime; ton(190, t, .16, .35, 'triangle', 130); },
    lancer: () => souffle(A.currentTime, .22, .35, 500, 1.2, 1600),
    panier: () => { const t = A.currentTime; [79, 84, 88].forEach((m, i) => cloche(m, t + i * .06, .3, sfx)); },
    /* un casier complet : le « clac » d'un tiroir, une cascade de harpe, puis un accord de cloches qui résonne */
    casier: () => { const t = A.currentTime; ton(150, t, .16, .9, 'sine', 62); souffle(t, .035, .7, 1500, 1.5); [60, 64, 67, 71, 72, 76, 79, 83, 84, 88].forEach((m, i) => { ton(hz(m), t + .05 + i * .032, .5, .16, 'triangle', 0, salle); ton(hz(m) * 2, t + .05 + i * .032, .25, .05, 'sine', 0, salle); }); [72, 79, 84, 88, 91].forEach((m, i) => cloche(m, t + .4 + i * .012, .26, salle)); ton(hz(48), t + .4, .9, .4, 'triangle'); for (let i = 0; i < 7; i++) souffle(t + .42 + i * .05, .06, .12, 7000 + i * 300, 9); },
    /* une étagère complète, calée sur la danse des jouets : la vague (0 s), deux bonds (1,5 et 2 s), la pirouette (2,5 s), le dernier accord (3,5 s) */
    rayon: () => { const t = A.currentTime, acc = (l, d, v) => { l.forEach((m, i) => cloche(m, t + d + i * .014, v, salle)); ton(hz(l[0] - 24), t + d, .5, .5, 'triangle'); ton(140, t + d, .14, .6, 'sine', 60); }; mus.gain.setTargetAtTime(vm * .03, t, .1); mus.gain.setTargetAtTime(vm * .16, t + 4.4, .6);
      [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91].forEach((m, i) => cloche(m, t + .1 + i * .09, .2, salle)); acc([72, 76, 79], 1.5, .26); acc([74, 77, 81], 2, .26); acc([76, 79, 84], 2.5, .28); for (let i = 0; i < 12; i++) cloche([79, 84, 88, 91][i % 4] + (i > 7 ? 12 : 0), t + 2.6 + i * .07, .12, salle); acc([72, 79, 84, 88, 96], 3.5, .32); for (let i = 0; i < 16; i++) souffle(t + 3.5 + i * .06, .07, .22 * (1 - i / 18), 6800, 8); },
    trouve: () => { const t = A.currentTime; [76, 81, 85, 88].forEach((m, i) => cloche(m, t + i * .07, .28, salle)); souffle(t + .28, .2, .15, 6500, 6); },
    habit: k => { const t = A.currentTime; souffle(t, .16, .4, 900, .8, 2600); cloche(67 + GAMME[Math.min(k || 0, 10)], t + .1, .32, salle); },
    marteau: () => { const t = A.currentTime; ton(1150 + Math.random() * 120, t, .07, .13, 'triangle', 900); souffle(t, .03, .3, 2100, 3); },
    repare: () => { const t = A.currentTime; ton(300, t, .18, .3, 'triangle', 900); [79, 83, 86, 91].forEach((m, i) => cloche(m, t + .12 + i * .05, .25, salle)); },
    hoho: () => { const t = A.currentTime; [0, .3, .6].forEach((d, i) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(128 - i * 8, t + d); o.frequency.exponentialRampToValueAtTime(92 - i * 5, t + d + .24); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.5, t + d + .04); g.gain.exponentialRampToValueAtTime(.001, t + d + .26); o.connect(g); for (const [f, q, v] of [[430, 6, 1], [780, 8, .6], [2400, 8, .06]]) { const b = A.createBiquadFilter(), w = A.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; w.gain.value = v; g.connect(b).connect(w).connect(sfx); } o.start(t + d); o.stop(t + d + .3); souffle(t + d, .07, .1, 700, 1); }); },
    grelot: () => { const t = A.currentTime; for (let i = 0; i < 9; i++) souffle(t + i * .055, .07, .35, 6800, 8); },
    reveil: () => { const t = A.currentTime; for (let i = 0; i < 6; i++) souffle(t + i * .07, .025, .25, 2600, 6); },
    peur: () => { const t = A.currentTime; ton(700 + Math.random() * 500, t, .12, .13, 'triangle', 1500); },
    pas: () => souffle(A.currentTime, .06, .09, 230, 1.5),
    /* la fin : pas sur le toit, suie, grelots du traîneau, train, appareil photo, envol */
    boum: () => { const t = A.currentTime; ton(85, t, .35, .9, 'sine', 38); souffle(t, .25, .4, 160); },
    suie: () => souffle(A.currentTime, .8, .8, 700, .6, 120),
    grelots: () => { const t = A.currentTime; for (let i = 0; i < 14; i++) souffle(t + i * .09 + Math.random() * .03, .08, .28, 6200 + Math.random() * 1800, 9); },
    sifflet: () => { const t = A.currentTime; for (const d of [0, .28]) for (const f of [587, 698, 880]) ton(f, t + d, d ? .6 : .2, .09, 'triangle'); },
    declic: () => { const t = A.currentTime; souffle(t, .05, .7, 3200, 2); souffle(t + .09, .05, .5, 2100, 2); },
    envol: () => { const t = A.currentTime; souffle(t, 2.4, .4, 260, .8, 1500); for (let i = 0; i < 26; i++) souffle(t + i * .1, .08, .2, 6200 + Math.random() * 1800, 9); },
    pouf: () => { const t = A.currentTime; souffle(t, .16, .35, 700); ton(420, t, .12, .2, 'sine', 760); },
    neige: () => { const t = A.currentTime; souffle(t, .09, .16, 1700, .8, 900); souffle(t + .05, .06, .1, 2600, 1); },
    /* le chat ; x : le volume, selon la distance */
    ronron: (x = 1) => { const t = A.currentTime; for (let i = 0; i < 50; i++) souffle(t + i * .045, .04, .3 * x * (Math.sin(i / 8) * .3 + .7), 150, 2); },
    miaou: (x = 1) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), b = A.createBiquadFilter(), h = .95 + Math.random() * .2; o.type = 'sawtooth'; o.frequency.setValueAtTime(470 * h, t); o.frequency.linearRampToValueAtTime(790 * h, t + .16); o.frequency.linearRampToValueAtTime(430 * h, t + .55); b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.setValueAtTime(800, t); b.frequency.linearRampToValueAtTime(1900, t + .2); b.frequency.linearRampToValueAtTime(700, t + .55); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3 * x, t + .06); g.gain.setValueAtTime(.3 * x, t + .3); g.gain.exponentialRampToValueAtTime(.0008, t + .58); o.connect(b).connect(g).connect(sfx); o.start(t); o.stop(t + .6); },
    patte: (x = 1) => { const t = A.currentTime; souffle(t, .05, .25 * x, 900, 1.5); ton(260, t + .03, .07, .2 * x, 'sine', 170); },
    choc: () => souffle(A.currentTime, .05, .13, 320, 2),
  };
  let vent = null; function souffler(on) { if (!A || (!on && !vent)) return; if (!vent) { const s = A.createBufferSource(), b = A.createBiquadFilter(); vent = A.createGain(); s.buffer = bruit; s.loop = true; b.type = 'lowpass'; b.frequency.value = 340; vent.gain.value = 0; s.connect(b).connect(vent).connect(sfx); s.start(); } vent.gain.setTargetAtTime(on ? .12 : 0, A.currentTime, .6); }
  return { vent: souffler, demarrer, volumes, niveau: v => niveau = v, jouer: (n, x) => { if (A && A.state === 'running') S[n](x); }, get vs() { return vs; }, get vm() { return vm; } };
})();
