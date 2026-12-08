// Fabrique maquettes/avant-l-hiver-4.html : la partie de la maquette 2 (source.html) avec le rendu 3D fait main de r3d-4.js.
// Usage : node outils/avant-l-hiver/fabriquer-4.js
const fs=require('fs'),path=require('path');
const ici=__dirname,src=fs.readFileSync(path.join(ici,'source.html'),'utf8'),r3d=fs.readFileSync(path.join(ici,'r3d-4.js'),'utf8');
const a=src.indexOf('const KGEO={};'),b=src.indexOf('/* ---------- son ---------- */');
let out=src.slice(0,a)+r3d+src.slice(b);
const R=[
 ['<script>/*__KAYKIT__*/</script>\n',''],
 ['requestAnimationFrame(frame);\n}','requestAnimationFrame(frame);\nwindow.AH={get S(){return S},place,TUTO,cam,setDA,step}; // pour les essais\n}'],
 ['<small>Maquette 2 · 3D et vue en plan</small>','<small>Maquette 4 · 3D faite main, soignée</small>'],
 ['<button data-da="a">A · Fait main</button><button data-da="b">B · Modèles KayKit</button>','<button data-da="a">3D</button>'],
 [/avant-hiver-2-da/g,'avant-hiver-4-da'],
 [/<h2>Avant l'hiver · maquette 2<\/h2>[\s\S]*?<p>Pour commencer/,`<h2>Avant l'hiver · maquette 4</h2><p>La même partie (\${GOAL} lingots en \${DAYS} jours), en 3D entièrement faite main, plus soignée : tapis qui tournent pour de vrai dans les virages, ressources qu'on reconnaît d'un coup d'œil (minerai de fer rouillé, charbon noir et brillant, bûches, lingots dorés), et des <b>bouches</b> sur les machines.</p>
  <p><b>Entrées</b> en vert-bleu, <b>sortie</b> en orange : quand un tapis s'y branche, le volet se lève et le voyant s'allume (vert si la machine tourne). Avec l'outil tapis (touche 1), des anneaux au sol montrent où brancher. Au-dessus des machines, une pastille dit ce qu'elles prennent et ce qu'elles donnent, en rouge ce qui manque.</p>
  <p><b>Vue plan</b> (touche Tab) : glisse pour sélectionner, <b>Ctrl+C</b> / <b>Ctrl+V</b> pour copier-coller (R tourne), comme dans la maquette 2.</p>
  <p>Pour commencer`],
];
for(const[x,y]of R){const n=out.replace(x,y);if(n===out)throw new Error('introuvable : '+x);out=n}
fs.writeFileSync(path.join(ici,'..','..','maquettes','avant-l-hiver-4.html'),out);
console.log('maquettes/avant-l-hiver-4.html',(out.length/1024|0)+' Ko');
