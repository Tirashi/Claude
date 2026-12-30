/* Le jour et la nuit de la maquette « Île en blocs » : l'heure qui avance, le ciel, la lumière, et dormir dans un lit.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici).
   heure va de 0 (lever du soleil) à 1 ; nuit (0 à 1) règle la lumière, nuitVoulue (0 ou 1) dit aux habitants d'aller dormir.
   Les ombres gardent la même direction : les recalculer sans cesse coûterait trop au téléphone. */
'use strict';
const SOIR = .62, AUBE = .97, MATIN = .03, SOMMEIL = 2.4;   // il fait nuit de SOIR à AUBE ; MATIN : heure du réveil ; SOMMEIL : secondes d'écran noir
let heure = .08, jour = 1, rythme = 480, vers = null, dodo = 0, dernierJour = '';   // rythme : secondes d'une journée (0 = arrêtée) ; vers : heure à rejoindre vite ; dodo : temps passé au lit
const uAstre = { value: null }, uNuit = { value: 0 }, uDore = { value: 0 };
const doux = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const nuitA = h => doux(.57, .68, h) * (1 - doux(.93, 1, h)), doreA = h => Math.max(doux(.47, .59, h) * (1 - doux(.61, .7, h)), doux(.92, .985, h), 1 - doux(0, .09, h));
function debutJour() { heure = .08; jour = 1; vers = null; dodo = 0; nuit = nuitVoulue = 0; $('noir').className = ''; }
/* le ciel : dégradé, soleil ou lune, étoiles */
const CIEL = {
  v: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  f: `uniform vec3 h, b, astre; uniform float uN, uD; varying vec3 d;
void main(){
  vec3 n = normalize(d); vec3 c = mix(b, h, smoothstep(0., .55, n.y));
  float a = dot(n, astre), g = max(a, 0.);
  c += mix(vec3(1., .62, .25) * (.12 + .5 * uD) * pow(g, 14.), vec3(.25, .35, .6) * .25 * pow(g, 40.), uN);
  vec3 q = n * 70., k = floor(q); float r = fract(sin(dot(k, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  c += vec3(.8, .88, 1.) * step(.988, r) * smoothstep(.32, .12, length(fract(q) - .5)) * uN * smoothstep(.02, .3, n.y);
  c = mix(c, mix(vec3(1., .93, .68), vec3(.86, .92, 1.), uN), smoothstep(.9975, .9982, a));
  gl_FragColor = vec4(c, 1.); gl_FragColor = linearToOutputTexel(gl_FragColor);
}` };
let teintes = null;
function ambiance(dt) {
  if (!teintes) { teintes = { j: ['#4fb0ea', '#cdeef8'].map(lin), n: ['#0b1636', '#2b3f70'].map(lin), d: ['#7f8fd6', '#ffc188'].map(lin), sj: new THREE.Color(0xfff0d2), sd: new THREE.Color(0xffa45c), sn: new THREE.Color(0xaec4ff), vj: new THREE.Color(0xdcefff), vd: new THREE.Color(0xffb48a) }; }
  if (etat !== 'titre') {
    if (vers !== null) { const reste = (vers - heure + 1) % 1, p = dt * .3; if (p >= reste) { avancer(reste); vers = null; } else avancer(p); }
    else if (rythme && !dodo) avancer(dt / rythme);
    if (dodo) dormirEncore(dt);
  }
  nuit = nuitA(heure); nuitVoulue = heure > SOIR && heure < AUBE ? 1 : 0; const d = doreA(heure) * (1 - nuit * .55), t = teintes;
  uH.value.copy(t.j[0]).lerp(t.d[0], d * .75).lerp(t.n[0], nuit); uB.value.copy(t.j[1]).lerp(t.d[1], d).lerp(t.n[1], nuit); scene.fog.color.copy(uB.value); uJour.value = 1 - nuit; uNuit.value = nuit; uDore.value = d;
  const a = (nuit > .5 ? (heure - .6) / .38 : heure / .63) * Math.PI; uAstre.value.set(-Math.cos(a), Math.sin(a) * .85 - .04, -.45).normalize();
  soleil.intensity = 1.1 - nuit * .85; voute.intensity = .86 - nuit * .56; voute.color.copy(t.vj).lerp(t.vd, d * .8 * (1 - nuit)); soleil.color.copy(t.sj).lerp(t.sd, d * .8).lerp(t.sn, nuit); matNuage.emissive.setRGB(.25 * (1 - nuit) + .01 + d * .12, .3 * (1 - nuit) + .02, .35 * (1 - nuit) + .05 - d * .05 * (1 - nuit));
  montrerJour();
}
function avancer(p) { heure += p; if (heure >= 1) { heure -= 1; jour++; if (!dodo) dire(`Jour ${jour}`, 2.5); } }
/* la pastille : l'astre avance sur son arc */
function montrerJour() {
  const n = nuitVoulue, k = n ? (heure - SOIR) / (AUBE - SOIR) : heure >= AUBE ? 0 : heure / SOIR, s = `${n}/${Math.round(k * 40)}/${jour}`; if (s === dernierJour) return; dernierJour = s;
  const a = Math.PI * (1 - k), x = (22 + 16 * Math.cos(a)).toFixed(1), y = (21 - 14 * Math.sin(a)).toFixed(1);
  $('jour').className = n ? 'nuit' : ''; $('jour').innerHTML = `<svg viewBox="0 0 44 26"><path d="M6 21A16 14 0 0 1 38 21"/><path d="M2 23.500H42"/>${n ? `<g transform="translate(${x} ${y})"><path class="astre" d="M2-6A6 6 0 1 0 6 2 5 5 0 0 1 2-6z"/></g>` : `<circle class="astre" cx="${x}" cy="${y}" r="5.500"/>`}</svg>Jour ${jour}`; $('jour').setAttribute('aria-label', `Jour ${jour}, ${n ? 'nuit' : 'journée'}`); $('m-nuit').textContent = n ? 'Passer au matin' : 'Passer à la nuit';
}
/* ---------- dormir : un lit s'utilise la nuit, au même bouton qu'un coffre ---------- */
const litPret = c => !!c && c.t === ID.lit && !!nuitVoulue, aOuvrir = c => !!c && (aPanneau(c.t) || aTemple(c.t) || litPret(c) || augePrete(c));
function dormir(c) {
  if (etat !== 'jeu' || dodo) return; const h = habitants.find(h => h.lit === idx(c.x, c.y, c.z)); if (h) return dire(`C’est le lit de ${h.nom} : il t’en faut un autre`, 2.5); litJoueur = idx(c.x, c.y, c.z);
  oublier(); relacher(); coup = -1; but = null; etat = 'dodo'; dodo = .001; vers = null; $('noir').className = 'on'; bruitage(300, .5, .25); vibrer(12);
}
function dormirEncore(dt) {
  const avantN = dodo < SOMMEIL * .5; dodo += dt;
  if (avantN && dodo >= SOMMEIL * .5) { const s = (1 - heure) * (rythme || 480); avancer((MATIN - heure + 1) % 1); for (const [i, p] of cultures) p.t = Math.min(1, p.t + s / POUSSE / (M[i] === ID.mouille ? 1 : SEC)); vieillirPousses(s); vieillirBetes(s); for (const m of marmites.values()) if (m.r) m.t += s; for (const h of habitants) h.faim = 1; vie = vieMax; for (const e of [...ennemis]) if (e.nuit) oterEnnemi(e); $('noir').className = ''; }
  if (dodo >= SOMMEIL) { dodo = 0; if (etat === 'dodo') etat = 'jeu'; dire(`Jour ${jour} : bien dormi !`, 3); tinter(520, 0, .12); tinter(780, .14, .2); }
}
const AIDE_JOUR = ' Le jour et la nuit s’enchaînent. La nuit, tape sur un lit pour dormir jusqu’au matin : le potager pousse pendant ce temps, et tes cœurs reviennent.';
