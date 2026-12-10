/* Racines : fiche de l'accueil (voir accueil-outils.js). Ferme à aménager en temps réel (07/12), démo, pas de classement. */
Ludo.fiche({
  k: "racines/index.html",
  carte: {n: "RACINES", img: "racines/etiquette.jpg", jaq: "racines/jaquette.jpg", s: "RACINES", ic: "racines", fam: "32", lb: "linear-gradient(#e9f3d8, #bcd89a)", lt: "#3b5a2a", sh: "#8fb870", demo: true,
    d: "Une ferme qui pousse en vrai temps : défriche, retourne la terre où tu veux, sème légumes et fleurs et arrose-les, puis reviens plus tard. Vends ta récolte au marché, fabrique barrières, allées et arroseurs, soigne tes bêtes dans l'enclos. Les fleurs remplissent l'herbier.",
    tags: ["FERME", "TEMPS REEL", "COZY"], more: []},
  meta: {added: "2026-12-05", updated: "2026-12-07", genres: ["GESTION", "COZY"]},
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
