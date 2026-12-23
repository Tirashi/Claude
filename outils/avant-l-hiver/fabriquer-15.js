// Fabrique maquettes/avant-l-hiver-15.html : maquette 15 « trappes et silhouettes » (direction A : modèles détaillés
// avec trappes d'entrée / sortie ; direction B : machines simples façon Dyson Sphere Program, blender/variantes.py).
// Même vitrine que fabriquer-vitrine.js, avec ses propres catégories. Les modèles sont lus dans modeles/<id>.json.
const fs=require('fs'),path=require('path'),ici=path.join(__dirname,'vitrine-modeles');
const CATS=`const CATS=[
  {id:'a',nom:'A · détaillé + trappes',l:[
    ['fonderie','Fonderie (A)','5 × 5','Entrée verte à l\\'arrière, sortie orange devant, à hauteur de tapis : cadre, lanières en caoutchouc et voyant.'],
    ['assembleuse','Assembleuse (A)','6 × 6','Deux entrées à l\\'arrière (aux places exactes du jeu), une sortie devant.'],
    ['canon','Canon (A)','3 × 3','Traversé par le tapis d\\'obus : il entre derrière, passe sous la tourelle et ressort devant.'],
    ['foreuse','Foreuse (A)','4 × 4','Escalier retiré ; le tapis de sortie est à la place de la trappe du jeu.'],
  ]},
  {id:'b',nom:'B · simple façon DSP',l:[
    ['b-fonderie','Fonderie (B)','5 × 5','Four électrique rond : trois électrodes, bandeau qui rougeoie, goulotte d\\'entrée, lingotière de sortie.'],
    ['b-assembleuse','Assembleuse (B)','6 × 6','Plate-forme ouverte : quatre bras robots jaunes autour d\\'une table tournante, sous un portique lumineux.'],
    ['b-canon','Canon (B)','3 × 3','Socle traversé par le tapis, tourelle octogonale blanche à œil cyan.'],
  ]},
];`;
let v=fs.readFileSync(path.join(ici,'vitrine.js'),'utf8');const a=v.indexOf('const CATS=['),b=v.indexOf('\n];',a)+3;
v=v.slice(0,a)+CATS+v.slice(b);
const js=fs.readFileSync(path.join(__dirname,'..','..','lib','GLTFLoader.js'),'utf8')+'\n'+v;
let page=fs.readFileSync(path.join(ici,'page.html'),'utf8').replace('/*__JS__*/',()=>js)
 .replace("<title>Avant l'hiver — les modèles 3D</title>","<title>Avant l'hiver — maquette 15 : trappes et silhouettes</title>")
 .replace(/<meta name="claude:search" content="[^"]*">/,'<meta name="claude:search" content="Maquette 15 d\'Avant l\'hiver : deux directions pour les machines 3D. A : modèles détaillés avec trappes d\'entrée et de sortie à hauteur de tapis, canon traversé par un tapis. B : machines simples et lisibles façon Dyson Sphere Program (four électrique, assembleuse à bras robots, tourelle).">')
 .replace('<span>· les modèles 3D</span>','<span>· maquette 15</span>')
 .replace('<p>Faits dans Blender · glisse pour tourner, pince pour zoomer</p>','<p>A détaillé + trappes · B simple façon DSP · glisse pour tourner</p>');
fs.writeFileSync(path.join(__dirname,'..','..','maquettes','avant-l-hiver-15.html'),page);console.log('maquettes/avant-l-hiver-15.html',page.length>>10,'Ko');
