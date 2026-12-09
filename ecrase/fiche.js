/* Écrase ! : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "ecrase/index.html",
  carte: {n: "ECRASE !", img: "ecrase/etiquette.jpg", jaq: "ecrase/jaquette.jpg", s: "ECRASE !", ic: "ecrase", fam: "32", lb: "linear-gradient(#e7746b, #b8392f)", lt: "#fff8e4", sh: "#d8584d", rank: "ecrase",
    d: "Éclate du papier bulle et des bulles de savon, ou pars à la chasse aux fourmis, scarabées, cafards, larves, moustiques, sauterelles et leur reine en protégeant miettes, gâteau et salades. Pas les abeilles !",
    tags: ["DETENTE", "13 NIVEAUX", "SANS FIN"], more: [["DEFI DU JOUR", "ecrase/index.html#jour"], ["CHASSE SANS FIN", "ecrase/index.html#sansfin"]]},
  meta: {added: "2026-12-07", genres: ["ARCADE", "DETENTE", "DU JOUR"]},
  duJour: () => (rk("ecrase.v1", {}) || {}).jourFait === dayNum(),
  nom: "Écrase !",
  records: () => { const d = rk("ecrase.v1", {}) || {}, niv = d.niv || {}, et = Object.values(niv).reduce((a, b) => a + b, 0);
    return [["Étoiles de la chasse", et + " / 39"]].concat(d.sansfin > 0 ? [["Chasse sans fin", nf(d.sansfin) + " pts"]] : [], (d.jour || {})[dayNum()] != null ? [["Défi du jour", nf(d.jour[dayNum()]) + " pts"]] : [], [ ["Bulles de papier éclatées", num(d.bulles || 0)], ["Bulles de savon éclatées", num(d.savon || 0)], ["Bestioles écrasées", num(d.bestes || 0)]])
      .concat(d.feuille > 0 ? [["Feuille la plus rapide", (d.feuille / 1000).toFixed(1) + " s"]] : []); },
  classements: [
    {label: "DEFI DU JOUR", ctl: ["day"], game: "ecrase", board: daily, fmt: N, title: "DEFI DU JOUR",
     note: "Les mêmes bestioles et les mêmes choses à protéger pour toute la famille. 60 s, une seule tentative classée par jour.",
     empty: () => st.back ? "Personne n'a joué le défi ce jour-là." : "Personne n'a encore joué le défi du jour : à toi !"},
    {label: "SANS FIN", game: "ecrase", board: "sansfin", fmt: N, title: "CHASSE SANS FIN",
     note: "Points : 1 à 3 par bestiole selon sa sorte, doublés dès 5 d'affilée et triplés dès 10."}],
  transfert: {cles: ["ecrase.v1"],
    collecter(g){ const d = readKey("ecrase.v1", null); if (d && (d.bulles || d.savon || d.bestes || d.sansfin || Object.keys(d.niv || {}).length)) g.ecrase = d; },
    decrire(g, out){ if (g.ecrase){ const et = Object.values(g.ecrase.niv || {}).reduce((a, b) => a + b, 0); out.push(`Écrase ! : ${et} étoile${et > 1 ? "s" : ""}, ${g.ecrase.bulles || 0} bulles éclatées`); } },
    fusionner(g, done){
      const o = g.ecrase; if (!o || typeof o !== "object") return;
      const m = readKey("ecrase.v1", {}) || {}; let n = 0; m.niv = m.niv || {};
      for (const [k, v] of Object.entries(o.niv || {})) if (/^([1-9]|1[0-3])$/.test(k) && v >= 1 && v <= 3 && !(m.niv[k] >= v)){ m.niv[k] = v; n++; }
      m.rec = m.rec || {}; for (const [k, v] of Object.entries(o.rec || {})) if (/^([1-9]|1[0-3])$/.test(k) && v > (m.rec[k] || 0) && v < 1e4){ m.rec[k] = Math.round(v); n++; }
      if (o.sansfin > (m.sansfin || 0) && o.sansfin < 1e6){ m.sansfin = Math.round(o.sansfin); n++; }
      m.jour = m.jour || {}; for (const [k, v] of Object.entries(o.jour || {})) if (/^\d{8}$/.test(k) && v >= 0 && v < 1e5 && !(k in m.jour)){ m.jour[k] = Math.round(v); n++; }
      if (/^\d{8}$/.test(o.jourFait) && !(m.jourFait >= o.jourFait)) m.jourFait = o.jourFait;
      for (const t of ["tues", "vus"]){ m[t] = m[t] || {}; for (const [k, v] of Object.entries(o[t] || {})) if (/^[a-z]{2,8}$/.test(k) && v > (m[t][k] || 0) && v < 1e6){ m[t][k] = Math.round(v); n++; } }
      for (const k of ["bulles", "savon", "bestes"]) if (o[k] > (m[k] || 0)){ m[k] = Math.round(o[k]); n++; }
      if (o.feuille > 0 && (!m.feuille || o.feuille < m.feuille)){ m.feuille = Math.round(o.feuille); n++; }
      if (n){ writeKey("ecrase.v1", m); done.push("Écrase ! : progression"); }
    }}
});
