'use strict';
/* confort11.js : poser une rangée (Maj + glisser, bâtiment en main), copier des réglages (K), aller de problème en problème (O),
   et régler la recette de tout un groupe. */

// ---------------------------------------------------------------- rangée
const ECARTS={};let RANG_MAX=40;   // écart choisi par bâtiment, gardé d'une rangée à l'autre
const enRangee=k=>k=='bras'||!!TYPES[k]&&!['poteau','port','conduite'].includes(k)&&!NOEUDS.includes(k);
// les places de la rangée, le long du plus grand déplacement ; ok : on peut y poser
function planRangee(){const [ox,oz,w,h]=coinOutil(outil,trace.x0,trace.z0),dx=trace.x1-trace.x0,dz=trace.z1-trace.z0,surX=Math.abs(dx)>=Math.abs(dz),e=ECARTS[outil]||0,pas_=(surX?w:h)+e,s=(surX?dx:dz)<0?-1:1,n=Math.min(RANG_MAX,Math.floor(Math.abs(surX?dx:dz)/pas_)+1),L=[];
  for(let i=0;i<n;i++){const x=ox+(surX?i*pas_*s:0),z=oz+(surX?0:i*pas_*s),libre=libreEmprise(x,z,w,h),gis_=!TYPES[outil]||!TYPES[outil].foreuse||surGisement(x,z,w,h)>=w*h/2;L.push({x,z,w,h,ok:libre&&gis_,gis:gis_});}
  return {L,bons:L.filter(q=>q.ok),e,w,h};}
// combien resteraient sans courant : ni poteau à portée, ni source collée
function sansCourant(L){if(!KW[outil])return 0;return L.filter(q=>!bats.some(b=>b.t=='poteau'?ecart(q,b.x+.5,b.z+.5)<=DESSERT:SOURCE[b.t]&&colles(q,b))).length;}
function traceRangee(met){const R_=planRangee(),n=R_.bons.length,saute=R_.L.length-n,sansGis=R_.L.filter(q=>!q.gis).length;
  for(const q of R_.L){const m=new THREE.Mesh(GT,MT[q.ok?0:1]);m.scale.set(q.w,1,q.h);m.position.set(q.x+q.w/2,.08,q.z+q.h/2);met(m);if(!q.ok)continue;
    const o=outil=='bras'?apercu('bras',()=>{const g=new THREE.Group(),a=clone('fk:robot-arm-a');a.scale.setScalar(SA);g.add(a);return g;}):apercu(outil+dir,()=>modeleBat(outil,dir));if(outil=='bras')o.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][dir];o.position.set(q.x+q.w/2,0,q.z+q.h/2);met(o);if(outil=='bras')met(signeBras(q.x,q.z,dir));}
  const al=t=>`<div style="color:#ffb59f">${t}</div>`,kw=(KW[outil]||0)*n,src=(SOURCE[outil]||0)*(outil=='eol'?BONUS.eol:1)*n,seuls=sansCourant(R_.bons);
  aCote(`<h4>${infoType(outil).nom} × ${n}</h4>${sansGis?al('Sans gisement, laissé de côté : '+sansGis):''}${saute>sansGis?al('Place prise, laissé de côté : '+(saute-sansGis)):''}${seuls?al(seuls==n?'Aucun poteau à portée':seuls+' sans poteau à portée'):''}<div class="ligne">${coutHtml(COUTS[outil],n)}</div>${kw?`<div class="dl"><span>Courant demandé</span><b>${kw} kW</b></div>`:''}${src?`<div class="dl"><span>Courant fourni</span><b>${Math.round(src*10)/10} kW</b></div>`:''}<div class="dl"><span>Écart (molette)</span><b>${R_.e} case${R_.e>1?'s':''}</b></div>`);}
function poseRangee(){const {bons}=planRangee();otrace();trace=null;let n=0;
  for(const q of bons){const o=outil=='bras'?poseBras(q.x,q.z,dir,true):poseBat(outil,q.x,q.z,dir,false,{rec:copieRec});if(!o)continue;n++;if(outil=='bras'&&MAT.includes(copieRec))o.prend=copieRec;if(o.attend)PLANS.push({o,cout:COUTS[outil]});}
  RSALE=true;majCouverture();message(n?infoType(outil).nom+' × '+n+' à construire':'Pas la place ici');if(dernier)survol(caseSous(dernier));}
// Maj + molette arrive en deltaX dans certains navigateurs
function molette(e){if(!trace||!trace.rang)return false;const d=e.deltaY||e.deltaX;if(d){ECARTS[outil]=Math.max(0,Math.min(20,(ECARTS[outil]||0)+(d<0?1:-1)));majTrace();}return true;}

// ---------------------------------------------------------------- copier des réglages : la recette d'une machine, ou ce qu'un bras sort du hangar
let REGLAGE=null;
const reglable=o=>!!o&&(o.type=='bat'?!!(TYPES[o.t].choix&&TYPES[o.t].choix.length>1):o.type=='bras'&&sortDuHangar(o));
const accepteReglage=o=>reglable(o)&&!!REGLAGE&&(REGLAGE.r?o.type=='bat'&&TYPES[o.t].choix.includes(REGLAGE.r):o.type=='bras');
const nomReglage=g=>g.r?REC1[g.r].nom:(g.p?nomItem(g.p).toLowerCase():'rien')+', garder '+(g.g==null?RESERVE:g.g);
function prendReglage(o){if(!reglable(o)){message(o&&(o.type=='bat'||o.type=='bras')?'Rien à copier ici : il faut une machine à plusieurs recettes, ou un bras qui sort du hangar':'Vise une machine, puis K copie sa recette');return;}
  REGLAGE=o.type=='bat'?{r:o.rec}:{p:o.prend||null,g:o.reserve==null?null:o.reserve};choisir('reglage');}
