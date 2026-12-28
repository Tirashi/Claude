// Éleveur de créatures (maquette) : modules ES, Three.js r188, sans build. Le corps vient de outils/creatures/creature.py.
import * as T from './three-r188.js';
const $ = s => document.querySelector(s), { sin, cos, PI, min, max, random, abs, round } = Math, mix = (a, b, t) => a + (b - a) * t, borne = (x, a = 0, b = 1) => min(b, max(a, x)), doux = t => t * t * (3 - 2 * t);
const C = h => new T.Color(h), hasard = a => a[random() * a.length | 0];

// ---------- gènes : deux exemplaires de chacun ; le premier de la liste l'emporte, l'autre reste caché ----------
const G = {
  cornes: { aucune: 'Sans cornes', belier: 'Cornes de bélier', bois: 'Bois de cerf', licorne: 'Corne torsadée' },
  motif: { uni: 'Robe unie', taches: 'Taches', rayures: 'Rayures', faon: 'Mouchetures de faon' },
  robe: { roux: 'Pelage roux', sable: 'Pelage sable', ardoise: 'Pelage ardoise', mousse: 'Pelage mousse', prune: 'Pelage prune', neige: 'Pelage neige' },
  yeux: { ambre: 'Yeux ambre', brun: 'Yeux bruns', vert: 'Yeux verts', bleu: 'Yeux bleus' }
};
const ROBES = { roux: ['#b8602c', '#f3dcb8', '#4a2413'], sable: ['#d3a869', '#fff1d6', '#7a4c22'], ardoise: ['#67788a', '#dfe6ea', '#27303c'], mousse: ['#7f8f50', '#eceac0', '#38452a'], prune: ['#865a78', '#f0d6df', '#3b2140'], neige: ['#ece5da', '#ffffff', '#8b8f9e'] };
const YEUX = { ambre: '#e59a1e', brun: '#7b4520', vert: '#69b04a', bleu: '#4aa6e0' };
const NUM = { oreilles: ['Oreilles rondes', 'Oreilles moyennes', 'Longues oreilles'], museau: ['Museau court et large', 'Museau moyen', 'Long museau'], corps: ['Silhouette fine', 'Silhouette moyenne', 'Corps trapu'], queue: ['Queue fine', 'Queue fournie', 'Queue en panache'], poil: ['Poil ras', 'Poil moyen', 'Poil long'], taille: ['Petite taille', 'Taille moyenne', 'Grande taille'] };
const vu = (g, k) => NUM[k] ? (g[k][0] + g[k][1]) / 2 : g[k][rangVu(g, k)];
const rangVu = (g, k) => { const o = Object.keys(G[k]); return o.indexOf(g[k][0]) <= o.indexOf(g[k][1]) ? 0 : 1; };
const cran = x => x < .36 ? 0 : x < .66 ? 1 : 2, texte = (g, k) => NUM[k] ? NUM[k][cran(vu(g, k))] : G[k][vu(g, k)];
const d2 = s => s.split('/'), n2 = (a, b = a) => [a, b];
const cree = (nom, cornes, motif, robe, yeux, o, m, c, q, p, t) => ({ id: nom + random(), nom, g: { cornes: d2(cornes), motif: d2(motif), robe: d2(robe), yeux: d2(yeux), oreilles: n2(o), museau: n2(m), corps: n2(c), queue: n2(q), poil: n2(p), taille: n2(t) } });
const enclos = [
  cree('Ambre', 'belier/bois', 'uni/faon', 'roux/neige', 'ambre/bleu', .1, .15, .95, .5, .95, .75),
  cree('Sylve', 'bois/bois', 'rayures/faon', 'mousse/prune', 'vert/bleu', .95, .85, .1, .3, .35, .8),
  cree('Pépin', 'aucune/licorne', 'taches/rayures', 'sable/neige', 'brun/vert', .75, .1, .6, .95, .6, .15),
  cree('Orage', 'aucune/bois', 'taches/faon', 'ardoise/prune', 'bleu/bleu', .2, .6, .5, .9, .8, .9)];
const VISITEURS = [cree('Givre', 'licorne/licorne', 'faon/faon', 'neige/neige', 'bleu/bleu', .85, .5, .2, 1, .7, .6), cree('Prunelle', 'belier/licorne', 'rayures/rayures', 'prune/prune', 'vert/vert', .05, .05, .9, .7, 1, .2)];
const NOMS = 'Noisette,Brume,Tilleul,Mirza,Fougère,Caramel,Lichen,Biscuit,Ondine,Bruyère,Papaye,Safran,Zéphyr,Myrtille,Cannelle,Grelot,Orme,Praline'.split(',');
function croise(a, b) {
  const g = {}, mute = [];
  for (const k in G) { g[k] = [hasard(a.g[k]), hasard(b.g[k])]; if (random() < .04) { g[k][random() * 2 | 0] = hasard(Object.keys(G[k])); mute.push(k); } }
  for (const k in NUM) g[k] = [hasard(a.g[k]), hasard(b.g[k])].map(x => borne(x + (random() - .5) * .16));
  const libres = NOMS.filter(n => !enclos.some(e => e.nom === n)); return { id: 'p' + random(), nom: hasard(libres.length ? libres : NOMS), g, parents: [a, b], mute };
}
const COMMANDES = [['Un petit avec des bois et le poil long', g => vu(g, 'cornes') === 'bois' && cran(vu(g, 'poil')) === 2], ['Un petit moucheté comme un faon', g => vu(g, 'motif') === 'faon'], ['Un petit rayé, à la corne torsadée', g => vu(g, 'motif') === 'rayures' && vu(g, 'cornes') === 'licorne']]; let nCmd = 0;

