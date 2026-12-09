/* ---------- son ---------- */
let AC=null,muted=false,lastDing=0;
function audioInit(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function tone(f,d,type,v,f2){if(!AC||muted)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.05)}
function sfx(k,v=1){if(k==='pose')tone(440,.09,'triangle',.07*v,300);else if(k==='rm')tone(250,.12,'square',.025,120);else if(k==='non')tone(150,.15,'sawtooth',.025);
  else if(k==='ding'){const n=performance.now();if(n-lastDing<300)return;lastDing=n;tone(988,.2,'sine',.025);setTimeout(()=>tone(1319,.3,'sine',.02),70)}
  else if(k==='plan')[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.35,'triangle',.05),i*80))}

/* ---------- interface ---------- */
let toastT={};
function toast(s,k=''){const n=performance.now();if(toastT[s]&&n-toastT[s]<2500)return;toastT[s]=n;const d=document.createElement('div');d.className='pn '+k;d.textContent=s;$('#toast').prepend(d);while($('#toast').children.length>3)$('#toast').lastChild.remove();setTimeout(()=>d.remove(),5200)}
const nf=v=>v===.5?'½':String(v).replace('.',',');
const costTxt=k=>k==='rm'?'Rend tout le prix':Object.entries(K[k].cost).map(([r,n])=>nf(n)+' '+rn(r)).join(' · ')+(k==='belt'?' / case':'');
const icoHTML=(r)=>`<canvas data-r="${r}"></canvas>`;
const fillIcons=el=>el.querySelectorAll('canvas[data-r]').forEach(c=>{c.width=c.height=44;iconRes(c.getContext('2d'),c.dataset.r,22,22,17);c.removeAttribute('data-r')});
const PACKOF={cuivre:'la livraison n° 1 (pack Cuivre)',usinage:'la livraison n° 2 (pack Usinage)'};
function buildTools(){$('#tools').innerHTML=TOOLS.map(t=>`<button data-k="${t.k}" title="${t.k==='rm'?'Démolir (glisser pour en démolir plusieurs)':K[t.k].desc}"><svg viewBox="0 0 24 24">${ICON[t.k]}</svg><span>${t.k==='rm'?'Démolir':K[t.k].court||K[t.k].nom}</span><span class="k">${t.key}</span><span class="c"></span></button>`).join('')+'<div class="rot" id="rotL"></div><div id="clip"><button id="cpy">Copier · Ctrl+C</button><button id="pst">Coller · Ctrl+V</button></div>';
  $('#tools').querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{audioInit();pickTool(b.dataset.k)});hookClip()}
