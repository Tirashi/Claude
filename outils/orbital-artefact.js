// Fabrique la copie d'Orbital Corp pour son artefact claude.ai : <sortie>/index.html (scripts du jeu dedans, Three.js r128
// depuis le CDN, GLTFLoader en ligne, bouton de retour à la Ludothèque masqué) et <sortie>/modeles/<nom>.json + .jpg
// (un artefact ne sert pas les .glb : tampon embarqué en base64, comme glb-en-json.js).
// Usage : node outils/orbital-artefact.js <dossier de sortie>   puis publier tout le dossier (publish_files).
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),O=path.join(R,'orbital'),dst=process.argv[2];
if(!dst)throw new Error('dossier de sortie ?');fs.mkdirSync(path.join(dst,'modeles'),{recursive:true});
let charge=fs.readFileSync(path.join(O,'charge.js'),'utf8');
const SCRIPTS=eval(charge.match(/const SCRIPTS=(\[[\s\S]*?\]);/)[1]),MODELES=eval('(()=>{'+charge.match(/const MODELES=\[[\s\S]*?\];/)[0]+';return MODELES})()');
// modèles en JSON
for(const n of MODELES){const b=fs.readFileSync(path.join(O,'modeles',n+'.glb'));let o=12,json=null,bin=null;
  while(o<b.length){const L=b.readUInt32LE(o),ty=b.readUInt32LE(o+4),c=b.subarray(o+8,o+8+L);if(ty===0x4E4F534A)json=JSON.parse(c.toString('utf8'));else if(ty===0x004E4942)bin=c;o+=8+L}
  if(bin)json.buffers[0].uri='data:application/octet-stream;base64,'+bin.toString('base64');
  fs.writeFileSync(path.join(dst,'modeles',n+'.json'),JSON.stringify(json));
  for(const s of['.jpg','-n.jpg','-r.jpg']){const f=path.join(O,'modeles',n+s);if(fs.existsSync(f))fs.copyFileSync(f,path.join(dst,'modeles',n+s))}}
// scripts du jeu dans la page, plus de fetch
const js={};for(const f of SCRIPTS)js[f]=fs.readFileSync(path.join(O,'js',f+'.js'),'utf8');
charge=charge.replace("ld.load('modeles/'+nom+'.glb'","ld.load('modeles/'+nom+'.json'")
  .replace("const lireJs=f=>fetch('js/'+f+'.js').then(r=>{if(!r.ok)throw new Error('js/'+f+'.js : '+r.status);return r.text()});","const JS="+JSON.stringify(js).replace(/<\/script/gi,'<\\/script')+",lireJs=f=>Promise.resolve(JS[f]);");
if(!charge.includes('const JS=')||!charge.includes(".json'"))throw new Error('charge.js a changé : remplacements introuvables');
let page=fs.readFileSync(path.join(O,'index.html'),'utf8');
const gltf=fs.readFileSync(path.join(R,'lib','GLTFLoader.js'),'utf8');
page=page.replace('<script src="../lib/three.min.js"></script>','<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>')
  .replace('<script src="../lib/GLTFLoader.js"></script>',()=>'<script>'+gltf+'</script>')
  .replace('<script src="charge.js"></script>',()=>'<style>.ludo-retour{display:none!important}</style><script>window.ludoArtefact=true;\n'+charge.replace(/<\/script/gi,'<\\/script')+'</script>');
if(page.includes('../lib/')||page.includes('src="charge.js"'))throw new Error('page : remplacements introuvables');
fs.writeFileSync(path.join(dst,'index.html'),page);
console.log(path.join(dst,'index.html'),(page.length/1024|0)+' Ko,',MODELES.length,'modèles');
