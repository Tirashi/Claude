/* Allées et Venues : fiche de l'accueil (voir accueil-outils.js). Prototype du 28/11 : trois cartes à étoiles et la carte du jour, démo, classements à brancher. */
Ludo.fiche({
  k: "allees-et-venues/index.html",
  carte: {n: "ALLEES ET VENUES", img: "allees-et-venues/etiquette.jpg", jaq: "allees-et-venues/jaquette.jpg", s: "ALLEES ET VENUES", ic: "allees", fam: "32", lb: "linear-gradient(#fbf3e4, #e4d2ad)", lt: "#6b4a2f", sh: "#c9a97a", demo: true,
    d: "Les maisons ont des besoins : du pain, des livres, des fleurs. Trace des routes du bout du doigt pour les relier au bon commerce, sans fâcher les habitants. Trois cartes à étoiles, une carte du jour, thème clair ou sombre.",
    tags: ["ROUTES", "3 CARTES", "THEME SOMBRE"], more: [["CARTE DU JOUR", "allees-et-venues/index.html#jour"]]},
  meta: {added: "2026-11-28", updated: "2026-11-28", genres: ["GESTION", "DU JOUR"]},
  nom: "Allées et Venues",
  duJour: () => { const r = rk("allees.jourRun", null); return !!(r && r.day === dayNum()); },
  records: () => { const c = rk("allees.cartes", {}) || {}, j = rk("allees.jour", {}) || {};
    return [["riviere", "La Rivière"], ["lac", "Le Lac"], ["iles", "Les Îles"]].filter(([k]) => c[k] && c[k].semaines > 0).map(([k, n]) => [n, c[k].semaines + " sem. · " + c[k].contents])
      .concat([["Cartes du jour jouées", num(Object.keys(j).length)]]); },
  transfert: {cles: ["allees", "alleesJour"],
    collecter(g){
      const c = readKey("allees.cartes", {}); if (c && Object.keys(c).length) g.allees = c;
      const j = readKey("allees.jour", {}); if (j && Object.keys(j).length) g.alleesJour = j;
    },
    decrire(g, out){
      if (g.allees) out.push("Allées et Venues : " + Object.keys(g.allees).map(k => `${k} ${g.allees[k].semaines} sem.`).join(", "));
      if (g.alleesJour){ const n = Object.keys(g.alleesJour).length; out.push(`Allées et Venues : ${n} carte${n > 1 ? "s" : ""} du jour`); }
    },
    fusionner(g, done){
      const meilleur = (a, b) => !a || b.semaines > a.semaines || (b.semaines === a.semaines && b.contents > a.contents);
      for (const [cle, ek, re] of [["allees", "allees.cartes", /^(riviere|lac|iles)$/], ["alleesJour", "allees.jour", /^\d{8}$/]]){
        const src = g[cle]; if (!src || typeof src !== "object") continue;
        const mine = readKey(ek, {}) || {}; let n = 0;
        for (const [k, v] of Object.entries(src)) if (re.test(k) && v && v.semaines >= 0 && v.contents >= 0 && meilleur(mine[k], v)){ mine[k] = {semaines: Math.round(v.semaines), contents: Math.round(v.contents)}; n++; }
        if (n){ writeKey(ek, mine); done.push(`Allées et Venues : ${n} record${n > 1 ? "s" : ""}`); }
      }
    }}
});
