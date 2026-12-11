/* Atelier de musique : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "musique/index.html",
  carte: {n: "ATELIER MUSIQUE", s: "MUSIQUE", ic: "musique", fam: "32", lb: "linear-gradient(#161a2b, #0b0d17)", lt: "#3df5c0", sh: "#3df5c0",
    d: "Compose en t'amusant : touche les cases pour poser des notes, glisse pour les faire durer. Tout est dans la gamme, rien ne sonne faux. Trois morceaux sauvegardés, fichier audio à garder.", tags: ["8 PAS"], atelier: true, objet: "synth", jaq: "musique/jaquette.jpg"},
  meta: {added: "2026-12-04", genres: ["MUSIQUE"]},
  records: () => { const out = [], b = rk("musique.v1", null);
    if (b && b.songs){ const n = s => s ? s.rangs.reduce((t, r) => t + r.filter(x => x > 0).length, 0) : 0, vus = b.songs.filter(s => n(s) > 0);
      out.push(["Morceaux", num(vus.length)], ["Notes posées", num(vus.reduce((t, s) => t + n(s), 0))]); }
    // Piano Hero : étoiles, puis meilleur score de chaque air (normal et lent)
    const et = rk("musique.hero", {}) || {}, sc = rk("musique.hero.scores", {}) || {}, airs = {};
    const tot = Object.values(et).reduce((t, x) => t + (+x || 0), 0); if (tot) out.push(["Étoiles Piano Hero", num(tot)]);
    Object.keys(sc).forEach(k => { const [id, v] = k.split("|"); (airs[id] = airs[id] || {n: sc[k].n})[v] = sc[k].pts; });
    Object.values(airs).sort((a, c) => String(a.n).localeCompare(c.n)).forEach(a =>
      out.push([a.n, [a.normal ? num(a.normal) + " (normal)" : "", a.lent ? num(a.lent) + " (lent)" : ""].filter(Boolean).join(" · ") || null]));
    return out; },
  transfert: {cles: ["musique.v1", "musique.hero", "musique.hero.scores"],
    collecter(g){ const b = readKey("musique.v1", null); if (b && Array.isArray(b.songs) && b.songs.some(s => s)) g.musique = b;
      const h = readKey("musique.hero", null), sc = readKey("musique.hero.scores", null);
      if ((h && Object.keys(h).length) || (sc && Object.keys(sc).length)) g.musiqueHero = {et: h || {}, sc: sc || {}}; },
    decrire(g, out){ if (g.musique && Array.isArray(g.musique.songs)){ const n = g.musique.songs.filter(s => s).length; out.push(`Atelier de musique : ${n} morceau${n > 1 ? "x" : ""}`); }
      if (g.musiqueHero && g.musiqueHero.et){ const n = Object.values(g.musiqueHero.et).reduce((t, x) => t + (+x || 0), 0); out.push(`Piano Hero : ${n} étoile${n > 1 ? "s" : ""}`); } },
    fusionner(g, done){
      const gh = g.musiqueHero;   // Piano Hero : on garde le meilleur des deux, air par air
      if (gh && typeof gh.et == "object" && typeof gh.sc == "object"){
        const et = readKey("musique.hero", {}) || {}, sc = readKey("musique.hero.scores", {}) || {}; let n = 0;
        Object.keys(gh.et).forEach(k => { const v = +gh.et[k]; if (v >= 0 && v <= 3 && v > (et[k] || 0)){ et[k] = v; n++; } });
        Object.keys(gh.sc).forEach(k => { const v = gh.sc[k]; if (v && v.pts > 0 && (!sc[k] || v.pts > sc[k].pts)){ sc[k] = {n: String(v.n || k), pts: +v.pts, et: +v.et || 0}; n++; } });
        if (n){ writeKey("musique.hero", et); writeKey("musique.hero.scores", sc); done.push("Piano Hero : étoiles et records"); } }
      if (!g.musique || !Array.isArray(g.musique.songs) || g.musique.songs.length !== 3) return;
      const b = readKey("musique.v1", null) || {cur: 0, songs: [null, null, null]}; let n = 0;
      g.musique.songs.forEach((s, i) => {   // on ne remplace jamais un morceau déjà présent : seulement les emplacements vides
        if (!s || b.songs[i] || !Array.isArray(s.rangs) || s.rangs.length !== 11 || !(s.pages >= 1 && s.pages <= 4)) return;
        b.songs[i] = s; n++; });
      if (n){ writeKey("musique.v1", b); done.push(`Atelier de musique : ${n} morceau${n > 1 ? "x" : ""}`); }
    }}
});
