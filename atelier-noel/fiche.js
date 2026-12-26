/* L'atelier en pagaille : fiche de l'accueil (voir accueil-outils.js). Démo, ordinateur et téléphone ; pas de classement (jeu reposant).
   Clés : atelier.carnet (compteurs, transféré), atelier.lutin (prénom et look, transféré), atelier.parties et atelier.monde.<mode> (parties en cours, trop grosses pour LUDO1-), atelier.reglages. */
Ludo.fiche({
  k: "atelier-noel/index.html",
  carte: {n: "L'ATELIER EN PAGAILLE", img: "atelier-noel/etiquette.jpg", jaq: "atelier-noel/jaquette.jpg", s: "ATELIER", ic: "ateliernoel", fam: "3d", lb: "linear-gradient(#c93a2b, #12352b)", lt: "#fff2da", sh: "#f6bd4b", demo: true, disquette: true,
    d: "L'atelier du père Noël est sens dessus dessous : des centaines de jouets par terre, à ramasser et à ranger dans les bons casiers, à la première personne. Trois modes : La hotte, reposant ; Les jouets remontés, qui se réveillent et s'enfuient ; Haut comme un jouet, où un lutin de 50 cm escalade les étagères. Des pouvoirs et une hotte plus grande au fil du rangement. Le père Noël est en pyjama : ses affaires sont cachées un peu partout. Les jouets cassés vont chez les lutins, qui les réparent. À chaque partie, un jouet doré est enfoui dans un tas : douze à réunir dans la vitrine. Un grand vestiaire pour habiller son lutin. Seul, ou jusqu'à quatre par Internet avec un code, ordinateurs et téléphones mélangés. Sur téléphone, se joue en paysage, avec les deux pouces.", tags: ["3D", "PC", "1 A 4 JOUEURS"]},
  meta: {added: "2026-12-24", updated: "2026-12-25", genres: ["ADRESSE"]},
  enCours: () => { const l = Object.values(rk("atelier.parties", {}) || {}).filter(p => p && (p.poses < p.total || p.reste)); if (!l.length) return null; const p = l.reduce((a, b) => b.poses / b.total > a.poses / a.total ? b : a); return Math.floor(100 * p.poses / p.total) + " % RANGE"; },
  records: () => { const c = rk("atelier.carnet", {}) || {}, f = sum(c.fins); return [["Jouets rangés", num(c.ranges)], ["Ateliers remis en ordre", num(f)], ["Plus long panier", c.panier ? String(c.panier).replace(".", ",") + " m" : null], ["Jouets rattrapés", num(c.attrapes)], ["Jouets dorés", (c.ors || []).length ? c.ors.length + " / 12" : null]]; },
  nom: "L'atelier en pagaille",
  transfert: {cles: ["atelier.carnet", "atelier.lutin"],
    collecter(g){ const c = readKey("atelier.carnet", null); if (c && (c.ranges || (c.ors || []).length)) g.atelier = c; const l = readKey("atelier.lutin", null); if (l && l.fait) g.atelierLutin = {nom: l.nom, look: l.look, fait: true}; },
    decrire(g, out){ if (g.atelier) out.push(`L'atelier en pagaille : ${nf(g.atelier.ranges)} jouets rangés`); },
    fusionner(g, done){
      const L = g.atelierLutin, ici = readKey("atelier.lutin", null); if (L && typeof L === "object" && L.look && typeof L.look === "object" && !(ici && ici.fait)){ writeKey("atelier.lutin", {nom: String(L.nom || "Lutin").slice(0, 12), look: L.look, fait: true}); done.push("L'atelier en pagaille : ton lutin"); }   // le jeu nettoie le look en le lisant
      if (!g.atelier || typeof g.atelier !== "object") return; const a = g.atelier, m = readKey("atelier.carnet", {}) || {}, v = x => Math.max(0, Number(x) || 0), n = {ranges: 0, panier: 0, attrapes: 0, fins: {}, temps: {}};   // même ordre que dans sauvegarde.js
      for (const k of ["ranges", "panier", "attrapes"]) n[k] = Math.max(v(a[k]), v(m[k]));
      for (const k of ["hotte", "remontes", "petit"]){ const f = Math.max(v((a.fins || {})[k]), v((m.fins || {})[k])); if (f) n.fins[k] = f;
        for (const t of [k + 1, k + 4]){ const l = [v((a.temps || {})[t]), v((m.temps || {})[t])].filter(Boolean); if (l.length) n.temps[t] = Math.min(...l); } }
      const ors = [...new Set([m.ors, a.ors].flatMap(l => Array.isArray(l) ? l : []).filter(x => typeof x === "string" && /^[a-z]{3,8}$/.test(x)))].slice(0, 12); if (ors.length) n.ors = ors;
      const plat = o => ["ranges", "panier", "attrapes"].map(k => v(o[k])).concat(sum(o.fins), sum(o.temps), (o.ors || []).length).join();
      if (plat(n) !== plat(m)){ writeKey("atelier.carnet", n); done.push("L'atelier en pagaille : carnet"); }
    }}
});
