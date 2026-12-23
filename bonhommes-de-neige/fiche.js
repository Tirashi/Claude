/* Bonshommes de neige : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "bonhommes-de-neige/index.html",
  carte: {n: "BONSHOMMES DE NEIGE", s: "NEIGE", img: "bonhommes-de-neige/etiquette.jpg", jaq: "bonhommes-de-neige/jaquette.jpg", ic: "neige", fam: "32", lb: "linear-gradient(#7a5fa3, #2c3a78)", lt: "#fff6ea", sh: "#6a5a9c", disquette: true,
    d: "Il neige sur le village. Roule une boule qui grossit, attrape-la et pose-la sur une plus grosse : voilà un bonhomme de neige à habiller. Le ciel suit la vraie heure, et la nuit réserve des surprises. Un jouet tout calme, à la souris ou au doigt.",
    tags: ["DETENTE", "SANS FIN"]},
  meta: {added: "2026-12-23", updated: "2026-12-23", genres: ["DETENTE"]},
  nom: "Bonshommes de neige",
  records: () => { const d = rk("neige.v1", {}) || {}, n = (o, m) => o && Object.keys(o).length ? Object.keys(o).length + " / " + m : ""; return [["Bonshommes de neige", num(d.total)], ["Le plus grand", num(d.grand, "cm")], ["Souvenirs", n(d.vus, 12)], ["Secrets", n(d.secrets, 11)]].filter(r => r[1]); },
  transfert: {cles: ["neige.v1"],
    collecter(g){ const d = readKey("neige.v1", null); if (d && (d.total > 0 || d.vus || d.secrets)) g.neige = d; },
    decrire(g, out){ if (g.neige && g.neige.total > 0) out.push(`Bonshommes de neige : ${Math.round(g.neige.total)}`); },
    fusionner(g, done){
      const o = g.neige; if (!o || typeof o !== "object") return;
      const m = Object.assign({total: 0, grand: 0}, readKey("neige.v1", {})); let n = 0;
      for (const [k, max] of [["total", 1e6], ["grand", 1000]]) if (o[k] > m[k] && o[k] < max){ m[k] = Math.round(o[k]); n++; }
      // tenues, souvenirs et secrets : on garde ceux des deux appareils, avec la date la plus ancienne
      const union = (cle, bons) => { const l = Array.isArray(m[cle]) ? m[cle] : []; if (Array.isArray(o[cle])) for (const t of o[cle]) if (bons(t) && !l.includes(t)){ l.push(t); n++; } m[cle] = l; };
      const dates = (cle, bons) => { const l = m[cle] && typeof m[cle] === "object" ? m[cle] : {}; for (const v of bons){ const d = o[cle] && o[cle][v]; if (/^\d{4}-\d\d-\d\d$/.test(d) && !(l[v] <= d)){ l[v] = d; n++; } } m[cle] = l; };
      union("tenues", t => ["lutin", "lunettes", "guirlande", "noeud", "moustache", "peruvien", "pipe", "balai", "cape", "sorcier", "couronne", "renne"].includes(t));
      union("ciel", t => ["aube", "jour", "soir", "nuit"].includes(t)); union("lune", t => /^\d{4}-\d\d-\d\d$/.test(t) && !(Array.isArray(m.lune) && m.lune.length >= 3));
      dates("vus", ["noel", "cadeau", "etoile", "aurore", "renard", "hibou", "tempete", "feux", "geant", "chute", "chien", "bataille"]);
      dates("secrets", ["porte", "lune", "etoile", "cheminee", "sapin", "renard", "hibou", "ciel", "tempete", "cinq", "geant"]);
      if (o.noels > (m.noels || 0) && o.noels < 1e6){ m.noels = Math.round(o.noels); n++; }
      if (n){ writeKey("neige.v1", m); done.push("Bonshommes de neige : records"); }
    }}
});
