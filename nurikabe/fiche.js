/* Nurikabe : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "nurikabe/index.html",
  carte: {n: "NURIKABE", img: "nurikabe/etiquette.jpg", jaq: "nurikabe/jaquette.jpg", s: "NURIKABE", ic: "isle", fam: "32", lb: "linear-gradient(#e2c98f, #8a5a2a)", lt: "#fff6d8", sh: "#b88a4a", rank: "nurikabe",
    d: "Dessine la carte : place la mer et la terre pour que chaque village ait son île, sans lac isolé ni carré de mer. Deux styles (parchemin, atlas) et un thème sombre.",
    tags: ["4 TAILLES", "2 STYLES"], more: [["DEFI DU JOUR", "nurikabe/index.html#jour"]]},
  meta: {added: "2026-11-28", updated: "2026-11-28", genres: ["LOGIQUE", "DU JOUR"]},
  nom: "Nurikabe",
  enCours: () => { const r = rk("nurikabe.jourRun", null); return r && r.day === dayNum() && !(rk("nurikabe.jour", {}) || {})[dayNum()] ? "DEFI DU JOUR" : null; },
  duJour: () => !!(rk("nurikabe.jour", {}) || {})[dayNum()],
  records: () => { const b = rk("nurikabe.best", {}) || {};
    return [4, 5, 7, 9].filter(n => b[n] > 0).map(n => [`${n}×${n}`, mmss(b[n])]).concat([["Défis du jour réussis", num(count(rk("nurikabe.jour", {})))]]); },
  classements: [
    {label: "MEILLEUR TEMPS", ctl: ["nusize"], game: "nurikabe", board: () => "best:" + st.nusize, fmt: T, title: () => `${st.nusize}×${st.nusize}`, note: "Cartes réussies sans indice."},
    {label: "DEFI DU JOUR", ctl: ["day"], game: "nurikabe", board: daily, fmt: T,
     title: () => { const n = [9, 5, 5, 7, 7, 7, 9][day().getDay()]; return `DEFI DU JOUR · ${n}×${n}`; },
     note: "La même carte pour toute la famille, de 5×5 en début de semaine à 9×9 le week-end. Temps plus 30 secondes par indice. Une seule tentative classée par jour.",
     empty: () => st.back ? "Personne n'a terminé la carte ce jour-là." : "Personne n'a encore terminé la carte du jour : à toi de jouer !"}],
  transfert: {cles: ["nurikabe", "nurikabeJour"],
    collecter(g){
      const b = readKey("nurikabe.best", {}); if (b && Object.keys(b).length) g.nurikabe = b;
      const j = readKey("nurikabe.jour", {}); if (j && Object.keys(j).length) g.nurikabeJour = j;
    },
    decrire(g, out){
      if (g.nurikabe) out.push("Nurikabe : " + Object.keys(g.nurikabe).map(k => `${k}×${k} en ${fmtTime(g.nurikabe[k])}`).join(", "));
      if (g.nurikabeJour){ const n = Object.keys(g.nurikabeJour).length; out.push(`Nurikabe : ${n} défi${n > 1 ? "s" : ""} du jour`); }
    },
    fusionner(g, done){
      if (g.nurikabe && typeof g.nurikabe === "object"){
        const mine = readKey("nurikabe.best", {}) || {}; let n = 0;
        for (const [k, t] of Object.entries(g.nurikabe)) if (/^[4579]$/.test(k) && t > 0 && (!mine[k] || t < mine[k])){ mine[k] = Math.round(t); n++; }
        if (n){ writeKey("nurikabe.best", mine); done.push(`Nurikabe : ${n} record${n > 1 ? "s" : ""}`); }
      }
      if (g.nurikabeJour && typeof g.nurikabeJour === "object"){
        const mine = readKey("nurikabe.jour", {}) || {}; let n = 0;
        for (const [d, t] of Object.entries(g.nurikabeJour)) if (/^\d{8}$/.test(d) && t > 0 && (!mine[d] || t < mine[d])){ mine[d] = Math.round(t); n++; }
        if (n){ writeKey("nurikabe.jour", mine); done.push(`Nurikabe : ${n} défi${n > 1 ? "s" : ""} du jour`); }
      }
    }}
});
