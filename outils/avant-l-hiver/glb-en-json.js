// Convertit les modèles .glb de blender/modeles/ en glTF JSON (tampon embarqué en base64) pour la publication en artefact,
// qui ne sert pas les .glb. Usage : node outils/avant-l-hiver/glb-en-json.js <dossier de sortie>  (copie aussi les .jpg)
const fs=require('fs'),path=require('path'),src=path.join(__dirname,'blender','modeles'),dst=process.argv[2];
if(!dst)throw new Error('dossier de sortie ?');fs.mkdirSync(dst,{recursive:true});let n=0,t=0;
for(const f of fs.readdirSync(src)){const p=path.join(src,f);
  if(f.endsWith('.jpg')){fs.copyFileSync(p,path.join(dst,f));t+=fs.statSync(p).size;continue}
  if(!f.endsWith('.glb'))continue;const b=fs.readFileSync(p);if(b.readUInt32LE(0)!==0x46546c67)throw new Error(f+' : pas un glb');
  let o=12,json=null,bin=null;while(o<b.length){const L=b.readUInt32LE(o),ty=b.readUInt32LE(o+4),c=b.subarray(o+8,o+8+L);if(ty===0x4E4F534A)json=JSON.parse(c.toString('utf8'));else if(ty===0x004E4942)bin=c;o+=8+L}
  if(bin){json.buffers[0].uri='data:application/octet-stream;base64,'+bin.toString('base64')}
  const out=JSON.stringify(json);fs.writeFileSync(path.join(dst,f.replace(/\.glb$/,'.json')),out);n++;t+=out.length}
console.log(n,'modèles convertis,',(t/1048576).toFixed(1),'Mo en tout');