function fantomeReglage(){const o=new THREE.Group(),m=new THREE.Mesh(GT,MT[0]);m.visible=false;o.add(m);o.userData.zone=o.userData.fl=m;return o;}
function colleReglage(o){if(!accepteReglage(o))return false;if(REGLAGE.r)regle(o,REGLAGE.r);else{o.prend=REGLAGE.p;o.reserve=REGLAGE.g;}return true;}
function survolReglage(x,z){const o=occupe.get(cle(x,z)),m=fantome.userData.zone,cible_=o&&['bat','bras'].includes(o.type),ok=accepteReglage(o);m.visible=!!cible_;
  if(cible_){const w=o.w||1,h=o.h||1;m.material=MT[ok?0:1];m.scale.set(w/.92,1,h/.92);m.position.set(o.x+w/2,(o.haut||1.6)+.15,o.z+h/2);}
  const deja=ok&&(REGLAGE.r?o.rec==REGLAGE.r:(o.prend||null)==REGLAGE.p&&(o.reserve==null?null:o.reserve)==REGLAGE.g);
  aCote(`<h4>Réglage : ${nomReglage(REGLAGE)}</h4>${!cible_?'Clique sur '+(REGLAGE.r?'une machine':'un bras qui sort du hangar'):deja?'Déjà réglé ainsi':ok?'Clic : appliquer':'<span style="color:#ffb59f">Ne peut pas prendre ce réglage</span>'}<br><small>Glisser : plusieurs d'un coup · Échap : arrêter</small>`);}

// ---------------------------------------------------------------- problèmes : machines arrêtées depuis 10 secondes de jeu
let PROB=[],probVu=null,probI=-1;const GRAVE={poteau:0,courant:1,recherche:2,sortie:2,plein:4};
function majProblemes(){for(const b of bats){if(!b.pret||!b.manque||TYPES[b.t].nu)b.arret=null;else if(b.arret==null)b.arret=temps;}
  PROB=bats.filter(b=>b.arret!=null&&temps-b.arret>=10).sort((a,b)=>(GRAVE[a.manque]??3)-(GRAVE[b.manque]??3)||a.x-b.x||a.z-b.z);
  const n=PROB.length,q=el('stP');q.lastChild.textContent=n;q.className='stt'+(!n?'':PROB.some(b=>b.manque!='plein')?' mal':' att');const c={};for(const b of PROB){const t=MANQUE(b);c[t]=(c[t]||0)+1;}
  const t=n?Object.entries(c).map(([t,k])=>k+' × '+t).join('\n')+'\nClic ou touche O : aller voir':'Aucune machine arrêtée';if(q.title!=t)q.title=t;}
function vaProbleme(){majProblemes();if(!PROB.length){message('Aucune machine arrêtée');return;}
  const i=PROB.indexOf(probVu);probI=i>=0?(i+1)%PROB.length:Math.max(0,probI)%PROB.length;const b=probVu=PROB[probI];if(outil)choisir(null);
  vue.x=b.x+b.w/2;vue.z=b.z+b.h/2;vue.dist=Math.min(vue.dist,42);selection(b);message(`${probI+1} / ${PROB.length} · ${TYPES[b.t].nom} : ${MANQUE(b)}`);}

// ---------------------------------------------------------------- recette de tout un groupe
function reglagesGroupe(L){let h='';const par={};for(const o of L)if(o.type=='bat'&&reglable(o))(par[o.t]=par[o.t]||[]).push(o);
  for(const t in par){const l=par[t];h+=`<div data-gt="${t}"><h4>Recette : ${TYPES[t].nom} × ${l.length}</h4>${TYPES[t].choix.map(r=>{const n=l.filter(o=>o.rec==r).length;return boutonRecette(r,n==l.length).replace('</b>',n&&n<l.length?` (${n})</b>`:'</b>');}).join('')}</div>`;}
  const a=L.filter(o=>o.type=='bras'&&reglable(o));if(a.length)h+=`<h4>Pièce à sortir du hangar : Bras × ${a.length}</h4>`+MAT.map(t=>`<button class="recette${a.every(o=>o.prend==t)?' on':''}" data-gp="${t}">${ico(t)} ${nomItem(t)}</button>`).join('');return h;}
selEl.addEventListener('pointerdown',e=>{if(!GROUPE.length)return;const b=e.target.closest('[data-r],[data-gp]');if(!b)return;e.preventDefault();const L=GROUPE.filter(o=>occupe.get(cle(o.x,o.z))==o),t=b.dataset.r&&b.closest('[data-gt]').dataset.gt;let n=0;
  geste(()=>{for(const o of L){if(t?o.type=='bat'&&o.t==t:o.type=='bras'&&reglable(o)){n++;if(t)regle(o,b.dataset.r);else o.prend=b.dataset.gp;}}});prendGroupe(L);message(t?`${TYPES[t].nom} × ${n} : ${REC1[b.dataset.r].nom}`:`Bras × ${n} : ${nomItem(b.dataset.gp).toLowerCase()}`);});
