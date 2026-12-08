// Fabrique maquettes/avant-l-hiver-5.html à partir des morceaux de m5/ (page, simulation, vue plan, 3D, interface).
// Usage : node outils/avant-l-hiver/fabriquer-5.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m5');
const js=['sim.js','plan.js','r3d.js','ui.js'].map(f=>fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
const page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
const out=page.replace('/*__JS__*/',()=>js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-5.html'),out);
console.log('maquettes/avant-l-hiver-5.html',(out.length/1024|0)+' Ko');
