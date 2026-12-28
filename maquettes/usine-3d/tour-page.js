'use strict';
/* tour-page.js : les réglages de la maquette du haut de l'ascenseur (usine-3d-tour.html). */
{
const N={actuel:['Actuel','La dalle d\'aujourd\'hui'],gare:['A · La gare','Halle ronde et quatre quais'],anneaux:['B · Les anneaux','Un fuseau et trois halos'],chantier:['C · Le chantier','Deux ponts, une grue']},
 V={face:['De près',{x:151,z:61,dist:62,yaw:.45,pitch:.42,y:48}],bas:['La tour entière',{x:151,z:61,dist:140,yaw:.35,pitch:.42,y:27}],usine:['Depuis l\'usine',{x:112,z:56,dist:150,yaw:-.35,pitch:.42,y:12}],loin:['De loin',{x:110,z:60,dist:255,yaw:.3,pitch:.55,y:0}]};
let cours='actuel',vol=null,U=null;const faites={};
{const m0=majAscenseur;majAscenseur=function(b,u,dt){if(U!=u){U=u;b.tTour=99;faites.actuel=u.etapes.haute[u.etapes.haute.length-1];}m0(b,u,dt);const t=u.etapes.haute[u.etapes.haute.length-1];if(t.userData.vie)t.userData.vie(dt);};}
function mets(k){if(!U)return;const H=U.etapes.haute,a=H[H.length-1];if(!faites[k]){const t=faites[k]=TETES[k]();t.userData.y=46.3;t.position.y=46.3;}const n=faites[k];a.parent.add(n);if(n!=a)a.parent.remove(a);H[H.length-1]=n;cours=k;dessine();}
function dessine(){el('ilE').innerHTML=Object.entries(N).map(([k,[a,b]])=>`<button data-t="${k}" class="${cours==k?'on':''}" aria-pressed="${cours==k}"><b>${a}</b><span>${b}</span></button>`).join('');}
el('ilV').innerHTML='<em>Voir</em>'+Object.entries(V).map(([k,v])=>`<button data-v="${k}">${v[0]}</button>`).join('');
el('il').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.blur();if(b.dataset.t)mets(b.dataset.t);else vol={de:Object.assign({y:0},vue),a:V[b.dataset.v][1],t:performance.now()};});
R.domElement.addEventListener('pointerdown',()=>vol=null,true);R.domElement.addEventListener('wheel',()=>vol=null,{capture:true,passive:true});
const pc=placeCam;placeCam=function(){if(vol){const u=Math.min(1,(performance.now()-vol.t)/1200),k=u*u*(3-2*u);for(const c in vol.a)vue[c]=vol.de[c]+(vol.a[c]-vol.de[c])*k;if(u==1)vol=null;}pc();};
choisir(null);choisir=function(){};selection=function(){};ouvreFen=function(){};
el('il').hidden=false;el('ilC').remove();el('dit').remove();Object.assign(vue,V.face[1]);dessine();const att=()=>U?mets('gare'):setTimeout(att,50);att();window.__tour={mets,V};
}
