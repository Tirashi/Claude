/* Atelier de musique : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "musique/index.html",
  carte: {n: "ATELIER MUSIQUE", s: "MUSIQUE", ic: "musique", fam: "32", lb: "linear-gradient(#161a2b, #0b0d17)", lt: "#3df5c0", sh: "#3df5c0",
    d: "Compose en t'amusant : touche les cases pour poser des notes, glisse pour les faire durer. Tout est dans la gamme, rien ne sonne faux. Trois morceaux sauvegardés, fichier audio à garder.", tags: ["8 PAS"], atelier: true, objet: "synth", rank: "pianohero", more: [["AIR DU JOUR", "musique/index.html#jour"]], jaq: "musique/jaquette.jpg"},
  meta: {added: "2026-12-04", updated: "2026-12-07", genres: ["MUSIQUE", "DU JOUR"]},
  duJour: () => { const j = rk("musique.hero.jour", {}) || {}; return j[dayNum()] != null; },
  classements: [
    {label: "AIR DU JOUR", ctl: ["day"], game: "pianohero", board: () => "daily:" + dayKey(day()), fmt: v => num(v) + " points", title: () => "PIANO HERO · AIR DU JOUR",
     note: "Le même air pour toute la famille, en vitesse normale. Une seule tentative classée par jour.",
     empty: () => st.back ? "Personne n'a joué l'air ce jour-là." : "Personne n'a encore joué l'air du jour : à toi de jouer !"},
    {label: "ÉTOILES", game: "pianohero", board: () => "etoiles", fmt: v => num(v) + " ★", title: () => "PIANO HERO · ÉTOILES", note: "Le total des étoiles gagnées sur tous les airs (trois par air)."}],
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
  transfert: {cles: ["musique.v1", "musique.hero", "musique.hero.scores", "musique.hero.jour"],
    collecter(g){ const b = readKey("musique.v1", null); if (b && Array.isArray(b.songs) && b.songs.some(s => s)) g.musique = b;
      const h = readKey("musique.hero", null), sc = readKey("musique.hero.scores", null), jr = readKey("musique.hero.jour", null);
      if ((h && Object.keys(h).length) || (sc && Object.keys(sc).length) || (jr && Object.keys(jr).length)) g.musiqueHero = {et: h || {}, sc: sc || {}, jour: jr || {}}; },
    decrire(g, out){ if (g.musique && Array.isArray(g.musique.songs)){ const n = g.musique.songs.filter(s => s).length; out.push(`Atelier de musique : ${n} morceau${n > 1 ? "x" : ""}`); }
      if (g.musiqueHero && g.musiqueHero.et){ const n = Object.values(g.musiqueHero.et).reduce((t, x) => t + (+x || 0), 0); out.push(`Piano Hero : ${n} étoile${n > 1 ? "s" : ""}`); } },
    fusionner(g, done){
      const gh = g.musiqueHero;   // Piano Hero : on garde le meilleur des deux, air par air
      if (gh && typeof gh.et == "object" && typeof gh.sc == "object"){
        const et = readKey("musique.hero", {}) || {}, sc = readKey("musique.hero.scores", {}) || {}; let n = 0;
        Object.keys(gh.et).forEach(k => { const v = +gh.et[k]; if (v >= 0 && v <= 3 && v > (et[k] || 0)){ et[k] = v; n++; } });
        Object.keys(gh.sc).forEach(k => { const v = gh.sc[k]; if (v && v.pts > 0 && (!sc[k] || v.pts > sc[k].pts)){ sc[k] = {n: String(v.n || k), pts: +v.pts, et: +v.et || 0}; n++; } });
        const jr = readKey("musique.hero.jour", {}) || {};
        if (gh.jour && typeof gh.jour == "object") Object.keys(gh.jour).forEach(k => { const v = +gh.jour[k]; if (/^\d{8}$/.test(k) && v >= 0 && (jr[k] == null || v > jr[k])){ jr[k] = v; n++; } });
        if (n){ writeKey("musique.hero", et); writeKey("musique.hero.scores", sc); writeKey("musique.hero.jour", jr); done.push("Piano Hero : étoiles et records"); } }
      if (!g.musique || !Array.isArray(g.musique.songs)) return;
      const b = readKey("musique.v1", null) || {cur: 0, songs: []}; let n = 0;
      if (!Array.isArray(b.songs)) b.songs = [];
      g.musique.songs.forEach(s => {   // on ne remplace jamais un morceau déjà présent : les morceaux reçus s'ajoutent (8 au plus), sans doublon
        if (!s || !Array.isArray(s.rangs) || (s.rangs.length !== 11 && s.rangs.length !== 15) || !(s.pages >= 1 && s.pages <= 4)) return;
        const cle = JSON.stringify(s.rangs); if (b.songs.some(x => x && JSON.stringify(x.rangs) === cle)) return;
        const libre = b.songs.findIndex(x => !x);
        if (libre >= 0) b.songs[libre] = s; else if (b.songs.length < 8) b.songs.push(s); else return;
        n++; });
      if (n){ writeKey("musique.v1", b); done.push(`Atelier de musique : ${n} morceau${n > 1 ? "x" : ""}`); }
    }}
});
