'use strict';
/* ciel11.js : le pas de tir et les premiers satellites (« la Sonde »), ouverts avec les fondations de l'ascenseur.
   Un seul satellite en l'air à la fois : P.sat={type,reste,choix,lances}. choix = le prochain, lancé dès que la fusée est prête et que le ciel est libre.
   Quand un satellite retombe, l'usine perd son bonus mais continue de tourner. */
const FUSEE={plaque:40,engrenage:20,charbon:20},VIE_SAT=900;
const SATS={
  meteo:{nom:'Météo',effet:'Éoliennes et champs solaires : +25 % de courant',court:'+25 % de courant',mot:'« On revoit les nuages arriver. Vos pales prennent le bon vent. »'},
  releve:{nom:'Relevé',effet:'Fonderies : +25 % de lingots et de verre, avec autant de minerai',court:'fonderies +25 %',mot:'« Il voit les veines les plus pures. Vos fours vont apprécier. »'},
  relais:{nom:'Relais',effet:'Laboratoires : chaque fiole compte pour une et demie',court:'fioles +50 %',mot:'« Les chercheurs se parlent enfin d\'une ville à l\'autre. »'}};
const tirOuvert=()=>!!(P&&P.phase.no);

// ---------------------------------------------------------------- effets : ils se multiplient avec ceux du port et de la recherche
function majSatellite(){const t=P.sat.type;BONUS.meteo=t=='meteo'?1.25:1;BONUS.releve=t=='releve'?1.25:1;BONUS.relais=t=='relais'?1.5:1;}
// les bonus s'appliquent au rendement, pas à la vitesse : ils aident même quand la machine attend ses pièces
function enPlus(o,n){o.enPlus=(o.enPlus||0)+n;if(o.enPlus<1)return 0;const q=Math.floor(o.enPlus);o.enPlus-=q;return q;}

// ---------------------------------------------------------------- le bâtiment
TYPES.tir={nom:'Pas de tir',cat:'pro',w:8,h:8,tir:1,p:[],rec:['Une fusée : 40 plaques, 20 engrenages et 20 charbons, apportés par bras','Chaque satellite aide l\'usine pendant 15 minutes, puis retombe']};
COUTS.tir={beton:60,plaque:40,engrenage:20};
{const c=BARRE.find(c=>c[0]=='pro');c[1]='Projets';c[2].push('tir');}
const PIECES_FUSEE=['sk:rocket_baseA','sk:rocket_sidesB','sk:rocket_fuelA','sk:rocket_topB'];
function modeleFusee(){const g=new THREE.Group(),l=boite(MOD['sk:rocket_fuelA']),s=1.75/(l.max.x-l.min.x);let y=0;g.userData.etages=PIECES_FUSEE.map(k=>{const c=clone(k),b=boite(c),q=new THREE.Group();c.scale.setScalar(s);c.position.set(-(b.min.x+b.max.x)/2*s,-b.min.y*s,-(b.min.z+b.max.z)/2*s);q.add(c);q.position.y=y;y+=(b.max.y-b.min.y)*s;g.add(q);return q;});g.userData.haut=y;return g;}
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
  vie(anim,(dt,g,b)=>{par.rotation.y+=dt*.4;const n=!b?4:b.vol>0?0:Math.floor(partFusee(b)*4+1e-6);anim.etages.forEach((e,i)=>{const v=i<n?1:.001;e.scale.setScalar(v>e.scale.x?Math.min(v,e.scale.x+dt*1.6):v);e.visible=e.scale.x>.01;});});};

