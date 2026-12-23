// Fabrique maquettes/avant-l-hiver-16.html : maquette 16 « semi-futuriste » (machines de blender/semifutur.py, niveau I petit,
// niveau II plus haut ; canon de la direction A de la maquette 15).
// Même vitrine que fabriquer-vitrine.js, avec ses propres catégories. Les modèles sont lus dans modeles/<id>.json.
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'vitrine-modeles');
const CATS=`const CATS=[
  {id:'niv1',nom:'Niveau I · petit',l:[
    ['c-fonderie','Fonderie I','5 × 5','Four fermé et trapu : on ne voit pas la fonte, seulement la fente qui rougeoie et l\\'anneau chaud de la cheminée. Minerai qui entre derrière, lingots qui sortent devant.'],
    ['c-assembleuse','Assembleuse I','6 × 5','Boîte vitrée éclairée de l\\'intérieur, presse qui monte et descend sur son portique : on devine l\\'assemblage.'],
    ['c-foreuse','Foreuse I','4 × 4','Boîtier posé sur le gisement, tête qui tourne, petite fenêtre sur le minerai remonté.'],
  ]},
  {id:'niv2',nom:'Niveau II · plus haut',l:[
    ['c-fonderie2','Fonderie II','5 × 5','Tour octogonale à nervures et fentes rougeoyantes, deux cheminées, échangeur de chaleur.'],
    ['c-assembleuse2','Assembleuse II','6 × 6','Socle, tambour à joint lumineux et tête à trois outils qui tourne ; deux colonnes techniques.'],
  ]},
  {id:'defense',nom:'Défense',l:[
    ['canon','Canon','3 × 3','Gardé tel quel (direction A) : traversé par le tapis d\\'obus.'],
  ]},
];`;
let v=fs.readFileSync(path.join(ici,'vitrine.js'),'utf8');const a=v.indexOf('const CATS=['),b=v.indexOf('\n];',a)+3;
v=v.slice(0,a)+CATS+v.slice(b);
const js=fs.readFileSync(path.join(__dirname,'..','..','lib','GLTFLoader.js'),'utf8')+'\n'+v;
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8').replace('/*__JS__*/',()=>js)
 .replace("<title>Avant l'hiver — les modèles 3D</title>","<title>Avant l'hiver — maquette 16 : usines semi-futuristes</title>")
 .replace(/<meta name="claude:search" content="[^"]*">/,'<meta name="claude:search" content="Maquette 16 d\'Avant l\'hiver : usines semi-futuristes en 3D. Fonderie, assembleuse et foreuse au niveau I (petites, fermées) et au niveau II (plus hautes, plus complexes), avec les bouches de tapis intégrées à la coque ; canon traversé par un tapis.">')
 .replace('<span>· les modèles 3D</span>','<span>· maquette 16</span>')
 .replace('<p>Faits dans Blender · glisse pour tourner, pince pour zoomer</p>','<p>Usines semi-futuristes · niveau I et II · glisse pour tourner</p>');
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-16.html'),page);console.log('maquettes/avant-l-hiver-16.html',page.length>>10,'Ko');