function pickTool(k){S.paste=false;if(k!=='rm'&&locked(k)){toast(K[k].nom+' : se débloque avec '+PACKOF[K[k].tech]+'.','warn');return}S.tool=S.tool===k?null:k;if(S.tool)S.sel=null;updTools();updClip()}
const ARW=['→ vers l\'est','↓ vers le sud','← vers l\'ouest','↑ vers le nord'];
function hookClip(){$('#cpy').onclick=copySel;$('#pst').onclick=()=>S.paste?(S.paste=false,updClip()):startPaste()}
function updTools(){$('#tools').querySelectorAll('button[data-k]').forEach(b=>{const k=b.dataset.k;b.classList.toggle('on',S.tool===k);b.classList.toggle('lock',k!=='rm'&&locked(k));b.classList.toggle('poor',k!=='rm'&&!afford(k));b.querySelector('.c').textContent=k!=='rm'&&k!=='belt'?K[k].w+'×'+K[k].h+' · '+costTxt(k):costTxt(k)});$('#rotL').textContent='Sortie '+ARW[S.rot]+' · R'}
$('#spd').innerHTML=['Pause','×1','×2','×4','Son'].map((s,i)=>`<button data-i="${i}">${s}</button>`).join('');
$('#spd').querySelectorAll('button').forEach(b=>b.onclick=()=>{audioInit();const i=+b.dataset.i;if(i===0)S.paused=!S.paused;else if(i===4)muted=!muted;else{S.speed=i===3?4:i;S.paused=false}});
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')};
let ctrKey='';
function updHud(){
  const si=Math.floor(S.time/SEASON),s=si%4,ts=S.time%SEASON;
  $('#seasL').innerHTML=`<b>${SAISONS[s]}</b> · an ${S.year+1}`;$('#seasR').textContent=(s===3?'Printemps':SAISONS[s+1])+' dans '+mmss(SEASON-ts);
  $('#seas').querySelectorAll('b').forEach((b,i)=>b.style.width=(i<s?100:i===s?ts/SEASON*100:0)+'%');
  const sh=S.ship,L=LIVRAISONS[S.liv];
  $('#shipL').innerHTML=L?`<b>Livraison n° ${S.liv+1}</b> → ${L.titre}`:'Toutes les livraisons sont faites';
  $('#shipR').textContent='Port niv. '+S.tier+' · '+(sh.state==='arrive'?'navire en approche':sh.state==='quai'?'navire à quai':sh.state==='charge'?'cales fermées':sh.state==='part'?'navire au départ':'navire en route');
  const need=L?L.need:{},key=S.liv+JSON.stringify(Object.keys(need).map(r=>Math.floor(S.hold[r]||0)))+sh.state;
  if(key!==ctrKey){ctrKey=key;let tot=0,got=0;for(const r in need){tot+=need[r];got+=Math.min(need[r],S.hold[r]||0)}
    $('#ctr').innerHTML=L?Object.entries(need).map(([r,n])=>{const h=Math.floor(S.hold[r]||0);return`<span class="chip ${h>=n?'ok':''}">${icoHTML(r)} ${Math.min(h,n)} / ${n} ${rn(r)}</span>`}).join('')+`<i class="bar"><b style="width:${tot?got/tot*100:0}%"></b></i>`:'';fillIcons($('#ctr'))}
  const nH=S.b.filter(b=>b.k==='house').length,heat=HEAT[s]*nH,food=FOOD*nH;
  const R=(r,use,extra)=>`<div class="${S.st[r]<1&&use?'bad':''}">${RC[r]}<b>${Math.floor(S.st[r])}</b>${extra||(use?'−'+use.toFixed(1).replace('.',',')+' / min':'en stock')}</div>`;
  const tient=heat?S.st.charbon/heat:99,win=s===2?`tient ${tient>=60?'longtemps':Math.round(tient)+' min'}`:null;
  $('#res').innerHTML=R('bois',0)+R('charbon',heat,win&&tient<SEASON/60*1.2?`<em class="w">${win}</em>`:null)+R('poisson',food)+R('lingot',0)+R('lcuivre',0)+R('plaque',0)+R('fil',0)
    +`<div class="${S.happy<.6?'bad':''}">Bonheur<b>${Math.round(S.happy*100)} %</b>${nH} immeubles</div><div class="${S.busy>=S.colons?'bad':''}">Ouvriers<b>${S.busy} / ${S.colons}</b>au travail</div><div class="${S.pw.r<1?'bad':''}">Électricité<b>${S.pw.dem} / ${S.pw.sup}</b>${S.pw.r<1?'manque : '+Math.round(S.pw.r*100)+' %':'kW utilisés'}</div>`;
  $('#spd').querySelectorAll('button').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('on',i===0?S.paused:i===4?!muted:!S.paused&&S.speed===(i===3?4:i))});
  updTools();updInsp();updBilan();updViewBtns()}
let bilKey='';
function updBilan(){if($('#bilan').hidden)return;const rows=RES.map(r=>{const p=flow('p',r),c=flow('c',r),e=flow('e',r),n=p-c-e;return{r,p,c,e,n}});
  const f=v=>v<.05?'–':v.toFixed(v<10?1:0).replace('.',',');
  const html=`<h3>Bilan par minute <small>mesuré sur la dernière minute</small></h3><table><tr><th>Ressource</th><th>Produit</th><th>Consommé</th><th>Port</th><th>Net</th><th>Magasin</th></tr>`+
    rows.map(o=>`<tr><td>${icoHTML(o.r)}${RC[o.r]}</td><td>${f(o.p)}</td><td>${f(o.c)}</td><td>${f(o.e)}</td><td class="${o.n<-.05?'neg':o.n>.05?'pos':''}">${Math.abs(o.n)<.05?'0':(o.n>0?'+':'−')+f(Math.abs(o.n))}</td><td>${Math.floor(S.st[o.r])}</td></tr>`).join('')+
    `</table><div class="pw"><span>Électricité</span><span><b>${S.pw.dem} kW</b> demandés · <b>${S.pw.sup} kW</b> produits</span></div>`;
  if(html!==bilKey){bilKey=html;$('#bilan').innerHTML=html;fillIcons($('#bilan'))}}
