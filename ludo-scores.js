/* =====================================================================
   Classements de la Ludothèque (Supabase), partagés par tous les jeux.
   - Le joueur rejoint le classement une fois : pseudo + code familial,
     vérifié auprès de Supabase, puis gardé dans ce navigateur.
   - Les records partent tout seuls ; hors connexion ils attendent dans
     une file et repartent au retour du réseau.
   - La clé ci-dessous est la clé PUBLIQUE du projet : elle est faite pour
     être visible. Sans le code familial, elle ne donne accès à rien
     (voir supabase/classements.sql).
   ===================================================================== */
(function () {
  "use strict";
  var URL = "https://hfoiofrgltzdyetoqpjc.supabase.co";
  var KEY = "sb_publishable_6nlzAAAG3LLLonztigio4g_0Q6dakQE";

  function get(k, d){ try { var v = localStorage.getItem("ludo." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v){ try { localStorage.setItem("ludo." + k, JSON.stringify(v)); } catch (e) {} }

  function uuid(){
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach(function (_, i){ b[i] = Math.random() * 256 | 0; });
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x){ return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  function player(){ var p = get("player", null); if (!p){ p = uuid(); set("player", p); } return p; }

  // appel d'une fonction Supabase ; la nouvelle clé « publishable » passe dans l'en-tête apikey
  function rpc(name, args){
    var go = function (withBearer){
      var h = {"Content-Type": "application/json", "apikey": KEY};
      if (withBearer) h.Authorization = "Bearer " + KEY;
      return fetch(URL + "/rest/v1/rpc/" + name, {method: "POST", headers: h, body: JSON.stringify(args)});
    };
    return go(false).then(function (r){ return r.status === 401 ? go(true) : r; }).then(function (r){
      return r.text().then(function (t){
        var data = null; try { data = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok){ var err = new Error((data && (data.message || data.hint)) || ("Erreur " + r.status)); err.status = r.status;
          // une fonction absente de Supabase (mise à jour SQL pas encore faite) : PGRST202
          err.code = /code familial/.test(t) ? "code" : (r.status === 404 || /PGRST202/.test(t)) ? "missing" : "http"; throw err; }
        return data;
      });
    });
  }

  function joined(){ return !!(get("pseudo", "") && get("code", "")); }
  function cleanPseudo(s){ return String(s || "").replace(/\s+/g, " ").trim().slice(0, 16); }

  // rejoindre : vérifie le code familial, puis publie les records déjà faits dans ce navigateur
  function join(pseudo, code){
    pseudo = cleanPseudo(pseudo); code = String(code || "").trim();
    if (!pseudo) return Promise.reject(new Error("Choisis un pseudo."));
    if (!code) return Promise.reject(new Error("Entre le code familial."));
    return rpc("ludo_check", {code: code}).then(function (ok){
      if (ok !== true) { var e = new Error("Ce code familial n'est pas le bon."); e.code = "code"; throw e; }
      return pseudoTaken(pseudo, code);
    }).then(function (taken){
      if (taken){ var e = new Error("Ce pseudo est déjà pris par quelqu'un d'autre de la famille : choisis-en un autre."); e.code = "pseudo"; throw e; }
      set("pseudo", pseudo); set("code", code); set("synced", SYNC); player();
      pushExisting(); flush();
      return true;
    });
  }
  function leave(){ set("code", ""); }

  // le même compte sur plusieurs navigateurs : le « code de compte » porte le numéro du joueur et son pseudo
  // (pas les sauvegardes, qui restent dans chaque navigateur). Qui a ce code peut jouer sous ce compte.
  function accountCode(){
    if (!joined()) return "";
    return "LUDOCOMPTE-" + btoa(unescape(encodeURIComponent(JSON.stringify({p: player(), n: get("pseudo", "")}))));
  }
  function readAccount(text){
    var raw = String(text || "").replace(/\s+/g, ""), at = raw.indexOf("LUDOCOMPTE-"), a = null;
    if (at >= 0) try { a = JSON.parse(decodeURIComponent(escape(atob(raw.slice(at + 11))))); } catch (e) {}
    if (!a || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(a.p) || !cleanPseudo(a.n)) return null;
    return {player: a.p.toLowerCase(), pseudo: cleanPseudo(a.n)};
  }
  // rejoindre avec un compte existant : vérifie le code familial, reprend le joueur, puis publie les records de ce navigateur
  // (le serveur garde le meilleur de chaque côté)
  function joinAccount(account, code){
    var a = readAccount(account); code = String(code || "").trim();
    if (!a){ var e = new Error("Ce code de compte est incomplet ou abîmé : il commence par LUDOCOMPTE-."); e.code = "account"; return Promise.reject(e); }
    if (!code) return Promise.reject(new Error("Entre le code familial."));
    return rpc("ludo_check", {code: code}).then(function (ok){
      if (ok !== true) { var e = new Error("Ce code familial n'est pas le bon."); e.code = "code"; throw e; }
      set("player", a.player); set("pseudo", a.pseudo); set("code", code); set("synced", SYNC);
      try { localStorage.removeItem("ludo.crowns"); } catch (e2) {}
      pushExisting(); flush();
      return a.pseudo;
    });
  }

  // un pseudo est-il déjà utilisé par un autre joueur ? On regarde les principaux classements
  // (sans rien changer à Supabase : un joueur qui n'a encore aucun score n'y apparaît pas)
  var PSEUDO_BOARDS = [["tetris", "best"], ["snake", "best"], ["asteroids", "best"], ["solitaire", "best"], ["injagility", "best"],
    ["parcours", "total"], ["duche", "best"], ["bannieres", "best"], ["boutique", "best"], ["jarls", "etoiles"], ["doggysaga", "etoiles"], ["capitaine", "etoiles"], ["romet", "tresors"], ["dragonsim", "distance"], ["motdor", "serie"], ["yams", "best"], ["lignee", "arbres"], ["picross", "dex"], ["demineur", "best:facile"], ["nurikabe", "best:5"], ["codesecret", "best:N"], ["demineur", "prairie"], ["queens", "best:5"], ["queens", "best:6"], ["queens", "best:7"], ["touchecoule", "best:classic:normal"], ["amiral", "best:normal"], ["escadrille", "best:normal"], ["club", "rep"], ["orbite", "etoiles"], ["lunerover", "etoiles"], ["magasinier", "etoiles"], ["tankarena", "best"], ["tankarena", "survie"], ["cieldeguerre", "vagues"], ["cieldeguerre", "etoiles"], ["pontstellaire", "ciels"], ["sudoku", "grilles"], ["calculator", "serie:2:mix"], ["alunissage", "best"], ["nebula", "best"], ["nebula", "victoires"], ["empilage", "best"], ["odyssee", "etoiles"], ["ecrase", "sansfin"], ["pianohero", "etoiles"]];
  function pseudoTaken(pseudo, code){
    var me = player(), want = pseudo.toLowerCase();
    return Promise.all(PSEUDO_BOARDS.map(function (gb){
      return rpc("ludo_board", {code: code, p_game: gb[0], p_board: gb[1], p_player: me, p_limit: 100}).catch(function (){ return []; });
    })).then(function (lists){
      return lists.some(function (rows){ return (rows || []).some(function (r){ return !r.me && String(r.pseudo).toLowerCase() === want; }); });
    }, function (){ return false; });
  }

  // records déjà présents dans ce navigateur, envoyés au moment de rejoindre
  var existing = [];
  function registerExisting(fn){ existing.push(fn); }
  function pushExisting(){ existing.forEach(function (fn){ try { (fn() || []).forEach(function (s){ queue(s); }); } catch (e) {} }); }

  // file d'attente : un score n'est jamais perdu, même hors connexion
  function queue(s){
    var q = get("queue", []).filter(function (x){ return !(x.game === s.game && x.board === s.board); });
    var prev = get("queue", []).find(function (x){ return x.game === s.game && x.board === s.board; });
    if (prev) s.value = s.low ? Math.min(prev.value, s.value) : Math.max(prev.value, s.value);
    q.push(s); set("queue", q.slice(-1000));   // assez pour tous les records d'un coup (207 Pokémon…)
  }
  function unqueue(s){ set("queue", get("queue", []).filter(function (x){ return !(x.game === s.game && x.board === s.board && x.value === s.value); })); }
  // envoi de la file, un score après l'autre : un score refusé par le serveur est jeté,
  // une coupure réseau (ou un code familial changé) arrête l'envoi jusqu'à la prochaine fois
  var flushing = null;
  function flush(){
    if (!joined() || flushing) return flushing || Promise.resolve();
    var q = get("queue", []); if (!q.length) return Promise.resolve();
    var sent = 0;
    flushing = q.reduce(function (p, s){
      return p.then(function (){ return send(s).then(function (){ unqueue(s); sent++; }, function (err){
        if (err && err.status >= 400 && err.status < 500 && err.code !== "code"){ unqueue(s); return; }
        if (err && err.code === "code") leave();
        throw err;
      }); });
    }, Promise.resolve()).catch(function (){}).then(function (){
      flushing = null;
      // des scores arrivés pendant l'envoi : on repart pour un tour
      if (sent && joined() && get("queue", []).length) return flush();
    });
    return flushing;
  }
  function send(s){
    return rpc("ludo_submit", {code: get("code", ""), p_player: player(), p_pseudo: get("pseudo", ""), p_game: s.game, p_board: s.board, p_value: s.value, p_low: !!s.low})
      .then(function (rows){ return rows && rows[0] ? {best: rows[0].best, rank: Number(rows[0].rank), total: Number(rows[0].total)} : null; });
  }

  // publier : renvoie la place du joueur, ou null (pas inscrit, ou hors connexion : le score attend dans la file)
  function submit(game, board, value, low){
    var s = {game: game, board: board, value: Number(value), low: !!low};
    if (!(s.value >= 0) || !isFinite(s.value)) return Promise.resolve(null);
    if (!joined()) return Promise.resolve(null);
    return send(s).then(function (res){ flush(); return res; }, function (err){
      if (err && err.status >= 400 && err.status < 500 && err.code !== "code") return null;   // refusé par le serveur
      queue(s);                                                    // hors connexion : il partira plus tard
      if (err && err.code === "code") leave();                     // le code a changé : il faudra le retaper
      return null;
    });
  }
  // le meilleur de chaque classement d'un jeu, en un appel (fonction ajoutée par classements-2.sql)
  function bests(game){
    if (!joined()) return Promise.resolve(null);
    return rpc("ludo_bests", {code: get("code", ""), p_game: game, p_player: player()})
      .catch(function (err){ if (err && err.code === "code") leave(); throw err; });
  }
  function board(game, b, limit){
    if (!joined()) return Promise.resolve(null);
    return rpc("ludo_board", {code: get("code", ""), p_game: game, p_board: b, p_player: player(), p_limit: limit || 20})
      .catch(function (err){ if (err && err.code === "code") leave(); throw err; });
  }

  // records déjà faits sur ce navigateur, envoyés en rejoignant le classement
  function readKey(k, d){ try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  var HINT_PENALTY = 30000;   // Picross : 30 s de pénalité par indice
  registerExisting(function (){
    var out = [], hi = function (game, board, v){ v = Number(v); if (v > 0) out.push({game: game, board: board, value: v, low: false}); },
        lo = function (game, board, v){ v = Number(v); if (v > 0) out.push({game: game, board: board, value: v, low: true}); };
    hi("tetris", "best", readKey("tetris16.best", 0));
    hi("snake", "best", readKey("snakeBestScore", 0));
    hi("asteroids", "best", readKey("asteroids16.best", 0));
    hi("tankarena", "best", readKey("tankarena.best", 0));
    var ec = readKey("ecrase.v1", {}) || {}; hi("ecrase", "sansfin", ec.sansfin || 0);
    Object.keys(ec.jour || {}).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("ecrase", "daily:" + k, ec.jour[k]); });
    hi("tankarena", "survie", (readKey("tankarena.survie", {}) || {}).vague || 0);
    hi("cieldeguerre", "vagues", (readKey("cieldeguerre.record", {}) || {}).score || 0);
    hi("cieldeguerre", "etoiles", Object.values(readKey("cieldeguerre.missions", {}) || {}).reduce(function (t, m){ return t + ((m && Number(m.e)) || 0); }, 0));
    hi("solitaire", "best", readKey("solitaire16.best", 0));
    hi("injagility", "best", readKey("injagility.best", 0));
    var q = readKey("queens16.best", {}) || {}; Object.keys(q).forEach(function (n){ if (/^[5-9]$/.test(n)) lo("queens", "best:" + n, q[n]); });
    var dm = readKey("demineur.best", {}) || {}; ["facile", "moyen", "difficile"].forEach(function (k){ lo("demineur", "best:" + k, dm[k]); });
    var dj = readKey("demineur.jour", {}) || {}; Object.keys(dj).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("demineur", "daily:" + k, dj[k]); });
    hi("demineur", "prairie", (readKey("demineur.prairie", {}) || {}).score || 0);
    var nuB = readKey("nurikabe.best", {}) || {}; [4, 5, 7, 9].forEach(function (n){ lo("nurikabe", "best:" + n, nuB[n]); });
    var nuJ = readKey("nurikabe.jour", {}) || {}; Object.keys(nuJ).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("nurikabe", "daily:" + k, nuJ[k]); });
    var phE = readKey("musique.hero", {}) || {}, phN = 0; Object.keys(phE).forEach(function (k){ phN += Number(phE[k]) || 0; }); hi("pianohero", "etoiles", phN);
    var phJ = readKey("musique.hero.jour", {}) || {}; Object.keys(phJ).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("pianohero", "daily:" + k, phJ[k]); });
    var csB = readKey("codesecret.best", {}) || {}; ["N", "D"].forEach(function (n){ lo("codesecret", "best:" + n, csB[n]); });
    var csJ = readKey("codesecret.jour", {}) || {}; Object.keys(csJ).forEach(function (k){ if (/^[ND]\d{8}$/.test(k)) lo("codesecret", "daily" + k.charAt(0) + ":" + k.slice(1), csJ[k]); });
    var qd = readKey("queens16.daily", {}) || {}; Object.keys(qd).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("queens", "daily:" + k, qd[k]); });
    var d = readKey("lignee.daily", {}) || {};
    Object.keys(d).forEach(function (code){ if (/^[CR]2-J[0-9A-Z]+$/.test(code)) lo("lignee", "daily:" + code, d[code]); });
    var ls = readKey("lignee.stats", {}) || {}, trees = 0;
    Object.keys(ls).forEach(function (k){ var s = ls[k] || {}; trees += Number(s.n) || 0; if (/^[CR][1-4]$/.test(k)) lo("lignee", "best:" + k, s.best); });
    hi("lignee", "arbres", trees);
    var pc = readKey("injagility.parcours", {}) || {}, best = pc.best || {}, total = 0;
    Object.keys(best).forEach(function (n){ if (/^\d{1,3}$/.test(n)){ hi("parcours", "lvl:" + n, best[n]); total += Number(best[n]) || 0; } });
    hi("parcours", "total", total);
    var cap = readKey("picrossdex.captured", {}) || {}, ids = Object.keys(cap).filter(function (id){ return cap[id] && !cap[id].test && !cap[id].side; });
    ids.forEach(function (id){ var c = cap[id]; if (c.time > 0 && /^[a-z0-9_-]{1,36}$/.test(id)) lo("picross", "t:" + id, c.time + HINT_PENALTY * (c.hints || 0)); });
    hi("picross", "dex", ids.filter(function (id){ return id !== "pokeball"; }).length);
    var tc = readKey("touchecoule.best", {}) || {};
    Object.keys(tc).forEach(function (k){ if (/^(classic|arsenal):(easy|normal|hard)$/.test(k)) lo("touchecoule", "best:" + k, tc[k]); });
    var am = readKey("amiral.best", {}) || {};
    Object.keys(am).forEach(function (k){ if (/^(easy|normal|hard)$/.test(k)) lo("amiral", "best:" + k, am[k]); });
    var amd = readKey("amiral.daily", {}) || {};
    Object.keys(amd).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("amiral", "daily:" + k, amd[k]); });
    var es = readKey("escadrille.best", {}) || {};
    Object.keys(es).forEach(function (k){ if (/^(easy|normal|hard)$/.test(k)) lo("escadrille", "best:" + k, es[k]); });
    var ob = readKey("orbite.stars", {}) || {}, stars = 0;
    Object.keys(ob).forEach(function (k){ if (/^\d{1,2}$/.test(k)) stars += Math.min(3, Number(ob[k]) || 0); });
    hi("orbite", "etoiles", stars);
    var lr = readKey("lunerover.stars", {}) || {}, lrs = 0;
    Object.keys(lr).forEach(function (k){ if (/^\d{1,2}$/.test(k)) lrs += Math.min(3, Number(lr[k]) || 0); });
    hi("lunerover", "etoiles", lrs);
    hi("alunissage", "best", readKey("alunissage.best", 0));
    var ad = readKey("alunissage.daily", {}) || {};
    Object.keys(ad).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("alunissage", "daily:" + k, ad[k]); });
    hi("yams", "best", readKey("yams.best", 0));
    hi("empilage", "best", readKey("empilage.best", 0));
    var ed = readKey("empilage.daily", {}) || {};
    Object.keys(ed).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("empilage", "daily:" + k, ed[k]); });
    var os = readKey("odyssee.stars", {}) || {}, oss = 0;
    Object.keys(os).forEach(function (k){ if (/^\d{1,2}-[1-3]$/.test(k)) oss += Math.min(3, Number(os[k]) || 0); });
    hi("odyssee", "etoiles", oss);
    var od = readKey("odyssee.daily", {}) || {};
    Object.keys(od).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("odyssee", "daily:" + k, od[k]); });
    var mos = readKey("motdor.stats", {}) || {}; hi("motdor", "serie", Number(mos.record) || 0);
    var mod = readKey("motdor.daily", {}) || {};
    Object.keys(mod).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("motdor", "daily:" + k, mod[k]); });
    var jc = (readKey("jarls.campagne", {}) || {}).etoiles || {}, jcs = 0;
    Object.keys(jc).forEach(function (k){ jcs += Math.min(3, Number(jc[k]) || 0); });
    hi("jarls", "etoiles", jcs);
    var jd = readKey("jarls.daily", {}) || {};
    Object.keys(jd).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("jarls", "daily:" + k, jd[k]); });
    hi("duche", "best", readKey("duche.best", 0));
    hi("bannieres", "best", readKey("bannieres.best", 0));
    hi("boutique", "best", readKey("boutique.best", 0));
    var dud = readKey("duche.daily", {}) || {};
    Object.keys(dud).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("duche", "daily:" + k, dud[k]); });
    var dgp = (readKey("doggysaga.progres", {}) || {}).etoiles || {}, dgs = 0;
    Object.keys(dgp).forEach(function (k){ dgs += +dgp[k] || 0; });
    hi("doggysaga", "etoiles", dgs);
    var dgd = readKey("doggysaga.daily", {}) || {};
    Object.keys(dgd).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("doggysaga", "daily:" + k, dgd[k]); });
    var cn = readKey("capitaine.niveaux", {}) || {}, cns = 0;
    Object.keys(cn).forEach(function (k){ if (/^\d{1,2}$/.test(k) && cn[k]) cns += Math.min(3, Number(cn[k].etoiles) || 0); });
    hi("capitaine", "etoiles", cns);
    var cpd = readKey("capitaine.daily", {}) || {};
    Object.keys(cpd).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("capitaine", "daily:" + k, cpd[k]); });
    var mn = readKey("magasinier.niveaux", {}) || {}, mns = 0;
    Object.keys(mn).forEach(function (k){ if (/^\d{1,2}$/.test(k) && mn[k]) mns += Math.min(3, Number(mn[k].etoiles) || 0); });
    hi("magasinier", "etoiles", mns);
    var md = readKey("magasinier.daily", {}) || {};
    Object.keys(md).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("magasinier", "daily:" + k, md[k]); });
    var rm = readKey("romet.machines", {}) || {}, rmt = 0, rmb = 0;
    Object.keys(rm).forEach(function (k){ var v = rm[k]; if (!v || typeof v !== "object") return;
      if (Array.isArray(v.t)) rmt += v.t.filter(Boolean).length; rmb = Math.max(rmb, Number(v.butin) || 0); });
    hi("romet", "tresors", rmt); hi("romet", "butin", rmb);
    var dss = readKey("dragonsim.sauvegarde", {}) || {}; hi("dragonsim", "distance", Number((dss.records || {}).distance) || 0);
    hi("nebula", "best", readKey("nebula.best", 0));
    var nm = readKey("nebula.meta", {}) || {}; hi("nebula", "victoires", Number(nm.wins) || 0);
    var nd = readKey("nebula.daily", {}) || {};
    Object.keys(nd).forEach(function (k){ if (/^\d{8}$/.test(k)) hi("nebula", "daily:" + k, nd[k]); });
    var pb = readKey("pontstellaire.best", {}) || {}, pd = readKey("pontstellaire.daily", {}) || {};
    Object.keys(pb).forEach(function (k){ if (/^(7|9|11)$/.test(k)) lo("pontstellaire", "best:" + k, pb[k]); });
    Object.keys(pd).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("pontstellaire", "daily:" + k, pd[k]); });
    hi("pontstellaire", "ciels", readKey("pontstellaire.wins", 0));
    var sb = readKey("sudoku.best", {}) || {}, sd = readKey("sudoku.daily", {}) || {};
    Object.keys(sb).forEach(function (k){ if (/^(4|6|9-[123])$/.test(k)) lo("sudoku", "best:" + k, sb[k]); });
    Object.keys(sd).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("sudoku", "daily:" + k, sd[k]); });
    hi("sudoku", "grilles", readKey("sudoku.wins", 0));
    var cb = readKey("calculator.best", {}) || {}, cd = readKey("calculator.daily", {}) || {};
    Object.keys(cb).forEach(function (k){ var m = /^(serie|chrono):[1-5]:(add|sub|mul|div|mix)$/.exec(k); if (m) (m[1] === "serie" ? lo : hi)("calculator", k, cb[k]); });
    Object.keys(cd).forEach(function (k){ if (/^\d{8}$/.test(k)) lo("calculator", "daily:" + k, cd[k]); });
    var cs = readKey("club.save", null);
    if (cs && typeof cs === "object"){ hi("club", "rep", cs.bestRep || cs.rep || 0); if (cs.champion > 0) lo("club", "champion", cs.champion); }
    return out;
  });

  window.addEventListener("online", function (){ flush(); });
  // les joueurs déjà inscrits envoient une fois leurs records des jeux ajoutés depuis (version 6 : avec Nebula)
  var SYNC = 33;
  setTimeout(function (){
    if (joined() && get("synced", 1) < SYNC){ pushExisting(); set("synced", SYNC); }
    flush();
  }, 1500);

  // après un import de sauvegarde : renvoyer tous les records (le serveur garde le meilleur)
  function resync(){ if (!joined()) return Promise.resolve(); pushExisting(); return flush(); }
  window.LudoScores = {resync: resync, joined: joined, join: join, leave: leave, accountCode: accountCode, readAccount: readAccount, joinAccount: joinAccount, submit: submit, board: board, bests: bests, flush: flush, registerExisting: registerExisting, HINT_PENALTY: HINT_PENALTY,
    pseudo: function (){ return get("pseudo", ""); }, pending: function (){ return get("queue", []).length; },
    rankText: function (r){ return r ? (r.rank === 1 ? "1er" : r.rank + "e") + " sur " + r.total : ""; }};
})();
