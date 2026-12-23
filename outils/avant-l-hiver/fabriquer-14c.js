// Fabrique maquettes/avant-l-hiver-14c.html : vitrine pour téléphone, le hangar en code et le hangar Blender côte à côte (pas de partie). Avant : blender -b --python outils/avant-l-hiver/blender/hangar.py. Base : la 14, du tutoriel au premier satellite (concept du 12/12 : hangar à drones, site de lancement, saboteurs), sur la base de la maquette 13.
// Usage : node outils/avant-l-hiver/fabriquer-14c.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const js='window.ECHELLE=2;window.REFUGE=true;window.BETON=true;window.DEBUT=true;window.FUSEE=true;\n'+['sim.js','plan.js','r3d.js','style.js','refuge.js','beton.js','debut.js','fusee.js','GLTF','blender.js','ui.js','qol.js','vitrine.js'].map(f=>f==='GLTF'?fs.readFileSync(path.join(__dirname,'..','..','lib','GLTFLoader.js'),'utf8'):fs.readFileSync(path.join(ici,f),'utf8')).join('\n');
const bl=path.join(__dirname,'blender'),b64=f=>fs.readFileSync(path.join(bl,'modeles',f)).toString('base64');
const donnees='window.HANGAR_GLB="'+b64('hangar.glb')+'";window.HANGAR_TEX="'+b64('hangar.jpg')+'";\n';
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('/*__JS__*/'))throw new Error('repère /*__JS__*/ introuvable');
page=page.replace('<title>Avant l\'hiver — maquette 8</title>','<title>Avant l\'hiver — vitrine des hangars</title>').replace('<small>Maquette 8 · jouable à l\'échelle de la 7</small>','<small>Vitrine : hangar en code et hangar Blender</small>').replace(/<meta name="claude:search" content="[^"]*">/,'<meta name="claude:search" content="Vitrine 3D à regarder sur téléphone : deux versions du même hangar industriel côte à côte, l\'une construite en code, l\'autre modélisée dans Blender (bardage nervuré, chanfreins, occlusion ambiante). On tourne autour au doigt et on zoome pour comparer les détails.">');
const out=page.replace('/*__JS__*/',()=>donnees+js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-14c.html'),out);
console.log('maquettes/avant-l-hiver-14c.html',(out.length/1024|0)+' Ko');