// ---------- rendu ----------
const rendu = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' }); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 90); let compo, bloom;
const pm = new T.PMREMGenerator(rendu), ENV = pm.fromScene(new T.RoomEnvironment(), .04).texture;
const soleil = new T.DirectionalLight(), ciel = new T.HemisphereLight(), contre = new T.DirectionalLight(); soleil.castShadow = true; soleil.shadow.mapSize.set(1536, 1536); Object.assign(soleil.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2.4, near: 1, far: 22 }); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .025; scene.add(soleil, soleil.target, ciel, contre);
const AMB = {
  clairiere: { style: 'doux', fond: '#e8cf9a', haut: '#8fb4c4', brume: [4, 32], env: .45, sol: ['#4f5e22', '#77702a'], herbe: ['#4d6420', '#a39636'], sol_: ['#ffd08c', 3.3, [-4, 4.2, 2.5]], ciel_: ['#bcd6ea', '#56501f', .85], contre: ['#ffb45e', 2.6, [3.5, 2.6, -5]], expo: .82 },
  album: { style: 'album', fond: '#ffd9c7', haut: '#8ed3e6', brume: [8, 36], env: 1, sol: ['#8ed08a', '#a9dc95'], herbe: ['#6fbb78', '#c5e99c'], sol_: ['#fff4e0', 2.7, [-3, 6, 4]], ciel_: ['#ffffff', '#cbb8e8', 1.5], contre: ['#ffffff', 0, [3, 3, -5]], expo: 1 },
  nuit: { style: 'nuit', fond: '#16305a', haut: '#060b1f', brume: [1.5, 17], env: .25, sol: ['#0d2233', '#12303c'], herbe: ['#0f3a44', '#1f6a68'], sol_: ['#9fc0ff', 1.15, [3, 6, 2]], ciel_: ['#38578f', '#0c2630', .8], contre: ['#7affdc', 1.3, [-3, 2, -5]], expo: 1.1 }
}; let amb = AMB[(location.hash.slice(1))] ? location.hash.slice(1) : 'clairiere';
const temps = { value: 0 }, DEG = new T.DataTexture(new Uint8Array([120, 195, 255, 255].flatMap(v => [v, v, v, 255])), 4, 1); DEG.minFilter = DEG.magFilter = T.NearestFilter; DEG.needsUpdate = true;

// ---------- pelage : la couleur, le motif et les couches de poils sont calculés dans le shader, sur le corps au repos ----------
const BRUIT = `
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+17.3),h1(p+41.7));}
float bruit(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float grains(vec3 x){vec3 i=floor(x),f=fract(x);float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 g=vec3(a,b,c);d=min(d,length(g+h3(i+g)*.8+.1-f));}return d;}
float dessin(vec3 p,float k){float dos=smoothstep(.62,.80,p.y);
 if(k<.5)return 0.;
 if(k<1.5)return 1.-smoothstep(.40,.47,grains(p*3.6+uGraine)+.16*bruit(p*11.));
 if(k<2.5)return smoothstep(.12,.42,sin(p.z*27.+p.y*7.*sign(p.z+.1)+2.6*bruit(p*5.+uGraine)))*smoothstep(.40,.62,p.y+.12*bruit(p*9.))*(1.-smoothstep(.56,.66,p.z)*smoothstep(1.02,1.1,p.y));
 return (1.-smoothstep(.19,.26,grains(p*8.5+uGraine)))*max(dos*step(p.z,.62),.0);}`;
