// Fabrique maquettes/avant-l-hiver-modeles.html : vitrine des modèles faits dans Blender (outils/avant-l-hiver/blender/).
// Les modèles ne sont pas dans la page : elle lit modeles/<id>.json (glTF converti par glb-en-json.js) et modeles/<id>.jpg à côté d'elle
// (publiés comme fichiers de l'artefact depuis outils/avant-l-hiver/blender/modeles/).
// Usage : (cd outils/avant-l-hiver/blender && blender -b --python fabriquer.py) puis node outils/avant-l-hiver/fabriquer-vitrine.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'vitrine-modeles');
const MV=(()=>{const c=require('crypto'),d=path.join(__dirname,'blender','modeles'),o={};for(const f of fs.readdirSync(d)){const m=f.match(/^(.+)\.glb$/);if(!m)continue;const h=c.createHash('sha1');h.update(fs.readFileSync(path.join(d,f)));for(const s of ['.jpg','-n.jpg','-r.jpg']){const j=path.join(d,m[1]+s);if(fs.existsSync(j))h.update(fs.readFileSync(j))}o[m[1]]=h.digest('hex').slice(0,8);if(fs.existsSync(path.join(d,m[1]+'-n.jpg')))o[m[1]+'#r']=1}return o})();// empreinte de chaque modèle : l'adresse change quand il change (pas de vieux modèle en cache)
const js=fs.readFileSync(path.join(__dirname,'..','..','lib','GLTFLoader.js'),'utf8')+'\n'+'\nconst MV='+JSON.stringify(MV)+';\n'+fs.readFileSync(path.join(__dirname,'..','..','orbital','js','source.js'),'utf8')+'\n'+fs.readFileSync(path.join(ici,'vitrine.js'),'utf8');
const page=fs.readFileSync(path.join(ici,'page.html'),'utf8').replace('/*__JS__*/',()=>js);
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-modeles.html'),page);
const dir=path.join(__dirname,'blender','modeles'),f=fs.readdirSync(dir);
console.log('maquettes/avant-l-hiver-modeles.html',(page.length/1024|0)+' Ko ;',f.length,'fichiers de modèles,',(f.reduce((s,x)=>s+fs.statSync(path.join(dir,x)).size,0)/1048576).toFixed(1),'Mo');
