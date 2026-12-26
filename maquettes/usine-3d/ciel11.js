'use strict';
/* ciel11.js : le pas de tir et les satellites. La Sonde s'ouvre avec les fondations de l'ascenseur ; la recherche « Fusée lourde » (palier 2)
   ajoute des satellites de 20 minutes et deux sortes de plus. Le nombre de satellites en l'air s'améliore au port.
   P.sat={vols:[{t,reste,vie,l}],file:[types demandés],auto:{type:1},lances,max}. l : parti d'une fusée lourde.
   Quand un satellite retombe, l'usine perd son bonus mais continue de tourner. */
const FUSEE={plaque:40,engrenage:20,charbon:20},FUSEE2={plaque:40,engrenage:20,charbon:20,verre:20,circuit:10,moteur:5},VIE_SAT=900,VIE_SAT2=1200;
const SATS={
  meteo:{nom:'Météo',col:0x6fc4ff,effet:'Éoliennes et champs solaires : +25 % de courant',court:'+25 % de courant',mot:'« On revoit les nuages arriver. Vos pales prennent le bon vent. »'},
  releve:{nom:'Relevé',col:0xffa24a,effet:'Fonderies : +25 % de lingots et de verre, avec autant de minerai',court:'fonderies +25 %',mot:'« Il voit les veines les plus pures. Vos fours vont apprécier. »'},
  relais:{nom:'Relais',col:0x7dff9a,effet:'Laboratoires : chaque fiole compte pour une et demie',court:'fioles +50 %',mot:'« Les chercheurs se parlent enfin d\'une ville à l\'autre. »'},
  horloge:{nom:'Horloge',lourd:1,col:0xffe27a,effet:'Assembleuses II : +25 % de pièces, avec autant d\'ingrédients',court:'assembleuses II +25 %',mot:'« L\'heure exacte, la même pour tout le monde. Vos machines ne se ratent plus. »'},
  veille:{nom:'Veille solaire',lourd:1,col:0xff7a9a,effet:'Toutes les machines demandent 20 % de courant en moins',court:'courant demandé −20 %',mot:'« On voit venir les orages du Soleil. Vos machines peuvent baisser la garde. »'}};
const tirOuvert=()=>!!(P&&P.phase.no);

// ---------------------------------------------------------------- effets : ils se multiplient avec ceux du port et de la recherche
const enOrbite=t=>P.sat.vols.find(v=>v.t==t),maxSat=()=>1+BONUS.sat;
function majSatellite(){const s=P.sat;
  if(!s.vols){s.vols=s.type?[{t:s.type,reste:s.reste,vie:VIE_SAT}]:[];s.file=s.choix?[s.choix]:[];delete s.type;delete s.reste;delete s.choix;}   // partie d'avant la constellation
  s.auto=s.auto||{};const q=(t,v)=>enOrbite(t)?v:1;BONUS.meteo=q('meteo',1.25);BONUS.releve=q('releve',1.25);BONUS.relais=q('relais',1.5);BONUS.horloge=q('horloge',1.25);BONUS.veille=q('veille',.8);}
// les bonus s'appliquent au rendement, pas à la vitesse : ils aident même quand la machine attend ses pièces
function enPlus(o,n){o.enPlus=(o.enPlus||0)+n;if(o.enPlus<1)return 0;const q=Math.floor(o.enPlus);o.enPlus-=q;return q;}

