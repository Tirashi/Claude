// Fabrique maquettes/personnage-allumeur.html (page 3D autonome) : page.html + lib/GLTFLoader.js + allumeur.glb en base64.
// Avant : python allumeur.py / animer.py (voir leurs en-têtes), puis copier allumeur.glb ici. VITESSE = celle qu'affiche animer.py.
const fs=require('fs'),p=require('path'),r=p.join(__dirname,'..','..'),l=f=>fs.readFileSync(f,'utf8');
const page=l(p.join(__dirname,'page.html')).replace('/*__CHARGEUR__*/',()=>l(p.join(r,'lib','GLTFLoader.js'))).replace('/*__GLB__*/',()=>fs.readFileSync(p.join(__dirname,'allumeur.glb')).toString('base64')).replace('/*__VITESSE__*/',()=>'.679');
fs.writeFileSync(p.join(r,'maquettes','personnage-allumeur.html'),page);console.log('maquettes/personnage-allumeur.html',(page.length/1024|0)+' Ko');
