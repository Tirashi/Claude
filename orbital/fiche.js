/* Orbital Corp : fiche de l'accueil (voir accueil-outils.js). Lot 1 (19/12) : jeu d'usine 3D pour ordinateur, l'ascenseur orbital
   et sa phase 1 contre un concurrent ; démo, sans classement pour l'instant. La partie est gardée dans orbital.partie. */
Ludo.fiche({
  k: "orbital/index.html",
  carte: {n: "ORBITAL CORP", img: "orbital/etiquette.jpg", jaq: "orbital/jaquette.jpg", s: "ORBITAL", ic: "orbital", fam: "3d", lb: "linear-gradient(#5a8fb8, #1a2a3a)", lt: "#e8f6ff", sh: "#5ad8ff", demo: true, disquette: true,
    d: "Jeu d'usine en 3D, pour ordinateur (clavier et souris). Ton entreprise doit bâtir un ascenseur orbital sur une île, avant un concurrent qui avance à son rythme. Foreuses, fonderies, assembleuses, longs tapis, éoliennes ; des hangars dont les drones bâtissent tes plans, une recherche à paquets. L'ascenseur se bâtit en six phases : pour l'instant, la première, les fondations.", tags: ["3D", "USINE", "PC"]},
  meta: {added: "2026-12-19", updated: "2026-12-19", genres: ["GESTION"]},
  enCours: () => { const p = rk("orbital.partie", null); return p && p.b && p.b.length ? "PHASE " + Math.min(6, (p.site && p.site.stage || 0) + 1) + " / 6" : null; },
  records: () => { const p = rk("orbital.partie", null) || {}; return [["Phases livrées", p.orb ? num(p.orb) + " / 6" : null]]; },
  nom: "Orbital Corp"
});
