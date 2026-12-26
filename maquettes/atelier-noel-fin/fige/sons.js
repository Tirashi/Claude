/* Sons synthétisés et boîte à musique (« Jingle Bells », Pierpont, 1857, domaine public). */
'use strict';
const Sons = (() => {
  let A, sfx, mus, bruit, vs = .8, vm = .5, niveau = 0, prochain = 0, pas = 0;
  const NOTES = 'mi mi mi:2 mi mi mi:2 mi sol do:1.5 ré:.5 mi:4 fa fa fa:1.5 fa:.5 fa mi mi mi:.5 mi:.5 mi ré ré mi ré:2 sol:2 mi mi mi:2 mi mi mi:2 mi sol do:1.5 ré:.5 mi:4 fa fa fa:1.5 fa:.5 fa mi mi mi:.5 mi:.5 sol sol fa ré do:4 -:8';
  const G = { do: 72, ré: 74, mi: 76, fa: 77, sol: 79 }, hz = m => 440 * 2 ** ((m - 69) / 12);
  const AIR = []; { let t = 0; for (const x of NOTES.split(' ')) { const [n, d = 1] = x.split(':'); AIR.push([t, n === '-' ? 0 : G[n]]); t += +d; } AIR.duree = t; }
  const BASSE = [48, 48, 48, 48, 53, 48, 50, 43, 48, 48, 48, 48, 53, 48, 43, 48, 48, 48];
  function demarrer() {
    if (A) { A.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C();
    sfx = A.createGain(); mus = A.createGain(); sfx.connect(A.destination); mus.connect(A.destination); volumes();
    bruit = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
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
    casier: () => { const t = A.currentTime; [72, 76, 79, 84].forEach((m, i) => cloche(m, t + i * .09, .35, sfx)); },
    rayon: () => { const t = A.currentTime; [60, 67, 72, 76, 79, 84, 88, 91].forEach((m, i) => cloche(m, t + i * .11, .4, sfx)); },
    grelot: () => { const t = A.currentTime; for (let i = 0; i < 9; i++) souffle(t + i * .055, .07, .35, 6800, 8); },
    reveil: () => { const t = A.currentTime; for (let i = 0; i < 6; i++) souffle(t + i * .07, .025, .25, 2600, 6); },
    peur: () => { const t = A.currentTime; ton(700 + Math.random() * 500, t, .12, .13, 'triangle', 1500); },
    pas: () => souffle(A.currentTime, .06, .09, 230, 1.5),
    choc: () => souffle(A.currentTime, .05, .13, 320, 2),
  };
  return { demarrer, volumes, niveau: v => niveau = v, jouer: (n, x) => { if (A && A.state === 'running') S[n](x); }, get vs() { return vs; }, get vm() { return vm; } };
})();