// ---------------------------------------------------------------- le bâtiment
TYPES.tir={nom:'Pas de tir',cat:'pro',w:8,h:8,tir:1,p:[],rec:['Une fusée : 40 plaques, 20 engrenages et 20 charbons, apportés par bras','Chaque satellite aide l\'usine pendant 15 minutes, puis retombe']};
COUTS.tir={beton:60,plaque:40,engrenage:20};
{const c=BARRE.find(c=>c[0]=='pro');c[1]='Projets';c[2].push('tir');}
const PIECES_FUSEE=['sk:rocket_baseA','sk:rocket_fuelB','sk:rocket_fuelA','sk:rocket_topB'],PIECES_FUSEE2=['sk:rocket_baseB','sk:rocket_sidesA','sk:rocket_fuelA','sk:rocket_fuelB','sk:rocket_topA'];
// les ailerons de la base montent plus haut que son moteur : l'étage suivant se pose sur le moteur, entre les ailerons
const HAUT_PIECE={'sk:rocket_baseA':1,'sk:rocket_baseB':1};
function modeleFusee(lourde){const g=new THREE.Group(),l=boite(MOD['sk:rocket_fuelA']),s=1.75/(l.max.x-l.min.x);let y=0;g.userData.etages=(lourde?PIECES_FUSEE2:PIECES_FUSEE).map(k=>{const c=clone(k),b=boite(c),q=new THREE.Group();c.scale.setScalar(s);c.position.set(-(b.min.x+b.max.x)/2*s,-b.min.y*s,-(b.min.z+b.max.z)/2*s);q.add(c);q.position.y=y;y+=(HAUT_PIECE[k]||b.max.y-b.min.y)*s;g.add(q);return q;});g.userData.haut=y;return g;}
const H_TABLE=.55;
BATIMENTS.tir=EQUIPE_BAT.tir=(o,anim)=>{
  bx(o,7.4,.12,7.4,0,0,0,CO.gris);cy(o,2.35,H_TABLE-.1,0,.1,0,CO.beton,2.1,16);cy(o,1.15,.04,0,H_TABLE-.02,0,CO.noir,null,16);
  {const a=new THREE.Mesh(new THREE.RingGeometry(2.6,2.78,32),mat3(0xf2b632));a.rotation.x=-Math.PI/2;a.position.y=.135;a.receiveShadow=true;o.add(a);}
  // tranchée des flammes
  bx(o,1.5,.06,1.5,0,.1,2.95,CO.noir);bx(o,1.8,.14,.14,0,.1,3.6,CO.jaune);
  // tour de service : trois étages et deux bras vers la fusée
  for(let i=0;i<4;i++)o.add(pose('sk:structure_detailed',1.5,1.5,-2.75,.12+i*1.48,0));
  for(const y of [2.6,4.7]){bx(o,1.35,.16,.4,-1.5,y,0,CO.jaune);bx(o,1.35,.05,.05,-1.5,y+.4,.18,CO.gris);bx(o,1.35,.05,.05,-1.5,y+.4,-.18,CO.gris);}
  // réservoirs, poste de tir et parabole
  o.add(pose('sk:machine_barrelLarge',1.5,1.5,2.75,.12,-2.6));o.add(pose('sk:barrels',1.2,1.2,2.8,.12,-.9));entre(o,[2.6,.45,-2],[1.3,.45,-.6],.07,CO.cuivre,7);
  bx(o,1.7,1,1.3,2.6,.12,2.5,CO.clair);bx(o,1.8,.12,1.4,2.6,1.12,2.5,CO.fonce);fenetre(o,1.1,.34,2.6,.72,3.17,0,anim);
  const par=pose('sk:satelliteDish',1.15,1.15,-2.7,.12,2.6);o.add(par);anim.parabole=par;
  for(const [x,z] of [[-3.45,-3.45],[3.45,-3.45],[-3.45,3.45],[3.45,3.45]]){cy(o,.07,2.7,x,.12,z,CO.gris,.05);bx(o,.34,.16,.34,x,2.8,z,mc(0xfff2c0,.8));}
  const f=modeleFusee();f.position.y=H_TABLE;o.add(f);anim.fusee=f;anim.etages=f.userData.etages;
  const f2=modeleFusee(true);f2.position.y=H_TABLE;f2.visible=false;o.add(f2);anim.fusee2=f2;anim.etages2=f2.userData.etages;
  vie(anim,(dt,g,b)=>{par.rotation.y+=dt*.4;const L=!!(b&&b.lourde),E=L?anim.etages2:anim.etages;f.visible=!L;f2.visible=L;const n=!b?E.length:b.vol>0?0:Math.floor(partFusee(b)*E.length+1e-6);E.forEach((e,i)=>{const v=i<n?1:.001;e.scale.setScalar(v>e.scale.x?Math.min(v,e.scale.x+dt*1.6):v);e.visible=e.scale.x>.01;});});};

