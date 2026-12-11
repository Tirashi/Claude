// FIGÉ le 11/12 : cette maquette n'est plus reconstruite. Sa page (maquettes/) et son artefact restent tels quels ;
// les sources de m8/ ont continué d'évoluer pour la maquette en cours et ne lui correspondent plus. Voir figees/LISEZMOI.md.
throw new Error('Maquette figée le 11/12 : ne plus la reconstruire (voir outils/avant-l-hiver/figees/LISEZMOI.md).');
// Fabrique maquettes/avant-l-hiver-8.html à partir des morceaux de m8/ (page, simulation, vue plan, 3D, interface).
// Usage : node outils/avant-l-hiver/fabriquer-8.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const js=['sim.js','plan.js','r3d.js','style.js','ui.js'].map(f=>fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
const page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
const out=page.replace('/*__JS__*/',()=>js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-8.html'),out);
console.log('maquettes/avant-l-hiver-8.html',(out.length/1024|0)+' Ko');