// ---------------------------------------------------------------- la fusée se remplit, puis part
const partFusee=b=>Object.keys(FUSEE).reduce((a,t)=>a+Math.min(FUSEE[t],b.stock[t]||0),0)/somme(FUSEE),fuseePrete=b=>b.pret&&!(b.vol>0)&&partFusee(b)>=1;
const pasDeTir=()=>bats.filter(b=>b.t=='tir'&&b.pret).sort((a,b)=>partFusee(b)-partFusee(a))[0]||null;
const minutes=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function choisitSat(t){const s=P.sat;s.choix=s.choix==t?null:t;const b=pasDeTir();if(s.choix&&!s.type&&b&&fuseePrete(b)){if(fen)ouvreFen(fen);Object.assign(vue,{x:b.x+4,z:b.z+2,dist:Math.max(34,Math.min(54,vue.dist))});}}
function lance(b,t){for(const m in FUSEE){b.stock[m]=0;compteFlux(m,FUSEE[m],'c');}b.vol=10;const s=P.sat;s.type=t;s.reste=VIE_SAT;s.choix=null;s.lances=(s.lances||0)+1;majSatellite();barre();
  const g=modeleFusee(),h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.set(3.4,3.4,1);h.position.y=-.3;g.add(h);
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.42,2.6,10),new THREE.MeshBasicMaterial({color:0xffc060,transparent:true,opacity:.9}));fl.rotation.x=Math.PI;fl.position.y=-1;g.add(fl);
  g.position.set(b.x+b.w/2,HPAD()+H_TABLE,b.z+b.h/2);S.add(g);VOLS.push({g,t:0,x:g.position.x,z:g.position.z,y:g.position.y,h,fl});fete(SATS[t].nom+' en orbite : '+SATS[t].court);}
function simCiel(dt){const s=P.sat;for(const b of bats)if(b.t=='tir'){if(b.vol>0)b.vol-=dt;b.actif=b.pret;}
  if(s.type){s.reste-=dt;if(s.reste<=0){const n=SATS[s.type].nom;s.type=null;s.reste=0;majSatellite();barre();retombe();fete(n+' est retombé : son bonus s\'arrête');}}
  if(s.choix&&!s.type){const b=bats.find(b=>b.t=='tir'&&fuseePrete(b));if(b)lance(b,s.choix);}}

// ---------------------------------------------------------------- ce qu'on voit : décollage, passage du satellite, étoile filante
const VOLS=[];let ORBITE=null,CHUTE=null;
function satelliteVisible(){const g=new THREE.Group();bx(g,.7,.8,.7,0,-.4,0,CO.clair);bx(g,.74,.14,.74,0,.1,0,CO.jaune);for(const s of [-1,1]){bx(g,.5,.05,.05,s*.6,0,0,CO.gris);bx(g,1.7,.05,.8,s*1.65,0,0,mc(0x3f6fd0,.35));}cy(g,.06,.5,0,.4,0,CO.gris);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:0x9fd8ff,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.set(5,5,1);g.add(h);g.traverse(n=>{n.castShadow=false;});return g;}
function majCiel(dt){
  for(let i=VOLS.length-1;i>=0;i--){const v=VOLS[i];v.t+=dt;const u=Math.max(0,v.t-1.5),y=v.y+.9*u*u+.25*u*u*u*.35;v.g.position.set(v.x+(u?0:(rnd()-.5)*.06),y,v.z+(u?0:(rnd()-.5)*.06));const k=.8+rnd()*.4;v.fl.scale.set(1,k,1);v.h.material.opacity=.7+rnd()*.3;
    if(v.t<5)for(let n=0;n<3;n++)if(rnd()<dt*9){const a=rnd()*6.3,r=1.8+rnd()*2.4;emet(new THREE.Vector3(v.x+Math.cos(a)*r,.4,v.z+Math.sin(a)*r),['#d8d2c8','#c4beb6','#e6e0d6'][n],1.15);}
    if(u&&y<40&&rnd()<dt*22)emet(new THREE.Vector3(v.x,Math.max(1,y-1.5),v.z),'#e9e5de',.8);
    if(v.t>10){S.remove(v.g);VOLS.splice(i,1);}}
  // il traverse l'île toutes les 50 secondes
  if(P.sat.type&&!VOLS.length){if(!ORBITE){ORBITE=satelliteVisible();S.add(ORBITE);}const p=((VIE_SAT-P.sat.reste)/50)%1;ORBITE.visible=true;ORBITE.position.set(-30+p*(W+60),24,H*(.62-.4*p));ORBITE.rotation.y=.35;}else if(ORBITE)ORBITE.visible=false;
  if(CHUTE){CHUTE.t+=dt;const k=CHUTE.t/2.2;if(k>=1){S.remove(CHUTE.g);CHUTE=null;}else{CHUTE.g.position.copy(CHUTE.a).lerp(CHUTE.b,k);CHUTE.g.children.forEach(s=>s.material.opacity=s.userData.o*Math.min(1,(1-k)*2.5));}}}
