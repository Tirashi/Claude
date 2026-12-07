/* Écrase ! : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "ecrase/index.html",
  carte: {n: "ECRASE !", img: "ecrase/etiquette.jpg", jaq: "ecrase/jaquette.jpg", s: "ECRASE !", ic: "ecrase", fam: "32", lb: "linear-gradient(#e7746b, #b8392f)", lt: "#fff8e4", sh: "#d8584d",
    d: "Éclate du papier bulle et des bulles de savon, ou pars à la chasse aux fourmis, scarabées, cafards, larves, moustiques, sauterelles et leur reine en protégeant miettes, gâteau et salades. Pas les abeilles !",
    tags: ["DETENTE", "13 NIVEAUX"], more: []},
  meta: {added: "2026-12-07", genres: ["ARCADE", "DETENTE"]},
  nom: "Écrase !",
  records: () => { const d = rk("ecrase.v1", {}) || {}, niv = d.niv || {}, et = Object.values(niv).reduce((a, b) => a + b, 0);
    return [["Étoiles de la chasse", et + " / 39"], ["Bulles de papier éclatées", num(d.bulles || 0)], ["Bulles de savon éclatées", num(d.savon || 0)], ["Bestioles écrasées", num(d.bestes || 0)]]
      .concat(d.feuille > 0 ? [["Feuille la plus rapide", (d.feuille / 1000).toFixed(1) + " s"]] : []); },
  classements: [],
  transfert: {cles: ["ecrase.v1"],
    collecter(g){ const d = readKey("ecrase.v1", null); if (d && (d.bulles || d.savon || d.bestes || Object.keys(d.niv || {}).length)) g.ecrase = d; },
    decrire(g, out){ if (g.ecrase){ const et = Object.values(g.ecrase.niv || {}).reduce((a, b) => a + b, 0); out.push(`Écrase ! : ${et} étoile${et > 1 ? "s" : ""}, ${g.ecrase.bulles || 0} bulles éclatées`); } },
    fusionner(g, done){
      const o = g.ecrase; if (!o || typeof o !== "object") return;
      const m = readKey("ecrase.v1", {}) || {}; let n = 0; m.niv = m.niv || {};
      for (const [k, v] of Object.entries(o.niv || {})) if (/^([1-9]|1[0-3])$/.test(k) && v >= 1 && v <= 3 && !(m.niv[k] >= v)){ m.niv[k] = v; n++; }
      m.rec = m.rec || {}; for (const [k, v] of Object.entries(o.rec || {})) if (/^([1-9]|1[0-3])$/.test(k) && v > (m.rec[k] || 0) && v < 1e4){ m.rec[k] = Math.round(v); n++; }
      for (const k of ["bulles", "savon", "bestes"]) if (o[k] > (m[k] || 0)){ m[k] = Math.round(o[k]); n++; }
      if (o.feuille > 0 && (!m.feuille || o.feuille < m.feuille)){ m.feuille = Math.round(o.feuille); n++; }
      if (n){ writeKey("ecrase.v1", m); done.push("Écrase ! : progression"); }
    }}
});
