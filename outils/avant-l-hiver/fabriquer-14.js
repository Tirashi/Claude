// Fabrique maquettes/avant-l-hiver-14.html : du tutoriel au premier satellite (concept du 12/12 : hangar à drones, site de lancement, saboteurs), sur la base de la maquette 13.
// Usage : node outils/avant-l-hiver/fabriquer-14.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const js='window.ECHELLE=2;window.REFUGE=true;window.BETON=true;window.DEBUT=true;window.FUSEE=true;\n'+['sim.js','plan.js','r3d.js','style.js','refuge.js','beton.js','debut.js','fusee.js','ui.js','qol.js'].map(f=>fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
page=page.replace('<title>Avant l\'hiver — maquette 8</title>','<title>Avant l\'hiver — maquette 14</title>').replace('<small>Maquette 8 · jouable à l\'échelle de la 7</small>','<small>Maquette 14 · du tutoriel au premier satellite</small>').replace(/<meta name="claude:search" content="[^"]*">/,'<meta name="claude:search" content="Maquette jouable d\'un jeu d\'usine en 3D pour ordinateur, façon Captain of Industry : on pose un hangar de stockage dont les drones bâtissent les plans en hologramme, on monte une petite usine (bois, fer, béton, centrale au charbon) et on repousse des robots saboteurs débarqués par barge. But : charger la fusée du site de lancement et mettre en orbite un satellite qui allume la mini-carte. Tutoriel guidé du début au premier lancement.">');
const out=page.replace('/*__JS__*/',()=>js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-14.html'),out);
console.log('maquettes/avant-l-hiver-14.html',(out.length/1024|0)+' Ko');
