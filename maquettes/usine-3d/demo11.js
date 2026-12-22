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
  const dit_=div('position:fixed;z-index:51;left:300px;right:300px;top:130px;text-align:center;font-size:18px;pointer-events:none');
  const stop=div('position:fixed;z-index:52;left:12px;bottom:12px;padding:9px 14px;border-radius:9px;background:#f6c445;color:#1c1c22;cursor:pointer','Arrêter et revenir à ma partie');stop.onclick=()=>location.reload();
  const cur=div('position:fixed;z-index:53;pointer-events:none;width:26px;height:26px','<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2v19l5-5 4 8 4-2-4-8h7z" fill="#fff" stroke="#111" stroke-width="1.6"/></svg>');
  for(const t of ['keydown','keyup'])addEventListener(t,e=>{if(e.isTrusted)e.stopImmediatePropagation();},true);
  const note=t=>JOURNAL_DEMO.push(t),image=()=>new Promise(r=>requestAnimationFrame(r)),lis=k=>k*k*(3-2*k);
  const dure=async(s,f)=>{const t0=performance.now();for(;;){await image();const k=Math.min(1,(performance.now()-t0)/1000/s);if(f)f(lis(k));if(k>=1)return;}},pause=s=>dure(s);
  const dit=async(t,vite)=>{dit_.innerHTML=t?`<span style="background:#10131ae6;padding:7px 14px;border-radius:8px;display:inline-block">${t}${vite?'<span style="color:#f6c445"> · accéléré</span>':''}</span>`:'';await pause(.5);};
  let mx=innerWidth/2,my=innerHeight/2;
  const ev=(cible_,t,o)=>cible_.dispatchEvent(new (t[0]=='p'?PointerEvent:MouseEvent)(t,Object.assign({bubbles:true,cancelable:true,clientX:mx,clientY:my,pointerId:1,button:0},o)));
  const place=()=>{cur.style.left=mx-3+'px';cur.style.top=my-2+'px';};
  const va=async(x,y,s,jeu)=>{const a=mx,b=my;await dure(s,k=>{mx=a+(x-a)*k;my=b+(y-b)*k;place();if(jeu)ev(toile,'pointermove');});};
  const camera=async(x,z,dist,yaw=0,pitch=1,s=.8)=>{ficheEl.style.display='none';const v={...vue};await dure(s,k=>{const m=(a,b)=>a+(b-a)*k;Object.assign(vue,{x:m(v.x,x),z:m(v.z,z),dist:m(v.dist,dist),yaw:m(v.yaw,yaw),pitch:m(v.pitch,pitch)});});};
  const bouton=async q=>{for(let i=0;i<40&&!document.querySelector(q);i++)await pause(.1);const r=(document.querySelector(q)||(note('bouton absent : '+q),document.body)).getBoundingClientRect();await va(r.x+r.width/2,r.y+r.height/2,.35);const b=document.querySelector(q);if(b){ev(b,'pointerdown');ev(b,'pointerup');if(b.isConnected)ev(b,'click');}await pause(.15);};
  const ecran=(x,z)=>{placeCam();cam.updateMatrixWorld();const v=new THREE.Vector3(x+.5,0,z+.5).project(cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};
  const libre=(x,y)=>y>125&&y<innerHeight-200&&document.elementsFromPoint(x,y).find(e=>e!=voile)==toile;
  const surCase=async(x,z,s=.3,essai=0)=>{const q=ecran(x,z);if(!libre(...q)&&essai<3){const L=Math.hypot(x-vue.x,z-vue.z)||1,k=Math.min(1,.5*vue.dist/L);await camera(vue.x+(x-vue.x)*k,vue.z+(z-vue.z)*k,vue.dist,vue.yaw,vue.pitch,.4);return surCase(x,z,s,essai+1);}await va(...q,s,true);};
  const clic=async()=>{ev(toile,'pointerdown');ev(toile,'pointerup');await pause(.1);};
  const touche=async k=>{dispatchEvent(new KeyboardEvent('keydown',{key:k,code:/^\d$/.test(k)?'Digit'+k:k}));dispatchEvent(new KeyboardEvent('keyup',{key:k,code:/^\d$/.test(k)?'Digit'+k:k}));await pause(.1);};
  const lache=()=>touche('Escape');
  const prends=async t=>{if(outil==t)return;const i=BARRE.findIndex(c=>c[2].includes(t));await touche(String(i+1));await bouton(`.outil[data-k=${t}]`);};
  const pose_=async(t,x,z,d)=>{await prends(t);if(d!=null)while(dir!=d)await touche('r');const [w,h]=t=='bras'||NOEUDS.includes(t)?[1,1]:emprise(t,dir);await surCase(x+Math.floor((w-1)/2),z+Math.floor((h-1)/2),t=='bras'||t=='poteau'?.25:.35);await clic();const o=occupe.get(cle(x,z));if(!o||(o.t!=t&&o.type!=t&&o.noeud!=t))note('pas posé : '+[t,x,z,o&&o.type]+' '+msgEl.textContent);};
  const bras_=(x,z,d)=>pose_('bras',x,z,d),poteau=(x,z)=>pose_('poteau',x,z),eol=(x,z)=>pose_('eol',x,z);
  const trait=async(x0,z0,x1,z1)=>{await prends('tapis');await surCase(x0,z0);ev(toile,'pointerdown');await pause(.05);await va(...ecran(x1,z1),.35+Math.hypot(x1-x0,z1-z0)/90,true);ev(toile,'pointerup');await pause(.1);if(!tapis.has(cle(x1,z1)))note('pas de tapis : '+[x1,z1]);};
  const regle_=async(x,z,q)=>{await lache();await surCase(x,z);await clic();await bouton(q);await pause(.3);await lache();};
  const recette=(x,z,r)=>regle_(x,z,`#sel [data-r=${r}]`),sort=(x,z,t)=>regle_(x,z,`#sel [data-prend=${t}]`);
  // les attentes passent vite : « rythme » secondes de jeu par seconde
  const attends=async(f,rythme=35)=>{const t0=temps;let a=performance.now();while(!f()){await image();const n=performance.now(),dt=Math.min(.06,(n-a)/1000);a=n;vue.yaw+=dt*.04;for(let i=Math.round(dt*rythme*20);i>0;i--)pas(.05);if(temps-t0>1500){note('attente trop longue : '+f);return;}}};
  const calme=()=>!chantiers.length&&!PLANS.length;
  const chapitre=n=>note(n+' : '+JSON.stringify({t:Math.round(temps),st:MAT.map(m=>Math.floor(P.stock[m])),ch:chantiers.length,pl:PLANS.length,et:P.etape,kw:[Math.round(energie.demande),Math.round(energie.offre)],paq:P.fait.etudie||0,asc:P.phase.livre,port:P.port.livre}));
  place();await pause(1);
  await dit('Une île vide, un hangar, un stock de départ. Je commence par le fer.');await camera(68,52,48);await bouton('#menus [data-v="2"]');
  await pose_('foreuse',58,46,1);await trait(62,47,76,47);
  await dit('Deux éoliennes, et des poteaux pour amener le courant.');await camera(70,58,52);await eol(66,62);await eol(58,62);for(const q of [[67,67],[74,67],[79,57],[77,49],[65,49]])await poteau(...q);await lache();
  await dit('Les drones apportent les pièces, le bâtiment monte à mesure.');await camera(66,58,34,.35,.8);await attends(calme,8);await pause(1);chapitre('courant');
  await dit('Deux fonderies, nourries par des bras.');await camera(74,46,40);for(const x of [66,72]){await bras_(x+2,46,0);await pose_('fonderie',x,41,1);await bras_(x+2,40,0);}
  await trait(68,39,80,39);await dit('Les lingots deviennent des plaques, et filent au hangar.');await camera(82,50,48);await bras_(81,39,1);await pose_('asm1',82,37,1);await bras_(87,39,1);await trait(88,39,90,39);await trait(91,39,91,56);await bras_(91,57,2);await poteau(80,45);await lache();chapitre('plaques');
  await dit('Même chose pour les engrenages, avec une deuxième foreuse.');await camera(72,56,46);await pose_('foreuse',58,51,1);await trait(62,52,76,52);for(const x of [66,72]){await bras_(x+2,53,2);await pose_('fonderie',x,54,1);await bras_(x+2,59,2);}
  await trait(68,60,80,60);await camera(80,60,44);await bras_(81,60,1);await pose_('asm1',82,58,1);await dit('La recette se choisit même pendant le chantier.');await recette(84,60,'engrenage');await bras_(87,60,1);await lache();chapitre('engrenages');
  await dit('Il faut plus de courant : une rangée d\'éoliennes au sud.');await camera(98,72,50);for(const x of [81,91,101])await poteau(x,74);for(const x of [83,88,93,98,103])await eol(x,76);await lache();
  await dit('Le calcaire donne du béton.');await camera(76,68,44);await pose_('foreuse',61,70,1);await trait(65,71,70,71);await bras_(71,71,1);await pose_('cim',72,69,1);await bras_(77,71,1);await trait(78,71,88,71);await trait(89,71,89,67);await bras_(89,66,0);await lache();chapitre('béton');
  await dit('Tout s\'est construit avec le stock de départ.',1);await camera(76,57,66,.25,.9);await attends(()=>calme()&&P.stock.plaque>70&&P.stock.beton>50&&P.stock.engrenage>50&&P.etape>=6);chapitre('usine');
  await dit('Une deuxième assembleuse à plaques, sur les mêmes lingots.');await camera(82,44,40);await bras_(78,38,0);await pose_('asm1',76,32,1);await poteau(74,36);await bras_(81,35,1);await trait(82,35,88,38);await lache();
  await dit('Place à la recherche : des paquets, puis un laboratoire.');await camera(82,67,38);await bras_(84,64,2);await pose_('asm1',82,65,1);await recette(84,67,'paquet1');await bras_(81,68,3);await pose_('lab',77,66,1);await camera(104,74,44);await poteau(111,74);await eol(108,76);await lache();
  await bouton('#menus [data-f=rech]');await bouton('[data-rech=port]');await bouton('[data-rech=caisse]');await pause(1);await lache();chapitre('recherche');
  await dit('L\'ascenseur demande 400 bétons : deux cimenteries de plus.');await camera(70,77,44);await pose_('foreuse',58,74,1);await trait(62,75,67,79);await bras_(68,79,1);await pose_('cim',69,76,1);await bras_(74,79,1);await poteau(65,73);await poteau(77,80);await pose_('foreuse',57,70,3);await trait(56,71,67,86);await bras_(68,86,1);await pose_('cim',69,83,1);await bras_(74,86,1);await trait(75,79,75,81);await trait(75,86,75,83);await trait(75,82,78,82);await trait(79,82,79,72);await camera(108,72,46);await eol(113,76);await eol(118,76);await poteau(121,74);await eol(123,76);await eol(123,69);await lache();chapitre('béton x3');
  await dit('Pendant ce temps, le laboratoire travaille.',1);await camera(82,68,38,.4,.75);await attends(()=>calme()&&P.stock.plaque>95);chapitre('stock');
  await dit('Le hangar est plein de pièces : des bras les en sortent, direction l\'ascenseur.');await camera(116,60,66);for(const z of [59,61,63])await trait(97,z,138,z);await camera(134,60,40);for(const z of [59,61,63])await bras_(139,z,1);await camera(94,60,30);for(const z of [59,61,63])await bras_(96,z,1);
  await dit('À chaque bras, sa pièce. Il en garde toujours 50 pour construire.');await sort(96,59,'beton');await sort(96,61,'plaque');await sort(96,63,'engrenage');chapitre('lignes');
  await dit('L\'ascenseur reçoit ses premières pièces.',1);await camera(146,62,56,.5,.7);await attends(()=>P.rech.faites.port&&P.stock.beton>=50,50);await pause(1);chapitre('port trouvé');
  await dit('Le port est retrouvé. Je pose le terminal sur son quai.');await camera(96,98,60);await prends('port');await surCase(97,110);await clic();await camera(97,88,56);await trait(97,65,97,105);await bras_(97,106,2);await bras_(96,65,1);await sort(96,65,'beton');
  await dit('Les drones montent le terminal.',1);await camera(97,104,48,.3,.8);await attends(()=>nb('port'),25);
  await bouton('#menus [data-f=port]');await pause(1.2);await bouton('[data-ct=ville]');await pause(.6);await lache();
  await dit('Sablonne a besoin de béton pour sa digue.',1);await camera(97,106,46,.25,.75);await attends(()=>P.port.recompense,40);chapitre('contrat');await pause(.6);
  if(fen!='port')await bouton('#menus [data-f=port]');await pause(1.5);await bouton('[data-don=beton2]');await pause(.6);await lache();
  await dit('En échange, une meilleure recette de béton. Je l\'applique aux cimenteries.');await camera(76,80,44);for(const q of [[74,72],[71,79],[71,86]])await recette(...q,'beton2');
  await dit('Il reste à nourrir les fondations.',1);await camera(120,64,90,.3,.85);await attends(()=>avancePhase()>.85,60);await camera(150,62,60,.6,.6);await attends(()=>P.phase.faite,45);chapitre('fin');
  await dit('');await pause(4);if(fen)await lache();await camera(151,61,66,1.2,.5,4);await dit('Le palier 1 est terminé. À toi de jouer.');note('messages : '+msgEl.textContent);note('FINI');
}
