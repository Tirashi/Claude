/* Mon journal : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "journal/index.html",
  carte: {n: "MON JOURNAL", s: "JOURNAL", ic: "journal", fam: "32", lb: "linear-gradient(#4a3225, #2a1d17)", lt: "#e6c97a", sh: "#c9a96a",
    d: "Crée des cahiers à ta façon : titre, couleur et texture de couverture. Écris et dessine sur les pages, change de papier et de police, fabrique des tampons en pixel art à poser et à faire pivoter, puis range tout sur ton étagère.", tags: ["DESSIN", "ECRITURE"], atelier: true, objet: "journal", jaq: "journal/jaquette.jpg"},
  meta: {added: "2026-12-06", genres: ["DESSIN"]},
  records: () => { const b = rk("journal.v1", null); if (!b || !Array.isArray(b.books)) return [];
    const pages = b.books.reduce((t, c) => t + (c.pages ? c.pages.length : 0), 0);
    return [["Cahiers", num(b.books.length)], ["Pages", num(pages)], ["Tampons créés", num((b.stamps || []).length)]].filter(r => r[1]); },
  transfert: {cles: ["journal.v1"],
    collecter(g){ const b = readKey("journal.v1", null); if (b && Array.isArray(b.books) && b.books.length) g.journal = b; },
    decrire(g, out){ if (g.journal && Array.isArray(g.journal.books)){ const n = g.journal.books.length; out.push(`Mon journal : ${n} cahier${n > 1 ? "s" : ""}`); } },
    fusionner(g, done){
      if (!g.journal || !Array.isArray(g.journal.books)) return;
      const b = readKey("journal.v1", null) || {v: 1, books: [], stamps: [], custom: []}; let n = 0;
      g.journal.books.forEach(c => {   // un cahier du code remplace celui de l'appareil seulement s'il est plus récent ; les cahiers absents sont ajoutés
        if (!c || typeof c.id !== "string" || !Array.isArray(c.pages) || !c.pages.length) return;
        const i = b.books.findIndex(x => x.id === c.id);
        if (i < 0){ b.books.push(c); n++; } else if ((c.mod || 0) > (b.books[i].mod || 0)){ b.books[i] = c; n++; } });
      (g.journal.stamps || []).forEach(s => { if (s && typeof s.id === "string" && !(b.stamps || []).some(x => x.id === s.id)) (b.stamps = b.stamps || []).push(s); });
      if (n){ writeKey("journal.v1", b); done.push(`Mon journal : ${n} cahier${n > 1 ? "s" : ""}`); }
    }}
});
