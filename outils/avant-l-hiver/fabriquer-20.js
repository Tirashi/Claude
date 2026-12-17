// Fabrique maquettes/avant-l-hiver-20.html : la maquette 17 sur la nouvelle carte, l'île entière (plan A de la maquette 19, validé le 15/12).
// (D'après fabriquer-17.js, la maquette 14 avec les modèles faits dans Blender)
// (vitrine validée le 13/12). Les modèles ne sont pas dans la page : elle charge modeles/<nom>.json et <nom>.jpg, publiés à côté
// (node outils/avant-l-hiver/glb-en-json.js <dossier> les prépare). Touche M : revenir aux modèles écrits en code.
// Usage : node outils/avant-l-hiver/fabriquer-20.js
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'m8');
const NOMS=['foreuse','forestiere','fonderie','cimenterie','assembleuse1','assembleuse','eolienne','centrale','poteau','pylone','hangar','hangar2','tourlog','cargo','centralebois','pompe','vapeur','panneau','stockage','canon','site',
  'fusionneur','separateur','passage','passage-debut','passage-milieu','passage-fin','i-fer','i-cuivre','i-charbon','i-calcaire','drone','saboteur','barge','chasseur','basechasseurs',
  'tapis','tapis-virage','pin','pin2','sapin','bouleau','pin-lod','pin2-lod','sapin-lod','bouleau-lod','buisson','souche','rochers','gisement-fer','gisement-cuivre','gisement-charbon','gisement-calcaire',
  ...['bois','fer','cuivre','charbon','calcaire','lingot','lcuivre','plaque','fil','moteur','beton','obus'].map(r=>'r-'+r)];
const jeu='window.ILE=true;window.CALE=[45,50];window.ECHELLE=2;window.REFUGE=true;window.BETON=true;window.DEBUT=true;window.FUSEE=true;window.RESSENTI=true;window.CONFORT=true;window.GIS_A=true;window.CHASSE=true;\n'+['ile.js','sim.js','plan.js','r3d.js','style.js','refuge.js','beton.js','debut.js','fusee.js','modeles3d.js','ressenti.js','confort.js','gisements.js','chasse.js','recherche.js','deblocage.js','drones.js','energie.js','ui.js','qol.js','menu.js','bandeau.js','raccourcis.js','sauvegarde.js'].map(f=>fs.readFileSync(path.join(ici,f),'utf8')).join('\n').replace("{id:'intro',t:'Avant l\\'hiver',","{id:'intro',t:'Avant l\\'hiver · maquette 20 : l\\'île entière',");
if(!jeu.includes('maquette 20 :'))throw new Error('titre du tutoriel introuvable');
const gltf=fs.readFileSync(path.join(__dirname,'..','..','lib','GLTFLoader.js'),'utf8');
// préchargement : la partie ne démarre qu'avec tous les modèles (un modèle qui manque garde son dessin écrit en code)
const MV=(()=>{const c=require('crypto'),d=path.join(__dirname,'blender','modeles'),o={};for(const f of fs.readdirSync(d)){const m=f.match(/^(.+)\.glb$/);if(!m)continue;const h=c.createHash('sha1');h.update(fs.readFileSync(path.join(d,f)));for(const s of ['.jpg','-n.jpg','-r.jpg']){const j=path.join(d,m[1]+s);if(fs.existsSync(j))h.update(fs.readFileSync(j))}o[m[1]]=h.digest('hex').slice(0,8);if(fs.existsSync(path.join(d,m[1]+'-n.jpg')))o[m[1]+'#r']=1}return o})();// empreinte de chaque modèle : l'adresse change quand il change (pas de vieux modèle en cache)
const charge=`
window.B3D={sc:{},on:true,ok:false};
(function(){const N=${JSON.stringify(NOMS)},MV=${JSON.stringify(MV)},el=document.createElement('div');el.id='b3dCharge';document.body.appendChild(el);
  const st=document.createElement('style');st.textContent='#b3dCharge{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:#c9d8e4;font:600 15px Outfit,Inter,sans-serif;color:#24303a}';document.head.appendChild(st);
  let n=0;const maj=()=>{el.textContent='Chargement des modèles 3D… '+n+' / '+N.length};maj();
  const tl=new THREE.TextureLoader(),ld=new THREE.GLTFLoader();
  Promise.all(N.map(nom=>new Promise(ok=>{const tx=tl.load('modeles/'+nom+'.jpg'+(MV[nom]?'?v='+MV[nom]:''));tx.flipY=false;tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;
    // relief cuit (17/12) : normal map et usure des arêtes (rugosité), pour les modèles qui en ont
    const rel=MV[nom+'#r']?['-n','-r'].map(s=>{const t=tl.load('modeles/'+nom+s+'.jpg?v='+MV[nom]);t.flipY=false;t.anisotropy=4;return t}):null;
    ld.load('modeles/'+nom+'.json'+(MV[nom]?'?v='+MV[nom]:''),g=>{const sc=g.scene,mats=new Map();
      // la texture cuite (couleur procédurale × occlusion) habille le corps ; les pièces animées gardent leurs couleurs
      sc.traverse(o=>{if(!o.isMesh)return;let corps=false;for(let p=o;p;p=p.parent)if(p.name==='Corps')corps=true;
        if(corps&&o.geometry.attributes.uv){let m=mats.get(o.material);if(!m){m=o.material.clone();m.map=tx;m.color.set(0xffffff);if(rel){m.normalMap=rel[0];m.normalScale.set(1,-1);m.roughnessMap=rel[1]}mats.set(o.material,m)}o.material=m}});
      B3D.sc[nom]=sc;n++;maj();ok()},undefined,e=>{console.error('modèle',nom,e);n++;maj();ok()})}))).then(()=>{B3D.ok=Object.keys(B3D.sc).length>0;el.remove();DEMARRER()})})();
`;
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8');
if(!page.includes('{\n/*__JS__*/\n}'))throw new Error('repère /*__JS__*/ introuvable');
page=page.replace('<title>Avant l\'hiver — maquette 8</title>','<title>Avant l\'hiver — maquette 20</title>').replace('<small>Maquette 8 · jouable à l\'échelle de la 7</small>','<small>Maquette 20 · l\'île entière</small>').replace(/<meta name="claude:search" content="[^"]*">/,'<meta name="claude:search" content="Maquette jouable d\'un jeu d\'usine en 3D pour ordinateur, façon Captain of Industry, avec ses modèles 3D faits dans Blender (style semi-futuriste) : hangar de stockage dont les drones bâtissent les plans en hologramme, foreuses, forestière, fonderie, cimenterie, assembleuses, éolienne, centrale, tapis et aiguillages, canons contre les robots saboteurs débarqués par barge, site de lancement et sa fusée. Tutoriel guidé du début au premier lancement.">');
const out=page.replace('{\n/*__JS__*/\n}',()=>gltf+'\n'+charge+'function DEMARRER(){\n'+jeu+'\n}');
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-20.html'),out);
console.log('maquettes/avant-l-hiver-20.html',(out.length/1024|0)+' Ko');
