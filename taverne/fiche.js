/* La taverne : fiche de l'accueil (voir accueil-outils.js). Démo ; pas de classement (on joue ensemble).
   Clés : taverne.parties (jusqu'à trois tavernes, transférées), taverne.reglages (prénom, personnage, sons). */
Ludo.fiche({
  k: "taverne/index.html",
  carte: {n: "LA TAVERNE", s: "TAVERNE", img: "taverne/etiquette.jpg", jaq: "taverne/jaquette.jpg", ic: "taverne", fam: "3d", lb: "linear-gradient(#d9632b, #3b2415)", lt: "#fff6e4", sh: "#f0c078", demo: true, disquette: true,
    d: "Une taverne à tenir ensemble. Le matin, on place les tables, on dessine et on meuble les chambres, on fait le marché et on jardine, sans se presser. Le soir, on est derrière le comptoir, à la première personne : on tire la bière sans la faire déborder, on cuisine, on fait glisser les chopes, on balaie et on jette les bagarreurs dehors. Une salle à agrandir, un plateau et un four à débloquer, une foire à préparer. Soirées tranquilles ou animées, au choix. Seul, avec Lise (jouée par l'ordinateur), ou jusqu'à quatre par Internet avec un code, téléphones et ordinateurs mélangés.",
    tags: ["3D", "1 A 4 JOUEURS"]},
  meta: {added: "2026-12-27", updated: "2026-12-29", genres: ["GESTION"]},
  nom: "La taverne",
  enCours: () => { const l = rk("taverne.parties", []); if (!Array.isArray(l) || !l.length) return null; const p = l.reduce((a, b) => (b.le || 0) > (a.le || 0) ? b : a); return p.d ? "JOUR " + p.d.jour : null; },
  records: () => { const l = (Array.isArray(rk("taverne.parties", [])) ? rk("taverne.parties", []) : []).filter(p => p && p.d); return l.map(p => [String(p.nom), "jour " + num(p.d.jour) + ", " + (Number(p.d.rep) || 0).toFixed(1).replace(".", ",") + " étoiles"]); },
  transfert: {cles: ["taverne.parties"],
    collecter(g){ const l = readKey("taverne.parties", null); if (Array.isArray(l) && l.length) g.taverne = l; },
    decrire(g, out){ if (Array.isArray(g.taverne) && g.taverne.length) out.push(`La taverne : ${g.taverne.map(p => p.nom).join(", ")}`); },
    fusionner(g, done){   // par taverne : on garde la plus avancée ; trois au plus
      if (!Array.isArray(g.taverne)) return; const ici = readKey("taverne.parties", []), l = Array.isArray(ici) ? ici.slice() : [], jour = p => Number(p.d.jour) || 0; let n = 0;
      for (const p of g.taverne){ if (!p || typeof p !== "object" || typeof p.id !== "string" || !p.d || typeof p.d !== "object") continue; const i = l.findIndex(q => q.id === p.id); if (i >= 0){ if (jour(p) > jour(l[i])){ l[i] = p; n++; } } else if (l.length < 3){ l.push(p); n++; } }
      if (n){ writeKey("taverne.parties", l); done.push("La taverne : " + n + " taverne" + (n > 1 ? "s" : "")); }
    }}
});