const SUPPLY={fer:['foreuse sur du fer',15],cuivre:['foreuse sur du cuivre',15],charbon:['foreuse sur du charbon',15],bois:['forestière',15],lingot:['fonderie de fer',15],lcuivre:['fonderie de cuivre',15]};
const TERR={herbe:'Prairie',foret:'Forêt',fer:'Gisement de fer',charbon:'Gisement de charbon',cuivre:'Gisement de cuivre',roche:'Rochers',mer:'Mer du Nord',greve:'Grève en pente',sable:'Plage',mont:'Montagne',col:'Le col',quai:'Quai du port'};
const TD={herbe:'presque tout.',foret:'rien : la forestière se pose au bord.',fer:'foreuse ou tapis.',charbon:'foreuse ou tapis.',cuivre:'foreuse (pack Cuivre) ou tapis.',roche:'rien.',mer:'rien : les pêcheries se posent au bord.',greve:'rien (trop en pente), mais une pêcherie peut la toucher.',sable:'tout, et la pêcherie au bord de l\'eau.',mont:'rien.',col:'rien tant que le col est fermé.',quai:'rien : il est réservé au port.'};
function updInsp(){
  const hv=S.hover,b=S.sel||(hv&&!S.tool&&bAt(hv.x,hv.y));let h='';const L=(a,v,c='')=>`<div class="l"><span>${a}</span><b class="${c}">${v}</b></div>`;
  if(b){h=`<h2>${K[b.k].nom}</h2><p>${K[b.k].desc}</p>`;
    if(b.k==='depot')h+=RES.map(r=>L(RN[r],Math.floor(S.st[r]))).join('');
    else if(b.k==='port'){h+=L('Niveau',S.tier+' / 4')+`<p>${PORTN[S.tier-1]}.</p>`;const Lv=LIVRAISONS[S.liv];if(Lv)h+=Object.entries(Lv.need).map(([r,n])=>L(RN[r]+' à bord',Math.floor(S.hold[r]||0)+' / '+n,(S.hold[r]||0)>=n?'ok':'')).join('');
      h+=`<div class="tip">Le port ne prend que ce que demande la livraison en cours : le reste attend sur les tapis. Mieux vaut l'alimenter par une ligne à part, ou par un silo tampon.</div>`}
    else if(b.k==='belt')h+=L('Transporte',b.item?rn(b.item):'rien')+L('Débit maximum',Math.round(BELT*60*(winter()?.85:1))+' / min');
    else if(b.k==='house'){const hk=HEAT[S.season];h+=L('Ouvriers logés','8')+L('Poisson',nf(FOOD)+' / min',S.sat.food?'ok':'bad')+L('Charbon (chauffage)',hk.toFixed(1).replace('.',',')+' / min',S.sat.heat?'ok':'bad');
      h+=`<div class="st ${S.happy>=.75?'ok':'bad'}">${S.happy>=.75?'Le village est content : tout le monde travaille.':S.happy>=.45?'Le village grogne : un quart des ouvriers reste chez soi.':'Le village souffre : la moitié des ouvriers reste chez soi.'}</div>`}
    else if(b.k==='pole'){const on=S.on&&S.on.has(b);h+=`<div class="st ${on?'ok':'bad'}">${on?'Relié au réseau':'Pas relié : approche-le à moins de 16 cases d\'un pylône ou d\'une centrale reliés'}</div>`}
    else if(b.k==='stock'){h+=L('Contenu',b.res?b.n+' '+rn(b.res):'vide')+L('Capacité',K.stock.cap);const fi=bFlow(b,b.res),fo=bFlow(b);if(b.res&&fi!==null)h+=L('Entre',Math.round(fi)+' / min')+L('Sort',Math.round(fo)+' / min');
      h+=`<div class="tip">Un tampon se remplit quand l'amont va plus vite que l'aval, et se vide dans le cas contraire. S'il est toujours plein ou toujours vide, la chaîne est déséquilibrée.</div>`}
    else if(b.k==='gen'){h+=L('Charbon en attente',(b.inv.charbon||0)+' / 4')+L('Puissance','20 kW')+L('Charge du réseau',Math.round(S.pw.load*100)+' %')+L('Charbon brûlé','≈ '+(6*S.pw.load).toFixed(1).replace('.',',')+' / min');
      h+=`<div class="st ${b.work?'ok':'bad'}">${!b.staff?'Sans ouvrier':b.work?'Tourne':(b.inv.charbon||b.fuel>0)?'Au repos : personne ne tire de courant':'Plus de charbon !'}</div>`}
    else{const cad=cadence(b),m=mOut(b);h+=L('Produit',(m===null?'—':Math.round(m))+' / min, sur '+Math.round(cad)+' possibles',m!==null&&m<cad*.8?'bad':'ok');
      if(b.k==='drill')h+=L('Gisement',rn(b.res));if(b.k==='smelter')h+=L('Recette',b.ore==='cuivre'?'cuivre + charbon → lingot de cuivre':'fer + charbon → lingot de fer');if(b.k==='saw')h+=L('Arbres à 3 cases',b.n);
      if(kwOf(b))h+=L('Électricité',kwOf(b)+' kW'+(b.cov?(S.pw.r<1?' · '+Math.round(S.pw.r*100)+' %':''):' · aucune'),b.cov&&S.pw.r>=1?'ok':'bad');
      const inp=recipe(b).inp,per=K[b.k].n||1;let tip='';
      if(inp)for(const[r,n]of Object.entries(inp)){const need=cad*n/per,got=bFlow(b,r);h+=L('Il lui faut',need+' '+rn(r)+' / min');h+=L('Il en arrive',(got===null?'—':Math.round(got))+' / min',got!==null&&got<need*.8?'bad':'ok');
        if(got!==null&&got<need*.8&&SUPPLY[r]){const miss=need-got,[w,f]=SUPPLY[r];const k=miss/f;tip+=`Il manque ≈ ${Math.round(miss)} ${rn(r)} / min : environ ${k<.75?'une demie':k<1.4?'une':Math.round(k)} ${w}${k>=1.4?'s':''} de plus. `}}
      let s,c='ok';const frozen=b.k==='fishery'&&winter();
      if(!b.staff){s='Sans ouvrier : il faut plus d\'immeubles ou un village plus heureux';c='bad'}else if(kwOf(b)&&!b.cov){s='Pas d\'électricité : pose un pylône à moins de 9 cases';c='bad'}else if(frozen){s='La mer gèle : pêche ralentie de moitié';c='bad'}
      else if(b.work)s=b.pf<1?'Travaille au ralenti : il manque de l\'électricité':'Travaille';else if(b.out.length>=2){s='Sortie bloquée : rien ne prend sa production';c='bad'}
      else if(inp){s='Attend : '+Object.keys(inp).filter(r=>(b.inv[r]||0)<inp[r]).map(rn).join(' et ');c='bad'}else s='À l\'arrêt';
      h+=`<div class="st ${c}">${s}</div>`;if(tip)h+=`<div class="tip">${tip}</div>`}
    if(b.k!=='depot'&&b.k!=='port')h+=`<p class="small">Suppr pour démolir (rend tout le prix)${b.k!=='belt'?' · R pour tourner sa sortie':''}.</p>`}
  else if(hv){const g=cell(hv.x,hv.y);
    if(S.tool&&S.tool!=='rm'){const a=anchor(S.tool,hv,S.rot),w=why(S.tool,a.x,a.y,S.rot),[fw,fh]=dims(S.tool,S.rot);h=`<h2>${K[S.tool].nom}</h2><p>${K[S.tool].desc}</p>${S.tool!=='belt'?L('Empreinte',fw+' × '+fh+' cases'):''}${L('Prix',costTxt(S.tool),afford(S.tool)?'':'bad')}${kwOf({k:S.tool})?L('Électricité',kwOf({k:S.tool})+' kW'):''}<div class="st ${w?'bad':'ok'}">${w?'Impossible ici : '+w:'Possible ici'}</div>`}
    else h=`<h2>${TERR[g.t]}</h2><p>${g.lock&&!S.col?'Derrière le col, encore fermé : il s\'ouvre avec la livraison n° 2 (pack Usinage). On y voit du fer, du cuivre et du charbon.':'On peut y poser : '+TD[g.t]}</p>`}
  else h=`<h2>La colonie de la côte</h2><p>Un navire attend au <b>port</b> ce que demande la livraison en cours. Il n'y a pas de date limite : on charge au fur et à mesure, et chaque livraison complète fait grandir le port et débloque un <b>pack de technologie</b>.</p><p>L'<b>entrepôt central</b> garde le reste : il sert à construire, et le village y prend son poisson et son <b>charbon pour l'hiver</b>.</p><p>Les machines tirent leur courant d'une <b>centrale au charbon</b>, par des pylônes.</p>`;
  $('#insp').innerHTML=h}
