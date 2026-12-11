// FIGÉ le 11/12 : cette maquette n'est plus reconstruite. Sa page (maquettes/) et son artefact restent tels quels ;
// les sources de m8/ ont continué d'évoluer pour la maquette en cours et ne lui correspondent plus. Voir figees/LISEZMOI.md.
throw new Error('Maquette figée le 11/12 : ne plus la reconstruire (voir outils/avant-l-hiver/figees/LISEZMOI.md).');
// Fabrique maquettes/avant-l-hiver-comparaison.html : la maquette de comparaison des directions (simulation et 3D de la maquette 8, sans la carte, avec les crochets de style).
// Usage : node outils/avant-l-hiver/fabriquer-comparaison.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const js='const GALERIE=true;\n'+['sim.js','r3d.js','style.js','comparer.js'].map(f=>fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
const page=fs.readFileSync(path.join(ici,'page-comparer.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
const out=page.replace('/*__JS__*/',()=>js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-comparaison.html'),out);
console.log('maquettes/avant-l-hiver-comparaison.html',(out.length/1024|0)+' Ko');
