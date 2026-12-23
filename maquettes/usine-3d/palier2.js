'use strict';
/* palier2.js : le contenu du palier 2, « Ancrage » : cuivre, sable, verre, circuits, aimants, moteurs, fioles II.
   Les recettes et les machines s'ouvrent par la recherche ; le palier s'ouvre quand les fondations de l'ascenseur sont livrées. */
const PHASE1=PHASE,PHASE2={circuit:300,aimant:200,verre:300,moteur:100};
const palier=()=>P.phase.no?2:1;
// ---------------------------------------------------------------- marchandises
Object.assign(ITEMS,{cuivre:{nom:'Minerai de cuivre',col:'#c0703a'},sable:{nom:'Sable',col:'#ecdca0'},lcuivre:{nom:'Lingots de cuivre',col:'#d98a4a'},verre:{nom:'Verre',col:'#a9e4e0'},fil:{nom:'Fil de cuivre',col:'#e07a3a'},
  circuit:{nom:'Circuits',col:'#3f9a5c'},aimant:{nom:'Aimants',col:'#c8413a'},moteur:{nom:'Moteurs',col:'#5f7bc4'},paquet2:{nom:'Fioles de données II',col:'#3fb8e8'},eau:{nom:'Eau',col:'#3fa9e0'}});
const PAQUETS={paquet1:0xff7a5c,paquet2:0x4cc4ff};   // couleur de leur halo
function modelesPalier2(M){const V=THREE.Color,g0=g=>g.index?g.toNonIndexed():g,b=(w,h,l,x,y,z)=>{const g=g0(new THREE.BoxGeometry(w,h,l));g.translate(x,y,z);return g;},c=(r,h,x,y,z,axe,n)=>{const g=g0(new THREE.CylinderGeometry(r,r,h,n||10));if(axe=='x')g.rotateZ(Math.PI/2);if(axe=='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g;};
  // plusieurs couleurs dans une seule pièce : la couleur est portée par les sommets
  const peint=l=>{const C=[],G=colle(l.map(e=>e[0]));for(const [g,col] of l){const k=new V(col).convertSRGBToLinear();for(let i=0;i<g.attributes.position.count;i++)C.push(k.r,k.g,k.b);}G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return G;},MV=x=>M(0xffffff,Object.assign({vertexColors:true},x||{}));
  const tore=(r,e,y,a)=>{const g=g0(new THREE.TorusGeometry(r,e,5,12,a||Math.PI*2));g.rotateX(Math.PI/2);g.translate(0,y,0);return g;};
  GEO.II={cuivre:[GEO.pepite,M(0xb8662f)],sable:[(()=>{const g=new THREE.ConeGeometry(.2,.17,7).toNonIndexed();g.translate(0,-.02,0);return g;})(),M(0xecd98f)],lcuivre:[GEO.lingot,M(0xdf8440,{roughness:.4,metalness:.25})],
    verre:[peint([[b(.44,.05,.36,0,-.05,0),0x9fe3df],[b(.44,.05,.36,.02,.01,.01),0xc9f4f0],[b(.44,.05,.36,-.01,.07,0),0x9fe3df]]),MV({roughness:.12})],
    fil:[peint([[c(.17,.04,0,-.09,0),0x5b5f78],[tore(.13,.045,-.03),0xe8803c],[tore(.13,.045,.04),0xf09a55],[c(.07,.2,0,0,0),0x5b5f78],[c(.17,.04,0,.1,0),0x5b5f78]]),MV({roughness:.5})],
    circuit:[peint([[b(.44,.04,.36,0,-.06,0),0x2f8a4c],[b(.16,.07,.16,0,-.01,0),0x23252f],[b(.07,.06,.1,-.15,-.01,.08),0xe9e9ef],[b(.07,.09,.07,.15,0,-.09),0xf0a83a],[b(.3,.045,.03,0,-.058,.165),0xf0c04a]]),MV({roughness:.55})],
    aimant:[peint([[b(.12,.13,.24,-.12,-.03,-.04),0xd8453a],[b(.12,.13,.24,.12,-.03,-.04),0xd8453a],[b(.36,.13,.12,0,-.03,-.16),0xd8453a],[b(.12,.13,.1,-.12,-.03,.13),0xe9e9ef],[b(.12,.13,.1,.12,-.03,.13),0xe9e9ef]]),MV({roughness:.5})],
    moteur:[peint([[c(.14,.28,0,0,0,'x'),0x5f7bc4],[c(.155,.05,-.15,0,0,'x'),0x3d4054],[c(.155,.05,.15,0,0,'x'),0x3d4054],[c(.045,.14,.23,0,0,'x'),0xb4b8c6],[b(.24,.06,.24,0,-.13,0),0x3d4054],[b(.12,.07,.12,0,.15,0),0xf0a83a]]),MV({roughness:.5})],
    paquet2:[GEO.fiole,M(0x3fb8ff,{emissive:0x1890ff,emissiveIntensity:.85})],eau:[new THREE.IcosahedronGeometry(.17,1),M(0x3fa9e0,{roughness:.2})]};}

// ---------------------------------------------------------------- recettes, machines, coûts
Object.assign(REC1,{lingot:{nom:'lingots de fer',entrees:{fer:1},sortie:'lingot',n:1,duree:4},lcuivre:{nom:'lingots de cuivre',entrees:{cuivre:1},sortie:'lcuivre',n:1,duree:4},verre:{nom:'verre',entrees:{sable:2},sortie:'verre',n:1,duree:4},
  fil:{nom:'fil de cuivre',entrees:{lcuivre:1},sortie:'fil',n:2,duree:4},circuit:{nom:'circuits',entrees:{plaque:1,fil:3},sortie:'circuit',n:1,duree:4},aimant:{nom:'aimants',entrees:{lingot:1,fil:2},sortie:'aimant',n:1,duree:4},
  paquet2:{nom:'fioles de données II',entrees:{circuit:1,aimant:1},sortie:'paquet2',n:1,duree:4},moteur:{nom:'moteurs',entrees:{engrenage:2,aimant:1},sortie:'moteur',n:1,duree:8},
  fil2:{nom:'fil étiré',entrees:{lcuivre:1},sortie:'fil',n:3,duree:4,alt:1},verre2:{nom:'verre flotté',entrees:{sable:3},sortie:'verre',n:2,duree:5,alt:1},moteur2:{nom:'moteurs compacts',entrees:{engrenage:2,aimant:2},sortie:'moteur',n:2,duree:12,alt:1}});
TYPES.fonderie.choix=['lingot'];
Object.assign(TYPES.asm2,{rec:['Pièces à deux ingrédients : circuits, aimants, fioles II'],choix:['circuit','aimant','paquet2'],alt:null});
Object.assign(COUTS,{asm2:{plaque:20,beton:15,engrenage:10},pompe:{plaque:10,beton:5,engrenage:5},conduite:{plaque:.5},vapeur:{plaque:40,beton:40,verre:20,circuit:10}});
Object.assign(KW,{asm2:6,pompe:2});SOURCE.vapeur=60;
Object.assign(DEBLOQUE,{asm2:'asm2',pompe:'vapeur',conduite:'vapeur',vapeur:'vapeur'});
BARRE.find(c=>c[0]=='usi')[2].splice(3,0,'asm2');BARRE.find(c=>c[0]=='ene')[2].push('vapeur','pompe','conduite');TOUCHES[0]='asm2';TOUCHES.y='conduite';
const ouvreRecette=(t,r)=>{const c=TYPES[t].choix;if(!c.includes(r))c.push(r);},ouvrePiece=(...l)=>{for(const t of l)if(!MAT.includes(t))MAT.push(t);};

// ---------------------------------------------------------------- recherches : prix en fioles I, prix2 en fioles II
RECH.push(
  {id:'cuivre',palier:2,nom:'Le cuivre',prix:20,don:'La fonderie coule le cuivre, l\'assembleuse I en tire du fil',img:'i_lcuivre',fait(){ouvreRecette('fonderie','lcuivre');ouvreRecette('asm1','fil');}},
  {id:'verre',palier:2,nom:'Le verre',prix:20,don:'La fonderie fait du verre avec le sable du rivage',img:'i_verre',fait(){ouvreRecette('fonderie','verre');ouvrePiece('verre');}},
  {id:'asm2',palier:2,nom:'Assembleuse II',prix:30,apres:'cuivre',don:'Circuits, aimants et fioles de données II : des pièces à deux ingrédients',img:'asm2',fait(){ouvrePiece('circuit','aimant');}},
  {id:'moteur',palier:2,nom:'Les moteurs',prix:20,prix2:30,apres:'asm2',don:'Assembleuse II : 2 engrenages et 1 aimant font un moteur',img:'i_moteur',fait(){ouvreRecette('asm2','moteur');ouvrePiece('moteur');}},
  {id:'vapeur',palier:2,nom:'Eau et vapeur',prix:40,prix2:50,apres:'asm2',don:'Pompe, conduites et centrale à vapeur : 60 kW avec du charbon et de l\'eau',img:'vapeur'},
  {id:'tapis2',palier:2,nom:'Tapis rapides',prix:20,prix2:40,apres:'asm2',don:'Tous les tapis avancent moitié plus vite : environ 300 pièces par minute',img:'tapis',fait(){VIT=2.25;TYP_OUTIL.tapis.rec[0]='Jusqu\'à 300 pièces / min. Se trace en glissant';}},
  {id:'foreuse2',palier:2,nom:'Foreuses à percussion',prix:20,prix2:40,apres:'asm2',don:'Toutes les foreuses extraient moitié plus vite',img:'foreuse',fait(){BONUS.percu=1.5;majForage();}});
BONUS.percu=1;BONUS.trepan=1;BONUS.labo=1;function majForage(){BONUS.foreuse=BONUS.percu*BONUS.trepan;}
DONS.trepan=()=>{BONUS.trepan=1.2;majForage();};
const totalRech=r=>r.prix+(r.prix2||0),faitRech=r=>(P.rech.prog[r.id]||0)+((P.rech.prog2||{})[r.id]||0);
// ce qu'il reste à étudier, par sorte de paquet
function resteRech(){const r=recherche(P.rech.cours),q={};if(!r)return q;const a=r.prix-(P.rech.prog[r.id]||0),b=(r.prix2||0)-((P.rech.prog2||{})[r.id]||0);if(a>0)q.paquet1=a;if(b>0)q.paquet2=b;return q;}
// le laboratoire prend la sorte dont il a le plus en réserve parmi celles qu'il faut
function choisitPaquet(b){let m=null;for(const t in resteRech())if((b.stock[t]||0)>0&&(!m||b.stock[t]>b.stock[m]))m=t;return m;}
const prixRech=r=>`${P.rech.prog[r.id]||0} / ${r.prix} ${ico('paquet1')}${r.prix2?` &nbsp;${(P.rech.prog2||{})[r.id]||0} / ${r.prix2} ${ico('paquet2')}`:''}`;

// ---------------------------------------------------------------- contrats du palier 2
CONTRATS.push(
  {id:'hopital',palier:2,client:'Hôpital de Port-Clair',q:{circuit:60},mot:'Nos appareils sont morts la nuit de la tempête. On opère à la lampe à huile. Il nous faut des circuits.',
    dons:[{id:'labo',nom:'Échange de chercheurs',txt:'Les laboratoires étudient moitié plus vite'},{id:'fil2',nom:'Recette : fil étiré',txt:'1 lingot de cuivre → 3 fils, au lieu de 2'}]},
  {id:'phare',palier:2,client:'Phares du Nord',q:{verre:120},mot:'On rallume les phares, comme avant les satellites. Il manque les lentilles. Envoyez du verre.',
    dons:[{id:'verre2',nom:'Recette : verre flotté',txt:'3 sables → 2 verres, au lieu de 4 → 2'},{id:'cap2',nom:'Hangars à étages',txt:'Les hangars gardent 200 pièces de plus de chaque sorte'}]},
  {id:'dirig',palier:2,client:'Compagnie des dirigeables',q:{moteur:40},mot:'Sans guidage, plus un avion ne décolle. Nos dirigeables, eux, volent à vue. Il leur faut des moteurs.',
    dons:[{id:'moteur2',nom:'Recette : moteurs compacts',txt:'4 engrenages et 4 aimants → 4 moteurs, au lieu de 8 et 4'},{id:'vapeur2',nom:'Chaudières calorifugées',txt:'Les centrales à vapeur donnent 80 kW au lieu de 60'}]});
Object.assign(DONS,{cap(){BONUS.cap+=200;},cap2(){BONUS.cap+=200;},labo(){BONUS.labo=1.5;},fil2(){ouvreRecette('asm1','fil2');},verre2(){ouvreRecette('fonderie','verre2');},moteur2(){ouvreRecette('asm2','moteur2');},vapeur2(){SOURCE.vapeur=80;}});

// ---------------------------------------------------------------- objectifs
const faitP=t=>P.fait[t]||0,fraction=()=>Math.floor(avancePhase()*900);
ETAPES.push(
  {t:'Le cuivre',m:'Vos fondations tiennent. Pour ancrer la tour, il faut du courant et des ordres : du cuivre, d\'abord.',a:'Recherche « Le cuivre », puis une foreuse sur le gisement de cuivre et une fonderie réglée sur le cuivre.',v:LIEUX.cuivre,f:'rech',q:()=>[faitP('lcuivre'),20]},
  {t:'Le verre',m:'Nos opticiens pleurent de joie rien qu\'à l\'idée.',a:'Recherche « Le verre », puis du sable jusqu\'à une fonderie, et le verre au hangar.',v:LIEUX.sable,f:'rech',q:()=>[recu('verre'),20]},
  {t:'Premiers circuits',m:'Avec des circuits, une machine se souvient de ce qu\'on lui dit.',a:'Recherche « Assembleuse II ». Un circuit : 1 plaque et 3 fils. Deux bras, un par ingrédient.',v:[92,62],f:'rech',q:()=>[faitP('circuit'),10]},
  {t:'Fioles II',m:'Les anciens de l\'agence reprennent du service. Ils veulent de quoi travailler.',a:'Aimants (1 lingot, 2 fils), puis fioles II (1 circuit, 1 aimant), et tout au laboratoire.',v:[92,62],f:'rech',q:()=>[P.fait.etudie2||0,10]},
  {t:'La vapeur',m:'Le vent ne suffira plus. Rallumez une vraie centrale.',a:'Recherche « Eau et vapeur ». La pompe se pose au bord de l\'eau, une conduite relie sa bride à celle de la centrale, un bras y verse le charbon.',v:LIEUX.charbon,f:'rech',q:()=>[bats.some(b=>b.t=='vapeur'&&b.feu>0)?1:0,1]},
  {t:'L\'ancrage',m:'Le câble doit tenir à quelque chose. Il ne tiendra qu\'à vous.',a:'Livre à l\'ascenseur : 300 circuits, 200 aimants, 300 verres et 100 moteurs.',v:[151,61],f:'asc',q:()=>[P.phase.fin2?900:P.phase.no?fraction():0,900]});

// ---------------------------------------------------------------- phases de l'ascenseur
function reglePhase(){if(P.phase.faite&&!P.phase.no){P.phase.no=1;P.phase.livre={};}PHASE=P.phase.no?PHASE2:PHASE1;if(P.phase.no)ouvrePiece('charbon');}
function phaseLivree(){if(!P.phase.no){P.phase.faite=true;reglePhase();barre();fete('Les fondations de l\'ascenseur sont terminées');}else{P.phase.fin2=true;fete('L\'ancrage de l\'ascenseur est terminé');}
  setTimeout(()=>{if(fen!='fin')ouvreFen('fin');},5200);Object.assign(vue,{x:SITE.x+11.5,z:SITE.z+11.5,dist:80,pitch:.5});}
function texteFin(){const m=Math.round(temps/60);return P.phase.fin2?`<h2>La tour est ancrée</h2><p class="radio">« Ici le Contrôle. Un deuxième segment brille dans le halo. Des gens montent sur les toits pour le regarder. »</p><p>Palier 2 terminé en ${m} minutes de jeu. L'usine continue de tourner ; la suite viendra dans une prochaine mise à jour.</p><button data-ferme="1">Continuer</button>`
  :`<h2>Les fondations tiennent</h2><p class="radio">« Ici le Contrôle. On voit le halo de votre chantier depuis le continent. C'est la première lumière qu'on allume depuis la tempête. »</p><p>Palier 1 terminé en ${m} minutes de jeu. <b>Le palier 2 s'ouvre</b> : cuivre, verre, circuits, moteurs et vapeur. Il commence par la recherche « Le cuivre ».</p><p><b>Le pas de tir est prêt à construire</b> (menu Projets) : pendant que le laboratoire cherche, lance un premier satellite.</p><p>L'ascenseur ne prend plus que ses nouvelles pièces. Clique dessus pour renvoyer au hangar celles qui restent sur ses tapis.</p><button data-ferme="1">Continuer</button>`;}
