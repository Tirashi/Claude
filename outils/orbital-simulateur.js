/* Orbital Corp : simulateur d'équilibrage des six phases de l'ascenseur orbital (lot 6).
   node outils/orbital-simulateur.js              → lit les recettes dans le jeu (Playwright, serveur lancé sur 8732)
   node outils/orbital-simulateur.js --json f     → enregistre aussi les recettes lues dans f
   node outils/orbital-simulateur.js --depuis f   → calcule depuis un fichier déjà enregistré (sans navigateur)
   Pour chaque phase : ce qu'il faut livrer + la recherche de la portion ouverte pendant cette phase, ramenés aux
   matières brutes (minerais, pétrole, terres rares) avec les recettes de base (sans les recettes alternatives du port),
   les minutes-machine, puis la durée de la phase chez le concurrent (CONC.part) et le débit de minerai qu'il faut
   au joueur pour le suivre. Cible : un débit qui grandit sans à-coup d'une phase à l'autre (×1,1 à ×1,6).
   Limites : ni le coût des bâtiments ni l'énergie (charbon des centrales, combustible) ne sont comptés ;
   la raffinerie donne plastique ET résine pour 2 pétroles (on compte 1 pétrole par objet). */
"use strict";
const fs = require("fs");
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

async function lire(){
  if (arg("--depuis")) return JSON.parse(fs.readFileSync(arg("--depuis"), "utf8"));
  const { chromium } = require("playwright");
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 1000, height: 700 } });
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await p.goto("http://localhost:8732/orbital/index.html");
  await p.waitForFunction(() => window.AH_RECETTES, null, { timeout: 300000 });
  const d = await p.evaluate(() => JSON.parse(JSON.stringify(AH_RECETTES(), (k, v) => typeof v === "function" ? undefined : v)));
  await b.close();
  if (arg("--json")) fs.writeFileSync(arg("--json"), JSON.stringify(d));
  return d;
}

lire().then(d => {
  const BRUT = new Set(["fer", "cuivre", "charbon", "calcaire", "silice", "petrole", "uranium", "terres", "bois", "eau"]);
  const prim = { plastique: { by: "raff", inp: { petrole: 1 }, n: 1, rate: 20 }, resine: { by: "raff", inp: { petrole: 1 }, n: 1, rate: 20 } };
  for (const x of d.RECS) if (!(x.tech && x.tech.startsWith("alt_")) && !prim[x.r]) prim[x.r] = x;
  const etaler = need => {
    const brut = {}, mm = {};
    const add = (r, q) => {
      const p = prim[r];
      if (BRUT.has(r) && !(p && p.inp)){ brut[r] = (brut[r] || 0) + q; if (p && typeof p.rate === "number") mm[p.by] = (mm[p.by] || 0) + q / p.rate; return; }
      if (!p){ brut["?" + r] = (brut["?" + r] || 0) + q; return; }
      mm[p.by] = (mm[p.by] || 0) + q / p.rate;
      for (const i in p.inp) add(i, p.inp[i] * q / (p.n || 1));
    };
    for (const r in need) add(r, need[r]);
    return { brut, mm, tot: Object.values(brut).reduce((a, b) => a + b, 0) };
  };
  const fmt = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + " " + Math.round(v)).join(", ");
  const T = d.conc.part.reduce((a, b) => a + b, 0), difs = Object.keys(d.conc.dif).map(Number).sort((a, b) => b - a);
  let erreurs = 0, avant = null;
  console.log("Coût brut par objet : " + ["beton", "plaque", "paquet1", "circuit", "moteur", "paquet2", "poutre", "paquet3", "micro", "paquet4", "cable", "grimpeur", "paquet5", "processeur", "paquet6", "module", "coeur"]
    .map(r => r + " " + Math.round(etaler({ [r]: 1 }).tot)).join(", ") + "\n");
  for (let i = 0; i < 6; i++){
    const E = d.ETAPES[i], rech = {};
    for (const t of d.TECHS) if (t.por === i && !t.avenir) for (const r in t.cost) rech[r] = (rech[r] || 0) + t.cost[r];
    const A = etaler(E.need), B = etaler(rech), tot = A.tot + B.tot, brut = { ...A.brut };
    for (const r in B.brut) brut[r] = (brut[r] || 0) + B.brut[r];
    if (Object.keys(brut).some(r => r[0] === "?")){ erreurs++; console.log("ÉCHEC recette inconnue : " + fmt(brut)); }
    console.log(`Phase ${i + 1} « ${E.nom} » : ${Math.round(tot)} bruts (livraison ${Math.round(A.tot)}, recherche ${Math.round(B.tot)} : ${JSON.stringify(rech)})`);
    console.log("   " + fmt(brut));
    const mm = { ...A.mm }; for (const k in B.mm) mm[k] = (mm[k] || 0) + B.mm[k];
    console.log("   minutes-machine : " + fmt(mm));
    const lignes = difs.map(h => { const min = d.conc.part[i] / T * h * 60; return `${d.conc.dif[h]} ${Math.round(min)} min → ${Math.round(tot / min)} bruts / min`; });
    console.log("   concurrent : " + lignes.join(" · "));
    const debit = tot / (d.conc.part[i] / T);
    if (avant){ const k = debit / avant; console.log(`   débit ×${k.toFixed(2)} sur la phase d'avant`); if (k < 1 || k > 1.8){ erreurs++; console.log("ÉCHEC débit qui ne grandit pas régulièrement"); } }
    avant = debit;
  }
  console.log(erreurs ? `\n${erreurs} échec(s)` : "\nÉquilibrage cohérent.");
  process.exit(erreurs ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
