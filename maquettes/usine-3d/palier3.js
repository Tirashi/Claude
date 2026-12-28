'use strict';
/* palier3.js : le contenu du palier 3, « Tour » : acier, poutres, silicium, semi-conducteurs, fioles III, pylônes. Et les phases de l'ascenseur, tous paliers confondus :
   P.phase = {no: phases déjà livrées (0, 1, 2), livre: pièces de la phase en cours, faite: fondations livrées, fin3: tout est livré}. */
const PHASE3={poutre:300,semi:150,moteur:100},LES_PHASES=[PHASE1,PHASE2,PHASE3];
// ---------------------------------------------------------------- marchandises
Object.assign(ITEMS,{acier:{nom:'Acier',col:'#7d94ad'},poutre:{nom:'Poutres',col:'#d0503a'},silicium:{nom:'Silicium',col:'#8a7fd0'},semi:{nom:'Semi-conducteurs',col:'#2f9aa8'},paquet3:{nom:'Fioles de données III',col:'#b06af0'}});
PAQUETS.paquet3=0xc48aff;
function modelesPalier3({M,b,c,peint,MV}){const ic=(r,x,y,z,sx,sy)=>{let g=new THREE.OctahedronGeometry(r,0);if(g.index)g=g.toNonIndexed();g.scale(sx||1,sy||1,1);g.translate(x,y,z);return g;};
  Object.assign(GEO.II,{acier:[peint([[b(.4,.08,.13,0,-.07,-.09),0x8ea6c0],[b(.4,.08,.13,0,-.07,.09),0x7f97b2],[b(.4,.08,.13,0,.03,0),0xa9c0d8]]),MV({roughness:.35,metalness:.3})],
    poutre:[peint([[b(.56,.05,.2,0,-.1,0),0xd8553c],[b(.56,.18,.05,0,0,0),0xb8412c],[b(.56,.05,.2,0,.1,0),0xe4694e],[b(.03,.25,.21,-.275,0,0),0xf0c04a],[b(.03,.25,.21,.275,0,0),0xf0c04a]]),MV({roughness:.55})],
    silicium:[peint([[ic(.13,0,.02,0,.8,1.5),0x9a8fe0],[ic(.1,-.13,-.04,.05,.8,1.2),0x7568c4],[ic(.09,.13,-.05,-.04,.8,1.2),0xb4acee],[c(.2,.05,0,-.13,0),0x5a5578]]),MV({roughness:.18,metalness:.2})],
    semi:[peint([[b(.3,.07,.3,0,-.02,0),0x22303c],[b(.17,.03,.17,0,.03,0),0x35c4cc],...[-.1,0,.1].flatMap(p=>[[b(.05,.05,.4,p,-.06,0),0xf0c04a],[b(.4,.05,.05,0,-.06,p),0xf0c04a]])]),MV({roughness:.4})],
    paquet3:[GEO.fiole,M(0xb070ff,{emissive:0x8a30ff,emissiveIntensity:.85})]});}

// ---------------------------------------------------------------- recettes, machines, coûts
Object.assign(REC1,{acier:{nom:'acier',entrees:{lingot:2,charbon:1},sortie:'acier',n:1,duree:4},poutre:{nom:'poutres',entrees:{acier:2},sortie:'poutre',n:1,duree:4},silicium:{nom:'silicium',entrees:{sable:2,charbon:1},sortie:'silicium',n:1,duree:4},
  semi:{nom:'semi-conducteurs',entrees:{silicium:1,fil:2},sortie:'semi',n:1,duree:4},paquet3:{nom:'fioles de données III',entrees:{semi:1,poutre:1},sortie:'paquet3',n:1,duree:4},
  acier2:{nom:'acier affiné',entrees:{lingot:3,charbon:2},sortie:'acier',n:2,duree:8,alt:1},poutre2:{nom:'poutres en treillis',entrees:{acier:3},sortie:'poutre',n:2,duree:8,alt:1},semi2:{nom:'semi-conducteurs gravés',entrees:{silicium:2,fil:4},sortie:'semi',n:3,duree:12,alt:1}});
Object.assign(TYPES.acierie,{choix:['acier'],rec:['2 lingots de fer et 1 charbon → 1 acier','Deux fonderies en nourrissent une']});
Object.assign(TYPES.fourarc,{choix:['silicium'],rec:['2 sables et 1 charbon → 1 silicium','Il demande beaucoup de courant : 20 kW']});
Object.assign(TYPES.pylone,{rec:['Relie un autre pylône à 30 cases, un poteau à 12. Glisser en pose une ligne','Comme un poteau, il donne le courant à ce qui est à 6 cases']});
Object.assign(COUTS,{acierie:{plaque:40,beton:40,moteur:5},fourarc:{plaque:30,beton:30,circuit:15,moteur:5},pylone:{poutre:2,beton:4}});
Object.assign(KW,{acierie:8,fourarc:20});
Object.assign(DEBLOQUE,{acierie:'acier',fourarc:'silicium',pylone:'pylone'});
{const u=BARRE.find(c=>c[0]=='usi')[2];u.splice(u.indexOf('asm2')+1,0,'acierie','fourarc');const e=BARRE.find(c=>c[0]=='ene')[2];e.splice(e.indexOf('poteau')+1,0,'pylone');}
BONUS.hangar=0;

