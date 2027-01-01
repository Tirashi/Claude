// L'arc : le corps suit les mouvements de KayKit (Arc_Attente, Arc_Tir) ; les deux bras sont recalculés ici pour que la main gauche tienne la poignée
// et que la droite suive la corde, quelle que soit la taille du personnage. Tout est calculé dans le repère du personnage.
import * as T from 'three';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), ls = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const base = (x, y, z) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
// repère de l'arc : x à gauche, y vers le haut, z vers la cible ; direction f, haut approché u
const oriente = (f, u) => { const z = f.clone().normalize(), x = u.clone().cross(z).normalize(); return base(x, z.clone().cross(x), z); };
const LACHE = 1.92, INCL = .30;   // instant du tir dans Arc_Tir (kaykit.py) ; inclinaison de l'arc dans la main
const G0 = base(V(-Math.sin(INCL), Math.cos(INCL), 0), V(0, 0, 1), V(Math.cos(INCL), Math.sin(INCL), 0)).invert();   // l'arc dans la main gauche, bras en croix
const GP = base(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)).invert();   // la même, main dans l'axe de la flèche
const D0 = base(V(0, -1, 0), V(0, 0, 1), V(-1, 0, 0)).invert();   // main droite, bras en croix : paume, pouce, doigts -> x, y, z de l'arc
// coude : à portée de S, du côté de E ou vers « cote »
const coude = (S, E, W, a, b, cote, pc) => {
  const v = W.clone().sub(S), d = Math.min(a + b - .0004, Math.max(Math.abs(a - b) + .02, v.length())); v.normalize();
    const e = E.clone().sub(S), n = e.clone().addScaledVector(v, -e.dot(v)); if (cote) { n.normalize(); const c = cote.clone().addScaledVector(v, -cote.dot(v)).normalize(); n.multiplyScalar(1 - pc).addScaledVector(c, pc * 1.02); } if (n.lengthSq() < 1e-5) n.set(0, -1, 0).addScaledVector(v, v.y); n.normalize();
    const x = (a * a - b * b + d * d) / 2 / d, E2 = S.clone().addScaledVector(v, x).addScaledVector(n, Math.sqrt(Math.max(0, a * a - x * x))), P2 = S.clone().addScaledVector(v, d);
  return { E2, P2 };
};
export class Arc {
  constructor(a, g, s, repos, loin) {   // loin : même objet, maillage allégé
    this.a = a; this.s = s; let src, ex; g.scene.traverse(o => { if (o.isSkinnedMesh) src = o; ex ??= o.userData.arc; }); this.ex = ex; this.p = ex.pose[s]; this.repos = repos;
    const noms = { hand_l: 'arc', hand_r: 'fleche', pelvis: 'carquois', foot_l: 'haut', foot_r: 'bas', Head: 'corde' }, [H, B] = ex.repos.map(q => V(...q)), C = V(0, 0, H.z), inv = { haut: H, bas: B, corde: C };
    this.o = {}; const os = src.skeleton.bones.map(b => { const o = new T.Bone(), n = noms[b.name]; if (n) this.o[n] = o; a.m.add(o); return o; });
    this.sq = new T.Skeleton(os, src.skeleton.bones.map(b => { const d = inv[noms[b.name]]; return d ? new T.Matrix4().makeTranslation(-d.x, -d.y, -d.z) : new T.Matrix4(); }));
    let geo = src.geometry; loin?.scene?.traverse(o => { if (o.isSkinnedMesh) geo = o.geometry; }); this.me = new T.SkinnedMesh(geo, src.material); this.me.morphTargetInfluences = [0]; this.me.morphTargetDictionary = { tire: 0 }; this.me.frustumCulled = false; this.me.castShadow = this.me.receiveShadow = true; a.m.add(this.me); this.me.bind(this.sq, new T.Matrix4());
    this.H = H; this.B = B; this.H1 = V(...ex.plie[0]); this.B1 = V(...ex.plie[1]); this.b0 = -H.z;
    this.os = {}; this.rep = {}; for (const n of ['pelvis', 'Head', 'spine_03', ...['upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball'].flatMap(k => [k + '_l', k + '_r'])]) { const i = a.sq.bones.findIndex(b => b.name === n), m = a.sq.boneInverses[i].clone().invert(), p = V(), q = Q(); m.decompose(p, q, V()); this.os[n] = a.sq.bones[i]; this.rep[n] = { p, q }; }
    this.doigts(false);
  }
  doigts(corde) { if (this.cr === corde) return; this.cr = corde; for (const k in this.p.doigts) { const o = this.a.m.getObjectByName(k); o.quaternion.fromArray(k.endsWith('_l') || corde ? this.p.doigts[k] : this.repos[k]); } }
  pos(n) { return V().setFromMatrixPosition(this.os[n].matrixWorld).applyMatrix4(this.inv); }
  rot(o) { return o.getWorldQuaternion(Q()).premultiply(this.iq); }
  ecart(n) { return this.rot(this.os[n]).multiply(this.rep[n].q.clone().invert()); }   // rotation depuis la pose bras en croix
  // bras ou jambe à deux os : poignet en W, main tournée de D ; le coude garde le côté que lui donne le mouvement, ou va vers « cote » (part pc)
  bras(c, W, D, [nu, nl, nh] = ['upperarm_', 'lowerarm_', 'hand_'], part = .6, cote = null, pc = 0) {
    const [u, l, h] = [nu, nl, nh].map(k => this.os[k + c]), S = this.pos(nu + c), E = this.pos(nl + c), P = this.pos(nh + c), a = S.distanceTo(E), b = E.distanceTo(P);
    const e = E.clone().sub(S), { E2, P2 } = coude(S, E, W, a, b, cote, pc);
    const qu = Q().setFromUnitVectors(e.normalize(), E2.clone().sub(S).normalize()).multiply(this.rot(u)), ql0 = Q().setFromUnitVectors(P.clone().sub(E).normalize(), E2.clone().sub(E2).add(P2).sub(E2).normalize()).multiply(this.rot(l)), qh = D.clone().multiply(this.rep[nh + c].q);
    // l'avant-bras prend une partie de la torsion de la main
    const ax = P2.clone().sub(E2).normalize(), rl = ql0.clone().multiply(this.rep[nl + c].q.clone().invert()), r = D.clone().multiply(rl.invert()), k = r.x * ax.x + r.y * ax.y + r.z * ax.z; let an = 2 * Math.atan2(k, r.w); if (an > Math.PI) an -= 2 * Math.PI; if (an < -Math.PI) an += 2 * Math.PI; this.torsion = an; const ql = Q().setFromAxisAngle(ax, an * part).multiply(ql0);
    u.quaternion.copy(this.rot(u.parent).invert().multiply(qu)); l.quaternion.copy(qu.clone().invert().multiply(ql)); h.quaternion.copy(ql.clone().invert().multiply(qh)); return P2;
  }
  // main dans le prolongement de l'avant-bras : elle pivote librement autour du manche (ou de la corde), et penche d'au plus « lim » par rapport à lui
  droit(c, G, D, off, M0, cote, pc, lim) {
    const S = this.pos('upperarm_' + c), E = this.pos('lowerarm_' + c), a = S.distanceTo(E), b = E.distanceTo(this.pos('hand_' + c)), R = D.clone().multiply(M0.clone().invert()), iR = R.clone().invert(); let r = D.clone();
    for (let i = 0; i < 6; i++) { const { E2, P2 } = coude(S, E, G.clone().sub(off.clone().applyQuaternion(r)), a, b, cote, pc), d = P2.sub(E2).normalize().applyQuaternion(iR), y = Math.max(-1.25, Math.min(1.25, Math.atan2(d.x, d.z))), h = Math.max(-lim, Math.min(lim, Math.asin(d.y)));
      r = R.clone().multiply(Q().setFromEuler(new T.Euler(-h, y, 0, 'YXZ'))).multiply(M0); }
    return r;
  }
  // pieds posés : le mouvement d'origine, fait pour des jambes courtes, laisse le pied arrière en l'air : semelles à plat, chacune dans sa direction
  pieds() {
    const C = ['l', 'r'], F = C.map(c => this.pos('foot_' + c)), D = C.map(c => { const z = V(0, 0, 1).applyQuaternion(this.ecart('foot_' + c)); return Q().setFromAxisAngle(V(0, 1, 0), Math.atan2(z.x, z.z)); });
    const k = C.map((c, i) => Math.min(F[i].y - this.rep['foot_' + c].p.y, this.pos('ball_' + c).y - this.rep['ball_' + c].p.y)), P = this.pos('pelvis'), b = this.os.pelvis; F.forEach((f, i) => f.y = this.rep['foot_' + C[i]].p.y); let bas = Math.min(...k);
    C.forEach((c, i) => { const H = this.pos('thigh_' + c), K = this.pos('calf_' + c), L = (H.distanceTo(K) + K.distanceTo(this.pos('foot_' + c))) * .992, h2 = (H.x - F[i].x) ** 2 + (H.z - F[i].z) ** 2; bas = Math.max(bas, H.y - F[i].y - Math.sqrt(Math.max(0, L * L - h2))); });   // bassin assez bas pour que les deux semelles touchent
    P.y -= bas; b.position.copy(b.parent.worldToLocal(P.applyMatrix4(this.a.m.matrixWorld))); b.updateWorldMatrix(false, true);
    C.forEach((c, i) => { this.bras(c, F[i], D[i], ['thigh_', 'calf_', 'foot_'], 0); this.os['ball_' + c].quaternion.copy(this.rep['foot_' + c].q).invert().multiply(this.rep['ball_' + c].q); }); this.a.m.updateMatrixWorld(true);
  }
  // buste de profil pour viser ; la tête continue de regarder la cible
  profil(k) { const s = this.os.spine_03, h = this.os.Head, qh = this.rot(h), q = this.rot(s).premultiply(Q().setFromAxisAngle(V(0, 1, 0), -k)); s.quaternion.copy(this.rot(s.parent).invert().multiply(q)); s.updateWorldMatrix(false, true); h.quaternion.copy(this.rot(h.parent).invert().multiply(qh)); s.updateWorldMatrix(false, true); }
  maj(nom, t) {
    const { a, o, p, b0 } = this, m = a.m; m.updateMatrixWorld(true); this.inv = m.matrixWorld.clone().invert(); this.iq = m.getWorldQuaternion(Q()).invert(); const met = (k, P, q) => { o[k].position.copy(P); if (q) o[k].quaternion.copy(q); };
    if (nom.startsWith('Arc')) { this.pieds(); if (nom === 'Arc_Tir') this.profil(.34 * ls(.35, 1.0, t) * (1 - ls(LACHE + .3, LACHE + 1.0, t))); }
    // carquois à la ceinture, à droite
    const ep = this.ecart('pelvis'), f_ = this.s === 'f', qm = V(f_ ? -.200 : -.235, f_ ? .075 : .055, -.055).applyQuaternion(ep).add(this.pos('pelvis')), haut = V(.20, .86, .40).normalize(), qc = oriente(V(0, -.42, .9), haut).premultiply(ep); haut.set(0, 1, 0).applyQuaternion(qc); met('carquois', qm, qc);
    const man = V(...p.manche), cro = V(-p.crochet[0], p.crochet[1], p.crochet[2]); let G, B, tire = b0, plie = 0;
    if (!nom.startsWith('Arc')) {   // marche, repos : l'arc est juste tenu
      this.doigts(false); const D = this.ecart('hand_l'); G = man.applyQuaternion(D).add(this.pos('hand_l')); B = D.multiply(G0.clone().invert()); o.fleche.scale.setScalar(0);
    } else {
      this.doigts(true); const tir = nom === 'Arc_Tir', lev = tir ? ls(.35, 1.1, t) * (1 - ls(LACHE + .42, LACHE + 1.05, t)) : 0, tau = tir ? t - LACHE : -1, ty = .045;
      const SL = this.pos('upperarm_l'), LB = SL.distanceTo(this.pos('lowerarm_l')) + this.pos('lowerarm_l').distanceTo(this.pos('hand_l')), ancre = this.pos('Head').add(f_ ? V(-.052, -.034, .062) : V(-.060, .006, .066));
      const Bv = oriente(V(0, 0, 1), V(-.16, 1, 0)), Bp = oriente(V(.10, -.50, .86), V(-.75, .8, .3));
      // allonge : le bras gauche presque tendu quand la corde touche la joue
      const X = ancre.clone().add(V(0, -ty, 0).applyQuaternion(Bv)).sub(SL), R = Math.hypot(LB * .998 + man.x, man.y), al = Math.min(.78, -X.z + Math.sqrt(Math.max(.01, R * R - X.x * X.x - X.y * X.y))), Gv = ancre.clone().add(V(0, -ty, al).applyQuaternion(Bv)), Gp = SL.clone().add(V(-.10, -.36, .40).multiplyScalar(LB / .55));
      B = Bp.clone().slerp(Bv, lev); G = Gp.lerp(Gv, lev); const cl = V(.55, -.85, -.1), DL = this.droit('l', G, B.clone().multiply(GP), man, GP, cl, 1, .24 + .16 * (1 - lev)), W = this.bras('l', G.clone().sub(man.clone().applyQuaternion(DL)), DL, undefined, .6, cl, 1); G = W.add(man.clone().applyQuaternion(DL));
      const ten = tir && tau < 0 ? ls(.55, 1.45, t) : 0; tire = b0 + (al - b0) * ten; plie = (tire - b0) / (.641 - b0); if (tau >= 0) { plie = .16 * Math.exp(-9 * tau) * Math.cos(62 * tau); tire = b0 + plie * .47; }
      const N = V(0, ty, -tire).applyQuaternion(B).add(G), DN = B.clone().multiply(D0), dirF = oriente(V(.014, .006, .0).applyQuaternion(B).add(G).add(V(0, ty, 0).applyQuaternion(B)).sub(N), V(0, 1, 0).applyQuaternion(B)); let M = N.clone(), DR = DN.clone(), F = dirF.clone(), vue = 1;
      if (tau >= 0 && tau < 1.38) {   // la main file en arrière, prend une flèche au carquois et la remet sur la corde
        const A1 = ancre.clone().add(V(-.15, -.01, -.12)), A2 = qm.clone().addScaledVector(haut, .115), A3 = qm.clone().addScaledVector(haut, .40).add(V(-.09, 0, .15)), DQ = oriente(haut.clone().negate(), V(0, 0, 1)).multiply(D0);
        if (tau < .13) M.copy(ancre).lerp(A1, Math.sin(tau / .13 * Math.PI / 2)); else if (tau < .62) { const u = ls(.13, .62, tau); M.copy(A1).lerp(A2, u).add(V(-.10 * Math.sin(Math.PI * u), 0, 0)); DR.slerp(DQ, u); }
        else { const u = ls(.66, 1.38, tau), w = 1 - u; M.copy(A2).multiplyScalar(w * w).addScaledVector(A3, 2 * u * w).addScaledVector(N, u * u); DR.copy(DQ).slerp(DN, ls(.80, 1.34, tau)); F = oriente(haut.clone().negate(), V(0, 0, 1)).slerp(dirF, ls(.84, 1.36, tau)); }
        if (tau < .62) { vue = tau < .5 ? 1 : 0; F.copy(oriente(V(0, 0, 1), V(0, 1, 0))); } }
      const cr = V(-.75, -.1, -.66), pr = tau > 0 ? 1 - ls(1.15, 1.6, tau) : tir ? ls(.35, 1.1, t) : 0; DR.copy(this.droit('r', M, DR, cro, D0, cr, pr, tau < 0 || tau > 1.38 ? .30 : .30 + 1.1 * ls(0, .2, tau) * (1 - ls(1.1, 1.38, tau))));
      const WR = this.bras('r', M.clone().sub(cro.clone().applyQuaternion(DR)), DR, undefined, .6, cr, pr), MR = WR.add(cro.applyQuaternion(DR)); let NF = tau >= .62 && tau < 1.38 ? MR : N.clone(); if ((tau < 0 || tau >= 1.38) && MR.distanceTo(N) > .001) { N.copy(MR); NF = N.clone(); plie = Math.min(1.1, Math.max(0, (-N.clone().sub(G).applyQuaternion(B.clone().invert()).z - b0) / (.641 - b0))); }   // la corde va toujours où est la main
      if (tau >= 0 && tau < .62) NF = ancre.clone().add(V(0, 0, 32 * tau));
      o.fleche.scale.setScalar(vue || 1e-5); const lf = f_ ? 1 : 1.14; if (vue) o.fleche.scale.z = lf;   // bras plus longs, flèche plus longue
      if (vue && tau >= .62 && tau < 1.0) o.fleche.scale.z = .6 + (lf - .6) * ls(.66, 1.0, tau);   // encore dans le carquois, plus court qu'elle : la pointe ne dépasse pas dessous
      met('fleche', NF, F); this.controle = { ecartMain: MR.distanceTo(M), allonge: al, torsion: this.torsion };
      this.N = N;
    }
    met('arc', G, B); const mi = (x, y) => x.clone().lerp(y, plie).applyQuaternion(B).add(G); met('haut', mi(this.H, this.H1), B); met('bas', mi(this.B, this.B1), B); met('corde', nom.startsWith('Arc') ? this.N : V(0, 0, -b0).applyQuaternion(B).add(G), B); this.me.morphTargetInfluences[0] = plie;
  }
}