function modal(html){$('#mbox').innerHTML=html;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true;S.modal=null}
function openPack(L){S.paused=true;S.modal='pack';const nx=LIVRAISONS[S.liv];
  modal(`<h2>Livraison n° ${S.liv} partie !</h2><p>Le navire a pris toute sa cargaison. En échange, la Couronne envoie :</p>
  <div class="cards"><div class="card"><b>${L.titre}</b><span>${L.d}</span></div><div class="card"><b>Port, niveau ${S.tier}</b><span>${PORTN[S.tier-1]}. Le prochain navire est plus gros.</span></div></div>
  ${nx?`<p>Livraison suivante : <b>${Object.entries(nx.need).map(([r,n])=>n+' '+rn(r)).join(', ')}</b>.</p>`:''}
  <div class="acts"><button class="on" id="cont">Continuer</button></div>`);
  sfx('plan');$('#cont').onclick=()=>{closeModal();S.paused=false;buildTools()}}
function intro(){S.modal='intro';modal(`<h2>Avant l'hiver · maquette 8</h2><p>La maquette 6, jouable, refaite <b>à l'échelle et dans la direction artistique de la maquette 7</b> : une case vaut à peu près un mètre, les machines prennent plusieurs cases (foreuse 4 × 4, fonderie 5 × 5, centrale 6 × 6…) et les tapis sont fins, sur pilotis.</p>
  <p><b>Les recettes</b> : minerai + charbon → lingot à la fonderie ; lingot de cuivre → fil à la tréfilerie ; lingot de fer → plaque à la presse. Chaque machine a <b>une sortie</b> (la goulotte jaune, à tourner avec <b>R</b>) et prend ses entrées par n'importe quel côté.</p>
  <p><b>Les livraisons</b> n'ont pas de date limite : le navire attend à quai, on le charge au fur et à mesure, et chaque livraison débloque un <b>pack de technologie</b> et fait grandir <b>le port</b>. <b>Le village</b> prend à l'entrepôt du poisson et du charbon : prévois du charbon pour <b>l'hiver</b>, sinon les ouvriers restent chez eux.</p>
  <p><b>Caméra</b> : glisser pour déplacer, clic droit glissé pour tourner, molette pour zoomer, ZQSD et A / E. <b>Débits</b> : F ; <b>énergie</b> : N ; <b>bilan</b> : B ; <b>vue plan</b> et copier-coller : Tab.</p>
  <p>Pour commencer : touche <b>1</b>, puis glisse le long des chevrons jaunes pour amener le charbon de la deuxième foreuse à la fonderie.</p>
  <div class="acts"><button class="on" id="go">Commencer</button></div>`);$('#go').onclick=()=>{audioInit();closeModal();S.paused=false}}