// ---------------------------------------------------------------- recherches
// la fiole III demande une poutre et un semi-conducteur : elle s'ouvre avec la seconde des deux recherches
const ouvreFiole3=()=>{if(P.rech.faites.acier&&P.rech.faites.silicium)ouvreRecette('asm2','paquet3');};
RECH.push(
  {id:'acier',palier:3,nom:'L\'acier',prix:25,prix2:25,don:'L\'aciérie coule l\'acier avec des lingots de fer et du charbon, l\'assembleuse I en fait des poutres',img:'acierie',fait(){ouvreRecette('asm1','poutre');ouvrePiece('poutre');ouvreFiole3();}},
  {id:'silicium',palier:3,nom:'Le silicium',prix:25,prix2:25,don:'Le four à arc tire le silicium du sable. L\'assembleuse II en fait des semi-conducteurs, et avec une poutre une fiole de données III',img:'fourarc',fait(){ouvreRecette('asm2','semi');ouvrePiece('semi');ouvreFiole3();}},
  {id:'pylone',palier:3,nom:'Haute tension',prix:10,prix2:10,prix3:10,apres:'acier',don:'Des pylônes à 30 cases l\'un de l\'autre, pour les gisements lointains',img:'pylone'},
  {id:'hangar2',palier:3,nom:'Grands hangars',prix:10,prix2:10,prix3:25,apres:'acier',don:'Chaque hangar garde 800 pièces de chaque sorte au lieu de 400, et ses drones en portent deux fois plus',img:'depot',fait(){BONUS.hangar=400;REG.charge=64;}},
  {id:'foreuse3',palier:3,nom:'Trépans au silicium',prix:10,prix2:10,prix3:30,apres:'silicium',don:'Toutes les foreuses extraient deux fois plus vite qu\'au début',img:'foreuse',fait(){BONUS.percu=2;majForage();}},
  {id:'tete',palier:3,nom:'Station de l\'ascenseur',prix:10,prix2:10,prix3:35,apres:'silicium',don:'Une station à anneau tout en haut de la tour, là où s\'accrochera le câble. Sans elle, la phase 3 ne se termine pas',img:'tete',fait(){verifiePhase();}});

// ---------------------------------------------------------------- port : contrats et améliorations
CONTRATS.push(
  {id:'pontsuspendu',palier:3,plans:2,client:'Pont du Détroit',q:{poutre:60},mot:'Deux îles, une seule école. Avec des poutres, les enfants passeraient à pied même par gros temps.'},
  {id:'reseau',palier:3,plans:2,client:'Électriciens des Îles',q:{semi:40,moteur:20},mot:'On sait refaire du courant, pas encore le partager. Des semi-conducteurs, et chaque île aidera les autres.'},
  {id:'cale',palier:3,plans:2,client:'Cale sèche de Port-Clair',q:{poutre:40,verre:80},mot:'Un grand navire attend sa coque depuis la tempête. Il ira chercher ceux qui n\'ont pas de radio.'});
Object.assign(DONS,{acier2(){ouvreRecette('acierie','acier2');},poutre2(){ouvreRecette('asm1','poutre2');},semi2(){ouvreRecette('asm2','semi2');}});
{const L=[{id:'acier2',nom:'Acier affiné',txt:'3 lingots et 2 charbons → 2 aciers, au lieu de 4 et 2',prix:1,r:'acier'},{id:'poutre2',nom:'Poutres en treillis',txt:'3 aciers → 2 poutres, au lieu de 4 → 2',prix:1,r:'acier'},
    {id:'semi2',nom:'Gravure fine',txt:'2 silicium et 4 fils → 3 semi-conducteurs, au lieu de 2',prix:2,r:'silicium'}];AMELIOS.find(g=>g[0]=='Recettes')[1].push(...L);AMELIO.push(...L);}

// ---------------------------------------------------------------- objectifs
ETAPES.push(
  {t:'L\'acier',m:'L\'ancrage tient bon. Maintenant, il faut monter. Et on ne monte pas avec des plaques.',a:'Recherche « L\'acier ». Une aciérie prend 2 lingots et 1 charbon : deux fonderies et un tapis de charbon, chacun son bras.',v:LIEUX.fer2,f:'rech',q:()=>[faitP('acier'),20]},
  {t:'Les premières poutres',m:'Une poutre bien droite, c\'est une promesse qu\'on peut tenir.',a:'Assembleuse I réglée sur les poutres : 2 aciers chacune. Elles iront à l\'ascenseur, et quelques-unes au hangar pour les pylônes.',v:[134,92],q:()=>[faitP('poutre'),20]},
  {t:'Le silicium',m:'Le sable de nos plages savait compter, autrefois. Rappelez-le-lui.',a:'Recherche « Le silicium ». Le four à arc prend du sable et du charbon. Avec du fil, une assembleuse II en fait des semi-conducteurs. Il lui faut 20 kW.',v:LIEUX.sable,f:'rech',q:()=>[faitP('semi'),20]},
  {t:'Fioles III',m:'Nos chercheurs ont ressorti les plans de la tour. Il leur manque les dernières pages.',a:'Assembleuse II : 1 semi-conducteur et 1 poutre font une fiole III. Puis lance la recherche « Station de l\'ascenseur ».',v:[92,62],f:'rech',q:()=>[P.fait.etudie3||0,10]},
  {t:'La tour',m:'On la voit depuis chez nous. Chaque matin, elle est un peu plus haute.',a:'Livre à l\'ascenseur : 300 poutres, 150 semi-conducteurs et 100 moteurs. Il lui faut aussi sa station, par la recherche.',v:[151,61],f:'asc',q:()=>[P.phase.fin3?1000:P.phase.no>1?Math.min(990,Math.floor(avancePhase()*990)):0,1000]});