// ---------------------------------------------------------------- la fusée se remplit, puis part
const besoinFusee=b=>b.lourde?FUSEE2:FUSEE;
const partFusee=b=>{const F=besoinFusee(b);return Object.keys(F).reduce((a,t)=>a+Math.min(F[t],b.stock[t]||0),0)/somme(F);},fuseePrete=b=>b.pret&&!(b.vol>0)&&partFusee(b)>=1;
const pasDeTir=()=>bats.filter(b=>b.t=='tir'&&b.pret).sort((a,b)=>partFusee(b)-partFusee(a))[0]||null;
const minutes=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
// un satellite de chaque sorte, dans la limite de ceux que le port sait suivre
const peutPartir=(b,t)=>fuseePrete(b)&&!enOrbite(t)&&P.sat.vols.length<maxSat()&&(b.lourde||!SATS[t].lourd);
const padPour=t=>bats.filter(b=>b.t=='tir'&&peutPartir(b,t)).sort((a,b)=>(b.lourde||0)-(a.lourde||0))[0]||null;
const vaVoir=b=>{if(fen)ouvreFen(fen);Object.assign(vue,{x:b.x+4,z:b.z+2,dist:Math.max(34,Math.min(54,vue.dist))});};
function choisitSat(t){const s=P.sat,i=s.file.indexOf(t);if(SATS[t].lourd&&!P.rech.faites.constel)return;if(i>=0){s.file.splice(i,1);return;}s.file.push(t);const b=padPour(t);if(b)vaVoir(b);}
function relanceAuto(t){const a=P.sat.auto;if(a[t])delete a[t];else if(maxSat()<2){for(const k in a)delete a[k];a[t]=1;}else if(Object.keys(a).length>=maxSat())message(maxSat()+' satellites au plus : retire d\'abord une autre relance');else a[t]=1;}
// changer la fusée d'un pas de tir : ce qui ne sert plus retourne au hangar
function regleFusee(b,l){if(!!b.lourde==!!l||b.vol>0)return;b.lourde=l?1:0;const F=besoinFusee(b),rend=(t,n)=>{P.stock[t]=(P.stock[t]||0)+n;entreIci(HANGAR,t,n);};
  for(const t in b.stock)if(!(t in F)&&b.stock[t]){rend(t,b.stock[t]);b.stock[t]=0;}
  for(const a of bras)if(a.porte&&cible(a,'av')==b&&!(a.porte.t in F)){rend(a.porte.t,1);oteItem(a.porte.m);a.porte=null;a.phase='revient';a.t=0;}}
function lance(b,t){const F=besoinFusee(b),L=!!b.lourde;for(const m in F){b.stock[m]=0;compteFlux(m,F[m],'c');}b.vol=10;const s=P.sat,vie_=L?VIE_SAT2:VIE_SAT;s.vols.push({t,reste:vie_,vie:vie_,l:L?1:0});s.file=s.file.filter(q=>q!=t);s.lances=(s.lances||0)+1;s.max=Math.max(s.max||0,s.vols.length);if(L)s.lourds=(s.lourds||0)+1;majSatellite();barre();
  const g=modeleFusee(L),h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.set(3.4,3.4,1);h.position.y=-.3;g.add(h);
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.42,2.6,10),new THREE.MeshBasicMaterial({color:0xffc060,transparent:true,opacity:.9}));fl.rotation.x=Math.PI;fl.position.y=-1;g.add(fl);
  g.position.set(b.x+b.w/2,HPAD()+H_TABLE,b.z+b.h/2);S.add(g);VOLS.push({g,sat:t,t:0,x:g.position.x,z:g.position.z,y:g.position.y,h,fl});fete(SATS[t].nom+' en orbite : '+SATS[t].court);}
function simCiel(dt){const s=P.sat;for(const b of bats)if(b.t=='tir'){if(b.vol>0)b.vol-=dt;b.actif=b.pret;}
  for(const v of [...s.vols]){v.reste-=dt;if(v.reste>0)continue;s.vols.splice(s.vols.indexOf(v),1);majSatellite();barre();retombe(v.t);fete(SATS[v.t].nom+' est retombé : son bonus s\'arrête');}
  for(const t of [...s.file,...Object.keys(s.auto).filter(t=>!s.file.includes(t))]){const b=padPour(t);if(b)lance(b,t);}}

