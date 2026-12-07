/* Racines : fiche de l'accueil (voir accueil-outils.js). Prototype M1 du 05/12 : jardin zen en temps réel, démo, pas de classement. */
Ludo.fiche({
  k: "racines/index.html",
  carte: {n: "RACINES", img: "racines/etiquette.jpg", jaq: "racines/jaquette.jpg", s: "RACINES", ic: "racines", fam: "32", lb: "linear-gradient(#e9f3d8, #bcd89a)", lt: "#3b5a2a", sh: "#8fb870", demo: true,
    d: "Un petit jardin qui pousse en vrai temps : plante, arrose, reviens plus tard. Les graines changent parfois d'espèce, l'herbier se remplit. Une étable, une maison à aménager et une mine complètent la ferme.",
    tags: ["JARDIN", "TEMPS REEL", "COZY"], more: []},
  meta: {added: "2026-12-05", updated: "2026-12-05", genres: ["GESTION", "COZY"]},
  nom: "Racines",
  duJour: () => false,
  records: () => { const s = rk("racines.save", null); if (!s || !s.disc) return [];
    const n = Object.keys(s.disc).filter(k => s.disc[k]).length; return [["Espèces dans l'herbier", n + " / 12"]]; },
  transfert: {cles: ["racines"],
    collecter(g){ const s = readKey("racines.save", null); if (s && s.v === 1) g.racines = s; },
    decrire(g, out){ if (g.racines) out.push("Racines : " + Object.keys(g.racines.disc || {}).length + " espèces dans l'herbier"); },
    fusionner(g, done){
      const s = g.racines; if (!s || s.v !== 1 || !s.disc) return;
      const mine = readKey("racines.save", null), n = o => Object.keys(o.disc || {}).length;
      if (!mine || n(s) > n(mine)){ writeKey("racines.save", s); done.push("Racines : jardin repris"); }
    }}
});