// ---------------------------------------------------------------- phases de l'ascenseur
const ouvreQuand=n=>n==2?'Le palier 2 s\'ouvre quand les fondations de l\'ascenseur sont livrées':'Le palier 3 s\'ouvre quand l\'ancrage de l\'ascenseur est livré';
function reglePhase(){const F=P.phase;if(F.faite&&!F.no){F.no=1;F.livre={};}
  if(F.fin2){delete F.fin2;F.no=2;F.livre={};}   // partie finie avant le palier 3
  PHASE=LES_PHASES[F.no||0];if(F.no)ouvrePiece('charbon');}
const toutLivre=()=>Object.keys(PHASE).every(m=>(P.phase.livre[m]||0)>=PHASE[m]);
const teteManque=()=>P.phase.no==2&&!P.phase.fin3&&!P.rech.faites.tete&&toutLivre();
function verifiePhase(){if(P.phase.fin3||!toutLivre())return;if(teteManque())message('Toutes les pièces sont là. Il manque la station de l\'ascenseur : c\'est une recherche');else phaseLivree();}
// une partie commencée avec des prix plus élevés : ce qui est déjà payé ou livré en entier se termine au chargement
function solde(){const R_=P.rech;for(const r of RECH)if(!R_.faites[r.id]&&(R_.cours==r.id||R_.file.includes(r.id))&&FIOLES.every(([,p,g])=>dejaR(r,g)>=(r[p]||0))){R_.faites[r.id]=1;R_.file=R_.file.filter(i=>i!=r.id);if(R_.cours==r.id)R_.cours=R_.file.shift()||null;if(r.fait)r.fait();}
  if(P.phase.no==2)verifiePhase();}
function phaseLivree(){const F=P.phase;if(!F.no){F.faite=true;fete('Les fondations de l\'ascenseur sont terminées');}else if(F.no==1){F.no=2;F.livre={};fete('L\'ancrage de l\'ascenseur est terminé');}else{F.fin3=true;fete('La tour de l\'ascenseur est debout');}
  reglePhase();barre();pageR=null;setTimeout(()=>{if(fen!='fin')ouvreFen('fin');},5200);
  const r=F.fin3?62:0;Object.assign(vue,{x:SITE.x+11.5-Math.sin(vue.yaw)*r,z:SITE.z+11.5-Math.cos(vue.yaw)*r,dist:F.fin3?225:80,pitch:F.fin3?.42:.5});}   // la tour entière tient dans l'image
function texteFin(){const m=Math.round(temps/60),b='<button data-ferme="1">Continuer</button>';
  if(P.phase.fin3)return `<h2>La tour est debout</h2><p class="radio">« Ici le Contrôle. Une tour, et une lumière tout en haut. Les bateaux n'attendent plus les phares : ils se guident sur vous. »</p><p>Palier 3 terminé en ${m} minutes de jeu. L'usine continue de tourner. La suite se passera plus haut : le câble, puis l'orbite, dans une prochaine mise à jour.</p>${b}`;
  if(P.phase.no>1)return `<h2>La tour est ancrée</h2><p class="radio">« Ici le Contrôle. Un deuxième segment brille dans le halo. Des gens montent sur les toits pour le regarder. »</p><p>Palier 2 terminé en ${m} minutes de jeu. <b>Le palier 3 s'ouvre</b> : acier, poutres, silicium et fioles III. Il commence par les recherches « L'acier » et « Le silicium ».</p><p>Prévois du courant : une aciérie demande 8 kW, un four à arc 20. Une deuxième centrale à vapeur ne sera pas de trop.</p>${b}`;
  return `<h2>Les fondations tiennent</h2><p class="radio">« Ici le Contrôle. On voit le halo de votre chantier depuis le continent. C'est la première lumière qu'on allume depuis la tempête. »</p><p>Palier 1 terminé en ${m} minutes de jeu. <b>Le palier 2 s'ouvre</b> : cuivre, verre, circuits, moteurs et vapeur. Il commence par la recherche « Le cuivre ».</p><p><b>Le pas de tir est prêt à construire</b> (menu Projets) : pendant que le laboratoire cherche, lance un premier satellite.</p><p>L'ascenseur ne prend plus que ses nouvelles pièces. Clique dessus pour renvoyer au hangar celles qui restent sur ses tapis.</p>${b}`;}