// ---------------------------------------------------------------- ce qu'on voit : décollage, passage du satellite, étoile filante
const VOLS=[];const ORBITES={};let CHUTE=null;
function satelliteVisible(col){const g=new THREE.Group();bx(g,.7,.8,.7,0,-.4,0,CO.clair);bx(g,.74,.14,.74,0,.1,0,CO.jaune);for(const s of [-1,1]){bx(g,.5,.05,.05,s*.6,0,0,CO.gris);bx(g,1.7,.05,.8,s*1.65,0,0,mc(0x3f6fd0,.35));}cy(g,.06,.5,0,.4,0,CO.gris);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:col,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.set(5,5,1);g.add(h);g.traverse(n=>{n.castShadow=false;});return g;}
function majCiel(dt){
  for(let i=VOLS.length-1;i>=0;i--){const v=VOLS[i];v.t+=dt;const u=Math.max(0,v.t-1.5),y=v.y+.9*u*u+.25*u*u*u*.35;v.g.position.set(v.x+(u?0:(rnd()-.5)*.06),y,v.z+(u?0:(rnd()-.5)*.06));const k=.8+rnd()*.4;v.fl.scale.set(1,k,1);v.h.material.opacity=.7+rnd()*.3;
    if(v.t<5)for(let n=0;n<3;n++)if(rnd()<dt*9){const a=rnd()*6.3,r=1.8+rnd()*2.4;emet(new THREE.Vector3(v.x+Math.cos(a)*r,.4,v.z+Math.sin(a)*r),['#d8d2c8','#c4beb6','#e6e0d6'][n],1.15);}
    if(u&&y<40&&rnd()<dt*22)emet(new THREE.Vector3(v.x,Math.max(1,y-1.5),v.z),'#e9e5de',.8);
    if(v.t>10){S.remove(v.g);VOLS.splice(i,1);}}
  // chacun traverse l'île toutes les 50 secondes, sur sa propre route
  Object.keys(SATS).forEach((t,i)=>{const v=enOrbite(t);let g=ORBITES[t];if(!v||VOLS.some(q=>q.sat==t)){if(g)g.visible=false;return;}
    if(!g){g=ORBITES[t]=satelliteVisible(SATS[t].col);S.add(g);}const p=((v.vie-v.reste)/50+i*.27)%1;g.visible=true;g.scale.setScalar(v.l?1.3:1);g.position.set(-30+p*(W+60),24+i*1.5,H*(.62-.4*p)+(i-1)*13);g.rotation.y=.35;});
  if(CHUTE){CHUTE.t+=dt;const k=CHUTE.t/2.2;if(k>=1){S.remove(CHUTE.g);CHUTE=null;}else{CHUTE.g.position.copy(CHUTE.a).lerp(CHUTE.b,k);CHUTE.g.children.forEach(s=>s.material.opacity=s.userData.o*Math.min(1,(1-k)*2.5));}}}
// l'étoile filante passe là où regarde le joueur
function retombe(t){if(ORBITES[t])ORBITES[t].visible=false;if(CHUTE)S.remove(CHUTE.g);const d=vue.dist,c=Math.cos(vue.yaw),s=Math.sin(vue.yaw),pt=(u,y,v)=>new THREE.Vector3(vue.x+c*u+s*v,y,vue.z-s*u+c*v),a=pt(-d*.3,d*.14,-d*.12),b=pt(d*.34,d*.03,d*.04),g=new THREE.Group();
  for(let i=0;i<16;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:i<3?0xffffff:0xffc890,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));const e=d*.07*(1-i/18);m.scale.set(e,e,1);m.position.copy(a).sub(b).multiplyScalar(i*.017);m.userData.o=1-i/16;g.add(m);}
  S.add(g);CHUTE={g,a,b,t:0};}

