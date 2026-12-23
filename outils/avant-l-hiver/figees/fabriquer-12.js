// FIGÉ le 11/12 : cette maquette n'est plus reconstruite. Sa page (maquettes/) et son artefact restent tels quels ;
// les sources de m8/ ont continué d'évoluer pour la maquette en cours et ne lui correspondent plus. Voir figees/LISEZMOI.md.
throw new Error('Maquette figée le 11/12 : ne plus la reconstruire (voir outils/avant-l-hiver/figees/LISEZMOI.md).');
// Fabrique maquettes/avant-l-hiver-12.html : le calcaire, la cimenterie et le béton, sur la base de la maquette 11.
// Usage : node outils/avant-l-hiver/fabriquer-12.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const js='window.ECHELLE=2;window.REFUGE=true;window.BETON=true;\n'+['sim.js','plan.js','r3d.js','style.js','refuge.js','beton.js','ui.js'].map(f=>fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
page=page.replace('<title>Avant l\'hiver — maquette 8</title>','<title>Avant l\'hiver — maquette 12</title>').replace('<small>Maquette 8 · jouable à l\'échelle de la 7</small>','<small>Maquette 12 · le calcaire et le béton</small>');
const out=page.replace('/*__JS__*/',()=>js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-12.html'),out);
console.log('maquettes/avant-l-hiver-12.html',(out.length/1024|0)+' Ko');
