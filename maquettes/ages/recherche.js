// Maquette de l'arbre de recherche (specs/ages.md) : composer un plan, déplacer le temps, voir l'armée disponible.
import { RECHERCHES, PAR, BRANCHES, DEPART, VOIES, RES, VITE, total, avec, calendrier } from './recherche-donnees.js';
const $ = i => document.getElementById(i), W = 146, H = 56, PX = 165, PY = 66, SORTE = { u: 'Unité', b: 'Bâtiment', a: 'Amélioration des soldats', e: 'Effet pour tout le royaume' };
const el = (t, x, c) => { const n = document.createElement(t); if (x) n.textContent = x; if (c) n.className = c; return n; }, img = (k, alt = '') => { const i = el('img'); i.src = `recherche/${k}.webp`; i.alt = i.title = alt; return i; };
const prix = p => { const s = el('span', '', 'px'); for (const k in RES) if (p[k]) { const q = el('span'); q.append(img(RES[k][1], RES[k][0]), String(p[k])); s.append(q); } return s; };
const min = m => `${Math.round(m)} min`, vignette = r => (r.don.find(d => d[0] === 'u') || r.don.find(d => d[0] === 'a') || r.don[0])[2];
let plan = [], choisi = 'chevalerie', voie = '';
const X = r => r.c * PX, Y = r => r.l * PY;

const cartes = {}, traits = [];
for (const r of RECHERCHES) { for (const d of r.de) { const p = PAR[d], x1 = X(p) + W, y1 = Y(p) + H / 2, x2 = X(r), y2 = Y(r) + H / 2, m = Math.min(80, (x2 - x1) / 2 + 12), t = document.createElementNS('http://www.w3.org/2000/svg', 'path'); t.setAttribute('d', `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`); document.querySelector('#arbre svg').append(t); traits.push([d, r.id, t]); }
  const b = el('button', '', 'c'), i = el('i'), s = el('span', r.nom), q = el('small'); b.style.cssText = `left:${X(r)}px;top:${Y(r)}px;--b:${BRANCHES[r.br][1]}`; i.append(img(vignette(r))); s.append(q); b.append(i, s); b.onclick = () => { choisi = r.id; dessiner(); }; b.ondblclick = () => basculer(r.id); $('arbre').append(b); cartes[r.id] = { b, q }; }

const suites = id => { const s = new Set([id]); for (const r of RECHERCHES) if (r.de.some(d => s.has(d))) s.add(r.id); return s; }; // les colonnes vont dans l'ordre : un seul passage suffit
function basculer(id) { voie = ''; plan = plan.includes(id) ? plan.filter(x => !suites(id).has(x)) : avec([id], plan); dessiner(); }
function prendre(n) { voie = n; plan = avec(VOIES[n].split(' ')); choisi = VOIES[n].split(' ').at(-1); dessiner(); }
for (const n in VOIES) { const b = el('button', n); b.id = 'v-' + n; b.onclick = () => prendre(n); $('voies').append(b); }
$('vider').onclick = () => { plan = []; voie = ''; dessiner(); }; $('t').oninput = () => dessiner();

function dessiner() {
  const cal = calendrier(plan), quand = Object.fromEntries(cal.map(c => [c.id, c])), t = +$('t').value, su = new Set(cal.filter(c => c.a <= t).map(c => c.id)), chemin = new Set(avec([choisi])), fin = Math.max(50, Math.ceil((cal.at(-1)?.a || 0) / 5) * 5); $('t').max = fin;
  for (const r of RECHERCHES) { const { b, q } = cartes[r.id], c = quand[r.id]; b.className = 'c' + (su.has(r.id) ? ' su' : c ? '' : ' loin'); b.setAttribute('aria-pressed', r.id === choisi); q.textContent = c ? min(c.a) : `${String(r.duree).replace('.', ',')} min`; }
  for (const [a, b, e] of traits) e.setAttribute('class', chemin.has(a) && chemin.has(b) ? 'o' : '');
  for (const n in VOIES) $('v-' + n).setAttribute('aria-pressed', n === voie);
  // Fiche
  const r = PAR[choisi], f = $('fiche'), dans = plan.includes(choisi), manque = avec([choisi], plan).length - plan.length - 1, ul = el('ul'); f.replaceChildren(el('h2', r.nom), el('p', r.mot)); for (const [s, n, k] of r.don) { const li = el('li'), d = el('div', n); d.append(el('small', SORTE[s])); li.append(img(k), d); ul.append(li); } f.append(ul);
  f.append(el('h3', 'Demande'), el('p', r.de.length ? r.de.map(d => PAR[d].nom).join(' et ') : 'Rien, disponible dès le début'), el('h3', 'Prix'), prix(r.prix), el('p', `${String(Math.round((quand[choisi] ? quand[choisi].a - quand[choisi].de : r.duree) * 10) / 10).replace('.', ',')} min de recherche${quand[choisi] ? ' dans ce plan' : ''}`));
  const s = [...suites(choisi)].slice(1).filter(x => PAR[x].de.includes(choisi)); if (s.length) f.append(el('h3', 'Mène à'), el('p', s.map(x => PAR[x].nom).join(', ')));
  const b = el('button', dans ? 'Retirer du plan' : manque ? `Ajouter au plan, avec ${manque} étape${manque > 1 ? 's' : ''} avant` : 'Ajouter au plan', 'aj'); b.id = 'ajouter'; b.onclick = () => { basculer(choisi); $('ajouter').focus(); }; f.append(b);
  // Frise
  const z = $('frise'); z.replaceChildren(...cal.map(c => { const b = el('button', PAR[c.id].nom, c.a <= t ? '' : 'av'); b.title = `${PAR[c.id].nom}, ${min(c.a)}`; b.style.cssText = `left:${c.de / fin * 100}%;width:${(c.a - c.de) / fin * 100}%;--b:${BRANCHES[PAR[c.id].br][1]}`; b.onclick = () => { choisi = c.id; dessiner(); }; return b; })); const h = el('hr'); h.style.left = t / fin * 100 + '%'; z.append(h);
  const vit = 100 + [...su].reduce((a, id) => a + (VITE[id] || 0) * 100, 0), p = document.querySelector('#etat p'); p.replaceChildren(el('b', `Minute ${String(t).replace('.', ',')} : ${su.size} sur ${RECHERCHES.length}`), `Vitesse de recherche : ${vit} %`);
  $('cout').replaceChildren(el('small', plan.length ? 'Coût du plan entier' : 'Plan vide'), prix(total(plan)));
  $('armee').replaceChildren(...[...DEPART, ...plan.filter(id => su.has(id)).flatMap(id => PAR[id].don)].filter(d => d[0] === 'u').map(d => img(d[2], d[1]))); }

const garde = window.claude?.hot, lancer = d => { if (d?.plan) { plan = d.plan.filter(i => PAR[i]); choisi = PAR[d.choisi] ? d.choisi : choisi; voie = d.voie; $('t').value = d.t; dessiner(); } else prendre('Cavalerie'); };
garde?.snapshot?.(() => ({ plan, choisi, voie, t: +$('t').value })); garde?.ready ? garde.ready(lancer) : lancer(garde?.data);
window.recherche = { prendre, basculer, get plan() { return plan; } };