/* ---------- copier-coller (vue plan) ---------- */
const selList=()=>{const r=S.selR;return r?S.b.filter(b=>b.k!=='depot'&&b.k!=='port'&&b.x>=r.x0&&b.y>=r.y0&&b.x+b.fw-1<=r.x1&&b.y+b.fh-1<=r.y1):[]};
function copySel(){const l=selList();if(!l.length){toast('Sélectionne d\'abord un morceau d\'usine (glisser dans la vue plan).','warn');return}
  const x0=Math.min(...l.map(b=>b.x)),y0=Math.min(...l.map(b=>b.y));S.clip=l.map(b=>({k:b.k,dx:b.x-x0,dy:b.y-y0,d:b.d}));
  toast(l.length+' pièces copiées. Ctrl+V pour les coller.','ok');updClip()}
function startPaste(){if(!S.clip){toast('Rien à coller : copie d\'abord une sélection (Ctrl+C).','warn');return}if(S.view!=='p')setView('p');S.paste=true;S.tool=null;S.selR=null;updClip()}
function rotClip(){const c=S.clip.map(p=>{const[fw,fh]=dims(p.k,p.d);return{k:p.k,d:(p.d+1)%4,dx:-p.dy-fh,dy:p.dx}});const mx=Math.min(...c.map(p=>p.dx)),my=Math.min(...c.map(p=>p.dy));S.clip=c.map(p=>({...p,dx:p.dx-mx,dy:p.dy-my}))}
function pasteAt(x,y){let ok=0,ko=0;const order=[...S.clip].sort((a,b)=>(a.k==='belt')-(b.k==='belt'));for(const p of order){if(place(p.k,x+p.dx,y+p.dy,p.d,false,true))ok++;else ko++}
  if(ok)sfx('plan');else sfx('non');toast(ok+' pièces posées'+(ko?', '+ko+' impossibles (place prise, terrain ou ressources)':'')+'.',ko?'warn':'ok')}
