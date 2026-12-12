// Fabrique maquettes/avant-l-hiver-14b.html : la maquette 14 avec le hangar fait dans Blender (comparatif, touche M). Avant : blender -b --python outils/avant-l-hiver/blender/hangar.py. Base : la 14, du tutoriel au premier satellite (concept du 12/12 : hangar à drones, site de lancement, saboteurs), sur la base de la maquette 13.
// Usage : node outils/avant-l-hiver/fabriquer-14b.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const js='window.ECHELLE=2;window.REFUGE=true;window.BETON=true;window.DEBUT=true;window.FUSEE=true;\n'+['sim.js','plan.js','r3d.js','style.js','refuge.js','beton.js','debut.js','fusee.js','GLTF','blender.js','ui.js','qol.js'].map(f=>f==='GLTF'?fs.readFileSync(path.join(__dirname,'..','..','lib','GLTFLoader.js'),'utf8'):fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
const bl=path.join(__dirname,'blender'),b64=f=>fs.readFileSync(path.join(bl,'modeles',f)).toString('base64');
const donnees='window.HANGAR_GLB="'+b64('hangar.glb')+'";window.HANGAR_TEX="'+b64('hangar.jpg')+'";\n';
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
page=page.replace('<title>Avant l\'hiver — maquette 8</title>','<title>Avant l\'hiver — maquette 14 · Blender</title>').replace('<small>Maquette 8 · jouable à l\'échelle de la 7</small>','<small>Maquette 14 · hangar fait dans Blender (touche M)</small>').replace(/<meta name="claude:search" content="[^"]*">/,'<meta name="claude:search" content="Maquette jouable d\'un jeu d\'usine en 3D pour ordinateur, façon Captain of Industry : on pose un hangar de stockage dont les drones bâtissent les plans en hologramme, on monte une petite usine (bois, fer, béton, centrale au charbon) et on repousse des robots saboteurs débarqués par barge. But : charger la fusée du site de lancement et mettre en orbite un satellite qui allume la mini-carte. Tutoriel guidé du début au premier lancement.">');
const out=page.replace('/*__JS__*/',()=>donnees+js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-14b.html'),out);
console.log('maquettes/avant-l-hiver-14b.html',(out.length/1024|0)+' Ko');
