/* Code secret : fiche de l'accueil (voir accueil-outils.js). Score = essais × 1000 + secondes (moins c'est mieux). */
(() => {
const fmtCS = v => `${Math.floor(v / 1000)} essai${v >= 2000 ? "s" : ""} · ${mmss((v % 1000) * 1000)}`;
const NIVCS = {N: "NORMAL", D: "DIFFICILE"};
Ludo.fiche({
  k: "code-secret/index.html",
  carte: {n: "CODE SECRET", img: "code-secret/etiquette.jpg", jaq: "code-secret/jaquette.jpg", s: "CODE SECRET", ic: "gem", fam: "32", lb: "linear-gradient(#6d9bf5, #1d3b8a)", lt: "#e6efff", sh: "#2f5fc8", rank: "codesecret",
    d: "Retrouve les 4 gemmes cachées en 8 essais. Normal : un indice sur chaque gemme. Difficile : les pastilles du vrai Mastermind. Un code du jour pour toute la famille.",
    tags: ["2 NIVEAUX", "CODE DU JOUR"], more: [["CODE DU JOUR", "code-secret/index.html#jour"]]},
  meta: {added: "2026-11-28", updated: "2026-11-28", genres: ["LOGIQUE", "DU JOUR"]},
  nom: "le Code secret",
  enCours: () => { const r = rk("codesecret.jourRun", null); return r && r.day === dayNum() && !(rk("codesecret.jour", {}) || {})[r.niv + dayNum()] ? "CODE DU JOUR" : null; },
  duJour: () => { const j = rk("codesecret.jour", {}) || {}; return !!(j["N" + dayNum()] || j["D" + dayNum()]); },
  records: () => { const b = rk("codesecret.best", {}) || {}, j = rk("codesecret.jour", {}) || {};
    return ["N", "D"].filter(n => b[n] > 0).map(n => [n === "N" ? "Normal" : "Difficile", fmtCS(b[n])]).concat([["Codes du jour trouvés", num(Object.values(j).filter(v => v > 0).length)]]); },
  classements: [
    {label: "MEILLEUR SCORE", ctl: ["csniv"], game: "codesecret", board: () => "best:" + st.csniv, fmt: fmtCS, title: () => NIVCS[st.csniv], note: "Le moins d'essais, puis le plus rapide."},
    {label: "CODE DU JOUR", ctl: ["day", "csniv"], game: "codesecret", board: () => "daily" + st.csniv + ":" + dayKey(day()), fmt: fmtCS, title: () => "CODE DU JOUR · " + NIVCS[st.csniv],
     note: "Le même code pour toute la famille. Une seule tentative classée par jour et par niveau.",
     empty: () => st.back ? "Personne n'a trouvé le code ce jour-là." : "Personne n'a encore trouvé le code du jour : à toi de jouer !"}],
  transfert: {cles: ["codesecret", "codesecretJour"],
    collecter(g){
      const b = readKey("codesecret.best", {}); if (b && Object.keys(b).length) g.codesecret = b;
      const j = readKey("codesecret.jour", {}); if (j && Object.keys(j).length) g.codesecretJour = j;
    },
    decrire(g, out){
      if (g.codesecret) out.push("Code secret : " + Object.keys(g.codesecret).map(k => `${k === "N" ? "Normal" : "Difficile"} en ${fmtCS(g.codesecret[k])}`).join(", "));
      if (g.codesecretJour){ const n = Object.keys(g.codesecretJour).length; out.push(`Code secret : ${n} code${n > 1 ? "s" : ""} du jour`); }
    },
    fusionner(g, done){
      if (g.codesecret && typeof g.codesecret === "object"){
        const mine = readKey("codesecret.best", {}) || {}; let n = 0;
        for (const [k, t] of Object.entries(g.codesecret)) if (/^[ND]$/.test(k) && t > 0 && (!mine[k] || t < mine[k])){ mine[k] = Math.round(t); n++; }
        if (n){ writeKey("codesecret.best", mine); done.push(`Code secret : ${n} record${n > 1 ? "s" : ""}`); }
      }
      if (g.codesecretJour && typeof g.codesecretJour === "object"){
        const mine = readKey("codesecret.jour", {}) || {}; let n = 0;
        for (const [d, t] of Object.entries(g.codesecretJour)) if (/^[ND]\d{8}$/.test(d) && t !== 0 && (mine[d] === undefined || (t > 0 && (mine[d] < 0 || t < mine[d])))){ mine[d] = Math.round(t); n++; }
        if (n){ writeKey("codesecret.jour", mine); done.push(`Code secret : ${n} code${n > 1 ? "s" : ""} du jour`); }
      }
    }}
});
})();