function delSel(){const l=selList();l.forEach(b=>removeB(b,true));if(l.length){sfx('rm');toast(l.length+' pièces démolies (prix rendu).')}S.selR=null;updClip()}
function updClip(){const n=selList().length;$('#cpy').disabled=!n;$('#pst').disabled=!S.clip;$('#cpy').textContent=n?'Copier '+n+' pièces · Ctrl+C':'Copier · Ctrl+C';$('#pst').textContent=S.paste?'Pose en cours · Échap':S.clip?'Coller '+S.clip.length+' pièces · Ctrl+V':'Coller · Ctrl+V'}
const HINT3D='<b>Clic</b> construire · <b>glisser</b> tracer des tapis ou déplacer · <b>clic droit</b> glissé tourner · <b>R</b> sortie · <b>Suppr</b> démolir · <b>molette</b> zoom · <b>F</b> débits · <b>N</b> énergie · <b>B</b> bilan · <b>Tab</b> plan · <b>Espace</b> pause';
const HINTP='<b>Glisser</b> sélectionner · <b>Ctrl+C</b> copier · <b>Ctrl+V</b> coller · <b>R</b> tourner · <b>Suppr</b> démolir la sélection · <b>clic droit</b> ou <b>du milieu</b> glissé : déplacer · <b>Tab</b> revenir à la 3D';

/* ---------- vues ---------- */
let R3=null,R2=null,R=null;
function updViewBtns(){document.querySelectorAll('#views button').forEach(b=>{const v=b.dataset.v;b.classList.toggle('on',v==='p'?S.view==='p':v==='b'?!$('#bilan').hidden:S.ov===v)})}
function setOv(o){S.ov=o;if(S.view==='p'&&o==='r')setView('3d');updViewBtns()}
function setView(v){if(v==='3d'&&!R3){toast('La 3D n\'a pas pu se charger (réseau).','warn');v='p'}
  S.view=v;document.body.dataset.v=v;if(v==='3d'){S.paste=false;S.selR=null}
  if(v==='p'&&!R2)R2=R2D();if(R3)R3.el.style.display=v==='3d'?'block':'none';if(R2)R2.el.style.display=v==='p'?'block':'none';R=v==='p'?R2:R3;R.resize();
  if(v==='p'&&R3){R2.pc.x=R3.cam.tx;R2.pc.y=R3.cam.tz}else if(v==='3d'&&R2&&R3){R3.cam.tx=R2.pc.x;R3.cam.tz=R2.pc.y}
  $('#hint').innerHTML=v==='p'?HINTP:HINT3D;$('#planB').textContent=v==='p'?'Retour 3D · Tab':'Plan · Tab';updViewBtns();if($('#cpy'))updClip()}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{audioInit();const v=b.dataset.v;if(v==='p')setView(S.view==='p'?'3d':'p');else if(v==='b'){$('#bilan').hidden=!$('#bilan').hidden;bilKey=''}else{if(S.view==='p'&&v==='r')setView('3d');setOv(S.ov===v?null:v)}updViewBtns()});
addEventListener('resize',()=>R&&R.resize());

/* ---------- entrées ---------- */
const sc=$('#scene');let drag=null;const mouse={x:-1,y:-1};
sc.addEventListener('contextmenu',e=>e.preventDefault());
const cellOf=p=>p?{x:Math.floor(p.x),y:Math.floor(p.y)}:null;
sc.addEventListener('pointerdown',e=>{audioInit();const p=R.pick(e.clientX,e.clientY),c=cellOf(p);
  if(e.button===2||e.button===1){e.preventDefault();drag={cam:1,btn:e.button,sx:e.clientX,sy:e.clientY,moved:false,c0:S.view==='p'?{x:R2.pc.x,y:R2.pc.y}:{tx:R3.cam.tx,tz:R3.cam.tz,yaw:R3.cam.yaw,pitch:R3.cam.pitch}};return}
  if(e.button!==0||!c)return;
  if(S.paste){if(cell(c.x,c.y))pasteAt(c.x,c.y);return}
  if(S.tool==='rm'){drag={rm:1};removeB(bAt(c.x,c.y));return}
  if(S.tool==='belt'){const nb=place('belt',c.x,c.y,S.rot);const ex=bAt(c.x,c.y);drag={belt:1,lx:c.x,ly:c.y,last:nb||(ex&&ex.k==='belt'?ex:null)};if(nb)sfx('pose');return}
  if(S.tool){const a=anchor(S.tool,c,S.rot);if(place(S.tool,a.x,a.y,S.rot))sfx('pose');else{const w=why(S.tool,a.x,a.y,S.rot);if(w){toast('Impossible ici : '+w+'.','warn');sfx('non')}}return}
  if(S.view==='p'){drag={sel:1,x0:c.x,y0:c.y,sx:e.clientX,sy:e.clientY};S.selR=null;S.sel=bAt(c.x,c.y)||null;updClip();return}
  drag={pan3:1,sx:e.clientX,sy:e.clientY,moved:false,c0:{tx:R3.cam.tx,tz:R3.cam.tz},hit:bAt(c.x,c.y)||null}});
addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
  if(drag.cam||drag.pan3){if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;if(!drag.moved)return;
    if(S.view==='p'){const k=R2.k();R2.pc.x=drag.c0.x-dx/k;R2.pc.y=drag.c0.y-dy/k;return}
    const cm=R3.cam;if(drag.cam&&drag.btn===2){cm.yaw=drag.c0.yaw-dx*.005;cm.pitch=clamp(drag.c0.pitch+dy*.004,.4,1.45)}
    else{const k=cm.dist*.0016,s=Math.sin(cm.yaw),c=Math.cos(cm.yaw);cm.tx=clamp(drag.c0.tx-(dx*c+dy*s/Math.sin(cm.pitch)*.9)*k,0,W);cm.tz=clamp(drag.c0.tz-(-dx*s+dy*c/Math.sin(cm.pitch)*.9)*k,0,H+10)}return}
  const c=cellOf(R.pick(e.clientX,e.clientY));if(!c)return;const x=clamp(c.x,0,W-1),y=clamp(c.y,0,H-1);
  if(drag.sel){if(Math.abs(dx)+Math.abs(dy)>6){S.sel=null;S.selR={x0:Math.min(drag.x0,x),y0:Math.min(drag.y0,y),x1:Math.max(drag.x0,x),y1:Math.max(drag.y0,y)};updClip()}return}
  if(drag.rm){removeB(bAt(x,y));return}
  if(drag.belt){let guard=0;while((drag.lx!==x||drag.ly!==y)&&guard++<200){const ddx=x-drag.lx,ddy=y-drag.ly,d=Math.abs(ddx)>=Math.abs(ddy)?(ddx>0?0:2):(ddy>0?1:3);
    if(drag.last&&drag.last.k==='belt'&&drag.last.d!==d){drag.last.d=d;S.ver++}S.rot=d;drag.lx+=D[d][0];drag.ly+=D[d][1];const nb=place('belt',drag.lx,drag.ly,d,false,true);if(nb)sfx('pose',.4);const ex=bAt(drag.lx,drag.ly);drag.last=nb||(ex&&ex.k==='belt'?ex:null);if(!nb&&!afford('belt')){toast('Plus assez de bois pour les tapis.','warn');break}}}});
addEventListener('pointerup',e=>{if(!drag)return;
  if(drag.cam&&!drag.moved&&drag.btn===2){if(S.tool||S.paste){S.tool=null;S.paste=false;updClip()}else{S.sel=null;S.selR=null;updClip()}}
  if(drag.pan3&&!drag.moved){S.sel=drag.hit;if(S.sel&&S.sel.k!=='belt'&&S.sel.k!=='pole'&&S.sel.k!=='house')S.ov=S.ov}
  if(drag.sel&&S.selR){const n=selList().length;if(n)toast(n+' pièces sélectionnées : Ctrl+C pour copier, Suppr pour démolir.')}
  drag=null});
