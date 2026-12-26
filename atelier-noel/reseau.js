/* Jouer à plusieurs, ordinateurs et téléphones mélangés. Un joueur héberge, les autres le rejoignent avec un code.
   - L'hôte fait tourner la physique et tranche ; les invités envoient ce qu'ils font et affichent ce que l'hôte répond.
   - Les appareils se parlent directement (WebRTC). Supabase Realtime ne sert qu'à se trouver ; deux fenêtres du même
     navigateur se trouvent aussi sans lui (BroadcastChannel).
   - Quand la liaison directe ne se fait pas (4G, ou deux téléphones Android sur le même Wi-Fi), la partie passe par Supabase
     (« relayer ») : moins d'envois par seconde, tout chiffré avec une clé que seuls les deux joueurs connaissent.
   - Deux canaux : « sur » (tout arrive, dans l'ordre : qui prend quoi) et « vite » (positions, une perte est sans importance).
   Numéros : l'hôte est le joueur 0, les invités 1 à 3. Le reste du jeu demande seulement Net.role : null, 'hote' ou 'invite'.
   Si l'hôte disparaît (téléphone verrouillé, page fermée), les invités cherchent d'abord quelqu'un sous le même code ; sinon le
   premier d'entre eux garde la partie (« relever ») et les autres le retrouvent. L'ancien hôte, à son retour, redevient un invité.
   Chacun présente son lutin (prénom et look) par la liaison directe, jamais par le salon public ; l'hôte renvoie la liste à tous (« equipe »). */
