// Fabrique maquettes/avant-l-hiver-13.html : le vrai début de partie (Refuge seul, lot de départ, éolienne, tutoriel), sur la base de la maquette 12.
// Usage : node outils/avant-l-hiver/fabriquer-13.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const js='window.ECHELLE=2;window.REFUGE=true;window.BETON=true;window.DEBUT=true;\n'+['sim.js','plan.js','r3d.js','style.js','refuge.js','beton.js','debut.js','ui.js','qol.js'].map(f=>fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
page=page.replace('<title>Avant l\'hiver — maquette 8</title>','<title>Avant l\'hiver — maquette 13</title>').replace('<small>Maquette 8 · jouable à l\'échelle de la 7</small>','<small>Maquette 13 · le vrai début de partie</small>');
const out=page.replace('/*__JS__*/',()=>js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-13.html'),out);
console.log('maquettes/avant-l-hiver-13.html',(out.length/1024|0)+' Ko');
