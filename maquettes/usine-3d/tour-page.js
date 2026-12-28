'use strict';
/* tour-page.js : les réglages de la maquette du haut de l'ascenseur (usine-3d-tour.html). */
{
// la tête de la tour : là où s'accrochera le câble
TETES.actuel=function(){const t=new THREE.Group();t.add(pose('sk:platform_large',11,11,0,0,0),pose('sk:hangar_smallA',3.6,3.6,-2.4,.3,-2.4),pose('sk:satelliteDish_large',4,4,2.6,.3,2.6),pose('sk:machine_generatorLarge',3,3,2.8,.3,-2.6),pose('sk:structure_detailed',2.6,2.6,-2.4,.3,2.6));
  for(const [x,z] of [[5,5],[-5,5],[5,-5],[-5,-5]]){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:0xffc46a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(x,.5,z);m.scale.set(3,3,1);t.add(m);}
  return t;};
const N={actuel:['Ancien','La dalle d\'avant'],modules:['1 · En modules','Seize modules, façon ISS'],lisse:['2 · Lisse (choisie)','Un anneau habité, des jardins']},
 V={face:['De près',{x:151,z:61,dist:66,yaw:.45,pitch:.5,y:46}],bas:['La tour entière',{x:151,z:61,dist:140,yaw:.35,pitch:.42,y:27}],usine:['Depuis l\'usine',{x:112,z:56,dist:150,yaw:-.35,pitch:.42,y:12}],loin:['De loin',{x:110,z:60,dist:255,yaw:.3,pitch:.55,y:0}]};
let cours='lisse',vol=null,U=null;const faites={};
{const m0=majAscenseur;majAscenseur=function(b,u,dt){if(U!=u){U=u;b.tTour=99;faites.lisse=u.etapes.haute[u.etapes.haute.length-1];}m0(b,u,dt);const t=u.etapes.haute[u.etapes.haute.length-1];if(cours!='lisse'&&t.userData.vie)t.userData.vie(dt);};}
function mets(k){if(!U)return;const H=U.etapes.haute,a=H[H.length-1];if(!faites[k]){const t=faites[k]=TETES[k]();t.userData.y=46.3;t.position.y=46.3;}const n=faites[k];a.parent.add(n);if(n!=a)a.parent.remove(a);H[H.length-1]=n;cours=k;dessine();}
function dessine(){el('ilE').innerHTML=Object.entries(N).map(([k,[a,b]])=>`<button data-t="${k}" class="${cours==k?'on':''}" aria-pressed="${cours==k}"><b>${a}</b><span>${b}</span></button>`).join('');}
el('ilV').innerHTML='<em>Voir</em>'+Object.entries(V).map(([k,v])=>`<button data-v="${k}">${v[0]}</button>`).join('');
el('il').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.blur();if(b.dataset.t)mets(b.dataset.t);else vol={de:Object.assign({y:0},vue),a:V[b.dataset.v][1],t:performance.now()};});
R.domElement.addEventListener('pointerdown',()=>vol=null,true);R.domElement.addEventListener('wheel',()=>vol=null,{capture:true,passive:true});
const pc=placeCam;placeCam=function(){if(vol){const u=Math.min(1,(performance.now()-vol.t)/1200),k=u*u*(3-2*u);for(const c in vol.a)vue[c]=vol.de[c]+(vol.a[c]-vol.de[c])*k;if(u==1)vol=null;}pc();};
choisir(null);choisir=function(){};selection=function(){};ouvreFen=function(){};
el('il').hidden=false;el('ilC').remove();el('dit').remove();Object.assign(vue,V.face[1]);dessine();const att=()=>U?mets('lisse'):setTimeout(att,50);att();window.__tour={mets,V};
}
