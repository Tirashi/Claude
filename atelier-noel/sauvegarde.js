/* Ce que le jeu garde dans le navigateur (préfixe « atelier. ») :
   - reglages : volumes, souris, champ de vision, qualité, balancement ;
   - lutin : ton prénom, ton look, et « fait » si tu es passé au vestiaire (transféré) ;
   - carnet : jouets rangés en tout, plus long panier, parties finies et meilleur temps par mode, jouets dorés de la vitrine (seul transféré par LUDO1-) ;
   - tuto : 1 quand le tutoriel est fait ou passé ;
   - parties : l'essentiel d'une partie par mode (lu aussi par la fiche de l'accueil) ; monde.<mode> : la place de chaque jouet,
     12 octets par jouet dans l'ordre de leur numéro (état, + 8 s'il est cassé, position en mm, rotation). Un même « tampon » relie les deux. */
'use strict';
const Sauve = (() => {
  const K = 'atelier.', lire = (k, d) => { try { const v = localStorage.getItem(K + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const carnet = Object.assign({ ranges: 0, panier: 0, attrapes: 0, fins: {}, temps: {}, ors: [] }, lire('carnet', {}));
  const reglages = Object.assign({ son: .8, mus: .5, sou: 1, champ: 72, qual: 'auto', balance: true }, lire('reglages', {}));
  const parties = () => lire('parties', {}) || {}, partie = k => { const p = parties()[k]; return p && p.v === 1 && (p.poses < p.total || p.reste) ? p : null; };
  const derniere = () => { const P = parties(); return ['hotte', 'remontes', 'petit'].filter(partie).sort((a, b) => parseInt(P[b].t, 36) - parseInt(P[a].t, 36))[0]; };
  const lutin = () => { const l = lire('lutin', null); return l && typeof l === 'object' ? l : null; }, garderLutin = (m, fait) => ecrire('lutin', { nom: m.nom, look: m.look, fait });
  const place = j => j.etat === 'range' || (j.etat === 'anim' && !!j.a.c);

  function garder() {
    if (Net.role === 'invite' || Net.sansGarde || !J || !['jeu', 'pause'].includes(etat) || attente || Tuto.en) return; const n = parId.length, b = new Uint8Array(n * 12), d = new DataView(b.buffer), miens = new Set(sac); let ranges = 0;
    parId.forEach((j, i) => { const o = i * 12, r = place(j), vol = r && j.etat === 'anim', p = vol ? j.a.p1 : j.k != null ? Quetes.devant(j.k) : j.p, q = vol ? j.a.q1 : j.q; if (r) ranges++;
      d.setUint8(o, r ? 2 : miens.has(j) ? 1 : (j.eveil ? 4 : 0) + (j.casse ? 8 : 0)); if (j.casse && miens.has(j)) d.setUint8(o, 9); [p.x, p.y, p.z].forEach((v, k) => d.setInt16(o + 2 + k * 2, v * 1000)); [q.x, q.y, q.z, q.w].forEach((v, k) => d.setInt8(o + 8 + k, v * 127)); });
    let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); const t = Date.now().toString(36);
    if (!ecrire('monde.' + cle, t + ':' + btoa(s))) return; const P = parties(), ou = Fin.dehors ? Fin.place() : J.p;
    P[cle] = { v: 1, t, g: grande, poses: ranges, total, reste: poses >= total ? 1 : 0, hab: Quetes.sauver(), or: Or.sauver(), ch: Math.round(chrono), niv: niv.slice(), rech: recharge.map(Math.ceil), stats, sac: sac.map(j => j.id), tenu: tenu ? tenu.id : -1, p: [ou.x, ou.y, ou.z, J.yaw, J.pitch] }; ecrire('parties', P); ecrire('carnet', carnet);
  }
  function effacer(k) { const P = parties(); delete P[k]; ecrire('parties', P); try { localStorage.removeItem(K + 'monde.' + k); } catch (e) { /* stockage bloqué */ } }
  /* Remet la partie du mode k en place ; faux si elle est illisible. */
  function reprendre(k) {
    const P = partie(k); if (!P) return false; let b; try { const [t, m] = lire('monde.' + k, '').split(':'); if (t !== P.t) return false; b = Uint8Array.from(atob(m), c => c.charCodeAt(0)); } catch (e) { return false; }
    if (P.g !== grande) entrer(P.g); repandre(k); if (b.length !== parId.length * 12) return false; attente = 0; const d = new DataView(b.buffer), eveil = [];
    parId.forEach((j, i) => { const o = i * 12, x = d.getUint8(o), e = x & 7; j.casse = !!(x & 8); j.p.set(d.getInt16(o + 2) / 1000, d.getInt16(o + 4) / 1000, d.getInt16(o + 6) / 1000); j.q.set(d.getInt8(o + 8), d.getInt8(o + 9), d.getInt8(o + 10), d.getInt8(o + 11)).normalize();
      if (e === 2) { const c = casiers[j.s]; c.n++; placer(j); pose(j, c, false, true); j.rebond = 0; } else if (e === 1) { j.etat = 'sac'; j.qui = 0; } else { corps(j, j.p, j.q); placer(j); if (e === 4) eveil.push(j); } });
    mouv.clear(); sac = P.sac.map(i => parId[i]).filter(j => j && j.etat === 'sac'); tenir(parId[P.tenu] && sac.includes(parId[P.tenu]) ? parId[P.tenu] : sac[0]); eveil.forEach(eveille);
    Quetes.lire(P.hab); Or.lire(P.or); chrono = P.ch; niv = P.niv.slice(); while (niv.length < 5) niv.push(0); recharge = P.rech.slice(); Object.assign(stats, P.stats); casiers.forEach(etiquette); Sons.niveau(poses / total);
    installer(k, S[0].X0); J.p.set(P.p[0], P.p[1], P.p[2]); J.b.setTranslation(J.p, true); J.yaw = P.p[3]; J.pitch = P.p[4]; cam.position.copy(J.p); S.forEach(D => { D.vuT = 1.4; }); return true;
  }
  function finie() { if (Net.role !== 'invite' && !Net.sansGarde) effacer(cle); const c = cle + (grande ? 4 : 1), avant = carnet.temps[c]; carnet.fins[cle] = (carnet.fins[cle] || 0) + 1; const t = Math.round(chrono); if (!avant || t < avant) carnet.temps[c] = t; ecrire('carnet', carnet); return avant && t < avant; }
  return { tuto: oui => oui ? ecrire('tuto', 1) : !!lire('tuto', 0), carnet, reglages, partie, derniere, lutin, garderLutin, garder, effacer, reprendre, finie, noter: () => ecrire('carnet', carnet), regler: () => ecrire('reglages', reglages) };
})();
