// Les Derniers Feux (maquette) : les règles, sans affichage (le simulateur outils/derniers-feux/simuler.mjs les joue aussi).
export const NUIT = 180, BORD = 27, FEU_MAX = 100;
export const rayon = f => f <= 0 ? 0 : 2.7 + f * .062;
export const DONS = {
  hache: ['Grande hache', 'Frappe plus loin, et tout autour.'], torche: ['Longue torche', 'La torche tient 60 % plus longtemps.'], bras: ['Bras solides', 'Quatre bûches, et moins ralenti.'],
  sec: ['Bois sec', 'Chaque bûche nourrit mieux le feu.'], coeur: ['Cœur chaud', 'Un cœur de plus, et deux soignés.'], souffle: ['Souffle ancien', 'Le brasier coûte moitié moins.']
};
export const TYPES = { errant: { v: 1.75, pv: 1, mord: 7 }, vif: { v: 3.1, pv: 1, mord: 5 }, lourd: { v: 1.35, pv: 3, mord: 15 } };
const hyp = Math.hypot, borne = (x, a, b) => Math.min(b, Math.max(a, x));
export function partie(troncs = [], alea = Math.random, guide = false) {
  const J = { t: 0, feu: 62, fini: null, h: { x: 0, z: 2.2, vx: 0, vz: 0, dir: 0, pv: 5, max: 5, bois: 0, torche: 1, frappe: 0, mal: 0 }, sq: [], buches: [], dons: [], onde: null, ev: [], morts: 0, portees: 0, prochain: 4, choix: 0, n: 0, guide: guide ? 1 : 0 };
  const h = J.h, a = d => J.dons.includes(d), dit = (e, o) => J.ev.push([e, o]);
  J.portee = () => a('hache') ? 2.9 : 2.1; J.cout = () => a('souffle') ? 11 : 22; J.maxBois = () => a('bras') ? 4 : 3; J.duree = () => a('torche') ? 32 : 20; J.rt = () => h.torche > 0 ? 2.7 * Math.min(1, .55 + h.torche * 2) : 0;
  J.clair = (x, z) => hyp(x, z) < rayon(J.feu) || hyp(x - h.x, z - h.z) < J.rt();
  const libre = (x, z, r) => troncs.every(t => hyp(t.x - x, t.z - z) > t.r + r);
  const buche = () => { for (let i = 0; i < 30; i++) { const an = alea() * 6.283, r = 8.5 + alea() * 14, x = Math.cos(an) * r, z = Math.sin(an) * r; if (libre(x, z, .7) && J.buches.every(b => hyp(b.x - x, b.z - z) > 3)) { J.buches.push({ x, z, id: J.n++, an: alea() * 6 }); return; } } };
  const remplit = () => { while (J.buches.length < 11) { const n = J.buches.length; buche(); if (J.buches.length === n) break; } };
  const naitre = (type, r, an) => { const s = { id: J.n++, type, pv: TYPES[type].pv, x: Math.cos(an) * r, z: Math.sin(an) * r, dir: 0, ne: 1, touche: 0, coup: 0, leve: 0 }; if (hyp(s.x - h.x, s.z - h.z) < 5) { s.x = -s.x; s.z = -s.z; } J.sq.push(s); return s; };
  if (guide) { let q = { x: 4, z: 6.3 }; for (let k = 0; k < 60; k++) { const an = 1.57 + (k % 2 ? 1 : -1) * k * .05; const x = Math.cos(an) * 7.7, z = Math.sin(an) * 7.7; if (libre(x, z, 1.1)) { q = { x, z }; break; } } J.buches.push({ ...q, id: J.n++, an: 1 }); } else remplit();
  // le coup de hache : au moment où le joueur le demande ; il porte un peu après le geste
  J.cible = () => { let m = null, d = J.portee() + .35; for (const s of J.sq) { const e = hyp(s.x - h.x, s.z - h.z); if (!s.mort && s.ne <= 0 && e < d) { d = e; m = s; } } return m; };
  J.attaque = () => { if (J.fini || h.frappe > 0) return; if (h.bois) J.lache(); h.frappe = .44; h.impact = .15; const c = J.cible(); h.vers = c ? Math.atan2(c.x - h.x, c.z - h.z) : h.dir; h.dir = h.vers; dit('frappe'); };
  const frappe = () => { for (const s of J.sq) { const d = hyp(s.x - h.x, s.z - h.z); let e = Math.atan2(s.x - h.x, s.z - h.z) - h.vers; e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); if (s.mort || s.ne > 0 || d > J.portee() || (e > 1.15 && d > .6 && !a('hache'))) continue; s.leve = 0; if (!J.clair(s.x, s.z)) { dit('pare', s); s.touche = .12; continue; } s.pv--; s.touche = .3; if (s.pv <= 0) tue(s, 'hache'); else dit('coup', s); } };
  J.donne = d => { J.dons.push(d); if (d === 'coeur') { h.max++; h.pv = Math.min(h.max, h.pv + 2); } };
  J.offre = () => Object.keys(DONS).filter(d => !a(d)).map(d => [alea(), d]).sort((x, y) => x[0] - y[0]).slice(0, 3).map(x => x[1]);
  J.lache = () => { for (let i = 0; i < h.bois; i++) J.buches.push({ x: h.x + (alea() - .5) * 1.2, z: h.z + (alea() - .5) * 1.2, id: J.n++, an: alea() * 6, repos: 1.6 }); if (h.bois) dit('lache'); h.bois = 0; };
  J.peutBrasier = () => !J.onde && J.feu > J.cout() + 8 && hyp(h.x, h.z) < rayon(J.feu) + 1;
  J.brasier = () => { if (!J.peutBrasier()) return; J.feu -= J.cout(); J.onde = { r: 0 }; dit('brasier'); };
  const tue = (s, par) => { s.pv = 0; s.mort = 1; J.morts++; if (par !== 'feu') J.guideOk = 1; dit('mort', { s, par }); };
  const pousse = (o, r) => { for (const t of troncs) { const dx = o.x - t.x, dz = o.z - t.z, d = hyp(dx, dz), m = t.r + r; if (d < m && d > 1e-4) { o.x = t.x + dx / d * m; o.z = t.z + dz / d * m; } } };
  J.pas = (dt, ix, iz) => {
    if (J.fini) return; const G = J.guide; if (!G) J.t += dt; const k = J.t / NUIT, R = rayon(J.feu);
    // le feu
    if (!G) J.feu = Math.max(0, J.feu - (1.05 + .75 * k) * dt); if (J.feu <= 0) { J.fini = 'eteint'; dit('fin'); return; }
    if (J.t >= NUIT) { J.fini = 'aube'; dit('fin'); return; }
    // le héros
    const n = hyp(ix, iz); if (n > 1) { ix /= n; iz /= n; } const v = 5.3 * (1 - h.bois * (a('bras') ? .06 : .12)) * (h.mal > .75 ? .5 : 1);
    h.vx += (ix * v - h.vx) * Math.min(1, dt * 14); h.vz += (iz * v - h.vz) * Math.min(1, dt * 14); h.x += h.vx * dt; h.z += h.vz * dt; pousse(h, .4); const df = hyp(h.x, h.z); if (df < 1.25) { h.x *= 1.25 / (df || 1); h.z *= 1.25 / (df || 1); if (!df) h.z = 1.25; } if (df > BORD) { h.x *= BORD / df; h.z *= BORD / df; }
    if (n > .1 && h.frappe < .12) { let d = Math.atan2(ix, iz) - h.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); h.dir += d * Math.min(1, dt * 12); }
    if (df < Math.min(3, R)) { if (h.torche < .6) dit('torche'); h.torche = Math.min(1, h.torche + dt * 3); } else if (df > R && !G) { const av = h.torche; h.torche = Math.max(0, h.torche - dt / J.duree()); if (av > 0 && !h.torche) dit('noir'); }
    if (df < 2.3 && h.bois) { J.feu = Math.min(FEU_MAX, J.feu + h.bois * (a('sec') ? 23 : 17)); J.portees += h.bois; dit('nourrit', h.bois); h.bois = 0; if (J.guide === 2) { J.guide = 3; J.sqGuide = naitre('errant', 11.5, Math.atan2(h.z, h.x)).id; dit('guide'); } }
    for (let i = J.buches.length; i--;) { const b = J.buches[i]; if (b.repos > 0) { b.repos -= dt; continue; } if (h.bois < J.maxBois() && hyp(b.x - h.x, b.z - h.z) < 1.15) { J.buches.splice(i, 1); h.bois++; dit('ramasse'); if (J.guide === 1) { J.guide = 2; dit('guide'); } } }
    J.repousse = (J.repousse || 0) + dt; if (!G && J.repousse > 4 && J.buches.length < 11) { J.repousse = 0; buche(); }
    h.frappe -= dt; h.mal -= dt; if (df < 3 && h.pv < h.max) { h.soin = (h.soin || 0) + dt; if (h.soin > 9) { h.soin = 0; h.pv++; dit('soigne'); } }   // se reposer près du feu soigne
    // les squelettes
    if (G === 3 && !J.sq.some(s => s.id === J.sqGuide)) { if (J.guideOk) { J.guide = 0; J.feu = Math.max(J.feu, 70); remplit(); dit('guide'); } else J.sqGuide = naitre('errant', 11.5, Math.atan2(h.z, h.x)).id; }
    if (!G) J.prochain -= dt; if (J.prochain < 0 && J.sq.length < 24 && J.t < NUIT - 6) { J.prochain = 4.4 - 2.6 * k; const vague = (J.t % 45) > 38 ? 2 : 1; for (let i = 0; i < vague; i++) { const q = alea(), type = J.t > 85 && q < .2 ? 'lourd' : J.t > 40 && q < .5 ? 'vif' : 'errant', an = alea() * 6.283, r = Math.min(BORD, Math.max(R + 6, 13) + alea() * 4); naitre(type, r, an); } }
    for (const s of J.sq) {
      if (s.mort) continue; if (s.ne > 0) { s.ne -= dt; continue; } s.clair = J.clair(s.x, s.z); s.touche -= dt; s.coup -= dt; const T = TYPES[s.type], dh = hyp(h.x - s.x, h.z - s.z), ds = hyp(s.x, s.z); s.vise = dh < (s.vise ? 6.5 : 4.5) && ds > 2.2; const tx = s.vise ? h.x : 0, tz = s.vise ? h.z : 0, d = hyp(tx - s.x, tz - s.z) || 1, ve = s.touche > 0 ? -2.5 : s.leve > 0 || (s.vise && d < 1.05) ? 0 : T.v * (s.clair ? .8 : 1.1);
      s.x += (tx - s.x) / d * ve * dt; s.z += (tz - s.z) / d * ve * dt; pousse(s, .35); s.dir = Math.atan2(tx - s.x, tz - s.z);
      for (const o of J.sq) if (o !== s && !o.mort) { const ox = s.x - o.x, oz = s.z - o.z, od = hyp(ox, oz); if (od < 1.15 && od > 1e-3) { s.x += ox / od * (1.15 - od) * .5; s.z += oz / od * (1.15 - od) * .5; } }
      if (ds < 1.35) { J.feu = Math.max(0, J.feu - T.mord); s.mort = 1; s.pv = 0; dit('etouffe', { s, par: 'feu' }); continue; }
      // il lève son arme une demi-seconde avant de frapper : le temps de reculer ou de taper le premier
      if (s.leve > 0) { s.leve -= dt; if (s.leve <= 0) { s.coup = 1.3; if (dh < 1.6 && h.mal <= 0) { h.pv--; if (G) h.pv = Math.max(2, h.pv); h.mal = 1.1; dit('blesse', s); if (h.pv <= 0) { J.fini = 'mort'; dit('fin'); return; } } } } else if (dh < 1.3 && s.coup <= 0 && s.touche <= 0) { s.leve = .55; dit('leve', s); }
    }
    if (h.impact > 0) { h.impact -= dt; if (h.impact <= 0) frappe(); }
    if (J.onde) { J.onde.r += dt * 15; for (const s of J.sq) if (!s.mort && hyp(s.x, s.z) < J.onde.r) tue(s, 'onde'); if (J.onde.r > 13) J.onde = null; }
    J.sq = J.sq.filter(s => !s.mort);
  }; return J;
}
export function foret(alea) {   // arbres et rochers, une clairière au milieu
  const L = []; let e = 0; while (L.length < 118 && e++ < 6000) { const an = alea() * 6.283, r = 7.6 + 25 * alea() ** .75, x = Math.cos(an) * r, z = Math.sin(an) * r, roc = alea() < .2, k = .8 + alea() * .5; if (L.every(t => hyp(t.x - x, t.z - z) > 2.35)) L.push({ x, z, r: roc ? .75 * k : .42 * k, roc, k, an: alea() * 6.283, m: alea() }); } return L;
}
