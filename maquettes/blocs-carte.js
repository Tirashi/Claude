/* La carte de la maquette « Île en blocs » : elle se dévoile en marchant, et montre où l'on est, le départ, son lit et les lieux découverts.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici). */
'use strict';
const VUE_C = 26, AIDE_CARTE = ' Carte : elle se dévoile en marchant. Cinq lieux secrets, chacun avec son coffre, sont cachés sur l’île.'; let exploree = null;   // exploree : cases déjà vues de près
function debutCarte() { exploree = exploree || new Uint8Array(COL); exploree.fill(0); explorerCarte(Math.floor(depart.x), Math.floor(depart.z)); }
function explorerCarte(x, z) { for (let k = -VUE_C; k <= VUE_C; k++) for (let i = -VUE_C; i <= VUE_C; i++) if (dedans(x + i, 0, z + k) && i * i + k * k < VUE_C * VUE_C) exploree[x + i + (z + k) * L] = 1; }
/* une case par point : la couleur du dessus, plus claire en hauteur ; ombre des pentes */
function dessinerCarte() {
  const c = $('carte'); if (!c) return; const g = c.getContext('2d'), im = g.createImageData(L, L), d = im.data, hs = new Uint8Array(COL);
  for (let i = 0; i < COL; i++) { let y = H - 1; while (y > 0 && !M[i + y * COL]) y--; hs[i] = y; }
  for (let i = 0; i < COL; i++) {
    const o = i * 4, x = i % L, z = Math.floor(i / L); if (!exploree[i]) { const n = (x + z) % 6 === 0 ? 236 : 243; d[o] = n; d[o + 1] = n - 22; d[o + 2] = n - 62; d[o + 3] = 255; continue; }
    const y = hs[i], t = M[i + y * COL]; let q; if (t === 1) { let f = 0; while (M[i + (y - f) * COL] === 1) f++; q = [70 - f * 8, 165 - f * 12, 226 - f * 8]; } else { const l = B[t].l4, k = l && l[0] ? l[0] : [170, 130, 95], e = .82 + (y - MER) * .024 + borne(y - hs[Math.max(0, i - 1 - L)], -2, 2) * .07, b = biome[i]; q = t === ID.herbe || t === ID.dune ? b === MARAIS ? [122, 140, 74] : b === FORET ? [74, 156, 74] : [116, 196, 88] : t === ID.feuilles ? [44, 122, 62] : k; q = q.map(v => v * e); }
    d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
  }
  const s = document.createElement('canvas'); s.width = s.height = L; s.getContext('2d').putImageData(im, 0, 0); const T = c.width, k = T / L; g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, T, T);
  const rond = (x, z, r, coul, bord) => { g.beginPath(); g.arc(x * k, z * k, r, 0, 7); g.fillStyle = coul; g.fill(); g.lineWidth = 4; g.strokeStyle = bord; g.stroke(); }, image2 = (x, z, src) => { const i = new Image(); i.onload = () => { if ($('carte') !== c) return; rond(x, z, 26, '#fff8e4', '#8a4b36'); g.drawImage(i, x * k - 20, z * k - 20, 40, 40); if (dessus) dessus(); }; i.src = src; };
  /* le héros, tourné comme il marche, reste au-dessus des autres repères */
  const dessus = () => { g.save(); g.translate(J.p.x * k, J.p.z * k); g.rotate(-J.face); g.beginPath(); g.moveTo(0, 26); g.lineTo(17, -16); g.lineTo(0, -7); g.lineTo(-17, -16); g.closePath(); g.fillStyle = '#e8413a'; g.fill(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(); g.restore(); };
  rond(depart.x, depart.z, 11, '#ffc53a', '#8a4b36'); for (const q of lieux) if (q.secret && q.vu) image2(q.x, q.z, icones[ID[q.img]] || icones[ID.seauEau]); if (litJoueur > -1) image2(litJoueur % L + .5, Math.floor(litJoueur / L) % L + .5, icones[ID.lit]); dessus();
}
const ficheCarte = () => { const l = q => `<li class="${q.vu ? 'vu' : ''}">${q.vu ? `<img src="${icones[ID[q.img]] || icones[ID.seauEau]}" alt="">${q.nom}` : '<b>?</b>À découvrir'}</li>`, n = lieux.filter(q => q.secret && q.vu).length; return `<div class="corps carte"><canvas id="carte" width="1056" height="1056"></canvas><div class="defile"><h3>Lieux secrets, ${n} sur ${SECRETS}</h3><ul>${lieux.filter(q => q.secret).map(l).join('')}</ul><p class="frag"><span class="coeurs">${dessinCoeurs(fragments.size >= FRAGMENTS ? 2 : fragments.size ? 1 : 0, 2)}</span>${fragments.size >= FRAGMENTS ? 'Cœur complet' : `Fragments de cœur : ${fragments.size} / ${FRAGMENTS}`}</p><h3>Régions</h3><ul>${lieux.filter(q => !q.secret).map(l).join('')}</ul></div></div>`; };