'use strict';
const Net = (() => {
  const REF = 'hfoiofrgltzdyetoqpjc.supabase.co', CLE = 'sb_publishable_6nlzAAAG3LLLonztigio4g_0Q6dakQE';   // clé publique, la même que ludo-scores.js
  const VERSION = 10, MAX = 3, SILENCE = 10000, ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PAS = 1 / 20;
  const GLACE = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
  const R = { role: null, moi: 0, nom: '', code: '', partie: 0, autres: new Map(), sansGarde: false };   // sansGarde : partie reprise à un autre, qui écraserait la mienne ; autres : numéro → joueur { n, lien, p, yaw… }
  let salon = null, tEnvoi = 0, seq = 0, horloge = null, essai = null, dernier = 0, reveil = 0, eu = false, veille = null;
  const alea = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => ABC[x % ABC.length]).join('');
  const MOI = alea(8);   // le même tant que la page est ouverte : l'hôte reconnaît celui qui revient
  const dit = Menus.dit, nomDe = A => A.nom || 'Un lutin';
  /* ---------- les présentations ---------- */
  const fiche = () => ({ t: 'moi', nom: Moi.nom, look: Moi.look });
  function vetir(A, nom, look) { const neuf = JSON.stringify(look = Lutin.propre(look)); A.nom = Lutin.nom(nom); if (A.plaque) nommer(A); if (A.cleLook === neuf) return; A.cleLook = neuf; A.look = look; if (A.l) A.l.habiller(look); }
  // deux lutins du même nom : le second prend son numéro
  const unique = (nom, n) => { nom = Lutin.nom(nom); return [Moi.nom, ...[...R.autres.values()].filter(A => A.n !== n).map(A => A.nom)].includes(nom) ? `${nom} ${n + 1}` : nom; };
  function equipe() { tous({ t: 'equipe', l: [[0, Moi.nom, Moi.look], ...[...R.autres.values()].filter(A => A.pret && A.look).map(A => [A.n, A.nom, A.look])] }); panneau(); }
  function presenter() { if (R.role === 'hote') { R.nom = Moi.nom; equipe(); } else if (R.hote) R.hote.dire(fiche()); }

  /* ---------- se trouver ---------- */
  function ouvrirSalon(code, recu, joint1) {
    const vus = new Set(), moi = alea(8), sujet = 'realtime:atelier-' + code; let ref = 0, ws = null, coeur = 0, joint = false, attente = [], ferme = false;
    const entrer = m => { if (!m || m.de === moi || (m.a && m.a !== moi) || vus.has(m.id)) return; if (vus.size > 400) vus.clear(); vus.add(m.id); recu(m); };
    const bc = window.BroadcastChannel ? new BroadcastChannel('atelier-' + code) : null; if (bc) bc.onmessage = e => entrer(e.data);
    const pousser = (topic, event, payload) => ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: topic === sujet ? '1' : null }));
    const crier = m => pousser(sujet, 'broadcast', { type: 'broadcast', event: 'sig', payload: m });
    const brancher = () => {
      if (ferme) return; try { ws = new WebSocket(`wss://${REF}/realtime/v1/websocket?apikey=${CLE}&vsn=1.0.0`); } catch (e) { S.panne = true; return; }
      ws.onopen = () => { ref = 0; pousser(sujet, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } }); clearInterval(coeur); coeur = setInterval(() => pousser('phoenix', 'heartbeat', {}), 25000); };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== sujet) return;
        if (m.event === 'phx_reply' && m.ref === '1') { joint = m.payload.status === 'ok'; S.panne = !joint; if (joint) { attente.forEach(crier); attente = []; if (joint1) joint1(); } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'sig') entrer(m.payload.payload); };
      ws.onerror = () => { S.panne = true; }; const W = ws; ws.onclose = () => { if (ws !== W) return; joint = false; clearInterval(coeur); if (!ferme) setTimeout(() => { if (ws === W) brancher(); }, 3000); };
    };
    const S = { moi, panne: false, dire(m) { m = { ...m, de: moi, id: alea(8) }; if (bc) bc.postMessage(m); if (joint) crier(m); else if (attente.push(m) > 6) attente.shift(); },
      revenir() { if (!ws || ws.readyState > 1) brancher(); },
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
  /* ---------- le relais : la même liaison (« dire », « filer »), mais par un salon à deux ---------- */
  // Supabase gratuit : 100 messages par seconde et 2 millions par mois, envois et réceptions comptés ; d'où un paquet groupé 8 fois par seconde, 5 à plusieurs
  const ATTENTE = 7000, SUBTIL = window.crypto && crypto.subtle, b64 = b => { b = new Uint8Array(b); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }, d64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  let cles = null; const mesCles = () => cles || (cles = !SUBTIL ? Promise.resolve(null) : (async () => { const k = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']); return { prive: k.privateKey, public: b64(await crypto.subtle.exportKey('raw', k.publicKey)) }; })().catch(() => null));
  let nRelais = 0;
  /* L garde le même objet : ceux qui s'en servent ne voient pas la différence. sujet : le salon à deux ; k : la clé publique de l'autre */
  function relayer(L, sujet, k, recu, ouvert) {
    if (L.relais || L.mort) return; L.relais = true; try { L.pc.close(); } catch (e) { /* déjà fermé */ } nRelais++;
    const fiables = new Map(), avance = new Map(), cle = mesCles().then(async m => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', d64(k), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, m.prive, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']));
    let vite = {}, places = null, nFile = 0, attendu = 1, nPaquet = 0, vu = 0, dernierEnvoi = 0, ouv = false, ferme = false, aller = Promise.resolve(), retour = Promise.resolve();
    const emballe = m => m instanceof ArrayBuffer ? { b: b64(m) } : m, deballe = m => m && typeof m.b === 'string' && !m.t ? d64(m.b).buffer : m;
    const C = ouvrirSalon(sujet, m => { if (m.t !== 'r' || typeof m.d !== 'string') return; retour = retour.then(async () => {
      if (ferme) return; let p; try { const o = d64(m.d); p = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.subarray(0, 12) }, await cle, o.subarray(12)))); } catch (e) { return; }   // abîmé, ou pas pour nous
      if (ferme) return; if (!ouv) { ouv = true; ouvert(); } for (const n of fiables.keys()) if (n <= p.a) fiables.delete(n);
      for (const [n, x] of p.f) if (n >= attendu) avance.set(n, x); while (avance.has(attendu)) { const x = avance.get(attendu); avance.delete(attendu++); recu(deballe(x)); if (ferme) return; } if (p.n <= vu) return; vu = p.n; for (const x of p.v) { recu(deballe(x)); if (ferme) return; } }).catch(e => console.error(e)); });
    // les positions des jouets s'accumulent entre deux envois : on ne garde que la dernière de chacun
    const ajouter = b => { const u = new Uint8Array(b); if (!places || places.t[1] !== u[1]) places = { t: null, l: new Map() }; places.t = u.slice(0, 6); for (let o = 6; o < u.length; o += 14) places.l.set(u[o] << 8 | u[o + 1], u.slice(o, o + 14)); };
    function envoyer(force) {
      const t = performance.now(); if (ferme || (!force && t - dernierEnvoi < (nRelais > 1 ? 200 : 120))) return; dernierEnvoi = t; const f = []; let taille = 0;
      for (const [n, x] of fiables) { if (t - x.t < 600) continue; if (taille > 60000) break; x.t = t; f.push([n, x.m]); taille += x.m.b ? x.m.b.length : 200; }
      const v = Object.values(vite); vite = {}; if (places) { const u = new Uint8Array(6 + places.l.size * 14); u.set(places.t); let o = 6; for (const x of places.l.values()) { u.set(x, o); o += 14; } v.push(emballe(u.buffer)); places = null; }
      const s = JSON.stringify({ n: ++nPaquet, a: attendu - 1, f, v }); aller = aller.then(async () => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cle, new TextEncoder().encode(s))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); C.dire({ t: 'r', d: b64(o) }); }).catch(() => {});
    }
    L.dire = m => { fiables.set(++nFile, { m: emballe(m), t: -1e9 }); envoyer(m.t === 'adieu' || m.t === 'renvoi' || m.t === 'charge'); };
    L.filer = m => { if (m instanceof ArrayBuffer) ajouter(m); else vite[m.t] = m; envoyer(); };
    const T = setInterval(() => { if (!ouv || fiables.size || places || Object.keys(vite).length || performance.now() - dernierEnvoi > 1500) envoyer(); }, 130);
    L.fermer = () => { if (ferme) return; L.mort = ferme = true; nRelais--; clearInterval(T); aller.then(() => C.fermer()); };
  }
  const canaux = pc => [pc.createDataChannel('sur', { negotiated: true, id: 1 }), pc.createDataChannel('vite', { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 })];
  function ecouter(L, recu, perdu) {
    const f = e => recu(typeof e.data === 'string' ? JSON.parse(e.data) : e.data); L.sur.onmessage = L.vite.onmessage = f;
    const fin = () => { if (L.mort || L.relais) return; if (L.secours && !L.ouvert) return L.secours(); L.fermer(); perdu(); }; L.sur.onclose = fin; L.pc.addEventListener('connectionstatechange', () => { if (L.pc.connectionState === 'failed') fin(); });
  }

  /* ---------- héberger ---------- */
  const heberger = () => { quitter(); accueillir(alea(5)); };
  const prets = () => [...R.autres.values()].filter(A => A.pret);
  // deux hôtes sous le même code (une coupure les a séparés) : le plus entouré, puis le plus avancé, garde la partie
  const force = () => [prets().length, enPartie() ? poses : -1, MOI];
  let retour = false;   // en train de redevenir l'invité d'un autre
  const plusFort = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return true; };
  function accueillir(code) {
    retour = false;
    R.role = 'hote'; R.moi = 0; R.nom = Moi.nom; R.code = code; const enCours = new Set();
    salon = ouvrirSalon(R.code, async m => {
      if (m.t === 'offre') { if (!retour && !prets().length && R.role === 'hote') { retour = true; if (!await revenir(m)) { retour = false; if (salon) setTimeout(chercherHote, 1000); } } return; }
      if (m.t === 'salut') {
        if (Array.isArray(m.h)) { if (retour) return; if (!plusFort(force(), m.h)) return void chercherHote(); }
        if (m.v !== VERSION) return salon.dire({ t: 'refus', a: m.de, r: 'Vos deux jeux n’ont pas la même version : rechargez la page.' }); if (enCours.has(m.de)) { const A = [...R.autres.values()].find(a => a.id === m.de); if (A && !A.pret && A.offre) salon.dire(A.offre); return; } salon.dire({ t: 'ici', a: m.de });   // il redemande : l'offre s'est perdue
        for (const A of [...R.autres.values()]) if (m.j && A.ident === m.j) { A.lien.fermer(); perdre(A, true); }   // il revient avant qu'on ait vu qu'il était parti
        const n = [1, 2, 3].slice(0, MAX).find(i => !R.autres.has(i)); if (!n) return salon.dire({ t: 'refus', a: m.de, r: 'La partie est complète.' });
        enCours.add(m.de); const pc = new RTCPeerConnection(GLACE), [sur, vite] = canaux(pc), L = lien(pc, sur, vite), A = { n, oubli: () => enCours.delete(m.de), id: m.de, ident: m.j, lien: L, pret: false, vues: 0, ms: 0, dernier: 0 }; R.autres.set(n, A);
        const garde = setTimeout(() => { if (!A.pret) { L.fermer(); perdre(A); } }, 35000);
        const pris = () => { if (A.pret) return; clearTimeout(garde); L.ouvert = A.pret = true; arriver(A); }; A.recu = x => { if (R.autres.get(n) === A) recuHote(A, x); }; A.pris = pris;
        L.secours = () => {};   // la liaison directe a raté : c'est l'invité qui demande le relais
        sur.onopen = pris; ecouter(L, A.recu, () => { clearTimeout(garde); perdre(A); });
        await pc.setLocalDescription(await pc.createOffer()); await pret(pc); if (!L.mort) { const K = await mesCles(); if (L.mort) return; A.offre = { t: 'offre', a: m.de, k: K && K.public, sdp: pc.localDescription.sdp }; if (salon) salon.dire(A.offre); }
      } else if (m.t === 'non') { const A = [...R.autres.values()].find(a => a.id === m.de); if (A) { A.lien.fermer(); perdre(A); }
      } else if (m.t === 'relais') { const A = [...R.autres.values()].find(a => a.id === m.de); if (A && !A.pret && typeof m.k === 'string') relayer(A.lien, `${R.code}-${m.de}`, m.k, A.recu, A.pris);
      } else if (m.t === 'reponse') { const A = [...R.autres.values()].find(a => a.id === m.de); if (A && A.lien.pc.signalingState === 'have-local-offer') A.lien.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => { A.lien.fermer(); perdre(A); }); }
    }, () => { if (eu) chercherHote(); });
    veiller(); panneau();
  }
  // un hôte resté seul après une coupure : la partie a peut-être continué sans lui
  function chercherHote() { let n = 0; const S0 = salon, f = () => { if (R.role !== 'hote' || salon !== S0 || prets().length || retour || n++ > 7) return; salon.dire({ t: 'salut', v: VERSION, j: MOI, h: force() }); setTimeout(f, 1500); }; f(); }
  const revenir = m => new Promise(ok => {
    const L = repondre(m, () => { if (R.role !== 'hote' || prets().length) { if (salon) salon.dire({ t: 'non', a: m.de }); L.fermer(); return ok(false); } Sauve.garder(); for (const A of R.autres.values()) { oter(A); if (A.b) monde.removeRigidBody(A.b); A.lien.fermer(); } R.autres.clear(); R.role = 'invite'; R.sansGarde = false; entree(L); dire('Te revoilà ! La partie a continué sans toi.', 3); ok(true); },
      () => { if (R.hote === L) orphelin(); else ok(false); }); setTimeout(() => { if (R.hote !== L) { L.fermer(); ok(false); } }, 25000);
  });
  function arriver(A) { eu = true; A.dernier = performance.now(); A.lien.dire({ t: 'toi', n: A.n }); if (enPartie()) envoyerPartie(A); else A.lien.dire({ t: 'attente' }); panneau(); }
  const enPartie = () => R.role && (etat === 'jeu' || etat === 'pause' || etat === 'fin') && !!J;
  function perdre(A, revient) {
    if (R.autres.get(A.n) !== A) return; R.autres.delete(A.n); if (A.oubli) A.oubli(); if (A.pret && !revient) dire(`${nomDe(A)} est parti`, 2.5); if (A.b) { monde.removeRigidBody(A.b); A.b = null; } oter(A);
    // ce qu'il portait retombe à ses pieds
    if (enPartie()) for (const j of jouets) if (tenuPar(j, A.n)) { const p = A.but ? A.but.clone() : V(S[0].X0, 1, S[0].Z0 + 2); p.x += Math.random() * .5 - .25; p.z += Math.random() * .5 - .25; jeter(j, p, { x: 0, y: 1, z: 0 }, 0, 0); }
    if (enPartie()) { Quetes.parti(A.n); Fin.parti(A.n); } tous({ t: 'parti', n: A.n }); panneau(); if (!revient && !prets().length) setTimeout(chercherHote, 800);
  }
  const tenuPar = (j, n) => j.qui === n && (j.etat === 'autre' || (j.etat === 'anim' && !j.a.c && j.a.k == null));
  const tous = (m, sauf) => { for (const A of R.autres.values()) if (A.pret && A.n !== sauf) A.lien.dire(m); };
  // le téléphone d'un invité met parfois longtemps à bâtir la maison : on ne le croit pas parti
  function envoyerPartie(A) {
    A.patience = performance.now() + 45000;
    A.partie = R.partie; A.lien.dire({ t: 'partie', r: 1, np: R.partie, k: cle, g: grande, ch: chrono, niv, hab: Quetes.hab.map(h => [...h.l, h.e]), or: Or.sauver() }); for (let i = 0; i < jouets.length; i += 800) A.lien.dire(coder(jouets.slice(i, i + 800), ++seq)); A.lien.dire({ t: 'pret' }); if (Fin.en) A.lien.dire(Fin.etat());
  }
  // après « jouer » ou « ranger 90 % à ma place » : tout le monde repart de l'état de l'hôte
  function nouvellePartie() { R.sansGarde = false; if (R.role !== 'hote') return; R.partie = (R.partie + 1) % 250; for (const A of R.autres.values()) { A.b = null; A.but = null; oter(A); if (A.pret) envoyerPartie(A); } panneau(); }
  function resynchroniser() { if (R.role !== 'hote') return; for (const j of jouets) if (j.qui && tenuPar(j, j.qui)) jeter(j, V(S[0].X0, 1, S[0].Z0 + 2), { x: 0, y: 0, z: 0 }, 0, 0); R.partie = (R.partie + 1) % 250; for (const A of R.autres.values()) if (A.pret) envoyerPartie(A); }
  // un invité demande quelque chose ; l'hôte vérifie que c'est encore possible
  function recuHote(A, m) {
    A.dernier = performance.now(); if (m.t === 'j' && m.np === R.partie) A.patience = 0; if (m.t === 'adieu') { A.lien.fermer(); return perdre(A); }
    if (m.t === 'ping') return A.lien.filer({ t: 'pong', h: m.h });
    if (m.t === 'moi') { const neuf = !A.look; vetir(A, unique(m.nom, A.n), m.look); if (neuf) { Sons.jouer('casier'); dire(`${A.nom} arrive !`, 2.5); } return equipe(); }
    if (!enPartie() || m.np !== R.partie) return;
    if (m.t === 'j') { const neuf = !A.but; if (neuf) A.but = V(); A.but.set(m.x, m.y, m.z); if (neuf) A.p = A.but.clone(); A.yaw = m.a; A.pitch = m.b; A.sel = m.s; A.vit = m.vi; A.vues = m.vu; A.ms = m.ms; A.ge = m.ge | 0; return; }
    if (m.t === 'cad') return Fin.demande(A, m); if (m.t === 'caresse') return Chat.deLaPart(A); if (m.t === 'orpris') return Or.trouver(A.n); if (m.t === 'trouve') return Quetes.trouver(m.k | 0, A.n); if (m.t === 'donne') { mimer(A, 'prend'); return Quetes.donner(A.n); }
    const j = parId[m.i]; if (!j) return; const sien = tenuPar(j, A.n);
    if (m.t === 'prendre') { if (j.etat !== 'sol') return A.lien.dire(etatDe(j)); saisir(j, A); tous({ t: 'pris', i: j.id, q: A.n }); }
    else if (!sien) A.lien.dire(etatDe(j));
    else if (m.t === 'ranger') { mimer(A, 'prend'); mouv.delete(j); j.p.copy(mainDe(A)); versCasier(j, casiers[j.s], m.d || 0); }
    else if (m.t === 'etabli') { mimer(A, 'prend'); mouv.delete(j); j.quiPose = A.n; Quetes.deposer(j, mainDe(A)); j.quiPose = 0; }
    else if (m.t === 'lancer') { mimer(A, 'lance'); mouv.delete(j); jeter(j, V(...m.o), { x: m.v[0], y: m.v[1], z: m.v[2] }, m.y, A.n); }
  }
  function saisir(j, A) { mimer(A, 'prend'); libere(j); j.qui = A.n; vol(j, mainDe(A), j.q.clone(), .18, () => { j.etat = 'autre'; retirer(j); }, { arc: .05 }); }
  function jeter(j, o, v, yaw, q) { mouv.delete(j); lacherJouet(j, o, v, yaw, q); }
  const etatDe = j => ({ t: 'etat', i: j.id, sol: j.etat === 'sol', p: [j.p.x, j.p.y, j.p.z] });

  /* ---------- rejoindre ---------- */
  function rejoindre(code) {
    quitter(); code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) return dit('Le code a 5 lettres ou chiffres.', true);
    R.role = 'invite'; R.code = code; dit('On cherche la partie…'); chercher(25000, t => { quitter(); dit(t, true); }); panneau();
  }
  // répond à l'offre d'un hôte ; « ouvert » quand la liaison marche, « coupe » quand elle tombe ou n'a pas pu se faire
  function repondre(m, ouvert, coupe) {
    const pc = new RTCPeerConnection(GLACE), [sur, vite] = canaux(pc), L = lien(pc, sur, vite), S0 = salon, recu = x => { if (R.hote === L) recuInvite(x); }, ok = () => { if (L.ouvert) return; L.ouvert = true; ouvert(); };
    sur.onopen = ok; ecouter(L, recu, coupe);
    if (m.k && SUBTIL) { let n = 0; L.secours = async () => { if (L.ouvert || L.mort || L.relais) return; const K = await mesCles(); if (!K || L.ouvert || L.mort || L.relais) return; dit('Liaison directe impossible, on passe par un relais…'); relayer(L, `${R.code}-${S0.moi}`, m.k, recu, ok); const dem = () => { if (L.ouvert || L.mort || n++ > 6) return; S0.dire({ t: 'relais', a: m.de, k: K.public }); setTimeout(dem, 2000); }; dem(); }; setTimeout(() => L.secours(), ATTENTE); }
    (async () => { try { await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await pret(pc); if (!L.mort) S0.dire({ t: 'reponse', a: m.de, sdp: pc.localDescription.sdp }); } catch (e) { if (!L.mort) { L.fermer(); coupe(); } } })(); return L;
  }
  function entree(L) { for (const A of R.autres.values()) oter(A); R.autres.clear(); R.hote = L; dernier = performance.now(); patience = 0; L.dire(fiche()); if (salon) { salon.fermer(); salon = null; } dit(''); veiller(); panneau(); }
  /* cherche un hôte sous le code R.code pendant « delai » ms, plus longtemps dès que quelqu'un a répondu */
  function chercher(delai, rate) {
    const E = essai = { offre: false, fini: false }; const finir = t => { if (E.fini) return; E.fini = true; clearInterval(E.s); clearTimeout(E.t); if (E.L) E.L.fermer(); essai = null; const p = salon && salon.panne; if (salon) { salon.fermer(); salon = null; } rate(t || (E.offre ? 'La liaison n’a pas pu se faire. Vérifie les deux connexions et réessaie.' : p ? 'Le service de mise en relation ne répond pas.' : 'Aucune partie ouverte avec ce code.'), E.offre); };
    if (salon) salon.fermer(); salon = ouvrirSalon(R.code, m => {
      if (E.fini) return; if (m.t === 'refus') return finir(m.r); if (m.t === 'ici' && !E.vu) { E.vu = true; clearTimeout(E.t); E.t = setTimeout(finir, 28000); return; } if (m.t !== 'offre' || E.offre) return; E.offre = true; dit('Partie trouvée, on se connecte…');
      const L = E.L = repondre(m, () => { E.fini = true; clearInterval(E.s); clearTimeout(E.t); essai = null; entree(L); }, () => { if (!E.fini) return finir(); if (R.hote === L) orphelin(); });
    });
    const saluer = () => { if (!E.offre) salon.dire({ t: 'salut', v: VERSION, j: MOI }); }; saluer(); E.s = setInterval(saluer, 2000); E.t = setTimeout(() => finir(), delai);
  }

  /* ---------- la relève : l'hôte a disparu ---------- */
  let charge = false, patience = 0;
  function orphelin(adieu) {
    if (R.role !== 'invite' || !R.hote) return; R.hote.fermer(); R.hote = null; const H = R.autres.get(0), nom = nomDe(H || {}); if (charge) return fini(`${nom} est parti.`);
    const avant = [...R.autres.keys()].filter(n => n && n < R.moi).length, jeu = enPartie(), prendre = () => relever(nom); if (H) H.parti = true;
    if (adieu && !avant) return prendre(); if (jeu) dire(`${nom} ne répond plus, un instant…`, 6);
    chercher(3500 + avant * 7000, prendre); dit(`${nom} ne répond plus, on cherche la partie…`); panneau();
  }
  // je deviens l'hôte : mes jouets reprennent une physique, ce que les autres portaient retombe à leurs pieds
  function relever(nom) {
    if (R.role !== 'invite') return; const jeu = enPartie(), moi = R.moi;
    if (jeu) {
      for (const j of [...mouv]) finirVol(j); glisse.clear();
      const tombe = j => { const r = !!j.eveil; j.bal = j.but = j.np = null; j.enMouv = false; j.qui = null; libere(j); corps(j, j.p, j.q); placer(j); if (r) eveille(j); };
      for (const j of jouets) {
        if (j.etat === 'attend') { if (sac.length < places()) { j.etat = 'sac'; sac.push(j); } else { j.p.copy(J.p); tombe(j); } } if (j.etat === 'sac') { j.qui = 0; continue; }
        if (j.etat === 'autre') { const A = R.autres.get(j.qui); j.p.copy(A && A.p || J.p); j.p.x += Math.random() * .4 - .2; j.p.z += Math.random() * .4 - .2; tombe(j); } else if (j.etat === 'sol') tombe(j);
      }
      if (sac.length && !sac.includes(tenu)) tenir(sac[sac.length - 1]); Quetes.relever(moi); Fin.relever(moi); Chat.relever(); Or.relever(); S.forEach(D => { D.gel = false; D.vuT = 0; }); hudSale = true;
    }
    for (const A of R.autres.values()) oter(A); R.autres.clear(); R.partie = (R.partie + 1) % 250; R.sansGarde = jeu && !!Sauve.partie(cle); eu = true; accueillir(R.code); dit('');
    if (jeu) { dire(`${nom} est parti : tu gardes la partie, les autres reviennent`, 4); Sauve.garder(); } else Menus.reseau();
  }
  function fini(t) { quitter(); Menus.page('multi', true); dit(t, true); }
  function recuInvite(m) {
    dernier = performance.now();
    if (m instanceof ArrayBuffer) return lire(m); if (m.t === 'charge') { patience = dernier + 45000; return; } if (m.t === 'adieu') return orphelin(true);
    if (m.t === 'pong') { R.ms = Math.round(performance.now() - m.h); return; }
    if (m.t === 'renvoi') return fini('L’hôte t’a retiré de la partie.');
    if (m.t === 'toi') { R.moi = m.n; return; }
    if (m.t === 'equipe') { for (const [n, nom, look] of m.l) { if (n === R.moi) { R.nom = Lutin.nom(nom); continue; } let A = R.autres.get(n); const neuf = !A || !A.look; if (!A) R.autres.set(n, A = { n }); vetir(A, nom, look); if (neuf && enPartie() && n) dire(`${A.nom} arrive !`, 2.5); } return panneau(); }
    if (m.t === 'attente') { patience = 0; if (etat !== 'titre') { if (document.pointerLockElement) document.exitPointerLock(); retourTitre(); } return dit(''); }
    if (m.t === 'partie') { const ici = m.r && enPartie() && cle === m.k && grande === m.g && J && { p: J.p.clone(), yaw: J.yaw, pitch: J.pitch }; const orAvant = Or.cache ? Or.o.i : -1; R.partie = m.np; charge = true; patience = 0; for (const A of R.autres.values()) oter(A); ouvrirPartie(m.k, m.g); if (ici) { J.p.copy(ici.p); J.b.setTranslation(J.p, true); J.yaw = ici.yaw; J.pitch = ici.pitch; cam.position.copy(J.p); } chrono = m.ch; niv = m.niv.slice(); Quetes.lire(m.hab, true); Or.lire(m.or, ici ? orAvant : -1); return; }
    if (m.t === 'fin') return Fin.suivre(m); if (m.t === 'cad') return m.np === R.partie ? Fin.recu(m) : undefined;
    if (m.t === 'hab') return Quetes.changer(m.k, m.e);
    if (m.t === 'pret') { charge = false; casiers.forEach(etiquette); Sons.niveau(poses / total); hudSale = true; commencer(); dit(''); return; }
    if (m.t === 'chat') return Chat.recu(m); if (m.t === 'or') return Or.recu(m);
    if (m.t === 'js') { if (m.np !== R.partie) return; Chat.suivre(m.c); for (const [n, x, y, z, a, b, s, vi, ge] of m.l) { if (n === R.moi) continue; let A = R.autres.get(n); if (!A) R.autres.set(n, A = { n }), panneau(); const neuf = !A.but; if (neuf) A.but = V(); A.but.set(x, y, z); if (neuf) A.p = A.but.clone(); A.yaw = a; A.pitch = b; A.sel = s; A.vit = vi; A.ge = ge | 0; } return; }
    if (m.t === 'parti') { const A = R.autres.get(m.n); if (A) { oter(A); R.autres.delete(m.n); dire(`${nomDe(A)} est parti`, 2.5); panneau(); } return; }
    const j = parId[m.i]; if (!j) return;
    if (m.t === 'pris') { if (m.q === R.moi) return; perdu(j); libere(j); j.qui = m.q; glisse.delete(j); const A = R.autres.get(m.q); mimer(A, 'prend'); vol(j, A && A.but ? mainDe(A) : j.p.clone(), j.q.clone(), .18, () => { j.etat = 'autre'; retirer(j); }, { arc: .05 }); }
    else if (m.t === 'range') { const c = casiers[j.s], A = R.autres.get(m.q); if (!m.l) mimer(A, 'prend'); perdu(j); libere(j); glisse.delete(j); if (!m.l) j.p.copy(m.q === R.moi ? main() : A && A.but ? mainDe(A) : j.p); c.n++; volCasier(j, c, m.n, m.d, m.l); if (m.l && m.q === R.moi) panier(m.m); hudSale = true; }
    else if (m.t === 'etabli') { const A = R.autres.get(m.q); if (m.q >= 0) mimer(A, 'prend'); perdu(j); glisse.delete(j); Quetes.poser(j, m.k, m.q < 0 ? null : m.q === R.moi ? main() : A && A.but ? mainDe(A) : null); }
    else if (m.t === 'repare') { finirVol(j); Quetes.repare(j); }
    else if (m.t === 'lance') { if (m.q === R.moi && m.q) return; mimer(R.autres.get(m.q || 0), 'lance'); perdu(j); mouv.delete(j); auSol(j, V(...m.o), m.v); }
    else if (m.t === 'evade') { finirVol(j); const c = j.c || casiers[j.s]; c.n--; c.plein--; poses--; j.c = null; mouv.delete(j); auSol(j, V(...m.o), m.w || null); if (m.w) return Chat.tombe(c); Sons.jouer('reveil'); etiquette(c); hudSale = true; dire(`Un jouet s'échappe du casier des ${c.s.pl}`, 1.8); }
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
    l.forEach((j, i) => { const o = 6 + i * 14, range = j.etat === 'range' || (j.etat === 'anim' && !!j.a.c), sol = j.etat === 'sol', etabli = j.k != null, p = range && j.a && j.etat === 'anim' ? j.a.p1 : j.p, q = range && j.etat === 'anim' ? j.a.q1 : j.q, e = j.eveil;
      d.setUint16(o, j.id); d.setUint8(o + 2, (sol ? 0 : etabli ? 3 : range ? 2 : 1) | (j.casse ? 32 : 0) | (e ? 4 : 0) | (e && e.fuite > 0 ? 8 : 0) | (e && e.souffle > 0 ? 16 : 0)); d.setUint8(o + 3, j.qui || 0);
      d.setInt16(o + 4, p.x * 1000); d.setInt16(o + 6, p.y * 1000); d.setInt16(o + 8, p.z * 1000); d.setInt8(o + 10, q.x * 127); d.setInt8(o + 11, q.y * 127); d.setInt8(o + 12, q.z * 127); d.setInt8(o + 13, q.w * 127); });
    return b;
  }
  const glisse = new Set(), tp = V(), tq = new THREE.Quaternion();
  function lire(b) {
    const d = new DataView(b); if (d.getUint8(0) !== 1 || d.getUint8(1) !== R.partie || !jouets.length) return; const s = d.getUint32(2);
    for (let o = 6; o < b.byteLength; o += 14) {
      const j = parId[d.getUint16(o)], f = d.getUint8(o + 2), e = f & 3; if (!j) continue; if (s < (j.seq || 0)) continue; j.seq = s;
      tp.set(d.getInt16(o + 4) / 1000, d.getInt16(o + 6) / 1000, d.getInt16(o + 8) / 1000); tq.set(d.getInt8(o + 10), d.getInt8(o + 11), d.getInt8(o + 12), d.getInt8(o + 13)).normalize();
      if (charge) { j.casse = !!(f & 32); j.p.copy(tp); j.q.copy(tq); j.qui = d.getUint8(o + 3); if (e === 2) { const c = casiers[j.s]; c.n++; placer(j); pose(j, c, false, true); } else if (e === 1) j.etat = 'autre'; else if (e === 3) { j.etat = 'etabli'; Quetes.remettre(j); placer(j); } else { j.etat = 'sol'; placer(j); } }
      if (j.etat !== 'sol' || e) continue;
      if (f & 4) { if (!j.eveil) { j.eveil = {}; eveilles.add(j); } j.eveil.fuite = f & 8 ? 1 : 0; j.eveil.souffle = f & 16 ? 1 : 0; } else if (j.eveil) { j.eveil = null; eveilles.delete(j); }
      if (charge) continue; if (!j.but) { j.but = V(); j.qbut = new THREE.Quaternion(); } j.but.copy(tp); j.qbut.copy(tq); j.bal = null; glisse.add(j);
    }
  }

  /* ---------- les autres joueurs à l'écran ---------- */
  const mimer = (A, n) => { if (A && A.l && etat !== 'titre') A.l.mimer(n); };
  function nommer(A) { if (A.plaque.nom === A.nom) return; A.plaque.nom = A.nom; const c = toile(384, 72), g = c.getContext('2d'), t = A.nom || '', f = "800 44px 'Baloo 2',sans-serif"; g.font = f; const w = Math.min(376, g.measureText(t).width + 40); g.fillStyle = '#7d4526'; g.beginPath(); g.rect(192 - w / 2, 6, w, 60); g.fill(); g.fillStyle = '#fff2da'; g.beginPath(); g.rect(192 - w / 2 + 4, 10, w - 8, 52); g.fill(); g.fillStyle = '#2a1610'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 192, 39, 340); const m = A.plaque.material; if (m.map) m.map.dispose(); m.map = tex(c); m.needsUpdate = true; }
  function batir(A) {   // le corps d'un autre joueur, le jouet qu'il porte et son nom
    if (A.g) return; A.g = new THREE.Group(); A.l = Lutin.faire(A.look || Lutin.NORMAL); A.obj = new THREE.Mesh(SORTES[0].g, matMain); A.obj.castShadow = true; A.obj.visible = false; A.plaque = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, toneMapped: false, depthWrite: false })); A.plaque.scale.set(.75, .14, 1); A.g.add(A.l.g, A.obj, A.plaque); nommer(A); A.salle = -1;
  }
  function montrer(A, dt) {
    if (Fin.film) return; batir(A); const X = Fin.dehors, sa = X ? 9 : salleDe(A.p); if (sa !== A.salle) { (X ? X.sc : S[sa].scene).add(A.g); A.salle = sa; A.g.visible = true; } const h = regle.ht, e = h * ECH, g = A.ge & 7, air = !!(A.ge & 8), porte = A.sel >= 0 && g < 2, cad = Fin.tient(A.n);
    A.g.position.set(A.p.x, A.p.y - h / 2 - .01, A.p.z); A.g.rotation.set(0, (A.y2 || 0) + Math.PI, 0); A.g.scale.setScalar(e);
    // les hanches suivent la direction de la marche, à reculons compris
    const bouge = (A.vit || 0) > .3 * h / 1.6 && g < 2, s = Math.sin(A.y2 || 0), c = Math.cos(A.y2 || 0), av = -(s * A.dx + c * A.dz), co = c * A.dx - s * A.dz, arriere = bouge && av < -.35 * Math.hypot(av, co), but = bouge ? borne(Math.atan2(co, Math.abs(av)), -.9, .9) * (arriere ? 1 : -1) : 0; A.biais = (A.biais || 0) + (but - (A.biais || 0)) * Math.min(1, dt * 8); A.l.g.rotation.y = A.biais;
    animer(A.l, { geste: g, air, vit: A.vit || 0, arriere, porte: porte || cad }); A.l.maj(dt); A.obj.visible = porte; if (porte) { A.obj.geometry = SORTES[A.sel].g; A.obj.position.set(.02, .43, .36).applyAxisAngle(HAUT, A.biais); A.obj.scale.setScalar(.8 / e * h / 1.6); }
    A.plaque.visible = true; A.plaque.position.y = g === 3 || g === 4 ? .85 : (Menus.HAUTS[(A.look || Lutin.NORMAL).chapeau] || 1.4) * Lutin.TAILLES[(A.look || Lutin.NORMAL).taille][1] + .14 - (g === 2 ? .2 : 0); if (!X) S[sa].bouge = S[sa].bouge || bouge || !!g;
  }
  function oter(A) { if (A.g && A.g.parent) A.g.parent.remove(A.g); A.salle = -1; }
  const mainDe = A => { const a = A.y2 ?? A.yaw ?? 0, h = regle.ht, e = h * ECH, q = A.p || A.but || V(S[0].X0, 1, S[0].Z0 + 2); return V(0, 0, -.36 * e).applyAxisAngle(HAUT, a).add(tv.set(q.x, q.y - h / 2 + .43 * e, q.z)); };

  /* ---------- à chaque image ---------- */
  function avantPhysique() {   // chez l'hôte, les invités poussent les jouets comme lui
    if (R.role !== 'hote') return;
    for (const A of R.autres.values()) if (A.p) { if (!A.b) { A.b = monde.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(A.p.x, A.p.y, A.p.z)); monde.createCollider(RAPIER.ColliderDesc.capsule(regle.ht / 2 - regle.ray, regle.ray).setCollisionGroups(GR(G_JOUEUR, G_JOUET)), A.b); } A.b.setNextKinematicTranslation(A.p); }
  }
  function image(dt) {
    if (!R.role || !enPartie()) return; const k = 1 - Math.exp(-dt * 14);
    for (const A of R.autres.values()) if (A.but) { const d = A.p.distanceTo(A.but), x0 = A.p.x, z0 = A.p.z; if (d > 3) A.p.copy(A.but); else A.p.lerp(A.but, k); A.y2 = A.y2 == null ? A.yaw : A.y2 + Math.atan2(Math.sin(A.yaw - A.y2), Math.cos(A.yaw - A.y2)) * k; A.dx = A.p.x - x0; A.dz = A.p.z - z0; montrer(A, dt); if (d > .02 && !Fin.dehors) S[salleDe(A.p)].bouge = true; }
    if (R.role === 'invite') for (const j of glisse) {
      if (j.etat !== 'sol') { glisse.delete(j); continue; }
      if (j.bal) { const b = j.bal; b.t += dt; b.v.y -= 9.81 * dt; j.p.addScaledVector(b.v, dt); if (j.p.y < .1) { j.p.y = .1; b.v.set(0, 0, 0); } if (b.t > 1.5) j.bal = null; placer(j); continue; }   // en attendant les positions de l'hôte
      if (!j.but) { glisse.delete(j); continue; } const d = j.p.distanceTo(j.but); if (d > 2.5) j.p.copy(j.but); else j.p.lerp(j.but, k); j.q.slerp(j.qbut, k); if (d < .001 && j.q.angleTo(j.qbut) < .01) { j.p.copy(j.but); j.q.copy(j.qbut); glisse.delete(j); } placer(j);
    }
    if ((tEnvoi += dt) < PAS) return; tEnvoi %= PAS; const vu = vues.reduce((a, v, i) => v ? a | 1 << i : a, 0), r2 = x => Math.round(x * 1000) / 1000, cap = r2(geste > 1 ? capGeste : J.yaw), ge = geste | (J.sol ? 0 : 8);
    if (R.role === 'invite') { if (!R.hote) return; R.hote.filer({ t: 'j', np: R.partie, x: r2(J.p.x), y: r2(J.p.y), z: r2(J.p.z), a: cap, b: r2(J.pitch), s: sel, vi: r2(J.vit), ge, vu, ms: R.ms }); return; }
    const pres = [...R.autres.values()].filter(A => A.pret); if (!pres.length) return;
    const l = [[0, r2(J.p.x), r2(J.p.y), r2(J.p.z), cap, r2(J.pitch), sel, r2(J.vit), ge]]; for (const A of pres) if (A.but) l.push([A.n, r2(A.but.x), r2(A.but.y), r2(A.but.z), A.yaw, A.pitch, A.sel, A.vit, A.ge | 0]);
    // les jouets qui ont bougé partent par le canal rapide ; un jouet qui s'arrête envoie sa place exacte par le canal sûr
    const vite = [], finis = []; for (const j of jouets) { if (j.etat !== 'sol') { j.enMouv = false; j.np = null; continue; } const e = j.eveil ? 1 + (j.eveil.fuite > 0 ? 1 : 0) + (j.eveil.souffle > 0 ? 2 : 0) : 0; if (!j.np) { j.np = V(1e6, 0, 0); j.nq = new THREE.Quaternion(); } if (e !== j.ne || j.p.distanceToSquared(j.np) > 9e-6 || Math.abs(j.q.dot(j.nq)) < .9998) { j.np.copy(j.p); j.nq.copy(j.q); j.ne = e; j.enMouv = true; vite.push(j); } else if (j.enMouv) { j.enMouv = false; finis.push(j); } }
    const chat = Chat.etat(), envois = []; for (let i = 0; i < vite.length; i += 80) envois.push(coder(vite.slice(i, i + 80), ++seq)); const fb = finis.length ? coder(finis, ++seq) : null; R.debit = envois.reduce((a, b) => a + b.byteLength, 0);
    for (const A of pres) { A.lien.filer({ t: 'js', np: R.partie, l, c: chat }); envois.forEach(A.lien.filer); if (fb) A.lien.dire(fb); }
  }
  // une fenêtre cachée ne dessine plus : un minuteur à part continue la partie, et guette les silences
  function veiller() {
    ecranAllume(); R.tops = 0; if (horloge) return; try { horloge = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'], { type: 'text/javascript' }))); } catch (e) { horloge = null; return; }
    let av = performance.now(), tPouls = 0; horloge.onmessage = () => { const t = performance.now(), dt = (t - av) / 1000; av = t; if (R.role && document.hidden && enPartie()) { window.SANS_RENDU = 1; let r = Math.min(.25, dt); while (r > 0) { window.imageJeu(Math.min(.05, r)); r -= .05; } window.SANS_RENDU = 0; }
      if (dt > 3) reveil = t; if (t - tPouls < 1000) return; tPouls = t;   // reveil : cet appareil vient lui-même de dormir (ou de charger), le silence ne prouve rien
      const muet = d => t - Math.max(d, reveil) > SILENCE;
      if (R.role === 'invite' && R.hote) { R.hote.filer({ t: 'ping', h: t }); if (muet(dernier) && t > patience) orphelin(); }
      if (R.role === 'hote') for (const A of prets()) if (muet(A.dernier) && !(A.patience > t)) { A.lien.fermer(); perdre(A); } };
  }
  // l'écran d'un téléphone ne s'éteint pas tout seul pendant une partie à plusieurs
  async function ecranAllume() { if (!R.role || veille || document.hidden || !navigator.wakeLock) return; try { veille = await navigator.wakeLock.request('screen'); veille.onrelease = () => { veille = null; }; if (!R.role) veille.release(); } catch (e) { veille = null; } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && R.role) { ecranAllume(); if (salon) salon.revenir(); } });

  /* ---------- écran ---------- */
  function panneau() {
    const on = !!R.role, inv = R.role === 'invite'; $('b-fin').textContent = inv ? 'Quitter la partie' : 'Revenir au menu'; $('b-menu').textContent = inv ? 'Quitter la partie' : 'Garder et revenir au menu'; Menus.reseau();
    const l = !on ? [] : [{ n: R.moi, nom: R.nom || Moi.nom, look: Moi.look, moi: true }, ...[...R.autres.values()].filter(A => inv || A.pret)].sort((a, b) => a.n - b.n), pastille = A => { const i = document.createElement('i'); i.style.background = (A.look || Lutin.NORMAL).tunique; return i; };
    const E = $('equipe'); E.hidden = !on; E.textContent = ''; if (on) { const b = document.createElement('b'); b.textContent = R.code; E.append(b, ...l.map(pastille), document.createElement('span')); }
    // en pause : qui est là, et l'hôte peut retirer quelqu'un
    const P = $('p-equipe'); P.hidden = !on; if (!on) return; P.innerHTML = `<p>Code de la partie : <b>${R.code}</b>${nRelais ? ' · par relais, un peu moins fluide' : ''}</p>`;
    for (const A of l) { const d = document.createElement('div'), s = document.createElement('span'); s.textContent = `${A.nom || 'Un lutin'}${A.moi ? ' (toi)' : A.n ? '' : ' (hôte)'}`; d.append(pastille(A), s); if (!inv && A.n) { const b = document.createElement('button'); b.textContent = 'Retirer'; b.onclick = () => { if (R.autres.get(A.n) !== A) return; A.lien.dire({ t: 'renvoi' }); setTimeout(() => { A.lien.fermer(); perdre(A, true); dire(`${nomDe(A)} est retiré`, 2); }, 300); }; d.append(b); } P.append(d); }
  }
  setInterval(() => { const e = $('equipe').querySelector('span'); if (!e) return; const a = R.role === 'hote' ? Math.max(0, ...[...R.autres.values()].map(A => A.ms || 0)) : R.ms; e.textContent = a ? a + ' ms' : R.role === 'hote' && !R.autres.size ? 'on attend…' : ''; }, 1000);
  function quitter() {
    const enJeu = R.role === 'invite' && etat !== 'titre';
    if (essai) { essai.fini = true; clearInterval(essai.s); clearTimeout(essai.t); if (essai.L) essai.L.fermer(); essai = null; } if (R.hote) R.hote.dire({ t: 'adieu' }); else if (R.role === 'hote') tous({ t: 'adieu' }); eu = false; charge = false; if (veille) veille.release(); if (salon) { salon.fermer(); salon = null; }
    { const l = [...R.autres.values()].map(A => { oter(A); if (A.b) monde.removeRigidBody(A.b); A.b = null; return A.lien; }).concat(R.hote).filter(Boolean); l.forEach(L => { L.mort = true; }); setTimeout(() => l.forEach(L => L.fermer()), 150); } R.autres.clear(); R.hote = null;   // un instant, pour que l'adieu parte
    R.role = null; R.moi = 0; R.nom = ''; R.ms = 0; R.sansGarde = false; glisse.clear(); if (horloge) { horloge.terminate(); horloge = null; } dit(''); panneau();
    if (enJeu) { if (document.pointerLockElement) document.exitPointerLock(); retourTitre(); }   // sans l'hôte, les jouets d'un invité n'ont plus de physique
  }
  addEventListener('pagehide', quitter);
  // la peur des jouets remontés : le joueur le plus proche compte
  const joueurs = () => { const l = [J]; for (const A of R.autres.values()) if (A.p) l.push(A); return l; };
  const vuParAutre = i => R.role === 'hote' && [...R.autres.values()].some(A => A.vues >> i & 1);
  return Object.assign(R, { relais: () => nRelais, heberger, rejoindre, quitter, mainDe, tous, versHote, image, avantPhysique, nouvellePartie, resynchroniser, joueurs, vuParAutre, auSol, enPartie, presenter, batir, oter, chargement: () => { if (R.role === 'hote') tous({ t: 'charge' }); }, titre: () => { if (R.role === 'hote') tous({ t: 'attente' }); } });
})();
charger().catch(e => { $('charge').textContent = 'Impossible d’ouvrir l’atelier : ' + e.message; console.error(e); });