sc.addEventListener('wheel',e=>{e.preventDefault();if(S.view==='p')R2.pc.z=clamp(R2.pc.z*Math.exp(-e.deltaY*.0012),.4,5);else R3.cam.dist=clamp(R3.cam.dist*Math.exp(e.deltaY*.0012),25,240)},{passive:false});
const keys=new Set();
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(S.modal){if(k==='enter'||k===' '){const b=$('#mbox .on');if(b){e.preventDefault();b.click()}}return}
  if(e.ctrlKey||e.metaKey){if(k==='c'){e.preventDefault();copySel()}else if(k==='v'){e.preventDefault();startPaste()}return}
  keys.add(k);const dg=/^Digit(\d)$/.exec(e.code)||/^Numpad(\d)$/.exec(e.code);
  if(k===' '){e.preventDefault();S.paused=!S.paused}
  else if(k==='tab'){e.preventDefault();setView(S.view==='p'?'3d':'p')}
  else if(k==='n'){setOv(S.ov==='e'?null:'e')}else if(k==='f'){setOv(S.ov==='r'?null:'r')}else if(k==='b'){$('#bilan').hidden=!$('#bilan').hidden;bilKey='';updViewBtns()}
  else if(k==='r'){if(S.paste)rotClip();else if(S.sel&&!S.tool&&S.sel.k!=='depot'&&S.sel.k!=='port'){const b=S.sel,nd=(b.d+(e.shiftKey?3:1))%4;if(b.k==='belt'||b.fw===b.fh){b.d=nd;S.ver++}else{removeB(b,true);const nb=place(b.k,b.x,b.y,nd,false,true);if(!nb){place(b.k,b.x,b.y,b.d,false,true);toast('Pas la place de la tourner ici.','warn')}else S.sel=nb}}else S.rot=(S.rot+(e.shiftKey?3:1))%4}
  else if(k==='escape'){S.tool=null;S.sel=null;S.selR=null;S.paste=false;updClip()}
  else if(k==='delete'||k==='backspace'){if(S.selR)delSel();else if(S.sel){removeB(S.sel);S.sel=null}}
  else if(k==='x'){S.tool=S.tool==='rm'?null:'rm';S.paste=false}
  else if(k==='h'){pickTool('house')}
  else if(dg){const i=(+dg[1]+9)%10;pickTool(TOOLS[i].k)}
  else if(k==='+'||k==='='){if(S.view==='p')R2.pc.z=clamp(R2.pc.z*1.15,.4,5);else R3.cam.dist=clamp(R3.cam.dist/1.15,25,240)}else if(k==='-'){if(S.view==='p')R2.pc.z=clamp(R2.pc.z/1.15,.4,5);else R3.cam.dist=clamp(R3.cam.dist*1.15,25,240)}
  updTools();updClip()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());

/* ---------- boucle ---------- */
newGame();buildTools();
try{if(window.THREE)R3=R3D()}catch(err){console.error(err)}
setView(R3?'3d':'p');intro();
let last=performance.now(),uiT=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  if(S.view==='p'){const v=40/R2.pc.z*dt;if(keys.has('z')||keys.has('w')||keys.has('arrowup'))R2.pc.y-=v;if(keys.has('s')||keys.has('arrowdown'))R2.pc.y+=v;if(keys.has('q')||keys.has('a')||keys.has('arrowleft'))R2.pc.x-=v;if(keys.has('d')||keys.has('arrowright'))R2.pc.x+=v;R2.pc.x=clamp(R2.pc.x,0,W);R2.pc.y=clamp(R2.pc.y,0,H)}
  else{const cm=R3.cam,v=cm.dist*.6*dt,s=Math.sin(cm.yaw),c=Math.cos(cm.yaw);
    if(keys.has('z')||keys.has('w')||keys.has('arrowup')){cm.tx-=s*v;cm.tz-=c*v}if(keys.has('s')||keys.has('arrowdown')){cm.tx+=s*v;cm.tz+=c*v}
    if(keys.has('q')||keys.has('arrowleft')){cm.tx-=c*v;cm.tz+=s*v}if(keys.has('d')||keys.has('arrowright')){cm.tx+=c*v;cm.tz-=s*v}
    if(keys.has('a'))cm.yaw+=dt*.8;if(keys.has('e'))cm.yaw-=dt*.8;cm.tx=clamp(cm.tx,0,W);cm.tz=clamp(cm.tz,0,H+10)}
  if(!S.paused){const sd=dt*S.speed,n=Math.ceil(sd/.04);for(let i=0;i<n;i++)step(sd/n)}
  const c=cellOf(R.pick(mouse.x,mouse.y));S.hover=c&&cell(c.x,c.y)?c:null;
  R.draw(dt,S.view==='p'?now:t);
  uiT-=dt;if(uiT<=0){uiT=.15;updHud()}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.AH={get S(){return S},place,why,TUTO,get cam(){return R3&&R3.cam},setView,setOv,step,power,outCell,anchor}; // pour les essais
