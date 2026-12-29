/* L'établi de la maquette « Île en blocs » : fabriquer des outils, des blocs et des meubles.
   Il se sert dans le sac, puis dans les coffres proches ; rien n'est lancé ici, blocs.js appelle ces fonctions. */
'use strict';
/* la pioche du joueur : une seule à la fois, la meilleure fabriquée ; force : combien de fois plus vite que la première */
const PIOCHES = [{ nom: 'Pioche', force: 1 }, { nom: 'Pioche de cuivre', force: 1.5 }, { nom: 'Pioche d’argent', force: 2 }, { nom: 'Pioche d’or', force: 3.6 }], iconesPioche = [];
let pioche = 0, onglet = 0;
function prendrePioche(n) { pioche = n; prendreOutil('pioche'); }
const outilDe = q => q.pioche ? { nom: PIOCHES[q.pioche].nom, quoi: 'Ta pioche', img: iconesPioche[q.pioche], n: q.pioche, ai: pioche, prendre: prendrePioche } : q.hache ? { nom: HACHES[q.hache].nom, quoi: 'Ta hache', img: iconesHache[q.hache], n: q.hache, ai: hache, prendre: prendreHache }
  : q.pelle ? { nom: PELLES[q.pelle].nom, quoi: 'Ta pelle', img: iconesPelle[q.pelle], n: q.pelle, ai: pelle, prendre: prendrePelle } : q.epee ? { nom: EPEES[q.epee].nom, quoi: 'Ton épée', img: iconesEpee[q.epee], n: q.epee, ai: epee, prendre: prendreEpee } : q.dos ? { nom: DOS[q.dos].nom, quoi: 'Ton sac', img: iconesDos[q.dos], n: q.dos, ai: dos, prendre: porterSac } : null;
/* [ce qu'on fabrique, combien, ce qu'il faut] ; { pioche }, { hache }, { pelle } ou { dos } : un équipement, qu'on ne fabrique qu'une fois */
const RECETTES = [
  ['Outils', 'or', [[{ pioche: 1, dit: 'Casse la roche une fois et demie plus vite' }, 1, { tronc: 2, cuivre: 5 }], [{ hache: 1, dit: 'Un arbre en trois coups' }, 1, { tronc: 3, cuivre: 3 }], [{ pioche: 2, dit: 'Casse la roche deux fois plus vite' }, 1, { tronc: 2, argent: 5 }], [{ hache: 2, dit: 'Un arbre en deux coups' }, 1, { tronc: 3, argent: 3 }],
    [{ pioche: 3, dit: 'Toute la roche en un seul coup' }, 1, { tronc: 2, or: 5 }], [{ hache: 3, dit: 'Un arbre en un seul coup' }, 1, { tronc: 3, or: 3 }], [{ pelle: 1, dit: 'Terre et sable en un seul coup' }, 1, { tronc: 2, cuivre: 3 }], [{ pelle: 2, dit: 'Gravier compris, en un seul coup' }, 1, { tronc: 2, argent: 3 }],
    [{ epee: 1, dit: 'Un squelette en deux coups' }, 1, { tronc: 2, cuivre: 4 }], [{ epee: 2, dit: 'Encore plus forte contre les gardiens' }, 1, { tronc: 2, argent: 4 }],
    [{ dos: 1, dit: 'Neuf places de plus' }, 1, { feuilles: 8, tronc: 2 }], [{ dos: 2, dit: 'Encore neuf places de plus' }, 1, { laine: 4, argent: 3 }], ['etabli', 1, { tronc: 4, pierre: 2 }]]],
  ['Ferme', 'cloture', [['cloture', 4, { tronc: 2 }], ['portillon', 1, { tronc: 2 }], ['auge', 1, { tronc: 3 }], ['foin', 2, { ble: 3 }], ['seau', 1, { tronc: 1, cuivre: 2 }]]],
  ['Blocs', 'briques', [['briques', 4, { terre: 2, sable: 2 }], ['taille', 4, { pierre: 4 }], ['verre', 4, { sable: 4 }], ['caisse', 2, { tronc: 3 }], ['coffre', 1, { tronc: 4, cuivre: 1 }], ['marmite', 1, { cuivre: 5, pierre: 2 }], ['dynamite', 2, { gravier: 3, sable: 2 }]]],
  ['Meubles', 'chaise', [['porte', 1, { tronc: 2 }], ['lit', 1, { tronc: 2, feuilles: 3 }], ['table', 1, { tronc: 2 }], ['chaise', 2, { tronc: 2 }], ['commode', 1, { tronc: 3 }], ['biblio', 1, { tronc: 3, feuilles: 2 }], ['fauteuil', 1, { tronc: 2, laine: 2 }], ['tapis', 1, { laine: 2 }], ['panneau', 1, { tronc: 2 }]]],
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
/* la recette choisie et combien de fois on la fait (fois) ; un outil ne se fait qu'une fois */
let recette = 0, fois = 1, pasT2 = 0;
const recetteVue = () => RECETTES[onglet][2][recette], dejaOutil = q => { const o = outilDe(q); return !!o && o.ai >= o.n; };
const foisMax = ([q, , faut]) => dejaOutil(q) ? 0 : Math.min(outilDe(q) ? 1 : 99, ...Object.entries(faut).map(([k, n]) => Math.floor(stockEtabli(ID[k]) / n)));
function choisirRecette(k) { if (k !== recette) { recette = k; fois = 1; } vibrer(6); dessinerFiche(); }
function choisirOnglet(i) { onglet = i; recette = 0; fois = 1; $('fiche').querySelector('.defile').scrollTop = 0; vibrer(6); dessinerFiche(); }
/* − , + et Max ; en gardant le doigt sur − ou +, la quantité défile */
function changerFois(d) { const n = d === 'max' ? foisMax(recetteVue()) : fois + +d, v = borne(n, 1, Math.max(1, foisMax(recetteVue()))); if (v === fois) return false; fois = v; vibrer(5); bruitage(1200 + Math.min(20, v) * 25, .03, .1); dessinerFiche(); return true; }
function tenirFois(e) { const b = e.target.closest('[data-fois]'), d = b && b.dataset.fois; if (!d || d === 'max' || e.button) return; clearTimeout(pasT2); const suite = () => { if (fiche && fiche.type === 'etabli' && changerFois(d)) pasT2 = setTimeout(suite, 90); }; pasT2 = setTimeout(suite, 420); }
function brancherEtabli() { $('fiche').addEventListener('pointerdown', tenirFois); for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => clearTimeout(pasT2)); }
function fabriquerObjet() {
  const [q, n, faut] = recetteVue(), P = outilDe(q); if (dejaOutil(q)) return dire(P.ai === P.n ? 'Tu l’as déjà' : `${P.quoi} est meilleur${q.dos ? '' : 'e'}`, 1.6);
  const manque = Object.entries(faut).filter(([k, m]) => stockEtabli(ID[k]) < m * fois); if (manque.length) { bruitage(180, .1, .3); return dire('Il manque : ' + manque.map(([k, m]) => `${m * fois - stockEtabli(ID[k])} ${B[ID[k]].nom.toLowerCase()}`).join(', '), 2.2); }
  const total = n * fois; for (const [k, m] of Object.entries(faut)) prendreEtabli(ID[k], m * fois); if (P) P.prendre(P.n); else ajouter(ID[q], total);
  [0, .11, .22].forEach((s, i) => setTimeout(() => bruitage(i === 2 ? 1700 : 1300, .07, .4), s * 1000)); if (P) [659, 784, 988].forEach((f, i) => tinter(f, .3 + i * .1, .3)); vibrer([10, 90, 10, 90, 18]); eclats(fiche.x, fiche.y + .8, fiche.z, ID.lampe, 8, .7);
  fois = borne(fois, 1, Math.max(1, foisMax(recetteVue()))); barre(); dessinerFiche(); const e = $('fiche').querySelector(`[data-recette2="${recette}"]`); if (e) e.classList.add('fait'); dire(P ? `${P.nom} : ${q.dit.toLowerCase()} !` : `${B[ID[q]].nom} : + ${total} dans le sac`, 2);
}

