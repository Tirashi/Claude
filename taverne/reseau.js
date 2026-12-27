/* Jouer à plusieurs, téléphones et ordinateurs mélangés : un joueur ouvre sa taverne, les autres le rejoignent avec un code.
   Repris de atelier-noel/reseau.js (mêmes principes), sans rien savoir du jeu : tout passe par les fonctions de « B ».
   - L'hôte tranche ; un invité envoie ses ordres et affiche ce que l'hôte répond.
   - Liaison directe (WebRTC) ; Supabase Realtime ne sert qu'à se trouver (BroadcastChannel entre deux fenêtres du même navigateur).
   - Si la liaison directe échoue, relais par Supabase, chiffré avec une clé que seuls les deux joueurs connaissent.
   - « dire » : tout arrive, dans l'ordre. « filer » : positions, une perte est sans importance.
   - Hôte disparu : les invités cherchent d'abord sous le même code, sinon le premier garde la partie ; l'ancien hôte, à son retour, redevient invité.
   Changer un message = VERSION + 1. */
const REF = 'hfoiofrgltzdyetoqpjc.supabase.co', CLE = 'sb_publishable_6nlzAAAG3LLLonztigio4g_0Q6dakQE';   // clé publique, la même que ludo-scores.js
const VERSION = 1, MAX = 3, SILENCE = 10000, ATTENTE = 7000, ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', GLACE = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
const alea = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => ABC[x % ABC.length]).join(''), MOI = alea(8);   // le même tant que la page est ouverte : l'hôte reconnaît celui qui revient
/* B : dit(texte, erreur), force() → avancement de la partie, arrive(A), part(A), recu(A, m) chez l'hôte ; entre(), invite(m), avantMoi() → invités numérotés avant moi, absent(), releve(), fini(texte), cede() chez l'invité ; panneau(), cache(dt) quand la page est cachée */
export const Net = { role: null, moi: 0, code: '', autres: new Map(), ms: 0 };
let B, salon = null, essai = null, dernier = 0, reveil = 0, eu = false, veille = null, horloge = null, retour = false, nRelais = 0;
/* ---------- se trouver ---------- */
function ouvrirSalon(code, recu, joint1) {
  const vus = new Set(), moi = alea(8), sujet = 'realtime:taverne-' + code; let ref = 0, ws = null, coeur = 0, joint = false, attente = [], ferme = false;
  const entrer = m => { if (!m || m.de === moi || (m.a && m.a !== moi) || vus.has(m.id)) return; if (vus.size > 400) vus.clear(); vus.add(m.id); recu(m); };
  const bc = window.BroadcastChannel ? new BroadcastChannel('taverne-' + code) : null; if (bc) bc.onmessage = e => entrer(e.data);
  const pousser = (topic, event, payload) => ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: topic === sujet ? '1' : null })), crier = m => pousser(sujet, 'broadcast', { type: 'broadcast', event: 'sig', payload: m });
  const brancher = () => {
    if (ferme) return; try { ws = new WebSocket(`wss://${REF}/realtime/v1/websocket?apikey=${CLE}&vsn=1.0.0`); } catch { S.panne = true; return; }
    ws.onopen = () => { ref = 0; pousser(sujet, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } }); clearInterval(coeur); coeur = setInterval(() => pousser('phoenix', 'heartbeat', {}), 25000); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.topic !== sujet) return; if (m.event === 'phx_reply' && m.ref === '1') { joint = m.payload.status === 'ok'; S.panne = !joint; if (joint) { attente.forEach(crier); attente = []; joint1?.(); } } else if (m.event === 'broadcast' && m.payload?.event === 'sig') entrer(m.payload.payload); };
    ws.onerror = () => { S.panne = true; }; const W = ws; ws.onclose = () => { if (ws !== W) return; joint = false; clearInterval(coeur); if (!ferme) setTimeout(() => { if (ws === W) brancher(); }, 3000); };
  };
  const S = { moi, panne: false, dire(m) { m = { ...m, de: moi, id: alea(8) }; if (bc) bc.postMessage(m); if (joint) crier(m); else if (attente.push(m) > 6) attente.shift(); }, revenir() { if (!ws || ws.readyState > 1) brancher(); }, fermer() { ferme = true; clearInterval(coeur); if (bc) bc.close(); if (ws) ws.close(); } };
  brancher(); return S;
}
const pret = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
const canaux = pc => [pc.createDataChannel('sur', { negotiated: true, id: 1 }), pc.createDataChannel('vite', { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 })];
const lien = (pc, sur, vite) => { const L = { pc, sur, vite, mort: false }; L.dire = m => { if (sur.readyState === 'open') sur.send(JSON.stringify(m)); }; L.filer = m => { if (vite.readyState === 'open' && vite.bufferedAmount < 60000) vite.send(JSON.stringify(m)); }; L.fermer = () => { L.mort = true; try { pc.close(); } catch { /* déjà fermé */ } }; return L; };
function ecouter(L, recu, perdu) { L.sur.onmessage = L.vite.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') recu(m); }; const fin = () => { if (L.mort || L.relais) return; if (L.secours && !L.ouvert) return L.secours(); L.fermer(); perdu(); }; L.sur.onclose = fin; L.pc.addEventListener('connectionstatechange', () => { if (L.pc.connectionState === 'failed') fin(); }); }
/* ---------- le relais : la même liaison, par un salon à deux ---------- */
const SUBTIL = window.crypto?.subtle, b64 = b => { b = new Uint8Array(b); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }, d64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), COURBE = { name: 'ECDH', namedCurve: 'P-256' };
let cles = null; const mesCles = () => cles ||= !SUBTIL ? Promise.resolve(null) : (async () => { const k = await SUBTIL.generateKey(COURBE, false, ['deriveKey']); return { prive: k.privateKey, public: b64(await SUBTIL.exportKey('raw', k.publicKey)) }; })().catch(() => null);
function relayer(L, sujet, k, recu, ouvert) {   // L garde le même objet : ceux qui s'en servent ne voient pas la différence
  if (L.relais || L.mort) return; L.relais = true; try { L.pc.close(); } catch { /* déjà fermé */ } nRelais++;
  const fiables = new Map(), avance = new Map(), cle = mesCles().then(async m => SUBTIL.deriveKey({ name: 'ECDH', public: await SUBTIL.importKey('raw', d64(k), COURBE, false, []) }, m.prive, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']));
  let vite = {}, nFile = 0, attendu = 1, nPaquet = 0, vu = 0, dernierEnvoi = 0, ouv = false, ferme = false, aller = Promise.resolve(), file = Promise.resolve();
  const C = ouvrirSalon(sujet, m => { if (m.t !== 'r' || typeof m.d !== 'string') return; file = file.then(async () => {
    if (ferme) return; let p; try { const o = d64(m.d); p = JSON.parse(new TextDecoder().decode(await SUBTIL.decrypt({ name: 'AES-GCM', iv: o.subarray(0, 12) }, await cle, o.subarray(12)))); } catch { return; }   // abîmé, ou pas pour nous
    if (ferme) return; if (!ouv) { ouv = true; ouvert(); } for (const n of fiables.keys()) if (n <= p.a) fiables.delete(n);
    for (const [n, x] of p.f) if (n >= attendu) avance.set(n, x); while (avance.has(attendu)) { const x = avance.get(attendu); avance.delete(attendu++); recu(x); if (ferme) return; } if (p.n <= vu) return; vu = p.n; for (const x of p.v) { recu(x); if (ferme) return; } }).catch(e => console.error(e)); });
  function envoyer(force) {   // Supabase gratuit : 100 messages par seconde, d'où un paquet groupé 8 fois par seconde, 5 à plusieurs
    const t = performance.now(); if (ferme || (!force && t - dernierEnvoi < (nRelais > 1 ? 200 : 120))) return; dernierEnvoi = t; const f = []; for (const [n, x] of fiables) { if (t - x.t < 600) continue; if (f.length > 20) break; x.t = t; f.push([n, x.m]); } const v = Object.values(vite); vite = {};
    const s = JSON.stringify({ n: ++nPaquet, a: attendu - 1, f, v }); aller = aller.then(async () => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await SUBTIL.encrypt({ name: 'AES-GCM', iv }, await cle, new TextEncoder().encode(s))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); C.dire({ t: 'r', d: b64(o) }); }).catch(() => {});
  }
  L.dire = m => { fiables.set(++nFile, { m, t: -1e9 }); envoyer(m.t === 'adieu' || m.t === 'renvoi'); }; L.filer = m => { vite[m.t] = m; envoyer(); };
  const T = setInterval(() => { if (!ouv || fiables.size || Object.keys(vite).length || performance.now() - dernierEnvoi > 1500) envoyer(); }, 130); L.fermer = () => { if (ferme) return; L.mort = ferme = true; nRelais--; clearInterval(T); aller.then(() => C.fermer()); };
}
/* ---------- héberger ---------- */
const prets = () => [...Net.autres.values()].filter(A => A.pret), par = id => [...Net.autres.values()].find(A => A.id === id);
const force = () => [prets().length, B.force(), MOI], plusFort = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return true; };   // deux hôtes sous le même code, après une coupure : le plus entouré, puis le plus avancé
const heberger = () => { quitter(); accueillir(alea(5)); };
function accueillir(code) {
  retour = false; Net.role = 'hote'; Net.moi = 0; Net.code = code; const enCours = new Set();
  salon = ouvrirSalon(code, async m => {
    if (m.t === 'offre') { if (!retour && !prets().length && Net.role === 'hote') { retour = true; if (!await revenir(m)) { retour = false; if (salon) setTimeout(chercherHote, 1000); } } return; }
    if (m.t === 'salut') {
      if (Array.isArray(m.h)) { if (retour) return; if (!plusFort(force(), m.h)) return void chercherHote(); }
      if (m.v !== VERSION) return salon.dire({ t: 'refus', a: m.de, r: 'Vos deux jeux n’ont pas la même version : rechargez la page.' }); if (enCours.has(m.de)) { const A = par(m.de); if (A && !A.pret && A.offre) salon.dire(A.offre); return; } salon.dire({ t: 'ici', a: m.de });
      for (const A of [...Net.autres.values()]) if (m.j && A.ident === m.j) { A.lien.fermer(); perdre(A, true); }   // il revient avant qu'on ait vu qu'il était parti
      const n = [1, 2, 3].slice(0, MAX).find(i => !Net.autres.has(i)); if (!n) return salon.dire({ t: 'refus', a: m.de, r: 'La taverne est complète.' });
      enCours.add(m.de); const pc = new RTCPeerConnection(GLACE), [sur, vite] = canaux(pc), L = lien(pc, sur, vite), A = { n, oubli: () => enCours.delete(m.de), id: m.de, ident: m.j, lien: L, pret: false, dernier: 0 }; Net.autres.set(n, A); const garde = setTimeout(() => { if (!A.pret) { L.fermer(); perdre(A); } }, 35000);
      A.pris = () => { if (A.pret) return; clearTimeout(garde); L.ouvert = A.pret = eu = true; A.dernier = performance.now(); L.dire({ t: 'toi', n }); B.panneau(); }; A.recu = x => { if (Net.autres.get(n) !== A) return; A.dernier = performance.now(); if (x.t === 'adieu') { L.fermer(); perdre(A); } else if (x.t === 'ping') L.filer({ t: 'pong', h: x.h }); else B.recu(A, x); };
      L.secours = () => {}; sur.onopen = A.pris; ecouter(L, A.recu, () => { clearTimeout(garde); perdre(A); });   // la liaison directe a raté : c'est l'invité qui demande le relais
      await pc.setLocalDescription(await pc.createOffer()); await pret(pc); if (!L.mort) { const K = await mesCles(); if (L.mort) return; A.offre = { t: 'offre', a: m.de, k: K?.public, sdp: pc.localDescription.sdp }; salon?.dire(A.offre); }
    } else { const A = par(m.de); if (!A) return; if (m.t === 'non') { A.lien.fermer(); perdre(A); } else if (m.t === 'relais') { if (!A.pret && typeof m.k === 'string') relayer(A.lien, `${Net.code}-${m.de}`, m.k, A.recu, A.pris); } else if (m.t === 'reponse' && A.lien.pc.signalingState === 'have-local-offer') A.lien.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => { A.lien.fermer(); perdre(A); }); }
  }, () => { if (eu) chercherHote(); }); veiller(); B.panneau();
}
function chercherHote() { let n = 0; const S0 = salon, f = () => { if (Net.role !== 'hote' || salon !== S0 || prets().length || retour || n++ > 7) return; salon.dire({ t: 'salut', v: VERSION, j: MOI, h: force() }); setTimeout(f, 1500); }; f(); }   // resté seul après une coupure : la partie a peut-être continué sans lui
const revenir = m => new Promise(ok => { const L = repondre(m, () => { if (Net.role !== 'hote' || prets().length) { salon?.dire({ t: 'non', a: m.de }); L.fermer(); return ok(false); } for (const A of Net.autres.values()) A.lien.fermer(); Net.autres.clear(); Net.role = 'invite'; B.cede(); entree(L); ok(true); }, () => { if (Net.hote === L) orphelin(); else ok(false); }); setTimeout(() => { if (Net.hote !== L) { L.fermer(); ok(false); } }, 25000); });
function perdre(A, revient) { if (Net.autres.get(A.n) !== A) return; Net.autres.delete(A.n); A.oubli?.(); B.part(A); B.panneau(); if (!revient && !prets().length) setTimeout(chercherHote, 800); }
const tous = m => { for (const A of Net.autres.values()) if (A.pret) A.lien.dire(m); }, filer = m => { for (const A of Net.autres.values()) if (A.pret) A.lien.filer(m); };
const renvoyer = n => { const A = Net.autres.get(n); if (!A) return; A.lien.dire({ t: 'renvoi' }); setTimeout(() => { A.lien.fermer(); perdre(A, true); }, 300); };
/* ---------- rejoindre ---------- */
function rejoindre(code) { quitter(); code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) return B.dit('Le code a 5 lettres ou chiffres.', true); Net.role = 'invite'; Net.code = code; B.dit('On cherche la taverne…'); chercher(25000, t => { quitter(); B.dit(t, true); }); B.panneau(); }
function repondre(m, ouvert, coupe) {
  const pc = new RTCPeerConnection(GLACE), [sur, vite] = canaux(pc), L = lien(pc, sur, vite), S0 = salon, recu = x => { if (Net.hote === L) recuInvite(x); }, ok = () => { if (L.ouvert) return; L.ouvert = true; ouvert(); }; sur.onopen = ok; ecouter(L, recu, coupe);
  if (m.k && SUBTIL) { let n = 0; L.secours = async () => { if (L.ouvert || L.mort || L.relais) return; const K = await mesCles(); if (!K || L.ouvert || L.mort || L.relais) return; B.dit('Liaison directe impossible, on passe par un relais…'); relayer(L, `${Net.code}-${S0.moi}`, m.k, recu, ok); const dem = () => { if (L.ouvert || L.mort || n++ > 6) return; S0.dire({ t: 'relais', a: m.de, k: K.public }); setTimeout(dem, 2000); }; dem(); }; setTimeout(() => L.secours(), ATTENTE); }
  (async () => { try { await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await pret(pc); if (!L.mort) S0.dire({ t: 'reponse', a: m.de, sdp: pc.localDescription.sdp }); } catch { if (!L.mort && !L.relais) { L.fermer(); coupe(); } } })(); return L;
}
function entree(L) { Net.autres.clear(); Net.hote = L; dernier = performance.now(); if (salon) { salon.fermer(); salon = null; } B.dit(''); veiller(); B.entre(); B.panneau(); }
function chercher(delai, rate) {   // cherche un hôte pendant « delai » ms, plus longtemps dès que quelqu'un a répondu
  const E = essai = { offre: false, fini: false }, finir = t => { if (E.fini) return; E.fini = true; clearInterval(E.s); clearTimeout(E.t); E.L?.fermer(); essai = null; const p = salon?.panne; if (salon) { salon.fermer(); salon = null; } rate(t || (E.offre ? 'La liaison n’a pas pu se faire. Vérifiez les deux connexions et réessayez.' : p ? 'Le service de mise en relation ne répond pas.' : 'Aucune taverne ouverte avec ce code.')); };
  salon?.fermer(); salon = ouvrirSalon(Net.code, m => { if (E.fini) return; if (m.t === 'refus') return finir(m.r); if (m.t === 'ici' && !E.vu) { E.vu = true; clearTimeout(E.t); E.t = setTimeout(finir, 28000); return; } if (m.t !== 'offre' || E.offre) return; E.offre = true; B.dit('Taverne trouvée, on se connecte…'); const L = E.L = repondre(m, () => { E.fini = true; clearInterval(E.s); clearTimeout(E.t); essai = null; entree(L); }, () => { if (!E.fini) return finir(); if (Net.hote === L) orphelin(); }); });
  const saluer = () => { if (!E.offre) salon?.dire({ t: 'salut', v: VERSION, j: MOI }); }; saluer(); E.s = setInterval(saluer, 2000); E.t = setTimeout(() => finir(), delai);
}
/* ---------- la relève : l'hôte a disparu ---------- */
function orphelin(adieu) { if (Net.role !== 'invite' || !Net.hote) return; Net.hote.fermer(); Net.hote = null; const avant = B.avantMoi(), prendre = () => { if (Net.role !== 'invite') return; if (!B.releve()) return B.fini('L’hôte est parti.'); Net.autres.clear(); eu = true; accueillir(Net.code); B.dit(''); }; if (adieu && !avant) return prendre(); B.absent(); chercher(3500 + avant * 7000, prendre); }
function recuInvite(m) { dernier = performance.now(); if (m.t === 'adieu') return orphelin(true); if (m.t === 'pong') { Net.ms = Math.round(performance.now() - m.h); return; } if (m.t === 'renvoi') return B.fini('L’hôte t’a retiré de la partie.'); if (m.t === 'toi') { Net.moi = Number(m.n) || 1; return; } B.invite(m); }
function veiller() {   // une fenêtre cachée ne dessine plus : un minuteur à part continue la partie, et guette les silences
  allumer(); if (horloge) return; try { horloge = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'], { type: 'text/javascript' }))); } catch { horloge = null; return; }
  let av = performance.now(), pouls = 0; horloge.onmessage = () => { const t = performance.now(), dt = (t - av) / 1000; av = t; if (Net.role && document.hidden) B.cache(Math.min(.5, dt)); if (dt > 3) reveil = t; if (t - pouls < 1000) return; pouls = t; const muet = d => t - Math.max(d, reveil) > SILENCE;   // réveil : cet appareil vient lui-même de dormir, le silence ne prouve rien
    if (Net.role === 'invite' && Net.hote) { Net.hote.filer({ t: 'ping', h: t }); if (muet(dernier)) orphelin(); } if (Net.role === 'hote') for (const A of prets()) if (muet(A.dernier)) { A.lien.fermer(); perdre(A); } };
}
async function allumer() { if (!Net.role || veille || document.hidden || !navigator.wakeLock) return; try { veille = await navigator.wakeLock.request('screen'); veille.onrelease = () => { veille = null; }; if (!Net.role) veille.release(); } catch { veille = null; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && Net.role) { allumer(); salon?.revenir(); } });
function quitter() { if (essai) { essai.fini = true; clearInterval(essai.s); clearTimeout(essai.t); essai.L?.fermer(); essai = null; } if (Net.hote) Net.hote.dire({ t: 'adieu' }); else if (Net.role === 'hote') tous({ t: 'adieu' }); eu = false; veille?.release(); if (salon) { salon.fermer(); salon = null; } const l = [...Net.autres.values()].map(A => A.lien).concat(Net.hote).filter(Boolean); l.forEach(L => { L.mort = true; }); setTimeout(() => l.forEach(L => L.fermer()), 150); Net.autres.clear(); Net.hote = null; Net.role = null; Net.moi = 0; Net.ms = 0; if (horloge) { horloge.terminate(); horloge = null; } B.dit(''); B.panneau(); }
addEventListener('pagehide', () => { if (Net.role) quitter(); });
Object.assign(Net, { brancher: b => { B = b; }, heberger, rejoindre, quitter, renvoyer, tous, filer, prets, relais: () => nRelais > 0 });