function habille(m, U, sorte) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uT: temps });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aInfo;uniform float uLong,uN,uT;varying vec3 vR;varying vec4 vI;varying float vH;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vR=position;vI=aInfo;vH=0.;` + (sorte === 'poils' ? `vH=float(gl_InstanceID+1)/uN;float lg=uLong*min(aInfo.r*2.,1.9);vec3 pousse=normalize(normal+vec3(0.,-.55*vH,-.35*vH));transformed+=pousse*vH*lg;transformed.x+=sin(uT*1.7+position.z*5.+position.y*4.)*.10*lg*vH*vH;` : sorte === 'trait' ? 'transformed+=normal*.0095;' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uA,uB,uC,uLueur;uniform float uMotif,uGraine,uNuit,uLong,uT;varying vec3 vR;varying vec4 vI;varying float vH;${BRUIT}`).replace('#include <color_fragment>', `#include <color_fragment>
${sorte === 'poils' ? `{vec3 q=vR*125.,c=floor(q),j=h3(c);float bout=.30+.70*j.x;if(vI.r<.045||length(fract(q)-.5-(j-.5)*.45)>.60*(1.-vH/bout))discard;}` : ''}
float mo=dessin(vR,uMotif);vec3 pel=mix(uA,uB,smoothstep(.25,.75,vI.b+.25*(bruit(vR*9.)-.5)));
vec3 cm=uMotif>2.5?uB:uC;pel=mix(pel,cm,mo*(uMotif>2.5?1.:.88)*(1.-.55*vI.b));
pel=mix(pel,uC,smoothstep(.30,.10,vR.y+.06*bruit(vR*14.))*.75);
pel*=.90+.20*bruit(vR*26.);
diffuseColor.rgb=pel*mix(.42,1.,vI.g)${sorte === 'poils' ? '*(.55+.62*vH)' : sorte === 'dessous' ? '*mix(1.,.62,min(1.,vI.r*uLong*30.))' : ''};`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{float ff=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=pel*ff*.15;
if(uNuit>.5){float onde=.65+.35*sin(uT*1.4-vR.z*4.+vR.y*3.);float bas=smoothstep(.34,.08,vR.y)*.5;totalEmissiveRadiance+=uLueur*(max(mo*1.5,bas)*onde*${sorte === 'poils' ? '(.25+.9*vH)' : '.8'}+ff*.22);}}`);
  }; m.customProgramCacheKey = () => 'pelage' + sorte + m.type; return m;
}
function oeilMat(U) {
  const m = new T.MeshPhysicalMaterial({ roughness: .12, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .55 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uIris;uniform float uNuit;varying vec3 vR;').replace('#include <color_fragment>', `#include <color_fragment>
float cote=sign(vR.x);vec3 dv=normalize(vR-vec3(cote*.118,1.262,.742)),reg=normalize(vec3(cote*.60,.03,.78));float an=acos(clamp(dot(dv,reg),-1.,1.));
vec3 ir=uIris*mix(.45,1.25,smoothstep(.35,-.45,dv.y));ir=mix(ir,ir*.35,smoothstep(.70,.84,an));vec3 co=mix(vec3(.012,.010,.014),ir,smoothstep(.43,.49,an));co=mix(co,vec3(.02,.014,.014),smoothstep(.86,.93,an));
float ecl=max(1.-smoothstep(.13,.17,acos(clamp(dot(dv,normalize(reg+vec3(-.12,.42,0.))),-1.,1.))),.75*(1.-smoothstep(.06,.09,acos(clamp(dot(dv,normalize(reg+vec3(.22*cote,-.30,0.))),-1.,1.)))));diffuseColor.rgb=mix(co,vec3(1.),ecl);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(ecl)*.75+ir*smoothstep(.43,.49,an)*(1.-smoothstep(.80,.9,an))*(uNuit*.8+.10);');
  }; m.customProgramCacheKey = () => 'oeil'; return m;
}
// ---------- cornes ----------
function tube(pts, r0, r1, seg = 22, torsade = 0) {
  const cu = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(cu, seg, 1, 9), p = g.attributes.position, c = new T.Vector3(), v = new T.Vector3();
  for (let i = 0; i <= seg; i++) { cu.getPointAt(i / seg, c); const t = i / seg; for (let j = 0; j < 10; j++) { const k = i * 10 + j, r = mix(r0, r1, t ** .8) * (1 + (torsade ? .20 * sin(j / 9 * 2 * PI * 2 + t * 30) : .07 * sin(t * 60))); v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } } g.computeVertexNormals(); return g;
}
const PT = (f, n) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const CORNES = {
  aucune: () => [], licorne: () => [[tube([[0, -.03, 0], [0, .17, .055], [0, .36, .10]], .030, .003, 34, 1), 0]],
  belier: () => [[tube(PT(t => { const a = .5 + t * 5.0, r = .125 * (1 - .28 * t); return [.03 + .13 * t, .035 + r * sin(a) - .03, -.075 + r * cos(a)]; }, 14), .044, .008, 34), 1]],
  bois: () => [[tube([[0, -.03, 0], [.07, .14, -.05], [.17, .28, -.06], [.19, .44, .02]], .024, .007), 1], [tube([[.045, .09, -.035], [.075, .16, .05], [.08, .23, .09]], .015, .004, 10), 1], [tube([[.13, .23, -.06], [.23, .30, -.08], [.27, .39, -.08]], .014, .004, 10), 1], [tube([[.17, .30, -.055], [.15, .39, -.09], [.12, .46, -.10]], .012, .003, 10), 1]]
};
// ---------- une créature ----------
let MODELE, GEO = {}, couches = 16; const POILS = {};
class Bete {
  constructor(fiche, age = 1) {
    this.f = fiche; this.age = this.but = age; this.g = new T.Group(); this.corps = T.clone(MODELE.scene); this.g.add(this.corps); this.mailles = []; this.os = {}; this.corps.traverse(o => { if (o.isBone) this.os[o.name] = o; if (o.isSkinnedMesh) this.mailles.push(o); });
    const g = fiche.g, r = ROBES[vu(g, 'robe')]; this.U = { uA: { value: C(r[0]) }, uB: { value: C(r[1]) }, uC: { value: C(r[2]) }, uLueur: { value: C('#5ff') }, uIris: { value: C(YEUX[vu(g, 'yeux')]) }, uMotif: { value: Object.keys(G.motif).indexOf(vu(g, 'motif')) }, uGraine: { value: (parseFloat(fiche.id.replace(/^\D+/, '')) || .3) * 7 }, uNuit: { value: 0 }, uLong: { value: .02 }, uN: { value: couches } };
    this.mixer = new T.AnimationMixer(this.corps); this.clips = {}; for (const a of MODELE.animations) this.clips[a.name] = this.mixer.clipAction(a); for (const n of ['joie', 'curieux']) this.clips[n].setLoop(T.LoopOnce).clampWhenFinished = true;
    this.mixer.addEventListener('finished', () => this.joue('repos', .3)); this.act = this.clips.repos; this.act.play().time = random() * 4;
    this.peau = this.mailles.find(m => m.material.name === 'corps'); const b = this.peau; this.poils = new T.SkinnedMesh(POILS.g, b.material); this.poils.bind(b.skeleton, b.bindMatrix); this.poils.frustumCulled = false; b.parent.add(this.poils); this.poils.position.copy(b.position); this.poils.quaternion.copy(b.quaternion);
    this.traits = this.mailles.filter(m => m.material.name !== 'oeil' && m.material.name !== 'griffe').map(m => { const t = new T.SkinnedMesh(m.geometry, m.material); t.bind(m.skeleton, m.bindMatrix); t.frustumCulled = false; m.parent.add(t); return t; });
    for (const m of this.mailles) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.userData.n = m.material.name; }
    const inv = b.skeleton.boneInverses[b.skeleton.bones.indexOf(this.os.tete)]; this.cornes = new T.Group(); this.cornes.matrixAutoUpdate = false; this.cornes.matrix.copy(inv); this.os.tete.add(this.cornes); this.pousses = [];
    for (const [ge, deux] of CORNES[vu(g, 'cornes')]()) for (const s of deux ? [1, -1] : [1]) { const m = new T.Mesh(ge); m.position.set(deux ? s * .068 : 0, deux ? 1.40 : 1.405, deux ? .605 : .665); m.userData.s = s; m.castShadow = true; this.cornes.add(m); this.pousses.push(m); }
    this.formes(); this.style();
  }
  formes() {   // l'enfance arrondit tout
    const g = this.f.g, a = doux(this.age), n = k => vu(g, k), pos = (x, s) => borne((x - s) / (1 - s)), I = { museau_long: pos(n('museau'), .4) * a * 1.0, museau_large: pos(1 - n('museau'), .45) * mix(.5, 1, a), ventre: mix(.55, n('corps') * 1.05 - .12, a), pattes_fortes: mix(.6, n('corps') * 1.15 - .1, a), oreilles_longues: pos(n('oreilles'), .4) * mix(.3, 1, a), oreilles_larges: pos(1 - n('oreilles'), .4) * mix(.7, 1, a), panache: n('queue') * 1.5 * mix(.3, 1, a), garrot: (1 - n('corps')) * .8 * a };
    for (const m of [...this.mailles, this.poils, ...this.traits]) for (const k in I) m.morphTargetInfluences[m.morphTargetDictionary[k]] = I[k];
    this.U.uLong.value = mix(.016, .062, n('poil')) * mix(1.1, 1, a); this.kTete = mix(1.62, 1.22 - .08 * n('taille'), a); this.kPat = mix(.72, .94 - .16 * n('corps'), a); this.k = mix(.46, .80 + .30 * n('taille'), a); this.kCorne = mix(.10, 1, doux(borne(this.age * 1.4 - .4)));
    for (const m of this.pousses) m.scale.set(this.kCorne * m.userData.s, this.kCorne, this.kCorne);
  }
  style() {
    const st = AMB[amb].style, U = this.U, r = ROBES[vu(this.f.g, 'robe')], toon = st === 'album'; U.uNuit.value = +(st === 'nuit');
    r.forEach((h, i) => { const c = C(h), H = {}; c.getHSL(H); if (toon) c.setHSL(H.h, borne(H.s * 1.25), borne(H.l * 1.12 + .05)); if (st === 'nuit') c.multiplyScalar(.62).lerp(C('#1d3f7a'), .30); U['uABC'.slice(0, 1) + 'ABC'[i]].value.copy(c); });
    U.uLueur.value.set({ roux: '#ff9a4d', sable: '#ffe07a', ardoise: '#6fb8ff', mousse: '#8dff9a', prune: '#ff7ad9', neige: '#8ff4ff' }[vu(this.f.g, 'robe')]);
    const M = (o) => toon ? new T.MeshToonMaterial({ gradientMap: DEG, ...o }) : new T.MeshStandardMaterial({ roughness: .85, envMapIntensity: .25, ...o }), net = o => { delete o.roughness; return o; };
    const mk = o => M(toon ? net(o) : o), trait = C(toon ? '#3a2a45' : '#000');
    const P = { corps: habille(mk({ roughness: .95 }), U, toon ? 'nu' : 'dessous'), nez: mk({ color: '#2a1c1c', roughness: .35 }), paupiere: mk({ color: U.uA.value.clone().multiplyScalar(.72) }), griffe: mk({ color: '#3a2c26', roughness: .5 }), oeil: oeilMat(U) };
    if (this.vieux) this.vieux.forEach(m => m.dispose()); for (const m of this.mailles) m.material = P[m.userData.n];
    const pm_ = habille(mk({ roughness: 1 }), U, 'poils'); this.poils.material = pm_; this.poils.visible = !toon; this.poils.receiveShadow = true;
    const tm = habille(new T.MeshBasicMaterial({ color: trait, side: T.BackSide }), U, 'trait'), tb = new T.MeshBasicMaterial({ color: trait, side: T.BackSide }); tb.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=normal*.0095;'); }; tb.customProgramCacheKey = () => 'trait'; for (const t of this.traits) { t.material = tb; t.visible = toon; }
    const licorne = vu(this.f.g, 'cornes') === 'licorne', cm = mk({ color: licorne ? '#fbe9c4' : vu(this.f.g, 'cornes') === 'bois' ? '#8a6544' : '#b59a78', roughness: licorne ? .25 : .6 }); if (st === 'nuit') { cm.emissive.copy(U.uLueur.value); cm.emissiveIntensity = licorne ? 1.3 : .45; } for (const m of this.pousses) m.material = cm;
    this.vieux = [...Object.values(P), pm_, tm, tb, cm];
  }
  joue(n, f = .2) { const a = this.clips[n]; if (a === this.act && a.isRunning() && a.loop === T.LoopRepeat) return; a.reset().setEffectiveWeight(1).play(); if (this.act !== a) a.crossFadeFrom(this.act, f); this.act = a; }
  maj(dt) {
    if (this.age !== this.but) { this.age = min(this.but, this.age + dt / 2.6); this.formes(); }
    this.mixer.update(dt); const o = this.os; o.tete.scale.setScalar(this.kTete); for (const n of ['epauleG', 'epauleD', 'cuisseG', 'cuisseD']) o[n].scale.setScalar(this.kPat); this.corps.position.y = -(1 - this.kPat) * .665; this.g.scale.setScalar(this.k * (this.pop ?? 1)); this.U.uN.value = couches;
  }
  libere() { this.g.removeFromParent(); this.vieux.forEach(m => m.dispose()); this.peau.skeleton.dispose(); this.pousses.forEach(m => m.geometry.dispose()); }
}
// ---------- décor ----------
let decor = new T.Group(), lucioles; const alea = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const relief = (x, z) => { const d = Math.hypot(x, z); return doux(borne((d - 3.4) / 12)) * (1.5 * sin(x * .32 + 1) * cos(z * .27) + 1.3 + .05 * d); };
function plante() {
  scene.remove(decor); decor.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); decor = new T.Group(); scene.add(decor);
  const A = AMB[amb], toon = A.style === 'album', nuit = A.style === 'nuit', R = alea(77), mat = o => toon ? new T.MeshToonMaterial({ gradientMap: DEG, ...o }) : new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .15, ...o }), a = C(A.sol[0]), b = C(A.sol[1]), c = C();
  scene.fog = new T.Fog(A.fond, ...A.brume); rendu.toneMapping = toon ? T.NoToneMapping : T.ACESFilmicToneMapping; rendu.toneMappingExposure = A.expo; scene.environment = ENV; scene.environmentIntensity = A.env;
  const L = (l, [h, i, p]) => { l.color.set(h); l.intensity = i; l.position.set(...p); }; L(soleil, A.sol_); L(contre, A.contre); ciel.color.set(A.ciel_[0]); ciel.groundColor.set(A.ciel_[1]); ciel.intensity = A.ciel_[2];
  const dome = new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(A.fond) }, b: { value: C(A.haut) }, n: { value: +nuit } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;uniform float n;varying vec3 v;void main(){vec3 c=mix(a,b,smoothstep(0.,.5,v.y));vec3 q=floor(v*130.);float h=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);c+=n*step(.9975,h)*smoothstep(.12,.4,v.y)*.8;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); decor.add(dome);
  const sg = new T.PlaneGeometry(70, 70, 90, 90).rotateX(-PI / 2), sp = sg.attributes.position, co = []; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, relief(x, z)); c.copy(a).lerp(b, .5 + .5 * sin(x * 1.3 + cos(z * 1.1) * 2)); co.push(c.r, c.g, c.b); } sg.setAttribute('color', new T.Float32BufferAttribute(co, 3)); sg.computeVertexNormals(); const sol = new T.Mesh(sg, mat({ vertexColors: true })); sol.receiveShadow = true; decor.add(sol);
  // herbe qui ondule
  const bl = new T.BufferGeometry(); bl.setAttribute('position', new T.Float32BufferAttribute([-.016, 0, 0, .016, 0, 0, -.011, .5, .03, .011, .5, .03, 0, 1, .12], 3)); bl.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, .25]).flat(), 3)); bl.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const hm = mat({ side: T.DoubleSide }); hm.onBeforeCompile = s => { s.uniforms.uT = temps; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;varying float vHt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHt=position.y;vec3 pi_=instanceMatrix[3].xyz;transformed.x+=position.y*position.y*.05*sin(uT*1.6+pi_.x*.9+pi_.z*.6);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHt;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.55+.6*vHt;'); };
  const nb = 9000, he = new T.InstancedMesh(bl, hm, nb), o = new T.Object3D(), h0 = C(A.herbe[0]), h1 = C(A.herbe[1]); for (let i = 0; i < nb; i++) { const r = .3 + 11 * R() ** .75, an = R() * 2 * PI, x = cos(an) * r, z = sin(an) * r, h = (.05 + .05 * R() + .22 * doux(borne((r - 1.7) / 2.2)) * (.5 + R())) * (z > 1.6 ? .55 : 1); o.position.set(x, relief(x, z) - .01, z); o.rotation.set(0, R() * 6.3, 0); o.scale.set(1.1 + r * .12, h, .4); o.updateMatrix(); he.setMatrixAt(i, o.matrix); he.setColorAt(i, c.copy(h0).lerp(h1, R())); } he.receiveShadow = true; he.frustumCulled = false; decor.add(he);
  const pose = (g, m, x, y, z, s = 1, sy = s, ry = R() * 6) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.scale.set(s, sy, s); e.rotation.y = ry; decor.add(e); return e; };
  const boule = new T.SphereGeometry(1, 28, 18), bp = boule.attributes.position, v = new T.Vector3(); for (let i = 0; i < bp.count; i++) { v.fromBufferAttribute(bp, i); const k = 1 + .10 * sin(v.x * 6 + 1) * sin(v.y * 7) * sin(v.z * 6 + 2); v.multiplyScalar(k); bp.setXYZ(i, v.x, v.y, v.z); } boule.computeVertexNormals();
  const places = Array.from({ length: 26 }, (_, i) => { const an = PI + (i / 25) * PI + (R() - .5) * .16, r = 7 + R() * 9; return [cos(an) * r, sin(an) * r, .8 + R() * .6]; });
  if (nuit) { const pied = new T.LatheGeometry([[.13, 0], [.09, .5], [.075, 1.2], [.09, 1.7]].map(p => new T.Vector2(...p)), 10), chap = new T.LatheGeometry([[0, 1.62], [.35, 1.55], [.62, 1.50], [.60, 1.62], [.42, 1.86], [.2, 1.98], [0, 2.02]].map(p => new T.Vector2(...p)), 18), pmat = mat({ color: '#5d86a0', emissive: '#2b7f8f', emissiveIntensity: .35 }), T_ = ['#37e0c4', '#6f8bff', '#c46bff'].map(h => mat({ color: C(h).multiplyScalar(.35), emissive: h, emissiveIntensity: .85, side: T.DoubleSide }));
    for (const [x, z, s] of [...places, [-2.6, -1.6, .42], [2.5, -1.9, .5], [2.9, -.9, .22], [-2.9, -.7, .24]]) { const y = relief(x, z) - .05, m = hasard_(T_, R); pose(pied, pmat, x, y, z, s * 1.5); pose(chap, m, x, y, z, s * 1.5); } }
  else { const tr = mat({ color: toon ? '#b98469' : '#6a4f38' }), fe = (toon ? ['#5fb88a', '#f2a7b5', '#f6cf6d', '#7fcf8c'] : ['#8b8a35', '#b08a34', '#6f7d34', '#c07a35']).map(h => mat({ color: h })), pied = new T.CylinderGeometry(.09, .17, 2.4, 8).translate(0, 1.2, 0); for (const [x, z, s] of places) { const y = relief(x, z) - .1, m = hasard_(fe, R); pose(pied, tr, x, y, z, s); pose(boule, m, x, y + 2.7 * s, z, s * 1.05, s * 1.15); pose(boule, m, x + .7 * s, y + 2.2 * s, z + .2, s * .65); pose(boule, m, x - .7 * s, y + 2.4 * s, z - .1, s * .7); }
    for (const [x, z, s] of [[-2.7, -1.5, .5], [2.8, -1.8, .6], [3.3, -.8, .32]]) pose(boule, fe[toon ? 1 : 2], x, relief(x, z) + s * .4, z, s, s * .8); }
  const pierre = mat({ color: nuit ? '#33506a' : toon ? '#c9bfe0' : '#9a917e' }); for (const [x, z, s] of [[-1.9, 1.3, .16], [2.0, .9, .2], [1.75, 1.15, .1], [-2.2, .2, .26]]) pose(boule, pierre, x, s * .25, z, s, s * .65).castShadow = true;
  const pet = new T.CircleGeometry(.028, 6).rotateX(-PI / 2.6), fl = new T.InstancedMesh(pet, new T.MeshBasicMaterial({ side: T.DoubleSide }), 150), fc = (nuit ? ['#7ef', '#c9f'] : toon ? ['#fff', '#ff9fb8', '#ffe27a'] : ['#fff3d0', '#f0b04a', '#e8dcff']).map(C); for (let i = 0; i < 150; i++) { const r = 1.5 + R() * 5, an = R() * 6.3, x = cos(an) * r, z = sin(an) * r; o.position.set(x, relief(x, z) + .10 + .12 * R(), z); o.rotation.set(0, R() * 6, 0); o.scale.setScalar(.7 + R() * .8); o.updateMatrix(); fl.setMatrixAt(i, o.matrix); fl.setColorAt(i, hasard_(fc, R)); } decor.add(fl);
  const lp = [], n = nuit ? 90 : 55; for (let i = 0; i < n; i++) lp.push((R() - .5) * 9, .2 + R() * 2.6, (R() - .5) * 7); const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
  lucioles = new T.Points(lg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: toon ? T.NormalBlending : T.AdditiveBlending, uniforms: { uT: temps, c: { value: C(nuit ? '#a8ffd0' : toon ? '#ffffff' : '#ffe9b0') }, k: { value: nuit ? 34 : 20 } }, vertexShader: 'uniform float uT,k;varying float a;void main(){vec3 p=position;float s=dot(position,vec3(7.,13.,5.));p+=vec3(sin(uT*.5+s),sin(uT*.7+s*1.7)*.6,cos(uT*.4+s))*.35;a=.35+.65*pow(.5+.5*sin(uT*1.5+s*3.),2.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=k*2./-m.z;}', fragmentShader: 'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,a*smoothstep(.5,.0,d)*.8);\n#include <colorspace_fragment>\n}' })); decor.add(lucioles);
}
const hasard_ = (a, R) => a[R() * a.length | 0];

