/* Atelier de musique : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "musique/index.html",
  carte: {n: "ATELIER MUSIQUE", s: "MUSIQUE", ic: "musique", fam: "32", lb: "linear-gradient(#161a2b, #0b0d17)", lt: "#3df5c0", sh: "#3df5c0",
    d: "Compose en t'amusant : touche les cases pour poser des notes, glisse pour les faire durer. Tout est dans la gamme, rien ne sonne faux. Trois morceaux sauvegardés, fichier audio à garder.", tags: ["8 PAS"], atelier: true, objet: "synth", jaq: "musique/jaquette.jpg"},
  meta: {added: "2026-12-04", genres: ["MUSIQUE"]},
  records: () => { const b = rk("musique.v1", null); if (!b || !b.songs) return [];
    const n = s => s ? s.rangs.reduce((t, r) => t + r.filter(x => x > 0).length, 0) : 0, vus = b.songs.filter(s => n(s) > 0);
    return [["Morceaux", num(vus.length)], ["Notes posées", num(vus.reduce((t, s) => t + n(s), 0))]]; },
  transfert: {cles: ["musique.v1"],
    collecter(g){ const b = readKey("musique.v1", null); if (b && Array.isArray(b.songs) && b.songs.some(s => s)) g.musique = b; },
    decrire(g, out){ if (g.musique && Array.isArray(g.musique.songs)){ const n = g.musique.songs.filter(s => s).length; out.push(`Atelier de musique : ${n} morceau${n > 1 ? "x" : ""}`); } },
    fusionner(g, done){
      if (!g.musique || !Array.isArray(g.musique.songs) || g.musique.songs.length !== 3) return;
      const b = readKey("musique.v1", null) || {cur: 0, songs: [null, null, null]}; let n = 0;
      g.musique.songs.forEach((s, i) => {   // on ne remplace jamais un morceau déjà présent : seulement les emplacements vides
        if (!s || b.songs[i] || !Array.isArray(s.rangs) || s.rangs.length !== 11 || !(s.pages >= 1 && s.pages <= 4)) return;
        b.songs[i] = s; n++; });
      if (n){ writeKey("musique.v1", b); done.push(`Atelier de musique : ${n} morceau${n > 1 ? "x" : ""}`); }
    }}
});
