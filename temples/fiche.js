/* Ruines et Artéfacts (dossier temples/) : fiche de l'accueil (voir accueil-outils.js). Démo du 04/12 : la Crypte (six salles, boomerang, gardien), sauvegarde locale, pas de classement. */
Ludo.fiche({
  k: "temples/index.html",
  carte: {n: "RUINES ET ARTEFACTS", img: "temples/etiquette.jpg", jaq: "temples/jaquette.jpg", s: "RUINES ET ARTEFACTS", ic: "temples", fam: "32", lb: "linear-gradient(#6f7f5a, #2f3a2a)", lt: "#f2e9c9", sh: "#1d2418", demo: true,
    d: "Une petite aventure façon Zelda. Traverse la Crypte, salle après salle : monstres à l'épée, coffres, clés, un fossé à franchir. Le boomerang, trouvé en chemin, étourdit les monstres et actionne les leviers hors de portée ; au bout, le gardien. Ton héros marche dans quatre directions.",
    tags: ["AVENTURE", "ENIGMES", "COMBAT"]},
  meta: {added: "2026-12-04", updated: "2026-12-04", genres: ["AVENTURE"]},
  nom: "Ruines et Artéfacts",
  enCours: () => { const s = rk("temples.partie", null); return s && s.salle && !s.fini ? "LA CRYPTE" : null; },
  records: () => { const s = rk("temples.partie", null);
    if (!s || !s.salle) return [];
    const salles = Object.values(s.salles || {}).filter(x => x && x.clear).length;
    return [["La Crypte", s.fini ? "vaincue" : "salle " + (s.vus ? Object.keys(s.vus).length : 1) + " / 6"], ["Salles nettoyées", num(salles)], ["Coeurs", num(s.max || 5)], ["Boomerang", s.boom ? "oui" : "non"]]; },
  transfert: {cles: ["temples.partie"],
    collecter(g){ const s = readKey("temples.partie", null); if (s && s.salle) g["temples.partie"] = s; },
    decrire(g, out){ const s = g["temples.partie"]; if (s && s.salle) out.push(`Ruines et Artéfacts : ${s.fini ? "Crypte vaincue" : "Crypte en cours"}, ${Number(s.max) || 5} coeurs`); },
    fusionner(g, done){
      const s = g["temples.partie"]; if (!s || typeof s !== "object" || !s.salle) return;
      const score = x => (x.fini ? 1000 : 0) + (x.max || 5) * 10 + Object.keys(x.salles || {}).length + (x.boom ? 20 : 0) + (x.grandecle ? 20 : 0);
      const m = readKey("temples.partie", null);
      if (!m || score(s) > score(m)){ writeKey("temples.partie", s); done.push("Ruines et Artéfacts : partie reprise"); }
    }}
});
