'use strict';
/* iles-jeu.js : les îles voisines suivent la partie. L'étape vient des phases livrées de l'ascenseur (P.phase), les contrats de P.port.faits :
   rien de plus à enregistrer, et les parties d'essai font bouger les îles comme la vraie. Chargé en dernier. */
const CONTRAT_ILE={moulins:['moulins','Les moulins de l\'Est tournent à nouveau.','moulins'],phare:['phares','Le phare du Nord balaie la mer.','phare'],dirig:['dirig','Un dirigeable traverse de nouveau le ciel.','iles'],pontsuspendu:['pont','Le pont relie de nouveau les deux îles.','pont']},
 VUES_ILES={station:{x:151.5,z:61.5,dist:74,yaw:.45,pitch:.5,y:47},ville:{x:46,z:-14,dist:108,yaw:.05,pitch:.58},iles:{x:92,z:-8,dist:112,yaw:.05,pitch:.6},phare:{x:128,z:-16,dist:72,yaw:.1,pitch:.52},village:{x:112,z:-20,dist:80,yaw:.1,pitch:.55},moulins:{x:172,z:-22,dist:66,yaw:-.1,pitch:.55},pont:{x:64,z:-20,dist:80,yaw:0,pitch:.55}},
 REVEIL=[,['Au nord, un phare se rallume et des barques reprennent la mer.','phare'],['Au nord, un village se repeuple. Des voiliers et des cargos passent de nouveau.','village'],['Au nord, toute une ville revit : un quai, des cargos, un dirigeable.','ville']];
const etapeIles=()=>P.phase.fin3?3:P.phase.no||(P.phase.faite?1:0);
let retientIles=0,neufIle=null,volIles=null,enHaut=false;
// le réveil attend que la fenêtre soit fermée : sinon il se passerait dans le dos du joueur
ILES.suit=deSuite=>{if(!deSuite&&(performance.now()<retientIles||fen=='fin'||fen=='port'))return;ILES.etape=etapeIles();for(const id in CONTRAT_ILE)ILES.contrats[CONTRAT_ILE[id][0]]=!!P.port.faits[id];};
{const p0=phaseLivree;phaseLivree=function(){retientIles=performance.now()+5600;p0();};}
{const c0=contratRempli;contratRempli=function(c){neufIle=CONTRAT_ILE[c.id]?c.id:null;c0(c);};}
// « Voir » : dans la fenêtre de fin de phase et dans celle du port. La caméra n'y va jamais d'elle-même.
{const t0=texteFin;texteFin=function(){const e=etapeIles(),r=REVEIL[e];return r?t0().replace('<button data-ferme="1">Continuer</button>',`<p>${r[0]}</p><button data-ferme="1">Continuer</button> <button data-iles="${r[1]}">Voir les îles</button>${e==3?' <button data-iles="station">Voir la station</button>':''}`):t0();};}
{const f0=fenPort;fenPort=function(){const q=neufIle&&P.port.faits[neufIle]&&CONTRAT_ILE[neufIle];return q?f0().replace('</h2>',`</h2><p class="neuf">${q[1]} <button data-iles="${q[2]}">Aller voir</button></p>`):f0();};}
function voirIles(k){if(fen)ouvreFen(fen);neufIle=null;enHaut=true;volIles={de:{x:vue.x,z:vue.z,dist:vue.dist,yaw:vue.yaw,pitch:vue.pitch,y:vue.y||0},a:Object.assign({y:0},VUES_ILES[k]||VUES_ILES.iles),t:performance.now()};}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-iles]');if(b){e.stopPropagation();voirIles(b.dataset.iles);}},true);
for(const n of ['pointerdown','wheel','keydown'])addEventListener(n,e=>{if(!(e.target.closest&&e.target.closest('[data-iles]')))volIles=null;},{capture:true,passive:true});
{const p0=placeCam;placeCam=function(){if(volIles){const u=Math.min(1,(performance.now()-volIles.t)/1500),k=u*u*(3-2*u);for(const c in volIles.a)vue[c]=volIles.de[c]+(volIles.a[c]-volIles.de[c])*k;if(u==1)volIles=null;}
  // on peut tourner et zoomer autour de la station ; dès qu'on se déplace, la vue redescend au sol
  else if(enHaut){const s=VUES_ILES.station;if(vue.x!=s.x||vue.z!=s.z){vue.y=(vue.y||0)*.88;if(vue.y<.1){vue.y=0;enHaut=false;}}}
  p0();};}
// partie d'essai : remplir ou annuler un contrat, pour voir les îles changer
OUTILS_E.contrat=id=>{const p=P.port;if(p.faits[id])delete p.faits[id];else{p.faits[id]=1;if(p.cours==id){p.cours=null;p.livre={};}message(CONTRAT_ILE[id][1]);}majBandeau();};
{const f0=fenEssais;fenEssais=function(){const h=f0();if(!ESSAI)return h;const e=etapeIles(),i=h.lastIndexOf('<h3>');
  return h.slice(0,i)+`<div class="lg"><div><b>Îles voisines</b><small>${['Encore mortes : finis une phase pour les réveiller.','Étape 1 sur 3 : le phare et les barques.','Étape 2 sur 3 : le village et les voiliers.','Étape 3 sur 3 : la ville et le dirigeable.'][e]} Les contrats, à remplir ou annuler :</small></div><div class="bts">${Object.keys(CONTRAT_ILE).map(id=>`<button data-ess="contrat" data-v="${id}"${P.port.faits[id]?' class="on"':''}>${{moulins:'Moulins',phare:'Phares',dirig:'Dirigeables',pontsuspendu:'Pont'}[id]}${P.port.faits[id]?' : rempli':''}</button>`).join('')}<button data-iles="iles">Voir les îles</button></div></div>`+h.slice(i);};}
