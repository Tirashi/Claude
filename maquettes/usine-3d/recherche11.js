'use strict';
/* recherche11.js : la fenêtre de recherche, en arbre. Une colonne par étape, des traits de ce qui débloque à ce qui est débloqué,
   la porte des fondations entre les deux paliers. Survoler une carte dit ce qu'elle apporte. */
const PLACE_R={pont:[0,0],vite:[0,1],caisse:[1,1],bras1:[0,2],bras2:[1,2],solaire:[0,3],port:[0,4],plans:[1,4],   // [colonne, rangée] ; toute nouvelle recherche doit y avoir sa place, sinon elle ne se voit pas
  cuivre:[3,1.5],verre:[3,3.5],asm2:[4,1.5],tours:[4,3],foreuse2:[5,0],vapeur:[5,1],tapis2:[5,2],moteur:[5,3],constel:[5,4]};
const RW=172,RH=84,RX=[0,206,412,520,726,932],RY=q=>30+q*97;let rechVue=null;
function fenRech(){const R_=P.rech,f=id=>!!R_.faites[id],ouv=!!P.phase.no;let traits='',cartes='';
  const trait=(x0,y0,x1,y1,ok)=>{const m=x1-17;traits+=`<path d="M${x0} ${y0}H${m-8}Q${m} ${y0} ${m} ${y0+Math.sign(y1-y0)*Math.min(8,Math.abs(y1-y0))}V${y1-Math.sign(y1-y0)*Math.min(8,Math.abs(y1-y0))}Q${m} ${y1} ${m+8} ${y1}H${x1}" fill="none" stroke="${ok?'#58c27d':'#4b5567'}" stroke-width="3"/>`;};
  for(const r of RECH){const p=PLACE_R[r.id];if(!p)continue;const x=RX[p[0]],y=RY(p[1]),n=R_.file.indexOf(r.id),c=R_.cours==r.id,v=!f(r.id)&&verrou(r);
    if(r.apres){const a=PLACE_R[r.apres];if(a[0]==p[0])traits+=`<path d="M${x+RW/2} ${RY(a[1])+RH}V${y}" stroke="${f(r.apres)?'#58c27d':'#4b5567'}" stroke-width="3"/>`;else trait(RX[a[0]]+RW,RY(a[1])+RH/2,x,y+RH/2,f(r.apres));}else if(r.palier==2)trait(RX[2]+74,y+RH/2,x,y+RH/2,ouv);
    cartes+=`<button class="nd${f(r.id)?' faite':c?' encours':n>=0?' file':v?' ferme':''}" data-rech="${r.id}" style="left:${x}px;top:${y}px;width:${RW}px;height:${RH}px"><img src="${VIGN[r.img]}" alt=""><b>${r.nom}</b>${f(r.id)?'<em>Trouvée</em>':`<em>${prixRech(r)}</em>${faitRech(r)?`<div class="jauge"><div style="width:${faitRech(r)/totalRech(r)*100}%"></div></div>`:''}`}${n>=0?`<i>${n+1}</i>`:''}</button>`;}
  const w=RX[5]+RW,h=RY(4)+RH,q=recherche(rechVue)||recherche(R_.cours),apres=q?RECH.filter(r=>r.apres==q.id).map(r=>r.nom):[];
  const etat=q&&(f(q.id)?'Trouvée':R_.cours==q.id?'En cours, un clic l\'arrête':R_.file.includes(q.id)?'En attente, un clic la retire':q.palier==2&&!ouv?'S\'ouvre avec les fondations de l\'ascenseur':verrou(q)?'Il faut d\'abord « '+recherche(q.apres).nom+' »':R_.cours?'Un clic la met en attente':'Un clic la lance');
  return `<h2>Recherche</h2><p>Un laboratoire étudie ${nT(15*BONUS.labo)} fioles par minute. Clique une recherche pour la lancer. Les suivantes attendent leur tour.</p>
  <div class="arbre" style="width:${w}px;height:${h}px"><svg width="${w}" height="${h}">${traits}</svg><h3>Palier 1</h3><h3 style="left:${RX[3]}px">Palier 2</h3><div class="porteP${ouv?' oui':''}" style="left:${RX[2]}px;top:${RY(0)}px;width:74px;height:${h-RY(0)}px"><span>Fonda­tions de l'ascen­seur${ouv?'<br>livrées':''}</span></div>${cartes}</div>
  <div class="ditR">${q?`<b>${q.nom}</b> · ${etat}<br><span>${q.don}${apres.length?'. Débloque : '+apres.join(', '):''}</span>`:'<span>Survole une recherche pour voir ce qu\'elle apporte.</span>'}</div>`;}
fenEl.addEventListener('pointerover',e=>{if(fen!='rech')return;const b=e.target.closest('[data-rech]'),v=b?b.dataset.rech:null;if(v!=rechVue&&v){rechVue=v;dessineFen();}});