// l'étoile filante passe là où regarde le joueur
function retombe(){if(ORBITE)ORBITE.visible=false;if(CHUTE)S.remove(CHUTE.g);const d=vue.dist,c=Math.cos(vue.yaw),s=Math.sin(vue.yaw),pt=(u,y,v)=>new THREE.Vector3(vue.x+c*u+s*v,y,vue.z-s*u+c*v),a=pt(-d*.3,d*.14,-d*.12),b=pt(d*.34,d*.03,d*.04),g=new THREE.Group();
  for(let i=0;i<16;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:i<3?0xffffff:0xffc890,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));const e=d*.07*(1-i/18);m.scale.set(e,e,1);m.position.copy(a).sub(b).multiplyScalar(i*.017);m.userData.o=1-i/16;g.add(m);}
  S.add(g);CHUTE={g,a,b,t:0};}

// ---------------------------------------------------------------- fenêtre et bandeau
function ligneFusee(b){return Object.keys(FUSEE).map(t=>ico(t)+Math.min(FUSEE[t],b.stock[t]||0)+' / '+FUSEE[t]).join(' &nbsp;');}
function fenCiel(){const s=P.sat,b=pasDeTir(),v=b&&fuseePrete(b);let h='<h2>Satellites</h2>';
  if(!tirOuvert())return h+'<p>Le pas de tir s\'ouvre quand les fondations de l\'ascenseur sont livrées.</p>';
  h+=`<p>Un seul satellite en l'air à la fois. Il aide l'usine pendant 15 minutes, puis retombe en étoile filante. Tu peux choisir le suivant d'avance.</p><p>${!b?'<b>Pose d\'abord un pas de tir</b> : menu Projets.':v?'<b>Une fusée est prête.</b>':'<b>Fusée en préparation</b> &nbsp;'+ligneFusee(b)}</p><div class="cartes trois">`;
  for(const t in SATS){const q=SATS[t],on=s.type==t,c=s.choix==t;h+=`<div class="carte${on?' encours':c?' file':''}"><b>${q.nom}</b><span>${q.effet}</span><span class="radio">${q.mot}</span>${on?`<div class="jauge"><div style="width:${s.reste/VIE_SAT*100}%"></div></div>`:''}<em>${on?'En orbite, encore '+minutes(s.reste)+' · ':''}${!b?'':`<button data-sat="${t}">${c?'Annuler':s.type?'Prévoir ensuite':v?'Lancer':'Lancer dès que prête'}</button>`}</em>${c?`<span>${s.type?'Partira quand '+SATS[s.type].nom+' retombera':'Partira dès que la fusée sera prête'}</span>`:''}</div>`;}
  return h+'</div>';}
function texteSat(){const s=P.sat,b=pasDeTir();return s.type?minutes(s.reste):!b?'—':fuseePrete(b)?'prête':Math.floor(partFusee(b)*100)+' %';}
function majBandeauSat(){const o=el('stS');o.style.display=tirOuvert()?'':'none';if(!tirOuvert())return;const s=P.sat,b=pasDeTir();o.lastChild.textContent=texteSat();o.className='stt'+(!s.type&&b&&fuseePrete(b)?' att':'');o.title=s.type?SATS[s.type].nom+' : '+SATS[s.type].court+(s.choix?'. Ensuite : '+SATS[s.choix].nom:''):b?'Aucun satellite en l\'air':'Satellites : pose un pas de tir';}

// ---------------------------------------------------------------- objectif, juste après les fondations
ETAPES.splice(10,0,{t:'Un point dans le ciel',m:'La tour prendra du temps. Mais une petite fusée, on sait encore faire. Rallumez-nous une étoile.',a:'Menu Projets : un pas de tir. Des bras y versent 40 plaques, 20 engrenages et 20 charbons, puis tu choisis le satellite. En attendant, lance la recherche « Le cuivre ».',v:[92,62],f:'ciel',q:()=>[P.sat.lances?1:0,1]});