/* ---------- son panneau ---------- */
const aideEtabli = () => 'Choisis un objet, puis combien : il se sert dans ton sac et les coffres proches';
function ficheEtabli() {
  const carte = ([q, n, faut], k) => {
    const P = outilDe(q), deja = dejaOutil(q), vu = k === recette, x = vu ? fois : 1, nom = P ? P.nom : B[ID[q]].nom;
    return `<button class="recette${deja ? ' faite' : faisable(faut) ? '' : ' manque'}" data-recette2="${k}" aria-pressed="${vu}"><img src="${P ? P.img : icones[ID[q]]}" alt=""><span><strong>${nom}${n * x > 1 ? ` × ${n * x}` : ''}</strong>${P ? `<small>${q.dit}</small>` : `<small>Tu en as ${nombre(ID[q])}</small>`}<span class="faut">${deja ? '<span class="bon">Déjà à toi</span>' : Object.entries(faut).map(([c, m]) => { const s = stockEtabli(ID[c]); return `<span class="${s >= m * x ? 'bon' : 'non'}"><img src="${icones[ID[c]]}" alt="${B[ID[c]].nom}">${s} / ${m * x}</span>`; }).join('')}</span></span></button>`;
  };
  const v = recetteVue(), [q, n] = v, max = foisMax(v), P = outilDe(q), b = (d, t, dit, non) => `<button class="bouton doux" data-fois="${d}" aria-label="${dit}"${non ? ' disabled' : ''}>${t}</button>`;
  return `<div class="onglets">${RECETTES.map(([nom, img], i) => `<button data-onglet="${i}" aria-pressed="${i === onglet}"><img src="${i ? icones[ID[img]] : iconesPioche[3]}" alt=""><span>${nom}</span></button>`).join('')}</div><div class="defile recettes">${RECETTES[onglet][2].map(carte).join('')}${onglet ? '' : '<div class="feu"><button class="bouton doux" data-fait="ramasser">Ramasser l’établi</button></div>'}</div>
    <div class="combien"><img src="${P ? P.img : icones[ID[q]]}" alt=""><strong>${P ? P.nom : B[ID[q]].nom}</strong><span class="pas">${b(-1, '−', 'Moins', fois <= 1)}<output>${n * fois}</output>${b(1, '+', 'Plus', fois >= max)}${b('max', 'Max', 'Autant que possible', fois >= max)}</span><button class="bouton${max ? '' : ' non'}" data-fabrique="1">Fabriquer</button></div>`;
}
const AIDE_ETABLI = ' À l’établi, le bois, la pierre et le minerai deviennent des outils, des blocs et des meubles ; il se sert aussi dans les coffres proches, donc dans ce que les habitants rapportent.';