// ---------------------------------------------------------------- fenêtre et bandeau
function ligneFusee(b){const F=besoinFusee(b);return Object.keys(F).map(t=>`<span class="ct">${ico(t)}${Math.min(F[t],b.stock[t]||0)} / ${F[t]}</span>`).join(' &nbsp;');}
function fenCiel(){const s=P.sat,L=bats.filter(b=>b.t=='tir'&&b.pret),plus=!!P.rech.faites.constel,m=maxSat();let h='<h2>Satellites</h2>';
  if(!tirOuvert())return h+'<p>Le pas de tir s\'ouvre quand les fondations de l\'ascenseur sont livrées.</p>';
  h+=plus||m>1?`<p><b>En l'air : ${s.vols.length} sur ${m}.</b> Un satellite tient 15 minutes avec une fusée légère, 20 avec une lourde.${m>1?' Leurs effets se cumulent, un de chaque sorte.':''}${m<3?' Les autres îles peuvent en suivre '+(m+1)+' : c\'est une amélioration du port.':''}</p>`
    :'<p>Un seul satellite en l\'air à la fois. Il aide l\'usine pendant 15 minutes, puis retombe en étoile filante. Tu peux choisir le suivant d\'avance, ou relancer toujours le même. Les autres îles peuvent en suivre un deuxième : c\'est une amélioration du port.</p>';
  if(!L.length)h+='<p><b>Pose d\'abord un pas de tir</b> : menu Projets.</p>';
  h+=L.map((b,i)=>`<div class="pad"><b>${L.length>1?'Pas de tir '+(i+1):'Pas de tir'}</b>${plus?`<span class="seg"><button data-fus="${i}:0" class="${b.lourde?'':'on'}">Légère, 15 min</button><button data-fus="${i}:1" class="${b.lourde?'on':''}">Lourde, 20 min</button></span>`:''}<span>${b.vol>0?'Décollage !':fuseePrete(b)?'<span class="oui">Fusée prête</span>':ligneFusee(b)}</span></div>`).join('');
  h+='<div class="cartes trois">';
  for(const t in SATS){const q=SATS[t],v=enOrbite(t),c=s.file.includes(t),clos=q.lourd&&!plus;
    h+=`<div class="carte${v?' encours':c?' file':clos?' ferme':''}"><b>${q.nom}</b><span>${q.effet}</span><span class="radio">${q.mot}</span>${v?`<span>En orbite, encore ${minutes(v.reste)}</span><div class="jauge"><div style="width:${v.reste/v.vie*100}%"></div></div>`:''}${c?`<span>${v?'Repartira dès qu\'il sera retombé':'Partira dès que possible'}${q.lourd&&!L.some(b=>b.lourde)?' : il lui faut une fusée lourde':''}</span>`:''}<em>${clos?'Avec la recherche « Fusée lourde »':!L.length?'':`<button data-sat="${t}">${c?'Annuler':v?'Prévoir ensuite':padPour(t)?'Lancer':'Dès que possible'}</button> <button data-auto="${t}" class="tj${s.auto[t]?' on':''}">Relancer toujours</button>`}</em></div>`;}
  return h+'</div>';}
const libreAuCiel=()=>Object.keys(SATS).some(t=>padPour(t));
function texteSat(){const s=P.sat,b=pasDeTir();return s.vols.length?(maxSat()>1?s.vols.length+'/'+maxSat()+' · ':'')+minutes(Math.min(...s.vols.map(v=>v.reste))):!b?'—':fuseePrete(b)?'prête':Math.floor(partFusee(b)*100)+' %';}
function majBandeauSat(){const o=el('stS');o.style.display=tirOuvert()?'':'none';if(!tirOuvert())return;const s=P.sat;o.lastChild.textContent=texteSat();o.className='stt'+(libreAuCiel()?' att':'');o.title=s.vols.length?s.vols.map(v=>SATS[v.t].nom+' : '+SATS[v.t].court+', encore '+minutes(v.reste)).join(' · ')+(s.file.length?'. Ensuite : '+s.file.map(t=>SATS[t].nom).join(', '):''):pasDeTir()?'Aucun satellite en l\'air':'Satellites : pose un pas de tir';}

// ---------------------------------------------------------------- la recherche qui ouvre les fusées lourdes
RECH.push({id:'constel',palier:2,nom:'Fusée lourde',prix:20,prix2:40,apres:'moteur',don:'Des satellites qui tiennent 20 minutes, et deux nouveaux au choix. Leur fusée demande aussi du verre, des circuits et des moteurs',img:'tir',
  fait(){TYPES.tir.rec=['Fusée légère : 40 plaques, 20 engrenages, 20 charbons, pour 15 minutes','Fusée lourde : en plus, 20 verres, 10 circuits et 5 moteurs, pour 20 minutes','La fusée se choisit sur sa fiche, chaque pièce arrive par bras','À une case du hangar, des bras sans réglage suffisent'];}});

// ---------------------------------------------------------------- objectif, juste après les fondations
ETAPES.splice(10,0,{t:'Un point dans le ciel',m:'La tour prendra du temps. Mais une petite fusée, on sait encore faire. Rallumez-nous une étoile.',a:'Menu Projets : un pas de tir. Des bras y versent 40 plaques, 20 engrenages et 20 charbons, puis tu choisis le satellite. En attendant, lance la recherche « Le cuivre ».',v:[92,62],f:'ciel',q:()=>[P.sat.lances?1:0,1]});
ETAPES.splice(ETAPES.length-1,0,{t:'La fusée lourde',m:'Une étoile qui tient plus longtemps. Les gens recommencent à lever la tête.',a:'Recherche « Fusée lourde », puis règle un pas de tir sur la fusée lourde. Il lui faut six pièces : un pas de tir à une case du hangar se remplit par de simples bras. Plus loin, deux tours logistiques font le trajet.',v:[92,62],f:'ciel',q:()=>[P.sat.lourds||(P.sat.max||0)>1||palier()>2?1:0,1]});
