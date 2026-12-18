// Fabrique maquettes/avant-l-hiver-21.html : Orbital Corp, la boucle en accéléré (ascenseur orbital en six phases,
// concurrent à l'horizon, contrats du port) ; deux directions pour l'ascenseur (A treillis et ruban, B colonne d'ancrage).
// Les modèles ne sont pas dans la page : elle charge modeles/<nom>.json et .jpg (glb-en-json.js), publiés à côté.
// Usage : node outils/avant-l-hiver/fabriquer-21.js
const fs=require('fs'),path=require('path');
const NOMS=['ascenseurA','ascenseurB','tapis','hangar','fonderie','assembleuse','assembleuse1','cimenterie','foreuse','tourlog','stockage','eolienne','panneau','pin','sapin','bouleau','pin2','rochers'];
const dm=path.join(__dirname,'blender','modeles');
const MOD=NOMS.map(n=>[n,fs.existsSync(path.join(dm,n+'-n.jpg'))?1:0]);
const gltf=fs.readFileSync(path.join(__dirname,'..','..','lib','GLTFLoader.js'),'utf8');
let p=fs.readFileSync(path.join(__dirname,'m21','source.html'),'utf8');
p=p.replace('/*__GLTF__*/',()=>gltf).replace('[]/*__MODELES__*/',JSON.stringify(MOD));
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-21.html'),p);
console.log('maquettes/avant-l-hiver-21.html',(p.length/1024|0)+' Ko');
module.exports={NOMS};
