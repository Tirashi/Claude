/* Jouer à plusieurs : essai. Un joueur héberge, les autres le rejoignent avec un code.
   - L'hôte fait tourner la physique et tranche ; les invités envoient ce qu'ils font et affichent ce que l'hôte répond.
   - Les ordinateurs se parlent directement (WebRTC). Supabase Realtime ne sert qu'à se trouver ; deux fenêtres du même
     navigateur se trouvent aussi sans lui (BroadcastChannel).
   - Deux canaux : « sur » (tout arrive, dans l'ordre : qui prend quoi) et « vite » (positions, une perte est sans importance).
   Numéros : l'hôte est le joueur 0, les invités 1 à 3. Le reste du jeu demande seulement Net.role : null, 'hote' ou 'invite'. */
'use strict';
const Net = (() => {
  const REF = 'hfoiofrgltzdyetoqpjc.supabase.co', CLE = 'sb_publishable_6nlzAAAG3LLLonztigio4g_0Q6dakQE';   // clé publique, la même que ludo-scores.js
  const VERSION = 2, MAX = 3, ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PAS = 1 / 20, COUL = ['#c93a2b', '#2f8f5b', '#2f7fd0', '#e0a21f'], NOMS = ['rouge', 'vert', 'bleu', 'jaune'];
  const GLACE = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
  const R = { role: null, moi: 0, code: '', partie: 0, autres: new Map() };   // autres : numéro → joueur { n, lien, p, yaw… }
  let salon = null, tEnvoi = 0, seq = 0, horloge = null, essai = null, dernier = 0;
  const alea = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => ABC[x % ABC.length]).join('');
  const dit = (t, err) => { const e = $('net-etat'); e.textContent = t; e.className = err ? 'err' : ''; };

  /* ---------- se trouver ---------- */
  function ouvrirSalon(code, recu) {
    const vus = new Set(), moi = alea(8), sujet = 'realtime:atelier-' + code; let ref = 0, ws = null, coeur = 0, joint = false, attente = [], ferme = false;
    const entrer = m => { if (!m || m.de === moi || (m.a && m.a !== moi) || vus.has(m.id)) return; vus.add(m.id); recu(m); };
    const bc = window.BroadcastChannel ? new BroadcastChannel('atelier-' + code) : null; if (bc) bc.onmessage = e => entrer(e.data);
    const pousser = (topic, event, payload) => ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: topic === sujet ? '1' : null }));
    const crier = m => pousser(sujet, 'broadcast', { type: 'broadcast', event: 'sig', payload: m });
    const brancher = () => {
      if (ferme) return; try { ws = new WebSocket(`wss://${REF}/realtime/v1/websocket?apikey=${CLE}&vsn=1.0.0`); } catch (e) { S.panne = true; return; }
      ws.onopen = () => { ref = 0; pousser(sujet, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } }); clearInterval(coeur); coeur = setInterval(() => pousser('phoenix', 'heartbeat', {}), 25000); };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== sujet) return;
        if (m.event === 'phx_reply' && m.ref === '1') { joint = m.payload.status === 'ok'; S.panne = !joint; if (joint) { attente.forEach(crier); attente = []; } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'sig') entrer(m.payload.payload); };
      ws.onerror = () => { S.panne = true; }; ws.onclose = () => { joint = false; clearInterval(coeur); if (!ferme) setTimeout(brancher, 3000); };
    };
    const S = { moi, panne: false, dire(m) { m = { ...m, de: moi, id: alea(8) }; if (bc) bc.postMessage(m); if (joint) crier(m); else if (attente.push(m) > 6) attente.shift(); },
      fermer() { ferme = true; clearInterval(coeur); if (bc) bc.close(); if (ws) ws.close(); } };
    brancher(); return S;
  }
  // une seule offre avec toutes ses adresses : moins de messages, et rien à remettre dans l'ordre
  const pret = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
  function lien(pc, sur, vite) {
    const L = { pc, sur, vite, mort: false }; sur.binaryType = vite.binaryType = 'arraybuffer';
    L.dire = m => { if (sur.readyState === 'open') sur.send(m instanceof ArrayBuffer ? m : JSON.stringify(m)); };
    L.filer = m => { if (vite.readyState === 'open' && vite.bufferedAmount < 60000) vite.send(m instanceof ArrayBuffer ? m : JSON.stringify(m)); };
    L.fermer = () => { L.mort = true; try { pc.close(); } catch (e) { /* déjà fermé */ } }; return L;
  }
  const canaux = pc => [pc.createDataChannel('sur', { negotiated: true, id: 1 }), pc.createDataChannel('vite', { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 })];
  function ecouter(L, recu, perdu) {
    const f = e => recu(typeof e.data === 'string' ? JSON.parse(e.data) : e.data); L.sur.onmessage = L.vite.onmessage = f;
    const fin = () => { if (!L.mort) { L.fermer(); perdu(); } }; L.sur.onclose = fin; L.pc.addEventListener('connectionstatechange', () => { if (L.pc.connectionState === 'failed') fin(); });
  }

  /* ---------- héberger ---------- */
  function heberger() {
    quitter(); R.role = 'hote'; R.moi = 0; R.code = alea(5); const enCours = new Set();
    salon = ouvrirSalon(R.code, async m => {
      if (m.t === 'salut') {
        if (m.v !== VERSION) return salon.dire({ t: 'refus', a: m.de, r: 'Vos deux jeux n’ont pas la même version : rechargez la page.' }); if (enCours.has(m.de)) return;
        const n = [1, 2, 3].slice(0, MAX).find(i => !R.autres.has(i)); if (!n) return salon.dire({ t: 'refus', a: m.de, r: 'La partie est complète.' });
        enCours.add(m.de); const pc = new RTCPeerConnection(GLACE), [sur, vite] = canaux(pc), L = lien(pc, sur, vite), A = { n, id: m.de, lien: L, pret: false, vues: 0, ms: 0 }; R.autres.set(n, A);
        const garde = setTimeout(() => { if (!A.pret) { L.fermer(); perdre(A); } }, 25000);
        sur.onopen = () => { clearTimeout(garde); A.pret = true; arriver(A); }; ecouter(L, x => { if (R.autres.get(n) === A) recuHote(A, x); }, () => { clearTimeout(garde); perdre(A); });
        await pc.setLocalDescription(await pc.createOffer()); await pret(pc); if (!L.mort) salon.dire({ t: 'offre', a: m.de, sdp: pc.localDescription.sdp });
      } else if (m.t === 'reponse') { const A = [...R.autres.values()].find(a => a.id === m.de); if (A && A.lien.pc.signalingState === 'have-local-offer') A.lien.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => { A.lien.fermer(); perdre(A); }); }
    });
    veiller(); panneau();
  }
  function arriver(A) { Sons.jouer('casier'); A.lien.dire({ t: 'toi', n: A.n }); if (enPartie()) envoyerPartie(A); else A.lien.dire({ t: 'attente' }); dire(`Le lutin ${NOMS[A.n]} arrive !`, 2.5); panneau(); }
  const enPartie = () => R.role && (etat === 'jeu' || etat === 'pause' || etat === 'fin') && !!J;
  function perdre(A) {
    if (R.autres.get(A.n) !== A) return; R.autres.delete(A.n); if (A.pret) dire(`Le lutin ${NOMS[A.n]} est parti`, 2.5); if (A.b) { monde.removeRigidBody(A.b); A.b = null; } oter(A);
    // ce qu'il portait retombe à ses pieds
    if (enPartie()) for (const j of jouets) if (tenuPar(j, A.n)) { const p = A.but ? A.but.clone() : V(S[0].X0, 1, S[0].Z0 + 2); p.x += Math.random() * .5 - .25; p.z += Math.random() * .5 - .25; jeter(j, p, { x: 0, y: 1, z: 0 }, 0, 0); }
    tous({ t: 'parti', n: A.n }); panneau();
  }
  const tenuPar = (j, n) => j.qui === n && (j.etat === 'autre' || (j.etat === 'anim' && !j.a.c));
  const tous = (m, sauf) => { for (const A of R.autres.values()) if (A.pret && A.n !== sauf) A.lien.dire(m); };
  function envoyerPartie(A) {
    A.partie = R.partie; A.lien.dire({ t: 'partie', np: R.partie, k: cle, g: grande, ch: chrono, niv }); for (let i = 0; i < jouets.length; i += 800) A.lien.dire(coder(jouets.slice(i, i + 800), ++seq)); A.lien.dire({ t: 'pret' });
  }
  // après « jouer » ou « ranger 90 % à ma place » : tout le monde repart de l'état de l'hôte
  function nouvellePartie() { if (R.role !== 'hote') return; R.partie = (R.partie + 1) % 250; for (const A of R.autres.values()) { A.b = null; A.but = null; oter(A); if (A.pret) envoyerPartie(A); } panneau(); }
  function resynchroniser() { if (R.role !== 'hote') return; for (const j of jouets) if (j.qui && tenuPar(j, j.qui)) jeter(j, V(S[0].X0, 1, S[0].Z0 + 2), { x: 0, y: 0, z: 0 }, 0, 0); R.partie = (R.partie + 1) % 250; for (const A of R.autres.values()) if (A.pret) envoyerPartie(A); }
  // un invité demande quelque chose ; l'hôte vérifie que c'est encore possible
  function recuHote(A, m) {
    if (m.t === 'ping') return A.lien.filer({ t: 'pong', h: m.h }); if (!enPartie() || m.np !== R.partie) return;
    if (m.t === 'j') { const neuf = !A.but; if (neuf) A.but = V(); A.but.set(m.x, m.y, m.z); if (neuf) A.p = A.but.clone(); A.yaw = m.a; A.pitch = m.b; A.sel = m.s; A.vit = m.vi; A.vues = m.vu; A.ms = m.ms; return; }
    const j = parId[m.i]; if (!j) return; const sien = tenuPar(j, A.n);
    if (m.t === 'prendre') { if (j.etat !== 'sol') return A.lien.dire(etatDe(j)); saisir(j, A); tous({ t: 'pris', i: j.id, q: A.n }); }
    else if (!sien) A.lien.dire(etatDe(j));
    else if (m.t === 'ranger') { mouv.delete(j); j.p.copy(mainDe(A)); versCasier(j, casiers[j.s], m.d || 0); }
    else if (m.t === 'lancer') { mouv.delete(j); jeter(j, V(...m.o), { x: m.v[0], y: m.v[1], z: m.v[2] }, m.y, A.n); }
  }
  function saisir(j, A) { libere(j); j.qui = A.n; vol(j, mainDe(A), j.q.clone(), .18, () => { j.etat = 'autre'; retirer(j); }, { arc: .05 }); }
  function jeter(j, o, v, yaw, q) { mouv.delete(j); lacherJouet(j, o, v, yaw, q); }
  const etatDe = j => ({ t: 'etat', i: j.id, sol: j.etat === 'sol', p: [j.p.x, j.p.y, j.p.z] });

  /* ---------- rejoindre ---------- */
  function rejoindre(code) {
    quitter(); code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) return dit('Le code a 5 lettres ou chiffres.', true);
    R.role = 'invite'; R.code = code; const E = essai = { offre: false, fini: false }; dit('On cherche la partie…'); panneau();
    let L = null; const saluer = () => { if (!E.offre) salon.dire({ t: 'salut', v: VERSION }); };
    const rate = t => { if (E.fini) return; E.fini = true; quitter(); dit(t, true); };
    salon = ouvrirSalon(code, async m => {
      if (E.fini) return; if (m.t === 'refus') return rate(m.r); if (m.t !== 'offre' || E.offre) return; E.offre = true; dit('Partie trouvée, on se connecte…');
      const pc = new RTCPeerConnection(GLACE), [sur, vite] = canaux(pc); L = E.L = lien(pc, sur, vite);
      sur.onopen = () => { E.fini = true; clearTimeout(E.t); clearInterval(E.s); R.hote = L; dernier = performance.now(); if (salon) { salon.fermer(); salon = null; } dit('Connecté. L’hôte choisit le jeu…'); veiller(); panneau(); };
      ecouter(L, recuInvite, () => { if (!E.fini) return rate('Connexion directe impossible entre vos deux réseaux.'); fini('La partie de l’hôte est fermée.'); });
      try { await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await pret(pc); if (!E.fini) salon.dire({ t: 'reponse', a: m.de, sdp: pc.localDescription.sdp }); } catch (e) { rate('Connexion impossible : ' + e.message); }
    });
    saluer(); E.s = setInterval(saluer, 2000); E.t = setTimeout(() => rate(E.offre ? 'Connexion directe impossible entre vos deux réseaux.' : salon && salon.panne ? 'Le service de mise en relation ne répond pas.' : 'Aucune partie ouverte avec ce code.'), 25000);
  }
  function fini(t) { quitter(); dit(t, true); }
  let charge = false;
  function recuInvite(m) {
    dernier = performance.now();
    if (m instanceof ArrayBuffer) return lire(m);
    if (m.t === 'pong') { R.ms = Math.round(performance.now() - m.h); return; }
    if (m.t === 'renvoi') return fini('L’hôte t’a retiré de la partie.');
    if (m.t === 'toi') { R.moi = m.n; return; }
    if (m.t === 'attente') { if (etat !== 'titre') { if (document.pointerLockElement) document.exitPointerLock(); retourTitre(); } return dit('Connecté. L’hôte choisit le jeu…'); }
    if (m.t === 'partie') { R.partie = m.np; charge = true; for (const A of R.autres.values()) oter(A); ouvrirPartie(m.k, m.g); chrono = m.ch; niv = m.niv.slice(); return; }
    if (m.t === 'pret') { charge = false; casiers.forEach(etiquette); Sons.niveau(poses / total); hudSale = true; commencer(); dit(''); return; }
    if (m.t === 'js') { if (m.np !== R.partie) return; for (const [n, x, y, z, a, b, s, vi] of m.l) { if (n === R.moi) continue; let A = R.autres.get(n); if (!A) R.autres.set(n, A = { n }), panneau(); const neuf = !A.but; if (neuf) A.but = V(); A.but.set(x, y, z); if (neuf) A.p = A.but.clone(); A.yaw = a; A.pitch = b; A.sel = s; A.vit = vi; } return; }
    if (m.t === 'parti') { const A = R.autres.get(m.n); if (A) { oter(A); R.autres.delete(m.n); dire(`Le lutin ${NOMS[m.n]} est parti`, 2.5); panneau(); } return; }
    const j = parId[m.i]; if (!j) return;
    if (m.t === 'pris') { if (m.q === R.moi) return; perdu(j); libere(j); j.qui = m.q; glisse.delete(j); const A = R.autres.get(m.q); vol(j, A && A.but ? mainDe(A) : j.p.clone(), j.q.clone(), .18, () => { j.etat = 'autre'; retirer(j); }, { arc: .05 }); }
    else if (m.t === 'range') { const c = casiers[j.s], A = R.autres.get(m.q); perdu(j); libere(j); glisse.delete(j); if (!m.l) j.p.copy(m.q === R.moi ? main() : A && A.but ? mainDe(A) : j.p); c.n++; volCasier(j, c, m.n, m.d, m.l); if (m.l && m.q === R.moi) panier(m.m); hudSale = true; }
    else if (m.t === 'lance') { if (m.q === R.moi && m.q) return; perdu(j); mouv.delete(j); auSol(j, V(...m.o), m.v); }
    else if (m.t === 'evade') { finirVol(j); const c = j.c || casiers[j.s]; c.n--; c.plein--; poses--; j.c = null; mouv.delete(j); auSol(j, V(...m.o), null); Sons.jouer('reveil'); etiquette(c); hudSale = true; dire(`Un jouet s'échappe du casier des ${c.s.pl}`, 1.8); }
    else if (m.t === 'etat') { perdu(j); if (m.sol) { mouv.delete(j); auSol(j, V(...m.p), null); } else if (j.etat === 'sac' || j.etat === 'attend' || (j.etat === 'anim' && j.a.main)) { mouv.delete(j); j.etat = 'autre'; retirer(j); } }
  }
  // un jouet qu'on croyait tenir : l'hôte l'avait donné à un autre
  function perdu(j) { const i = sac.indexOf(j); if (i < 0) return; sac.splice(i, 1); if (!sac.includes(tenu)) tenir(sac[sac.length - 1]); hudSale = true; }
  function finirVol(j) { if (j.etat !== 'anim' || !j.a) return; const a = j.a; mouv.delete(j); if (a.p1 && !a.main) { j.p.copy(a.p1); if (a.q1) j.q.copy(a.q1); } a.fin(); }
  function auSol(j, o, v) { j.etat = 'sol'; j.qui = null; j.p.copy(o); j.but = null; j.bal = v ? { v: V(...v), t: 0 } : null; placer(j); if (j.bal) glisse.add(j); }
  const versHote = m => { if (R.hote) { m.np = R.partie; R.hote.dire(m); } };

  /* ---------- positions des jouets : 14 octets chacun ---------- */
  function coder(l, s) {
    const b = new ArrayBuffer(6 + l.length * 14), d = new DataView(b); d.setUint8(0, 1); d.setUint8(1, R.partie); d.setUint32(2, s);
    l.forEach((j, i) => { const o = 6 + i * 14, range = j.etat === 'range' || (j.etat === 'anim' && !!j.a.c), sol = j.etat === 'sol', p = range && j.a && j.etat === 'anim' ? j.a.p1 : j.p, q = range && j.etat === 'anim' ? j.a.q1 : j.q, e = j.eveil;
      d.setUint16(o, j.id); d.setUint8(o + 2, (sol ? 0 : range ? 2 : 1) | (e ? 4 : 0) | (e && e.fuite > 0 ? 8 : 0) | (e && e.souffle > 0 ? 16 : 0)); d.setUint8(o + 3, j.qui || 0);
      d.setInt16(o + 4, p.x * 1000); d.setInt16(o + 6, p.y * 1000); d.setInt16(o + 8, p.z * 1000); d.setInt8(o + 10, q.x * 127); d.setInt8(o + 11, q.y * 127); d.setInt8(o + 12, q.z * 127); d.setInt8(o + 13, q.w * 127); });
    return b;
  }
  const glisse = new Set(), tp = V(), tq = new THREE.Quaternion();
  function lire(b) {
    const d = new DataView(b); if (d.getUint8(0) !== 1 || d.getUint8(1) !== R.partie || !jouets.length) return; const s = d.getUint32(2);
    for (let o = 6; o < b.byteLength; o += 14) {
      const j = parId[d.getUint16(o)], f = d.getUint8(o + 2), e = f & 3; if (!j) continue; if (s < (j.seq || 0)) continue; j.seq = s;
      tp.set(d.getInt16(o + 4) / 1000, d.getInt16(o + 6) / 1000, d.getInt16(o + 8) / 1000); tq.set(d.getInt8(o + 10), d.getInt8(o + 11), d.getInt8(o + 12), d.getInt8(o + 13)).normalize();
      if (charge) { j.p.copy(tp); j.q.copy(tq); j.qui = d.getUint8(o + 3); if (e === 2) { const c = casiers[j.s]; c.n++; placer(j); pose(j, c, false, true); } else if (e === 1) j.etat = 'autre'; else { j.etat = 'sol'; placer(j); } }
      if (j.etat !== 'sol' || e) continue;
      if (f & 4) { if (!j.eveil) { j.eveil = {}; eveilles.add(j); } j.eveil.fuite = f & 8 ? 1 : 0; j.eveil.souffle = f & 16 ? 1 : 0; } else if (j.eveil) { j.eveil = null; eveilles.delete(j); }
      if (charge) continue; if (!j.but) { j.but = V(); j.qbut = new THREE.Quaternion(); } j.but.copy(tp); j.qbut.copy(tq); j.bal = null; glisse.add(j);
    }
  }

  /* ---------- les autres joueurs à l'écran ---------- */
  let corpsG = null; const geos = {};
  function lutin(n) {
    if (geos[n]) return geos[n]; const c = COUL[n], f = '#7a1d14', peau = '#f0c096', b = '#fff6e6', s = '#4a2c1c';   // haut de 1, pieds à 0, regarde vers -Z
    return geos[n] = fusion([[cyl(.13, .2, .36), c, 0, .36], [cyl(.205, .21, .05), b, 0, .19], [cyl(.172, .178, .04), s, 0, .32], [sph(.14), peau, 0, .64], [sph(.03), peau, 0, .635, -.14], [sph(.018, 8, 6), '#241a1a', -.05, .67, -.126], [sph(.018, 8, 6), '#241a1a', .05, .67, -.126], [cyl(.15, .15, .05), b, 0, .74], [new THREE.ConeGeometry(.14, .3, 18), c, 0, .9], [sph(.045), b, 0, 1.05],
      [sph(.035), peau, -.145, .65], [sph(.035), peau, .145, .65], [cyl(.045, .045, .2, 10), n ? '#2b4a3c' : f, -.075, .1], [cyl(.045, .045, .2, 10), n ? '#2b4a3c' : f, .075, .1], [bte(.08, .06, .17), s, -.075, .03, -.03], [bte(.08, .06, .17), s, .075, .03, -.03], [cyl(.035, .045, .28, 10), c, -.19, .42, -.05, .5, 0, -.35], [sph(.042), b, -.235, .31, -.115], [cyl(.035, .045, .28, 10), c, .19, .42, -.1, 1.1, 0, .2], [sph(.042), b, .2, .36, -.23]]);
  }
  function montrer(A) {
    if (!A.g) { corpsG = corpsG || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }); A.g = new THREE.Group(); const m = new THREE.Mesh(lutin(A.n), corpsG); m.castShadow = true; A.g.add(m); A.obj = new THREE.Mesh(SORTES[0].g, matMain); A.obj.visible = false; A.g.add(A.obj); A.salle = -1; }
    const sa = salleDe(A.p); if (sa !== A.salle) { S[sa].scene.add(A.g); A.salle = sa; } const h = regle.ht;
    A.g.position.set(A.p.x, A.p.y - h / 2 + Math.abs(Math.sin(A.pas || 0)) * .04 * h, A.p.z); A.g.rotation.set(0, A.y2 || 0, Math.sin(A.pas || 0) * .05); A.g.scale.setScalar(h * .95);
    A.obj.visible = A.sel >= 0; if (A.sel >= 0) { A.obj.geometry = SORTES[A.sel].g; A.obj.position.set(.2, .44, -.3); A.obj.scale.setScalar(.75 / (h * .95)); }
  }
  function oter(A) { if (A.g && A.g.parent) A.g.parent.remove(A.g); A.salle = -1; }
  const mainDe = A => { const a = A.y2 ?? A.yaw ?? 0, h = regle.ht, q = A.p || A.but || V(S[0].X0, 1, S[0].Z0 + 2); return V(.2 * h, 0, -.3 * h).applyAxisAngle(HAUT, a).add(tv.set(q.x, q.y - h / 2 + .44 * h, q.z)); };

  /* ---------- à chaque image ---------- */
  function avantPhysique() {   // chez l'hôte, les invités poussent les jouets comme lui
    if (R.role !== 'hote') return;
    for (const A of R.autres.values()) if (A.p) { if (!A.b) { A.b = monde.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(A.p.x, A.p.y, A.p.z)); monde.createCollider(RAPIER.ColliderDesc.capsule(regle.ht / 2 - regle.ray, regle.ray).setCollisionGroups(GR(G_JOUEUR, G_JOUET)), A.b); } A.b.setNextKinematicTranslation(A.p); }
  }
  function image(dt) {
    if (!R.role || !enPartie()) return; const k = 1 - Math.exp(-dt * 14);
    for (const A of R.autres.values()) if (A.but) { const d = A.p.distanceTo(A.but); if (d > 3) A.p.copy(A.but); else A.p.lerp(A.but, k); A.y2 = A.y2 == null ? A.yaw : A.y2 + Math.atan2(Math.sin(A.yaw - A.y2), Math.cos(A.yaw - A.y2)) * k; A.pas = (A.vit || 0) > .3 ? (A.pas || 0) + dt * (4 + A.vit * 2) : 0; montrer(A); if (d > .02) S[salleDe(A.p)].bouge = true; }
    if (R.role === 'invite') for (const j of glisse) {
      if (j.etat !== 'sol') { glisse.delete(j); continue; }
      if (j.bal) { const b = j.bal; b.t += dt; b.v.y -= 9.81 * dt; j.p.addScaledVector(b.v, dt); if (j.p.y < .1) { j.p.y = .1; b.v.set(0, 0, 0); } if (b.t > 1.5) j.bal = null; placer(j); continue; }   // en attendant les positions de l'hôte
      if (!j.but) { glisse.delete(j); continue; } const d = j.p.distanceTo(j.but); if (d > 2.5) j.p.copy(j.but); else j.p.lerp(j.but, k); j.q.slerp(j.qbut, k); if (d < .001 && j.q.angleTo(j.qbut) < .01) { j.p.copy(j.but); j.q.copy(j.qbut); glisse.delete(j); } placer(j);
    }
    if ((tEnvoi += dt) < PAS) return; tEnvoi %= PAS; const vu = vues.reduce((a, v, i) => v ? a | 1 << i : a, 0), r2 = x => Math.round(x * 1000) / 1000;
    if (R.role === 'invite') { if (!R.hote) return; R.hote.filer({ t: 'j', np: R.partie, x: r2(J.p.x), y: r2(J.p.y), z: r2(J.p.z), a: r2(J.yaw), b: r2(J.pitch), s: sel, vi: r2(J.vit), vu, ms: R.ms }); if (++R.tops % 20 === 0) R.hote.filer({ t: 'ping', h: performance.now() }); return; }
    const pres = [...R.autres.values()].filter(A => A.pret); if (!pres.length) return;
    const l = [[0, r2(J.p.x), r2(J.p.y), r2(J.p.z), r2(J.yaw), r2(J.pitch), sel, r2(J.vit)]]; for (const A of pres) if (A.but) l.push([A.n, r2(A.but.x), r2(A.but.y), r2(A.but.z), A.yaw, A.pitch, A.sel, A.vit]);
    // les jouets qui ont bougé partent par le canal rapide ; un jouet qui s'arrête envoie sa place exacte par le canal sûr
    const vite = [], finis = []; for (const j of jouets) { if (j.etat !== 'sol') { j.enMouv = false; j.np = null; continue; } const e = j.eveil ? 1 + (j.eveil.fuite > 0 ? 1 : 0) + (j.eveil.souffle > 0 ? 2 : 0) : 0; if (!j.np) { j.np = V(1e6, 0, 0); j.nq = new THREE.Quaternion(); } if (e !== j.ne || j.p.distanceToSquared(j.np) > 9e-6 || Math.abs(j.q.dot(j.nq)) < .9998) { j.np.copy(j.p); j.nq.copy(j.q); j.ne = e; j.enMouv = true; vite.push(j); } else if (j.enMouv) { j.enMouv = false; finis.push(j); } }
    const envois = []; for (let i = 0; i < vite.length; i += 80) envois.push(coder(vite.slice(i, i + 80), ++seq)); const fb = finis.length ? coder(finis, ++seq) : null; R.debit = envois.reduce((a, b) => a + b.byteLength, 0);
    for (const A of pres) { A.lien.filer({ t: 'js', np: R.partie, l }); envois.forEach(A.lien.filer); if (fb) A.lien.dire(fb); }
  }
  // une fenêtre cachée ne dessine plus : chez l'hôte, un minuteur à part continue la partie
  function veiller() {
    R.tops = 0; if (horloge) return; try { horloge = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'], { type: 'text/javascript' }))); } catch (e) { horloge = null; return; }
    let av = performance.now(); horloge.onmessage = () => { const t = performance.now(), dt = (t - av) / 1000; av = t; if (R.role && document.hidden && enPartie()) { window.SANS_RENDU = 1; let r = Math.min(.25, dt); while (r > 0) { window.imageJeu(Math.min(.05, r)); r -= .05; } window.SANS_RENDU = 0; }
      if (R.role === 'invite' && R.hote && t - dernier > 12000 && enPartie()) fini('On n’entend plus l’hôte.'); };
  }

  /* ---------- écran ---------- */
  function panneau() {
    const n = R.role === 'hote' ? 1 + [...R.autres.values()].filter(A => A.pret).length : R.autres.size + 1, on = !!R.role; $('net-off').hidden = on; $('net-on').hidden = !on; $('choix').classList.toggle('bloque', R.role === 'invite'); $('b-fin').textContent = R.role === 'invite' ? 'Quitter la partie' : 'Revenir au titre'; $('b-menu').textContent = R.role === 'invite' ? 'Quitter la partie' : 'Garder et revenir au titre';
    $('net-code').textContent = R.role === 'hote' ? R.code : ''; if (R.role === 'hote') dit(n > 1 ? `${n} joueurs : choisis un mode ci-dessous.` : 'Donne ce code aux autres (3 au plus), puis choisis un mode.'); $('equipe').hidden = !on; $('equipe').innerHTML = on ? `<b>${R.code}</b>` + [R.moi, ...R.autres.keys()].sort().map(i => `<i style="background:${COUL[i]}"></i>`).join('') + '<span></span>' : '';
    // en pause : qui est là, et l'hôte peut retirer quelqu'un
    const P = $('p-equipe'); P.hidden = !on; if (!on) return; P.innerHTML = `<p>Code de la partie : <b>${R.code}</b></p>`;
    for (const i of [R.moi, ...[...R.autres.values()].filter(A => R.role === 'invite' || A.pret).map(A => A.n)].sort()) { const l = document.createElement('div'); l.innerHTML = `<i style="background:${COUL[i]}"></i><span>Lutin ${NOMS[i]}${i === R.moi ? ' (toi)' : i ? '' : ' (hôte)'}</span>`; if (R.role === 'hote' && i) { const b = document.createElement('button'); b.textContent = 'Retirer'; b.onclick = () => { const A = R.autres.get(i); if (!A) return; A.lien.dire({ t: 'renvoi' }); setTimeout(() => { A.lien.fermer(); perdre(A); }, 300); }; l.append(b); } P.append(l); }
  }
  setInterval(() => { const e = $('equipe').querySelector('span'); if (!e) return; const a = R.role === 'hote' ? Math.max(0, ...[...R.autres.values()].map(A => A.ms || 0)) : R.ms; e.textContent = a ? a + ' ms' : R.role === 'hote' && !R.autres.size ? 'on attend…' : ''; }, 1000);
  function quitter() {
    const enJeu = R.role === 'invite' && etat !== 'titre';
    if (essai) { essai.fini = true; clearInterval(essai.s); clearTimeout(essai.t); if (essai.L) essai.L.fermer(); essai = null; } if (salon) { salon.fermer(); salon = null; }
    for (const A of R.autres.values()) { oter(A); if (A.b) monde.removeRigidBody(A.b); A.b = null; if (A.lien) A.lien.fermer(); } R.autres.clear(); if (R.hote) R.hote.fermer(); R.hote = null; R.role = null; R.moi = 0; R.ms = 0; glisse.clear(); if (horloge) { horloge.terminate(); horloge = null; } dit(''); panneau();
    if (enJeu) { if (document.pointerLockElement) document.exitPointerLock(); retourTitre(); }   // sans l'hôte, les jouets d'un invité n'ont plus de physique
  }
  $('b-heberger').onclick = heberger; $('b-quitter').onclick = quitter; $('f-code').onsubmit = e => { e.preventDefault(); Sons.demarrer(); try { sessionStorage.setItem('atelier.code', $('code').value); } catch (x) { /* stockage bloqué */ } rejoindre($('code').value); }; try { $('code').value = sessionStorage.getItem('atelier.code') || ''; } catch (e) { /* stockage bloqué */ } addEventListener('pagehide', quitter);
  if (window.SANS_RESEAU) { $('net').hidden = true; }
  // la peur des jouets remontés : le joueur le plus proche compte
  const joueurs = () => { const l = [J]; for (const A of R.autres.values()) if (A.p) l.push(A); return l; };
  const vuParAutre = i => R.role === 'hote' && [...R.autres.values()].some(A => A.vues >> i & 1);
  return Object.assign(R, { heberger, rejoindre, quitter, tous, versHote, image, avantPhysique, nouvellePartie, resynchroniser, joueurs, vuParAutre, auSol, enPartie, titre: () => { if (R.role === 'hote') tous({ t: 'attente' }); } });
})();
charger().catch(e => { $('charge').textContent = 'Impossible d’ouvrir l’atelier : ' + e.message; console.error(e); });
