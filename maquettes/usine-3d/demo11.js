// Une partie du palier 1 qui se joue toute seule, avec les vrais outils : un curseur clique, trace et règle comme un joueur.
// La partie de l'utilisateur n'est ni lue ni écrite pendant la démonstration ; « Arrêter » recharge la page et la rend.
let DEMO=false;try{DEMO=!!sessionStorage.getItem('usine11.demo');sessionStorage.removeItem('usine11.demo');}catch(e){}
function lanceDemo(){sauve();try{sessionStorage.setItem('usine11.demo','1');}catch(e){message('Ce navigateur bloque la démonstration');return;}location.reload();}
const JOURNAL_DEMO=[];
async function joueDemo(){
  toile.setPointerCapture=()=>{};
  const div=(css,html)=>{const o=document.createElement('div');o.style.cssText=css;o.innerHTML=html||'';document.body.append(o);return o;};
  // un voile garde la souris du spectateur hors du jeu
  const voile=div('position:fixed;inset:0;z-index:50');
  const dit_=div('position:fixed;z-index:51;left:290px;right:226px;top:60px;text-align:center;font-size:18px;pointer-events:none');
  const stop=div('position:fixed;z-index:52;left:12px;bottom:12px;padding:9px 14px;border-radius:9px;background:#f6c445;color:#1c1c22;cursor:pointer','Arrêter et revenir à ma partie');stop.onclick=()=>location.reload();
  const cur=div('position:fixed;z-index:53;pointer-events:none;width:26px;height:26px','<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2v19l5-5 4 8 4-2-4-8h7z" fill="#fff" stroke="#111" stroke-width="1.6"/></svg>');
  for(const t of ['keydown','keyup'])addEventListener(t,e=>{if(e.isTrusted)e.stopImmediatePropagation();},true);
  const note=t=>JOURNAL_DEMO.push(t),image=()=>new Promise(r=>requestAnimationFrame(r)),lis=k=>k*k*(3-2*k);
  const dure=async(s,f)=>{const t0=performance.now();for(;;){await image();ditPlace();const k=Math.min(1,(performance.now()-t0)/1000/s);if(f)f(lis(k));if(k>=1)return;}},pause=s=>dure(s);
  const dit=async(t,vite)=>{dit_.innerHTML=t?`<span style="background:#10131ae6;padding:7px 14px;border-radius:8px;display:inline-block">${t}${vite?'<span style="color:#f6c445"> · accéléré</span>':''}</span>`:'';await pause(.5);};
  let mx=innerWidth/2,my=innerHeight/2;
  const ev=(cible_,t,o)=>cible_.dispatchEvent(new (t[0]=='p'?PointerEvent:MouseEvent)(t,Object.assign({bubbles:true,cancelable:true,clientX:mx,clientY:my,pointerId:1,button:0},o)));
  // le texte reste entre les panneaux ; sous une fenêtre ouverte, il passe tout en bas
  const ditPlace=()=>{dit_.style.right=(SEL?514:226)+'px';dit_.style.top=fen?'auto':'60px';dit_.style.bottom=fen?'18px':'auto';dit_.style.visibility=fen&&el('fenC').parentElement.getBoundingClientRect().bottom>innerHeight-62?'hidden':'';};
  const place=()=>{cur.style.left=mx-3+'px';cur.style.top=my-2+'px';};
  const va=async(x,y,s,jeu)=>{const a=mx,b=my;await dure(s,k=>{mx=a+(x-a)*k;my=b+(y-b)*k;place();if(jeu)ev(toile,'pointermove');else if(surToile){surToile=false;ficheEl.style.display='none';}});};
  const camera=async(x,z,dist,yaw=0,pitch=1,s=.8)=>{ficheEl.style.display='none';const v={...vue};await dure(s,k=>{const m=(a,b)=>a+(b-a)*k;Object.assign(vue,{x:m(v.x,x),z:m(v.z,z),dist:m(v.dist,dist),yaw:m(v.yaw,yaw),pitch:m(v.pitch,pitch)});});};
  const bouton=async q=>{for(let i=0;i<40&&!document.querySelector(q);i++)await pause(.1);const r=(document.querySelector(q)||(note('bouton absent : '+q),document.body)).getBoundingClientRect();await va(r.x+r.width/2,r.y+r.height/2,.35);const b=document.querySelector(q);if(b){ev(b,'pointerdown');ev(b,'pointerup');if(b.isConnected)ev(b,'click');}await pause(.15);};
  const ecran=(x,z)=>{placeCam();cam.updateMatrixWorld();const v=new THREE.Vector3(x+.5,0,z+.5).project(cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};
  const libre=(x,y)=>y>125&&y<innerHeight-200&&document.elementsFromPoint(x,y).find(e=>e!=voile)==toile;
  const surCase=async(x,z,s=.3,essai=0)=>{const q=ecran(x,z);if(!libre(...q)&&essai<3){const L=Math.hypot(x-vue.x,z-vue.z)||1,k=Math.min(1,.5*vue.dist/L);await camera(vue.x+(x-vue.x)*k,vue.z+(z-vue.z)*k,vue.dist,vue.yaw,vue.pitch,.4);return surCase(x,z,s,essai+1);}await va(...q,s,true);};
  const clic=async()=>{ev(toile,'pointerdown');ev(toile,'pointerup');await pause(.1);};
  const touche=async(k,ctrl)=>{dispatchEvent(new KeyboardEvent('keydown',{key:k,ctrlKey:!!ctrl,code:/^\d$/.test(k)?'Digit'+k:k}));dispatchEvent(new KeyboardEvent('keyup',{key:k,code:/^\d$/.test(k)?'Digit'+k:k}));await pause(.1);};
  const lache=async()=>{if(fen||trace||outil||SEL)await touche('Escape');};   // Échap sans rien à lâcher ouvrirait le menu
  const prends=async t=>{if(outil==t)return;if(!document.querySelector(`.outil[data-k=${t}]`))await bouton(`.cat[data-c=${BARRE.find(c=>c[2].includes(t))[0]}]`);await bouton(`.outil[data-k=${t}]`);};
  const pose_=async(t,x,z,d)=>{await prends(t);if(d!=null)while(dir!=d)await touche('r');const [w,h]=t=='bras'||t=='tapis'||NOEUDS.includes(t)?[1,1]:emprise(t,dir);await surCase(x+Math.floor((w-1)/2),z+Math.floor((h-1)/2),t=='bras'||t=='poteau'?.25:.35);await clic();const o=occupe.get(cle(x,z));if(!o||(o.t!=t&&o.type!=t&&o.noeud!=t))note('pas posé : '+[t,x,z,o&&o.type]+' '+msgEl.textContent);};
  const poteau=(x,z)=>pose_('poteau',x,z),eol=(x,z)=>pose_('eol',x,z);
  const trait=async(x0,z0,x1,z1,t='tapis')=>{await prends(t);await surCase(x0,z0);msgEl.textContent='';const n=FAITS.length;ev(toile,'pointerdown');await pause(.05);await va(...ecran(x1,z1),.35+Math.hypot(x1-x0,z1-z0)/80,true);await pause(.12);ev(toile,'pointerup');await pause(.1);if(FAITS.length==n&&n<60)note('tracé refusé : '+[t,x0,z0,x1,z1]+' '+msgEl.textContent);};
  const piece=async t=>{await bouton(`#sel [data-prend=${t}]`);await pause(.25);};
  const regle_=async(x,z,q)=>{await lache();await surCase(x,z);await clic();await bouton(q);await pause(.3);await lache();};
  const recette=(x,z,r)=>regle_(x,z,`#sel [data-r=${r}]`);
  // les attentes passent vite : « rythme » secondes de jeu par seconde
  const attends=async(f,rythme=35,max=1500)=>{const t0=temps;let a=performance.now();while(!f()){await image();const n=performance.now(),dt=Math.min(.06,(n-a)/1000);a=n;vue.yaw+=dt*.04;for(let i=Math.round(dt*rythme*20);i>0;i--)pas(.05);if(temps-t0>max){note('attente trop longue : '+f);return;}}};
  const calme=()=>!chantiers.length&&!PLANS.length;
  const chapitre=n=>note(n+' : '+JSON.stringify({t:Math.round(temps),st:MAT.map(m=>Math.floor(P.stock[m])),ch:chantiers.length,pl:PLANS.length,et:P.etape,kw:[Math.round(energie.demande),Math.round(energie.offre)],paq:P.fait.etudie||0,asc:P.phase.livre,port:P.port.livre}));
  place();await pause(1);
  await dit('Une île vide, un hangar, un stock de départ. Je commence par le fer.');await camera(68,52,48);await bouton('#menus [data-v="2"]');
  await pose_('foreuse',58,46,1);await trait(60,47,76,47);
  await dit('Deux éoliennes, et des poteaux pour amener le courant.');await camera(70,58,52);await eol(66,62);await eol(58,62);for(const q of [[67,67],[74,67],[79,57],[77,49],[65,49]])await poteau(...q);await lache();
  await dit('Les drones apportent les pièces, le bâtiment monte à mesure.');await camera(66,58,34,.35,.8);await attends(calme,8);await pause(1);chapitre('courant');
  await dit('Deux fonderies. Je tire du tapis vers la machine : le bras se pose tout seul.');await camera(74,46,40);for(const x of [66,72])await pose_('fonderie',x,41,1);for(const x of [68,74])await trait(x,47,x,43);
  await dit('Les lingots deviennent des plaques, et filent au hangar.');await camera(80,48,48);await pose_('asm1',82,37,1);await trait(68,39,84,39);for(const x of [68,74])await trait(x,43,x,39);await trait(84,39,91,39);await trait(91,39,91,60);await poteau(80,45);await lache();chapitre('plaques');
  await dit('Même chose pour les engrenages, avec une deuxième foreuse.');await camera(72,56,46);await pose_('foreuse',58,51,1);await trait(60,52,76,52);for(const x of [66,72])await pose_('fonderie',x,54,1);for(const x of [68,74])await trait(x,52,x,56);
  await camera(78,60,44);await pose_('asm1',82,58,1);await trait(68,60,84,60);for(const x of [68,74])await trait(x,56,x,60);await trait(84,60,90,60);await dit('La recette se choisit même pendant le chantier.');await recette(84,61,'engrenage');chapitre('engrenages');
  await dit('Il faut plus de courant. Les poteaux se glissent en ligne.');await camera(94,72,50);await trait(74,67,81,74,'poteau');await trait(81,74,105,74,'poteau');for(const x of [83,88,93,99,104])await eol(x,76);await lache();
  await dit('Le calcaire donne du béton.');await camera(76,68,44);await pose_('foreuse',61,70,1);await pose_('cim',72,69,1);await trait(62,71,74,71);await trait(74,71,88,74);await dit('Raté, trop bas. Ctrl+Z.');await touche('z',true);await pause(.6);await trait(74,71,89,71);await trait(89,71,89,62);await lache();chapitre('béton');
  await dit('Tout s\'est construit avec le stock de départ.',1);await camera(76,57,66,.25,.9);await attends(()=>calme()&&P.stock.plaque>70&&P.stock.beton>50&&P.stock.engrenage>50&&P.etape>=6);chapitre('usine');
  await dit('Une deuxième assembleuse à plaques, sur les mêmes lingots.');await camera(82,44,40);await pose_('asm1',76,32,1);await trait(78,39,78,35);await trait(78,35,88,39);await poteau(74,36);await lache();
  await dit('Place à la recherche : des fioles de données, puis un laboratoire.');await camera(82,67,38);await pose_('asm1',82,65,1);await pose_('lab',77,66,1);await trait(84,61,84,67);await trait(84,68,79,68);await recette(84,67,'paquet1');
  await bouton('#menus [data-f=rech]');await bouton('[data-rech=port]');await bouton('[data-rech=vite]');await pause(1);await lache();chapitre('recherche');
  await dit('L\'ascenseur demande 400 bétons : deux cimenteries de plus.');await camera(70,77,44);await pose_('foreuse',58,74,1);await pose_('cim',69,76,1);await trait(60,75,71,79);await trait(71,79,75,82);await poteau(65,73);await poteau(77,80);await pose_('foreuse',57,70,3);await pose_('cim',69,83,1);await trait(58,71,71,86);await trait(71,86,75,82);await trait(75,82,79,82);await trait(79,82,79,71);await camera(112,72,46);await trait(105,74,129,74,'poteau');for(const x of [109,114,119,124])await eol(x,76);await lache();chapitre('béton x3');
  await dit('Pendant ce temps, le laboratoire travaille.',1);await camera(82,68,38,.4,.75);await attends(()=>calme()&&P.stock.plaque>85);chapitre('stock');
  await dit('Du hangar à l\'ascenseur en un seul geste, bras compris.');await camera(118,64,64);for(const [z,t] of [[59,'beton'],[60,'plaque'],[61,'engrenage']]){await trait(94,z,143,z);await piece(t);}await lache();chapitre('lignes');
  await dit('L\'ascenseur reçoit ses premières pièces.',1);await camera(146,62,56,.5,.7);await attends(()=>P.rech.faites.port&&P.stock.beton>=50,50);await pause(1);chapitre('port trouvé');
  await dit('Le port est retrouvé. Je pose le terminal sur son quai.');await camera(96,98,60);await prends('port');await surCase(97,110);await clic();
  await dit('Un tapis de plus, du hangar jusqu\'au quai.');await camera(100,84,66);await trait(94,65,98,65);await piece('beton');await trait(98,65,98,109);await lache();await camera(98,63,24,.5,.7);await attends(calme,12);await pause(1.5);chapitre('pont');
  await dit('Les drones montent le terminal.',1);await camera(97,104,48,.3,.8);await attends(()=>nb('port'),25);
  await bouton('#menus [data-f=port]');await pause(1.2);await bouton('[data-ct=ville]');await pause(.6);await lache();
  await dit('Sablonne a besoin de béton pour sa digue.',1);await camera(97,106,46,.25,.75);await attends(()=>P.port.faits.ville,40);chapitre('contrat');await pause(.6);
  if(fen!='port')await bouton('#menus [data-f=port]');await pause(1.5);await bouton('[data-don=beton2]');await pause(.6);await lache();
  await dit('Le contrat donne un plan. Je l\'échange contre une meilleure recette de béton, pour mes cimenteries.');await camera(76,80,44);for(const q of [[74,72],[71,79],[71,86]])await recette(...q,'beton2');
  await dit('Il reste à nourrir les fondations.',1);await camera(120,64,90,.3,.85);await attends(()=>avancePhase()>.85,60);await camera(150,62,60,.6,.6);await attends(()=>P.phase.faite,45);chapitre('fin');
  await dit('');await pause(4);if(fen)await lache();await camera(151,61,66,1.2,.5,4);await dit('Le palier 1 est terminé. Le cuivre, maintenant.');await pause(1.5);
  // ---------------------------------------------------------------- palier 2
  const vide_=async()=>{await lache();await camera(SITE.x+SITE.w/2,SITE.z+SITE.h/2,50);await surCase(SITE.x+2,SITE.z+2);await clic();await pause(.4);if(document.querySelector('#sel [data-a=vider]'))await bouton('#sel [data-a=vider]');else note('rien à vider');await pause(.3);await lache();};
  const bras=async(l)=>{for(const q of l)await trait(...q);},sort=async(x,z,t,g)=>{await lache();await surCase(x,z);await clic();if(t)await bouton(`#sel [data-prend=${t}]`);if(g!=null)await bouton(`#sel [data-garde="${g}"]`);await pause(.3);await lache();};
  const cherche=async(...l)=>{await bouton('#menus [data-f=rech]');for(const r of l)await bouton(`[data-rech=${r}]`);await pause(1);await lache();},faite=r=>()=>!!P.rech.faites[r];
  await cherche('cuivre','verre','asm2');await dit('Le laboratoire a du travail. Tout coûte des plaques : je commence par en doubler la production.');
  await camera(70,32,46);await pose_('foreuse',63,28,1);await trait(64,29,67,24);for(const z of [22,28])await pose_('fonderie',69,z,1);await bras([[67,24,71,24],[67,29,71,29]]);await poteau(71,27);
  await camera(82,32,48);await trait(75,23,75,31);await trait(75,31,90,31);await trait(90,31,90,37);await trait(90,37,107,37);await trait(99,37,99,47);await bras([[71,24,75,24],[71,29,75,29]]);
  await camera(94,46,42);for(const z of [39,45])await pose_('asm1',93,z,1);await bras([[99,41,95,41],[99,47,95,47],[95,41,91,41],[95,47,91,47]]);for(const q of [[76,24],[84,23],[93,23],[101,23],[101,33],[98,44],[107,46]])await poteau(...q);
  await camera(112,50,46);for(const x of [106,111,116])await eol(x,42);await poteau(117,46);await lache();await recette(94,47,'engrenage');chapitre('plaques x2');
  await dit('Les drones ont de quoi faire.',1);await camera(86,40,70,.3,.85);await attends(calme,60);chapitre('fer nord');
  await dit('Le pas de tir est ouvert. La fusée veut des plaques, des engrenages et du charbon : une foreuse et un long tapis jusqu\'au hangar.');await camera(56,62,52);await pose_('foreuse',45,60,1);await trait(46,61,56,66);await trait(56,66,72,66);await trait(72,66,72,64);await trait(67,67,52,64,'poteau');await camera(80,62,46);await trait(72,64,80,64);await trait(80,64,80,56);await trait(80,56,88,59);await lache();chapitre('charbon');
  await dit('Le pas de tir se pose où l\'on veut. Trois lignes partent du hangar, une par ingrédient.');await camera(102,66,42);await pose_('tir',106,67,0);for(const [z,x,t] of [[64,107,'charbon'],[63,109,'engrenage'],[62,111,'plaque']]){await trait(94,z,x,69);await piece(t);}await sort(96,64,'charbon',0);await sort(96,63,'engrenage',0);chapitre('pas de tir');
  await dit('La fusée se monte étage par étage.',1);await camera(109,70,44,.45,.75);await attends(()=>{const b=pasDeTir();return b&&fuseePrete(b);},45);chapitre('fusée prête');
  await dit('Un seul satellite à la fois : météo, relevé ou relais. Je prends le relais : chaque fiole comptera pour une et demie.');await bouton('#menus [data-f=ciel]');await pause(2);await bouton('[data-sat=relais]');await camera(110,68,56,.45,.62,.6);await dit('');await pause(7);chapitre('satellite');
  await dit('Une nouvelle foreuse pour le cuivre, et trois fonderies.');await camera(46,38,48);await pose_('foreuse',37,39,1);await pose_('foreuse',37,43,1);await trait(38,44,41,34);await trait(41,34,58,34);for(const x of [43,49,55])await pose_('fonderie',x,28,1);await bras([45,51,57].map(x=>[x,34,x,30]));
  for(const q of [[60,28],[54,30],[48,30],[42,37]])await poteau(...q);await camera(58,24,44);await trait(45,26,61,26);await trait(61,26,61,20);await trait(61,20,70,20);await trait(70,20,70,16);await bras([45,51,57].map(x=>[x,30,x,26]));
  await camera(90,20,46);await trait(70,16,106,16);await camera(112,50,46);for(const x of [106,111,116])await eol(x,48);await lache();chapitre('cuivre posé');
  await dit('En attendant la recherche « Le cuivre ».',1);await camera(60,32,70,.3,.85);await attends(faite('cuivre'),60);await dit('La fonderie sait couler le cuivre. Je règle les trois.');await camera(50,32,42);for(const x of [45,51,57])await recette(x,31,'lcuivre');chapitre('recette cuivre');
  await dit('Du fil de cuivre, directement à côté des futures assembleuses II.');await camera(90,22,46);await pose_('asm1',78,18,0);await trait(80,16,80,20);await pose_('asm1',95,18,0);await trait(97,16,97,20);for(const x of [80,97])await recette(x,19,'fil');chapitre('fil');
  await dit('Il manque l\'assembleuse II : au laboratoire de jouer.',1);await camera(82,64,44,.4,.75);await attends(()=>faite('asm2')()&&calme(),60);chapitre('asm2 trouvée');
  await dit('La fusée suivante est prête. Je prévois déjà la relève : elle partira quand le relais retombera.');await bouton('#menus [data-f=ciel]');await pause(1);if(!P.sat.file.includes('releve'))await bouton('[data-sat=releve]');await pause(1);await lache();
  await dit('Aimants : du fil par le haut, des lingots de fer par le bas. Les bras passent d\'une machine à l\'autre.');await camera(84,26,38);await pose_('asm2',78,24,1);await pose_('bras',80,23,2);await trait(80,31,80,27);await recette(80,26,'aimant');
  await dit('Ils descendent au hangar, par-dessus les lingots et les plaques.');await trait(85,26,85,33);await trait(80,27,85,27);await camera(88,42,52);await trait(89,33,89,60);await trait(85,33,89,33);await lache();chapitre('aimants');
  await dit('Circuits : trois machines l\'une sur l\'autre, fil, circuits et plaques.');await camera(100,28,42);await pose_('asm2',95,24,1);await pose_('bras',97,23,2);await pose_('asm1',95,31,0);await pose_('bras',97,30,0);await trait(97,37,97,33);await camera(102,42,54);await trait(102,26,102,42);await trait(97,27,102,27);await trait(102,42,104,42);await trait(104,42,104,58);await trait(104,58,93,58);await lache();chapitre('circuits');
  await dit('Les stocks se remplissent.',1);await camera(92,38,66,.35,.85);await attends(()=>calme()&&recu('circuit')>=3&&recu('aimant')>=3,60);chapitre('premiers circuits');
  await dit('La fiole II se fabrique contre le hangar : un bras prend les deux pièces, un autre nourrit un laboratoire.');await camera(95,54,34);await pose_('asm2',92,51,1);await pose_('bras',93,57,0);await recette(94,53,'paquet2');await pose_('lab',99,52,1);await pose_('bras',98,53,1);await poteau(98,50);await cherche('vapeur','moteur');chapitre('fioles II');
  await dit('Au tour du verre, avec le sable du rivage.');await camera(44,84,48);await pose_('foreuse',30,79,1);await pose_('fonderie',39,78,1);await trait(31,80,41,80);await trait(41,80,46,80);await trait(46,80,46,91);for(const x of [34,39])await eol(x,85);await poteau(38,84);
  await camera(72,88,60);await trait(46,91,92,91);await trait(92,91,92,75);await camera(92,72,36);await trait(92,75,91,75);await trait(91,75,91,62);await recette(41,81,'verre');await lache();chapitre('verre');
  await dit('Le laboratoire étudie les deux sortes de fioles à la fois.',1);await camera(92,60,56,.3,.8);await attends(faite('vapeur'),60);chapitre('vapeur trouvée');
  await dit('L\'eau et la vapeur : une foreuse sur le charbon, une centrale, une pompe au bord de la mer.');await camera(34,61,48);await pose_('vapeur',29,57,3);await pose_('foreuse',41,59,3);await trait(42,61,33,61);await camera(20,60,44);await pose_('pompe',10,59);
  await dit('La conduite va d\'une bride à l\'autre.');await trait(11,60,32,60,'conduite');await camera(50,66,52);await trait(67,67,27,67,'poteau');await trait(27,67,14,64,'poteau');await lache();chapitre('vapeur posée');
  await dit('Les drones montent la centrale.',1);await camera(30,60,40,.5,.75);await attends(()=>calme()&&bats.some(b=>b.t=='vapeur'&&b.feu>0),60);await pause(2.5);chapitre('vapeur en marche');
  await dit('60 kW de plus : je double les aimants et les circuits.');await camera(92,24,48);await pose_('foreuse',63,32,1);await trait(64,33,67,36);await pose_('fonderie',69,34,1);await trait(67,35,71,35);await trait(75,37,75,31);await trait(71,35,75,35);
  await camera(94,26,46);for(const [x,v] of [[87,85],[104,102]]){await pose_('asm1',x,18,0);await trait(x+2,16,x+2,20);await recette(x+2,19,'fil');await pose_('asm2',x,24,1);await pose_('bras',x+2,23,2);await trait(x+2,27,v,27);}
  await recette(89,26,'aimant');await trait(88,31,88,27);await pose_('asm1',104,31,0);await pose_('bras',106,30,0);await trait(106,37,106,33);await lache();chapitre('x2');
  await dit('Les moteurs, eux aussi contre le hangar : engrenages et aimants entrent, moteurs ressortent.',1);await camera(95,66,38,.2,.9);await attends(faite('moteur'),60);await pose_('asm2',92,67,1);await pose_('bras',93,66,2);await pose_('bras',95,66,0);await recette(94,69,'moteur');await lache();chapitre('moteurs');
  await dit('Les trois lignes de l\'ascenseur changent de pièce : circuits, verre, aimants.');await camera(100,63,30);await sort(96,59,'circuit',0);await sort(96,60,'verre',0);await sort(96,61,'aimant');await vide_();chapitre('ascenseur 2');
  await dit('L\'usine tourne seule. La tour s\'ancre, pièce après pièce.',1);await camera(100,46,96,.3,.85);await attends(()=>(P.phase.livre.aimant||0)>=200,60,3000);chapitre('aimants livrés');
  await dit('Les 200 aimants sont livrés : la ligne passe aux moteurs.');await camera(100,64,30);await sort(96,61,'moteur',0);await vide_();await dit('',1);await camera(146,62,60,.5,.65);await attends(()=>avancePhase()>.93,60,3000);chapitre('bientôt');await attends(()=>P.phase.fin2,30,3000);chapitre('fin 2');
  await dit('');await pause(4);if(fen)await lache();await camera(151,61,66,1.2,.5,4);await dit('La tour est ancrée. À toi de jouer.');note('messages : '+msgEl.textContent);note('FINI');
}
