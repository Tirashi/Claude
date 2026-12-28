'use strict';
/* iles-page.js : les réglages de la maquette des îles (usine-3d-iles.html). Rien de ceci n'ira dans le jeu. */
{
const E=[['Avant','La mer est vide'],['Fondations','Le phare et les barques'],['Ancrage','Le village et les voiliers'],['Tour','La ville, le port, le paquebot']],
 DIT=['La mer est vide, les îles voisines sont mortes.','Les fondations tiennent : le phare se rallume, les barques sortent.','La tour est ancrée : le village se repeuple, voiliers et cargos passent.','La tour est debout : la ville revit, un paquebot et un dirigeable passent.'],
 C={moulins:['Moulins','Les moulins se remettent à tourner.'],phares:['Phares','Le phare balaie la mer.'],dirig:['Dirigeables','Un dirigeable traverse le ciel.'],pont:['Pont','Le pont se referme entre le village et la ville.']},
 V={jeu:['Ton usine',{x:96,z:52,dist:88,yaw:.1,pitch:.78}],iles:['Les îles',{x:92,z:-8,dist:112,yaw:.05,pitch:.6}],village:['Le village',{x:106,z:-27,dist:50,yaw:.2,pitch:.55}],phare:['Le phare',{x:135,z:-20,dist:50,yaw:.15,pitch:.5}],moulins:['Les moulins',{x:174,z:-24,dist:58,yaw:-.15,pitch:.55}],loin:['Tout voir',{x:100,z:28,dist:225,yaw:.1,pitch:.72}],sud:['La baie',{x:112,z:140,dist:95,yaw:-.1,pitch:.7}]};
let vol=null;const va=k=>{vol={de:Object.assign({},vue),a:V[k][1],t:0};},dit=t=>el('dit').textContent=t;
phaseLivree=function(){};veut=(v0=>(b,t)=>TYPES[b.t].ascenseur?false:v0(b,t))(veut);   // l'ascenseur suit les boutons, pas l'usine
function etape(n){ILES.etape=n;P.phase={livre:{},no:Math.min(2,n),faite:n>0,fin3:n>2};reglePhase();dit(DIT[n]);dessine();}
function dessine(){el('ilE').innerHTML=E.map(([a,b],i)=>`<button data-e="${i}" class="${ILES.etape==i?'on':''}" aria-pressed="${ILES.etape==i}"><b>${a}</b><span>${b}</span></button>`).join('');
  el('ilC').innerHTML='<em>Contrats</em>'+Object.entries(C).map(([k,c])=>`<button data-c="${k}" class="${ILES.contrats[k]?'on':''}" aria-pressed="${!!ILES.contrats[k]}">${c[0]}</button>`).join('')+`<em style="margin-left:10px">Phare</em><button data-p="1" class="${ILES.phareKK?'on':''}" aria-pressed="${ILES.phareKK}">KayKit</button><button data-p="0" class="${ILES.phareKK?'':'on'}" aria-pressed="${!ILES.phareKK}">Le mien</button>`;}
el('ilV').innerHTML='<em>Voir</em>'+Object.entries(V).map(([k,v])=>`<button data-v="${k}">${v[0]}</button>`).join('');
el('il').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;b.blur();if(d.e)etape(+d.e);else if(d.p){ILES.phareKK=d.p=='1';if(vue.dist>70)va('phare');dessine();}else if(d.c){ILES.contrats[d.c]=!ILES.contrats[d.c];if(ILES.contrats[d.c])dit(C[d.c][1]);if(d.c=='phares'&&!ILES.etape)dit('Il faut d\'abord que le phare se rallume, avec les fondations.');dessine();}else va(d.v);});
R.domElement.addEventListener('pointerdown',()=>vol=null,true);R.domElement.addEventListener('wheel',()=>vol=null,{capture:true,passive:true});
const pc=placeCam;placeCam=function(){if(vol){vol.t=Math.min(1,vol.t+1/70);const k=vol.t*vol.t*(3-2*vol.t);for(const c in vol.a)vue[c]=vol.de[c]+(vol.a[c]-vol.de[c])*k;if(vol.t==1)vol=null;}pc();};
// on regarde seulement : aucune touche ni clic de construction
choisir(null);choisir=function(){};selection=function(){};ouvreFen=function(){};
el('il').hidden=false;Object.assign(vue,V.iles[1]);etape(0);window.__iles={etape,va,V};
}
