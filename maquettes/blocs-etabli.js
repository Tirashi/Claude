/* L'établi de la maquette « Île en blocs » : fabriquer des outils, des blocs et des meubles.
   Il se sert dans le sac, puis dans les coffres proches ; rien n'est lancé ici, blocs.js appelle ces fonctions. */
'use strict';
/* la pioche du joueur : une seule à la fois, la meilleure fabriquée ; force : combien de fois plus vite que la première */
const PIOCHES = [{ nom: 'Pioche', force: 1 }, { nom: 'Pioche de cuivre', force: 1.5 }, { nom: 'Pioche d’argent', force: 2 }, { nom: 'Pioche d’or', force: 3.6 }], iconesPioche = [];
let pioche = 0, onglet = 0;
function prendrePioche(n) { pioche = n; icones[0] = iconesPioche[n]; tenir(); }
/* [ce qu'on fabrique, combien, ce qu'il faut] ; { pioche } : un outil, qu'on ne fabrique qu'une fois */
const RECETTES = [
  ['Outils', 'or', [[{ pioche: 1, dit: 'Creuse une fois et demie plus vite' }, 1, { tronc: 2, cuivre: 5 }], [{ pioche: 2, dit: 'Creuse deux fois plus vite' }, 1, { tronc: 2, argent: 5 }], [{ pioche: 3, dit: 'Casse tout en un seul coup' }, 1, { tronc: 2, or: 5 }],
    ['dynamite', 2, { gravier: 3, sable: 2 }], ['coffre', 1, { tronc: 4, cuivre: 1 }], ['marmite', 1, { cuivre: 5, pierre: 2 }], ['etabli', 1, { tronc: 4, pierre: 2 }]]],
  ['Blocs', 'briques', [['briques', 4, { terre: 2, sable: 2 }], ['taille', 4, { pierre: 4 }], ['verre', 4, { sable: 4 }], ['caisse', 2, { tronc: 3 }]]],
  ['Meubles', 'chaise', [['porte', 1, { tronc: 2 }], ['lit', 1, { tronc: 2, feuilles: 3 }], ['table', 1, { tronc: 2 }], ['chaise', 2, { tronc: 2 }], ['commode', 1, { tronc: 3 }], ['biblio', 1, { tronc: 3, feuilles: 2 }], ['fauteuil', 1, { tronc: 1, feuilles: 3 }], ['tapis', 1, { feuilles: 4 }]]],
  ['Lumières', 'lanterne', [['torche', 4, { tronc: 1, feuilles: 1 }], ['lanterne', 2, { cuivre: 2, verre: 1 }], ['lampadaire', 1, { tronc: 1, cuivre: 1, verre: 1 }], ['lampe', 2, { or: 1, verre: 1 }]]]];

/* ---------- ce qu'on a : le sac, puis les coffres à moins de dix pas de l'établi ---------- */
const PRES_ETABLI = 10;
const coffresPres = () => [...coffres].filter(([i]) => Math.hypot(i % L - fiche.x, Math.floor(i / L) % L - fiche.z) <= PRES_ETABLI && Math.abs(Math.floor(i / COL) - fiche.y) < 5).map(([, c]) => c);
const stockEtabli = t => nombre(t) + coffresPres().reduce((n, c) => n + dansCoffre(c, t), 0);
const faisable = faut => Object.entries(faut).every(([k, n]) => stockEtabli(ID[k]) >= n);
function prendreEtabli(t, n) {
  const s = Math.min(n, nombre(t)); if (s) retirer(t, s); n -= s;
  for (const c of coffresPres()) for (let i = 0; i < c.length && n > 0; i++) if (c[i] && c[i].t === t) { const p = Math.min(n, c[i].n); n -= p; c[i] = c[i].n > p ? { t, n: c[i].n - p } : null; }
}
function fabriquerObjet(k) {
  const [q, n, faut] = RECETTES[onglet][2][k], P = q.pioche && PIOCHES[q.pioche]; if (P && pioche >= q.pioche) return dire(pioche === q.pioche ? 'Tu l’as déjà en main' : 'Ta pioche est meilleure', 1.6);
  const manque = Object.entries(faut).filter(([k, n]) => stockEtabli(ID[k]) < n); if (manque.length) { bruitage(180, .1, .3); return dire('Il manque : ' + manque.map(([k, n]) => `${n - stockEtabli(ID[k])} ${B[ID[k]].nom.toLowerCase()}`).join(', '), 2.2); }
  for (const [k, n] of Object.entries(faut)) prendreEtabli(ID[k], n); if (P) prendrePioche(q.pioche); else ajouter(ID[q], n);
  [0, .11, .22].forEach((s, i) => setTimeout(() => bruitage(i === 2 ? 1700 : 1300, .07, .4), s * 1000)); if (P) [659, 784, 988].forEach((f, i) => tinter(f, .3 + i * .1, .3)); vibrer([10, 90, 10, 90, 18]); eclats(fiche.x, fiche.y + .8, fiche.z, ID.lampe, 8, .7);
  barre(); dessinerFiche(); const e = $('fiche').querySelector(`[data-fabrique="${k}"]`); if (e) e.classList.add('fait'); dire(P ? `${P.nom} : ${q.dit.toLowerCase()} !` : `${B[ID[q]].nom} : + ${n} dans le sac`, 2);
}

/* ---------- son panneau ---------- */
const aideEtabli = () => 'Touche un objet pour le fabriquer : le bois et le reste viennent du sac et des coffres proches';
function ficheEtabli() {
  const carte = ([q, n, faut], k) => {
    const P = q.pioche && PIOCHES[q.pioche], deja = P && pioche >= q.pioche, nom = P ? P.nom : B[ID[q]].nom;
    return `<button class="recette${deja ? ' faite' : faisable(faut) ? '' : ' manque'}" data-fabrique="${k}"><img src="${P ? iconesPioche[q.pioche] : icones[ID[q]]}" alt=""><span><strong>${nom}${n > 1 ? ` × ${n}` : ''}</strong>${P ? `<small>${q.dit}</small>` : `<small>Tu en as ${nombre(ID[q])}</small>`}<span class="faut">${deja ? '<span class="bon">Déjà fabriquée</span>' : Object.entries(faut).map(([c, m]) => { const s = stockEtabli(ID[c]); return `<span class="${s >= m ? 'bon' : 'non'}"><img src="${icones[ID[c]]}" alt="${B[ID[c]].nom}">${s} / ${m}</span>`; }).join('')}</span></span></button>`;
  };
  return `<div class="onglets">${RECETTES.map(([nom, img], i) => `<button data-onglet="${i}" aria-pressed="${i === onglet}"><img src="${i ? icones[ID[img]] : iconesPioche[3]}" alt=""><span>${nom}</span></button>`).join('')}</div><div class="defile recettes">${RECETTES[onglet][2].map(carte).join('')}${onglet ? '' : '<div class="feu"><button class="bouton doux" data-fait="ramasser">Ramasser l’établi</button></div>'}</div>`;
}
const AIDE_ETABLI = ' À l’établi, le bois, la pierre et le minerai deviennent des outils, des blocs et des meubles ; il se sert aussi dans les coffres proches, donc dans ce que Gaspard rapporte.';
