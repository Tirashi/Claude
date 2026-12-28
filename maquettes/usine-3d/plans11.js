'use strict';
/* plans11.js : la bibliothèque de plans (recherche « Plans », fin du palier 1). Un plan est un groupe relevé par groupe11.js, gardé sous un nom.
   Rangés à part de la partie (usine11.plans) : ils restent quand on recommence, mais il faut refaire la recherche pour s'en servir. */
const CLE_PLANS='usine11.plans',MAX_PLANS=40;let planOte=-1;
const texteSur=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const PLANO=(()=>{const l=lis(CLE_PLANS,[]);if(!Array.isArray(l))return [];
  return l.filter(p=>p&&p.G&&Array.isArray(p.G.L)&&p.G.w>0&&p.G.h>0).map(p=>({nom:String(p.nom||'Plan'),G:{w:p.G.w,h:p.G.h,L:p.G.L.filter(q=>q&&COUTS[q.k]&&infoType(q.k)&&(!q.r||REC1[q.r]))}})).filter(p=>p.G.L.length);})();
const gardePlans=()=>garde(CLE_PLANS,PLANO),plansOuverts=()=>!!P.rech.faites.plans;
VIGN.plans='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 92"><rect x="8" y="12" width="76" height="68" rx="5" fill="#2f6fb0"/><path d="M8 29h76M8 46h76M8 63h76M27 12v68M46 12v68M65 12v68" stroke="#4d8ccc"/><path d="M18 24h22v18H18zM52 48h24v22H52zM29 42v17h23" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>');

// nom proposé : les machines qui comptent, sinon la pièce la plus nombreuse
function nomPlan(L){const n={};for(const q of L)n[q.k]=(n[q.k]||0)+1;const t=Object.entries(n).sort((a,b)=>b[1]-a[1]),m=t.filter(([k])=>TYPES[k]&&!TYPES[k].nu&&!NOEUDS.includes(k)&&!/^pont/.test(k)),c=(m.length?m:t).slice(0,2).map(([k,q])=>infoType(k).nom+(q>1?' × '+q:'')).join(', ');
  let nom=c,i=2;while(PLANO.some(p=>p.nom==nom))nom=c+' ('+i+++')';return nom;}
function gardePlan(){if(!plansOuverts()){message('Il faut d\'abord la recherche « Plans »');return;}if(!GROUPE.length){message('Encadre d\'abord une zone : Maj + glisser');return;}
  if(PLANO.length>=MAX_PLANS){message(MAX_PLANS+' plans gardés au plus : supprime-en un');return;}
  const G=releve(GROUPE);for(const q of G.L)delete q.o;PLANO.unshift({nom:nomPlan(G.L),G});gardePlans();selection(null);planOte=-1;if(fen!='plans')ouvreFen('plans');
  setTimeout(()=>{const i=fenEl.querySelector('[data-nomplan="0"]');if(i){i.focus();i.select();}},60);}   // après le clic, qui reprend le focus
// vue de dessus : les machines avec leur vignette, les tapis en gris, les bras et poteaux en points
function dessinPlan(G){let s='';const r=(x,z,w,h,c)=>`<rect x="${x+.06}" y="${z+.06}" width="${w-.12}" height="${h-.12}" rx=".15" fill="${c}"/>`;
  for(const q of G.L){if(q.k=='tapis'||q.k=='pont')for(let i=0;i<(q.L||1);i++)s+=r(q.x+(q.L?DX[q.d]*i:0),q.z+(q.L?DZ[q.d]*i:0),1,1,q.L?'#8fa3c4':'#6d7890');else if(NOEUDS.includes(q.k))s+=r(q.x,q.z,1,1,'#f6c445');else if(q.k=='bras')s+=r(q.x+.15,q.z+.15,.7,.7,'#ffd98a');else if(q.k=='conduite')s+=r(q.x+.2,q.z+.2,.6,.6,'#5f9be8');else if(q.k=='poteau')s+=r(q.x+.25,q.z+.25,.5,.5,'#ff9a6a');
    else{const c=Math.min(q.w,q.h);s+=r(q.x,q.z,q.w,q.h,'#4a566c')+`<image href="${VIGN[q.k]}" x="${q.x+(q.w-c)/2}" y="${q.z+(q.h-c)/2}" width="${c}" height="${c}"/>`;}}
  return `<svg class="dessin" viewBox="-.5 -.5 ${G.w+1} ${G.h+1}">${s}</svg>`;}
function fenPlans(){let h='<h2>Plans</h2>';if(!plansOuverts())return h+'<p>La bibliothèque de plans s\'ouvre avec la recherche « Plans », à la fin du palier 1.</p>';
  h+=`<p>${PLANO.length?'Clique un nom pour le changer. Les plans restent dans ce navigateur, même si tu recommences une partie.':'Aucun plan pour l\'instant. Encadre une zone avec Maj + glisser, puis choisis « Garder en plan » dans le panneau.'}</p><div class="cartes trois">`;
  PLANO.forEach((p,i)=>{const f=[...new Set(p.G.L.map(q=>q.k).filter(k=>!ouvert(k)))];
    h+=`<div class="carte plan">${dessinPlan(p.G)}<input data-nomplan="${i}" value="${texteSur(p.nom)}" maxlength="40" aria-label="Nom du plan"><span>${unGroupe(p.G.L.length)} · ${p.G.w} × ${p.G.h} cases</span><div class="ligne">${prixGroupe(p.G.L)}</div>${courantTxt(p.G)}${f.length?`<span class="non">Pas encore débloqué : ${f.map(k=>infoType(k).nom.toLowerCase()).join(', ')}</span>`:''}<em><button data-plan="pose" data-i="${i}"${f.length?' disabled':''}>Poser</button> <button data-plan="ote" data-i="${i}">${planOte==i?'Supprimer ? Cliquer encore':'Supprimer'}</button></em></div>`;});
  return h+'</div>';}
fenEl.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-plan]');if(!b||b.disabled)return;const i=+b.dataset.i,p=PLANO[i];if(!p)return;if(document.activeElement)document.activeElement.blur();
  if(b.dataset.plan=='pose'){PRESSE=p.G;ouvreFen(fen);colleOutil();}else if(planOte==i){PLANO.splice(i,1);planOte=-1;gardePlans();dessineFen();}else{planOte=i;dessineFen();}});
fenEl.addEventListener('input',e=>{const i=e.target.dataset.nomplan;if(i!=null&&PLANO[i]){PLANO[i].nom=e.target.value.trim()||'Plan';gardePlans();}});
fenEl.addEventListener('keydown',e=>{if(e.target.dataset.nomplan!=null){e.stopPropagation();if(e.key=='Enter'||e.key=='Escape')e.target.blur();}});