// ---------- portraits de l'enclos ----------
const studio = new T.Scene(), cp = new T.PerspectiveCamera(24, 1, .1, 20), cible = new T.WebGLRenderTarget(168, 168, { samples: 4, colorSpace: T.SRGBColorSpace }), toile = Object.assign(document.createElement('canvas'), { width: 168, height: 168 }); { const s = new T.DirectionalLight('#fff3dd', 3.2); s.position.set(-2, 3, 4); studio.add(s, new T.HemisphereLight('#fff', '#8a7a66', 2)); }
function portrait(f) {
  const b = new Bete(f), tm = rendu.toneMapping; studio.environment = ENV; studio.background = C(amb === 'nuit' ? '#14294d' : amb === 'album' ? '#cdeef2' : '#efdcb0'); studio.add(b.g); b.g.rotation.y = .5; b.mixer.setTime(.1); b.maj(0); b.g.updateMatrixWorld(true); const h = new T.Vector3().setFromMatrixPosition(b.os.tete.matrixWorld); cp.position.set(h.x + .1, h.y + .30, h.z + 3.0); cp.lookAt(h.x + .1 * b.k, h.y + .10, h.z);
  rendu.setRenderTarget(cible); rendu.render(studio, cp); const d = new Uint8Array(168 * 168 * 4); rendu.readRenderTargetPixels(cible, 0, 0, 168, 168, d); rendu.setRenderTarget(null); const im = new ImageData(168, 168); for (let y = 0; y < 168; y++) for (let x = 0; x < 168; x++) { const i = (y * 168 + x) * 4, j = ((167 - y) * 168 + x) * 4; for (let c = 0; c < 3; c++) im.data[i + c] = d[j + c]; im.data[i + 3] = 255; }
  toile.getContext('2d').putImageData(im, 0, 0); b.libere(); rendu.toneMapping = tm; return toile.toDataURL('image/jpeg', .85);
}
// ---------- partie ----------
let sel = [], betes = [null, null], petit = null, oeuf = null, etat = 'choix', coups = 0; const eclats = [];
const PLACE = [[-.98, -.35, .62], [.98, -.35, -.62]];
function parent(i, f) { betes[i]?.libere(); const b = betes[i] = new Bete(f); b.g.position.set(PLACE[i][0], 0, PLACE[i][1]); b.g.rotation.y = PLACE[i][2]; scene.add(b.g); b.pop = 0; b.joue('curieux'); }
function pond() {
  oeuf?.removeFromParent(); const cv = Object.assign(document.createElement('canvas'), { width: 256, height: 128 }), x = cv.getContext('2d'), [a, b] = sel.map(f => ROBES[vu(f.g, 'robe')]); x.fillStyle = a[1]; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 70; i++) { x.fillStyle = hasard([a[0], b[0], b[0], a[2]]); x.globalAlpha = .8; const px = random() * 256, r = 2 + random() * 8; for (const d of [-256, 0, 256]) { x.beginPath(); x.ellipse(px + d, random() * 0 + 12 + (i * 37 % 104), r, r * .8, 0, 0, 7); x.fill(); } }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const g = new T.SphereGeometry(.2, 32, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .2, k = 1 - .16 * y; p.setXYZ(i, p.getX(i) * k, y * .27 + .25, p.getZ(i) * k); } g.computeVertexNormals();
  oeuf = new T.Mesh(g, amb === 'album' ? new T.MeshToonMaterial({ map: t, gradientMap: DEG }) : new T.MeshPhysicalMaterial({ map: t, roughness: .45, clearcoat: .4, envMapIntensity: .5, emissiveMap: t, emissive: '#fff', emissiveIntensity: amb === 'nuit' ? .35 : 0 })); oeuf.castShadow = true; oeuf.position.set(0, 0, .75); oeuf.scale.setScalar(.01); scene.add(oeuf); coups = 0;
}
function tape() { if (etat !== 'oeuf') return; coups++; oeuf.userData.choc = 1; betes.forEach(b => b.joue('curieux')); if (coups < 3) return peint();
  const m = oeuf.material; for (let i = 0; i < 16; i++) { const e = new T.Mesh(new T.CircleGeometry(.05 + random() * .05, 3 + (i % 3)), new T.MeshBasicMaterial({ color: hasard([ROBES[vu(sel[0].g, 'robe')][1], ROBES[vu(sel[1].g, 'robe')][0]]), side: T.DoubleSide })); e.position.set((random() - .5) * .25, .25 + random() * .2, .75 + (random() - .5) * .25); e.userData.v = new T.Vector3((random() - .5) * 2.4, 1.5 + random() * 1.6, (random() - .3) * 2); scene.add(e); eclats.push(e); }
  oeuf.removeFromParent(); m.map.dispose(); m.dispose(); oeuf = null; const f = croise(...sel); petit = new Bete(f, 0); petit.g.position.set(0, 0, .75); petit.g.rotation.y = .35; petit.pop = 0; scene.add(petit.g); petit.joue('joie'); etat = 'petit'; peint();
}
const de = n => (/^[AEIOUYÉÈH]/.test(n) ? 'd’' : 'de ') + n;
function heritage(f) {
  const [a, b] = f.parents, L = [], S = [];
  for (const k of [...Object.keys(G), 'oreilles', 'museau', 'corps', 'poil']) {
    const t = texte(f.g, k), pa = texte(a.g, k) === t, pb = texte(b.g, k) === t; if (k === 'cornes' && vu(f.g, k) === 'aucune' && pa && pb) continue;
    let o = pa && pb ? 'des deux parents' : pa ? de(a.nom) : pb ? de(b.nom) : ''; let s = 0; if (!o) { if (NUM[k]) o = 'entre les deux'; else { s = 1; o = f.mute.includes(k) ? 'mutation !' : `surprise : ${de([a, b][rangVu(f.g, k)].nom)}, en secret`; } } L.push([s, t, o]);
    if (!NUM[k]) { const c = f.g[k][1 - rangVu(f.g, k)]; if (c !== vu(f.g, k)) S.push(G[k][c].toLowerCase()); }
  } L.sort((x, y) => y[0] - x[0]); return [L, S];
}
function peint() {
  const B = $('#bas'); B.hidden = false; const c = COMMANDES[nCmd]; $('#cmd').innerHTML = c ? `<small>Une voisine cherche</small><b>${c[0]}</b>` : '<b>Toutes les demandes sont faites. Bravo !</b>';
  if (etat === 'choix') { B.innerHTML = `<h1>Choisis deux parents</h1><div class="liste">${enclos.map((f, i) => `<button class="v" data-i="${i}" aria-pressed="${sel.includes(f)}"><img alt="" src="${f.img ||= portrait(f)}">${f.nom}</button>`).join('')}</div><button class="go" id="go">Attendre un œuf</button>`; $('#go').onclick = () => { etat = 'oeuf'; pond(); peint(); };
    B.querySelectorAll('.v').forEach(v => v.onclick = () => { const f = enclos[v.dataset.i]; if (sel.includes(f)) return betes[sel.indexOf(f)].joue('joie'); const i = tour; tour = 1 - tour; sel[i] = f; parent(i, f); const x = B.querySelector('.liste').scrollLeft; peint(); B.querySelector('.liste').scrollLeft = x; }); }
  else if (etat === 'oeuf') B.innerHTML = `<h1>${['Touche l’œuf pour l’aider à éclore', 'Ça bouge là-dedans…', 'Encore un petit coup !'][coups]}</h1><p>${sel[0].nom} et ${sel[1].nom} veillent dessus.</p>`;
  else { const f = petit.f, [L, S] = heritage(f), ok = c && c[1](f.g), grand = petit.but === 1; B.innerHTML = `<h1>${grand ? f.nom + ' a grandi' : 'Voici ' + f.nom}</h1>${ok ? '<p><b>C’est exactement ce que la voisine cherchait !</b></p>' : ''}<div class="deux">${grand ? '' : '<button class="go" id="gr">Faire grandir</button>'}<button class="go" id="ga">${ok ? 'Confier à la voisine' : 'Garder'}</button></div><ul>${L.map(([s, t, o]) => `<li class="${s ? 's' : ''}">${t}<small>${o}</small></li>`).join('')}</ul><p>${S.length ? 'Porte en secret : ' + S.join(', ') + '.' : 'Ne cache aucun gène.'}</p>`; B.scrollTop = 0;
    if (!grand) $('#gr').onclick = () => { petit.but = 1; petit.joue('joie'); peint(); };
    $('#ga').onclick = () => { if (ok) { nCmd++; const v = VISITEURS.shift(); if (v) enclos.unshift(v); } enclos.unshift(f); petit.libere(); petit = null; etat = 'choix'; peint(); }; }
}
let tour = 0;
// ---------- caméra et toucher ----------
let ang = 0, haut = .13, zoom = 1, bas0; const vise = new T.Vector3(0, .7, 0), doigts = new Map(); let ecart = 0;
const c0 = $('#c'); c0.onpointerdown = e => { c0.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY]); bas0 = [e.clientX, e.clientY, performance.now()]; };
c0.onpointermove = e => { const d = doigts.get(e.pointerId); if (!d) return; if (doigts.size === 1) { ang -= (e.clientX - d[0]) * .006; haut = borne(haut + (e.clientY - d[1]) * .004, -.02, .9); } d[0] = e.clientX; d[1] = e.clientY; if (doigts.size === 2) { const [a, b] = [...doigts.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ecart) zoom = borne(zoom * ecart / n, .5, 1.5); ecart = n; } };
c0.onpointerup = c0.onpointercancel = e => { doigts.delete(e.pointerId); ecart = 0; if (e.type === 'pointerup' && bas0 && Math.hypot(e.clientX - bas0[0], e.clientY - bas0[1]) < 9 && performance.now() - bas0[2] < 450) touche(e.clientX, e.clientY); };
c0.onwheel = e => { zoom = borne(zoom * (1 + e.deltaY * .001), .5, 1.5); };
function touche(x, y) { const P = new T.Vector3(); let m = null, dm = 130; const essai = (q, f) => { P.copy(q).project(cam); const d = Math.hypot((P.x + 1) / 2 * innerWidth - x, (1 - P.y) / 2 * innerHeight - y); if (d < dm) { dm = d; m = f; } }; if (oeuf) essai(new T.Vector3(0, .25, .75), tape); for (const b of [...betes, petit]) if (b) { for (const o of ['tete', 'dos']) essai(new T.Vector3().setFromMatrixPosition(b.os[o].matrixWorld), () => b.joue(random() < .55 ? 'joie' : 'curieux')); } m?.(); }
let ratio = min(2, devicePixelRatio || 1); function taille() { const w = innerWidth, h = innerHeight; rendu.setPixelRatio(ratio); rendu.setSize(w, h, false); cam.aspect = w / h; if (compo) { compo.setPixelRatio(ratio); compo.setSize(w, h); } } addEventListener('resize', taille);
function change(a) { amb = a; document.body.dataset.t = a; document.querySelectorAll('.amb button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === a)); plante(); for (const b of [...betes, petit]) b?.style(); for (const f of enclos) f.img = null; if (oeuf) { const k = coups; pond(); coups = k; } if (betes[0]) peint();
  if (a === 'nuit' && !compo) { compo = new T.EffectComposer(rendu, new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 })); compo.addPass(new T.RenderPass(scene, cam)); compo.addPass(bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), .42, .55, .82)); compo.addPass(new T.OutputPass()); taille(); } }
