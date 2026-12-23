/* Bonshommes de neige : fiche de l'accueil (voir accueil-outils.js) */
Ludo.fiche({
  k: "bonhommes-de-neige/index.html",
  carte: {n: "BONSHOMMES DE NEIGE", s: "NEIGE", img: "bonhommes-de-neige/etiquette.jpg", jaq: "bonhommes-de-neige/jaquette.jpg", ic: "neige", fam: "32", lb: "linear-gradient(#7a5fa3, #2c3a78)", lt: "#fff6ea", sh: "#6a5a9c", disquette: true,
    d: "Il neige sur le village. Roule une boule qui grossit, attrape-la et pose-la sur une plus grosse : voilà un bonhomme de neige à habiller. Le ciel suit la vraie heure, et la nuit réserve des surprises. Un jouet tout calme, à la souris ou au doigt.",
    tags: ["DETENTE", "SANS FIN"]},
  meta: {added: "2026-12-23", updated: "2026-12-23", genres: ["DETENTE"]},
  nom: "Bonshommes de neige",
  records: () => { const d = rk("neige.v1", {}) || {}; return [["Bonshommes de neige", num(d.total)], ["Le plus grand", num(d.grand, "cm")], ["Souvenirs", d.vus && Object.keys(d.vus).length ? Object.keys(d.vus).length + " / 10" : ""]].filter(r => r[1]); },
  transfert: {cles: ["neige.v1"],
    collecter(g){ const d = readKey("neige.v1", null); if (d && (d.total > 0 || d.vus)) g.neige = d; },
    decrire(g, out){ if (g.neige && g.neige.total > 0) out.push(`Bonshommes de neige : ${Math.round(g.neige.total)}`); },
    fusionner(g, done){
      const o = g.neige; if (!o || typeof o !== "object") return;
      const m = Object.assign({total: 0, grand: 0}, readKey("neige.v1", {})); let n = 0;
      for (const [k, max] of [["total", 1e6], ["grand", 1000]]) if (o[k] > m[k] && o[k] < max){ m[k] = Math.round(o[k]); n++; }
      // tenues gagnées et souvenirs : on garde ceux des deux appareils, avec la date la plus ancienne
      const tenues = Array.isArray(m.tenues) ? m.tenues : [], vus = m.vus && typeof m.vus === "object" ? m.vus : {};
      for (const t of ["lutin", "lunettes", "guirlande"]) if (Array.isArray(o.tenues) && o.tenues.includes(t) && !tenues.includes(t)){ tenues.push(t); n++; }
      for (const v of ["noel", "cadeau", "etoile", "aurore", "renard", "hibou", "tempete", "feux", "geant", "chute"]){ const d = o.vus && o.vus[v]; if (/^\d{4}-\d\d-\d\d$/.test(d) && !(vus[v] <= d)){ vus[v] = d; n++; } }
      m.tenues = tenues; m.vus = vus;
      if (n){ writeKey("neige.v1", m); done.push("Bonshommes de neige : records"); }
    }}
});