document.querySelectorAll('.amb button').forEach(b => b.onclick = () => change(b.dataset.a));
let av = performance.now(), somme = 0, nbi = 0; const pos = new T.Vector3();
function image(t) {
  const br = t - av, dt = min(.05, br / 1000); av = t; temps.value += dt; somme += br; nbi++;
  if (nbi >= 45) { const ms = somme / nbi; $('#fps').textContent = `${round(1000 / ms)} images/s`; if (ms > 24 && !window.fige) { if (couches > 8) { couches -= 4; POILS.g.instanceCount = couches; } else if (ratio > 1.25) { ratio = max(1.25, ratio - .35); taille(); } } somme = nbi = 0; }
  for (const b of [...betes, petit]) if (b) { if (b.pop < 1) b.pop = min(1, b.pop + dt * 3.2); b.maj(dt); }
  { const e = petit?.but === 1 ? 1.42 : .98; betes.forEach((b, i) => { b.g.position.x += ((i ? e : -e) - b.g.position.x) * min(1, dt * 2.5); }); }
  if (oeuf) { const u = oeuf.userData, s = min(1, oeuf.scale.x + dt * 3); oeuf.scale.setScalar(s); u.choc = max(0, (u.choc || 0) - dt * 1.6); oeuf.rotation.z = sin(temps.value * 30) * .22 * u.choc + sin(temps.value * 2.2) * .03 * (1 + coups * 1.5); }
  for (let i = eclats.length; i--;) { const e = eclats[i], v = e.userData.v; v.y -= 7 * dt; e.position.addScaledVector(v, dt); e.rotation.x += 6 * dt; e.rotation.y += 5 * dt; if (e.position.y < 0) { e.removeFromParent(); e.geometry.dispose(); e.material.dispose(); eclats.splice(i, 1); } }
  const large = innerWidth >= 900, asp = cam.aspect, pB = large ? 0 : borne($('#bas').offsetHeight / innerHeight, 0, .52), pres = etat === 'petit', L = pres ? mix(1.75, 3.5, doux(petit?.age || 0)) : 3.5, th = Math.tan(cam.fov * PI / 360), d = max(L / (2 * th * asp * (large ? .62 : 1)), (pres ? mix(1.25, 2.3, doux(petit?.age || 0)) : 2.2) / (2 * th * max(.3, 1 - pB - (large ? 0 : .16)))) * zoom, k = 1 - Math.exp(-dt * 4);
  vise.lerp(pos.set(0, pres ? mix(.36, .85, petit.age) : .74, pres ? .75 : .05), k); cam.position.lerp(pos.set(vise.x + sin(ang) * cos(haut) * d, max(.18, vise.y + sin(haut) * d), vise.z + cos(ang) * cos(haut) * d), image.fait ? k * 1.6 > 1 ? 1 : k * 1.6 : 1); image.fait = 1; cam.lookAt(vise); { const e = cam.position.distanceTo(vise), F = AMB[amb].brume; scene.fog.near = e + F[0]; scene.fog.far = e + F[1]; }
  cam.setViewOffset(innerWidth, innerHeight, large ? innerWidth * .13 : 0, large ? 0 : innerHeight * (pB / 2 - .07), innerWidth, innerHeight);
  if (amb === 'nuit') compo.render(); else rendu.render(scene, cam);
}
// ---------- départ ----------
try {
  MODELE = await new T.GLTFLoader().loadAsync('creature.glb'); MODELE.scene.traverse(o => { if (!o.isSkinnedMesh) return; const g = o.geometry; g.setAttribute('aInfo', g.attributes.color); g.deleteAttribute('color'); if (o.material.name === 'corps') { const p = POILS.g = new T.InstancedBufferGeometry(); for (const k in g.attributes) p.setAttribute(k, g.attributes[k]); p.setIndex(g.index); p.morphAttributes = g.morphAttributes; p.morphTargetsRelative = g.morphTargetsRelative; p.instanceCount = couches; } });
  taille(); change(amb); sel = [enclos[0], enclos[1]]; sel.forEach((f, i) => parent(i, f)); peint(); $('#att').remove(); rendu.setAnimationLoop(image);
  window.maquette = { get etat() { return etat; }, get petit() { return petit; }, betes, enclos, croise, vu, tape, change, G, camera: o => { if ('ang' in o) ang = o.ang; if ('zoom' in o) zoom = o.zoom; if ('haut' in o) haut = o.haut; }, info: rendu.info };
} catch (e) { $('#att').textContent = 'La 3D n’a pas pu démarrer sur cet appareil. ' + e.message; console.error(e); }
