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
const costTxt=k=>k==='rm'?'Rend tout le prix':k==='house'&&S.freeHouse>0?'offerte ('+S.freeHouse+')':Object.entries(K[k].cost).map(([r,n])=>n+' '+rn(r)).join(' · ');
const ico=(r,s=22)=>{const c=document.createElement('canvas');c.width=c.height=s*2;iconRes(c.getContext('2d'),r,s,s,s*.8);return c};
const icoHTML=(r)=>`<canvas data-r="${r}"></canvas>`;
const fillIcons=el=>el.querySelectorAll('canvas[data-r]').forEach(c=>{c.width=c.height=44;iconRes(c.getContext('2d'),c.dataset.r,22,22,17);c.removeAttribute('data-r')});
const toolLock=k=>k==='school'&&!S.school;
function buildTools(){$('#tools').innerHTML=TOOLS.map(t=>`<button data-k="${t.k}" title="${t.k==='rm'?'Démolir':K[t.k].desc}"><svg viewBox="0 0 24 24">${ICON[t.k]}</svg><span>${t.k==='rm'?'Démolir':K[t.k].nom}</span><span class="k">${t.key}</span><span class="c"></span></button>`).join('')+'<div class="rot" id="rotL"></div><div id="clip"><button id="cpy">Copier · Ctrl+C</button><button id="pst">Coller · Ctrl+V</button></div>';
  $('#tools').querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{audioInit();pickTool(b.dataset.k)})}
function pickTool(k){S.paste=false;if(toolLock(k)){toast('L\'école se débloque avec le plan « Maître d\'école ».','warn');return}S.tool=S.tool===k?null:k;updTools();updClip()}
const ARW=['→ vers l\'est','↓ vers le sud','← vers l\'ouest','↑ vers le nord'];
function hookClip(){$('#cpy').onclick=copySel;$('#pst').onclick=()=>S.paste?(S.paste=false,updClip()):startPaste()}
function updTools(){$('#tools').querySelectorAll('button[data-k]').forEach(b=>{const k=b.dataset.k;b.classList.toggle('on',S.tool===k);b.classList.toggle('lock',toolLock(k));b.classList.toggle('poor',k!=='rm'&&!afford(k));b.querySelector('.c').textContent=costTxt(k)});$('#rotL').textContent='Sortie '+ARW[S.rot]+' · R'}
$('#spd').innerHTML=['Pause','×1','×2','×4','Son'].map((s,i)=>`<button data-i="${i}">${s}</button>`).join('');
$('#spd').querySelectorAll('button').forEach(b=>b.onclick=()=>{audioInit();const i=+b.dataset.i;if(i===0)S.paused=!S.paused;else if(i===4)muted=!muted;else{S.speed=i===3?4:i;S.paused=false}});
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')};
let ctrKey='';
function updHud(){
  const si=Math.floor(S.time/SEASON),s=si%4,ts=S.time%SEASON;
  $('#seasL').textContent=SAISONS[s]+' · an '+(S.year+1);$('#seasR').textContent=s===3?'La mer est gelée · printemps dans '+mmss(SEASON-ts):s===2?'L\'hiver dans '+mmss(SEASON-ts):SAISONS[s+1]+' dans '+mmss(SEASON-ts);
  $('#seas').querySelectorAll('b').forEach((b,i)=>b.style.width=(i<s?100:i===s?ts/SEASON*100:0)+'%');
  const sh=S.ship;$('#shipL').textContent=s===3?'Pas de navire l\'hiver':'Navire de la Couronne';
  $('#shipR').textContent=s===3?'Il reviendra au printemps':sh.state==='arrive'?'arrive au port…':sh.state==='quai'?'à quai, repart dans '+mmss(88-ts):'a quitté le port';
  const c=S.contract,key=c?JSON.stringify(c)+JSON.stringify(Object.fromEntries(Object.keys(c).map(r=>[r,Math.floor(S.hold[r]||0)]))):s;
  if(key!==ctrKey){ctrKey=key;$('#ctr').innerHTML=c?'<span style="color:var(--mu);font-size:12.5px;align-self:center">Contrat, dans la cale :</span>'+Object.entries(c).map(([r,n])=>{const h=Math.floor(S.hold[r]||0);return`<span class="it ${h>=n?'ok':''}">${icoHTML(r)} ${Math.min(h,n)} / ${n} ${rn(r)}</span>`}).join(''):s===3?'<span style="color:var(--mu);font-size:12.5px">Tenir l\'hiver : du poisson et du charbon en réserve pour le village.</span>':'<span style="color:var(--mu);font-size:12.5px">Le navire est reparti. Le prochain contrat arrive à la saison suivante.</span>';fillIcons($('#ctr'))}
  const nH=S.b.filter(b=>b.k==='house').length,hk=(s===3?1.8:s===2?1:.5)*S.mod.heat;
  const R=(r,lab,use)=>`<div class="${S.st[r]<1&&use?'bad':''}">${lab}<b>${Math.floor(S.st[r])}</b>${use?'−'+use.toFixed(1)+' / min':'au magasin'}</div>`;
  $('#res').innerHTML=R('bois','Bois',0)+R('planche','Planches',.4*nH)+R('poisson','Poisson',1.2*nH)+R('charbon','Charbon',hk*nH)
    +`<div>Lingots<b>${Math.floor(S.st.lingot)}</b>au magasin</div><div class="${S.happy<.6?'bad':''}">Bonheur<b>${Math.round(S.happy*100)} %</b>${nH} maisons</div><div class="${S.busy>=S.colons?'bad':''}">Colons<b>${S.busy} / ${S.colons}</b>au travail</div><div class="${S.pw.r<1?'bad':''}">Électricité<b>${S.pw.dem} / ${S.pw.sup} kW</b>${S.pw.r<1?'manque : '+Math.round(S.pw.r*100)+' %':'utilisés'}</div>`;
  $('#spd').querySelectorAll('button').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('on',i===0?S.paused:i===4?!muted:!S.paused&&S.speed===(i===3?4:i))});
  updTools();updInsp();updBilan()}
let bilKey='';
function updBilan(){if($('#bilan').hidden)return;const rows=RES.map(r=>{const p=flow('p',r),c=flow('c',r),e=flow('e',r),n=p-c-e;return{r,p,c,e,n}});
  const f=v=>v<.05?'–':v.toFixed(v<10?1:0).replace('.',',');
  const html=`<h3>Bilan par minute <small>mesuré sur la dernière minute</small></h3><table><tr><th>Ressource</th><th>Produit</th><th>Consommé</th><th>Port</th><th>Net</th><th>Magasin</th></tr>`+
    rows.map(o=>`<tr><td>${icoHTML(o.r)}${RN[o.r].replace('Minerai de fer','Fer')}</td><td>${f(o.p)}</td><td>${f(o.c)}</td><td>${f(o.e)}</td><td class="${o.n<-.05?'neg':o.n>.05?'pos':''}">${Math.abs(o.n)<.05?'0':(o.n>0?'+':'−')+f(Math.abs(o.n))}</td><td>${Math.floor(S.st[o.r])}</td></tr>`).join('')+
    `</table><div class="pw"><span>Électricité</span><span><b>${S.pw.dem} kW</b> demandés · <b>${S.pw.sup} kW</b> produits</span></div>`;
  if(html!==bilKey){bilKey=html;$('#bilan').innerHTML=html;fillIcons($('#bilan'))}}
// conseil de ratio : ce qui arrive face à ce qu'il faudrait
const SUPPLY={fer:['foreuse sur du fer',()=>15*S.mod.drill],charbon:['foreuse sur du charbon',()=>15*S.mod.drill],bois:['bûcheron (5 arbres)',()=>21*S.mod.saw]};
function updInsp(){
  const hv=S.hover,b=S.sel||(hv&&bAt(hv.x,hv.y));let h='';const L=(a,v,c='')=>`<div class="l"><span>${a}</span><b class="${c}">${v}</b></div>`;
  if(b){h=`<h2>${K[b.k].nom}</h2><p>${K[b.k].desc}</p>`;
    if(b.k==='depot')h+=RES.map(r=>L(RN[r],Math.floor(S.st[r]))).join('');
    else if(b.k==='port'){h+=RES.filter(r=>S.hold[r]).map(r=>L(RN[r]+' en cale',Math.floor(S.hold[r]))).join('')||'<p>La cale est vide.</p>';if(S.contract)h+='<p style="margin-top:8px">Contrat : '+Object.entries(S.contract).map(([r,n])=>n+' '+rn(r)).join(' et ')+'.</p>'}
    else if(b.k==='belt')h+=L('Transporte',b.item?rn(b.item):'rien')+L('Débit maximum',Math.round(BELT*S.mod.belt*60*(winter()?.75:1))+' / min');
    else if(b.k==='house'){const s=S.season,hk=(s===3?1.8:s===2?1:.5)*S.mod.heat;h+=L('Colons logés','4')+L('Poisson','1,2 / min',S.sat.food?'ok':'bad')+L('Charbon (chauffage)',hk.toFixed(1).replace('.',',')+' / min',S.sat.heat?'ok':'bad')+L('Planches (meubles)','0,4 / min',S.sat.comfort?'ok':'bad');
      h+=`<div class="st ${S.happy>=.75?'ok':'bad'}">${S.happy>=.75?'Le village est content : tout le monde travaille.':S.happy>=.45?'Le village grogne : un quart des colons reste chez soi.':'Le village souffre : la moitié des colons reste chez soi.'}</div>`}
    else if(b.k==='school')h+=L('Bonheur','+10 %','ok');
    else if(b.k==='pole'){const on=S.on&&S.on.has(b);h+=`<div class="st ${on?'ok':'bad'}">${on?'Relié au réseau':'Pas relié : approche-le à moins de 7 cases d\'un poteau ou d\'un générateur relié'}</div>`}
    else if(b.k==='stock'){h+=L('Contenu',b.res?b.n+' '+rn(b.res):'vide')+L('Capacité',K.stock.cap);const fi=bFlow(b,b.res),fo=bFlow(b);if(b.res&&fi!==null)h+=L('Entre',Math.round(fi)+' / min')+L('Sort',Math.round(fo)+' / min');
      h+=`<div class="tip">Un tampon se remplit quand l'amont va plus vite que l'aval, et se vide dans le cas contraire. S'il est toujours plein ou toujours vide, la chaîne est déséquilibrée.</div>`}
    else if(b.k==='gen'){h+=L('Charbon en attente',(b.inv.charbon||0)+' / 4')+L('Puissance',Math.round(20*S.mod.gen)+' kW')+L('Charge du réseau',Math.round(S.pw.load*100)+' %')+L('Charbon brûlé','≈ '+(6*S.pw.load).toFixed(1).replace('.',',')+' / min');
      h+=`<div class="st ${b.work?'ok':'bad'}">${!b.staff?'Sans colon':b.work?'Tourne':(b.inv.charbon||b.fuel>0)?'Au repos : personne ne tire de courant':'Plus de charbon !'}</div>`}
    else{const cad=cadence(b),m=mOut(b);h+=L('Produit',(m===null?'—':Math.round(m))+' / min, sur '+Math.round(cad)+' possibles',m!==null&&m<cad*.8?'bad':'ok');
      if(b.k==='drill')h+=L('Gisement',rn(b.res));if(b.k==='saw')h+=L('Arbres autour',b.n);
      if(kwOf(b))h+=L('Électricité',kwOf(b)+' kW'+(b.cov?(S.pw.r<1?' · '+Math.round(S.pw.r*100)+' %':''):' · aucune'),b.cov&&S.pw.r>=1?'ok':'bad');
      const inp=K[b.k].inp;let tip='';
      if(inp)for(const[r,n]of Object.entries(inp)){const need=cad*n,got=bFlow(b,r);h+=L('Il lui faut',need+' '+rn(r)+' / min');h+=L('Il en arrive',(got===null?'—':Math.round(got))+' / min',got!==null&&got<need*.8?'bad':'ok');
        if(got!==null&&got<need*.8&&SUPPLY[r]){const miss=need-got,[w,f]=SUPPLY[r];const k=miss/f();tip+=`Il manque ≈ ${Math.round(miss)} ${rn(r)} / min : environ ${k<.75?'une demie':k<1.4?'une':Math.round(k)} ${w}${k>=1.4?'s':''} de plus. `}}
      let s,c='ok';const frozen=b.k==='fishery'&&winter();
      if(!b.staff){s='Sans colon : il faut plus de maisons ou un village plus heureux';c='bad'}else if(kwOf(b)&&!b.cov){s='Pas d\'électricité : pose un poteau à moins de 4 cases';c='bad'}else if(frozen){s='La mer est gelée : pas de pêche avant le printemps';c='bad'}
      else if(b.work)s=b.pf<1?'Travaille au ralenti : il manque de l\'électricité':'Travaille';else if(b.out.length>=2){s='Sortie bloquée : rien ne prend sa production';c='bad'}
      else if(inp){s='Attend : '+Object.keys(inp).filter(r=>(b.inv[r]||0)<inp[r]).map(rn).join(' et ');c='bad'}else s='À l\'arrêt';
      h+=`<div class="st ${c}">${s}</div>`;if(tip)h+=`<div class="tip">${tip}</div>`}
    if(b.k!=='depot'&&b.k!=='port')h+=`<p style="margin-top:10px;font-size:12px">Clic droit pour démolir (rend tout le prix).</p>`}
  else if(hv){const g=cell(hv.x,hv.y);const TERR={herbe:'Prairie',foret:'Forêt',fer:'Gisement de fer',charbon:'Gisement de charbon',roche:'Rochers',eau:'Rivière',mer:'Mer du Nord',sable:'Grève',mont:'Montagne',col:'Le col'};
    const TD={herbe:'Presque tout.',foret:'Rien : les bûcherons se posent à côté.',fer:'Foreuse ou tapis.',charbon:'Foreuse ou tapis.',roche:'Rien.',eau:'Rien pour l\'instant (une roue à aube plus tard ?).',mer:'Rien : les pêcheries se posent sur la grève.',sable:'Tout, et la pêcherie au bord de l\'eau.',mont:'Rien : la montagne ne se passe que par le col.',col:'Rien tant que le col est fermé.'};
    h=`<h2>${TERR[g.t]}</h2><p>${g.lock?'Derrière le col, encore fermé : il s\'ouvre quand la Couronne est satisfaite du contrat de l\'été. On y voit un grand gisement de fer et une forêt.':'On peut y poser : '+TD[g.t]}</p>`;
    if(S.tool&&S.tool!=='rm'){const ok=canPlace(S.tool,hv.x,hv.y);h+=`<div class="st ${ok?'ok':'bad'}">${K[S.tool].nom} : ${ok?'possible ici':'impossible ici'}</div>`}}
  else h=`<h2>La colonie de la côte</h2><p>À chaque saison, sauf l'hiver, un navire de la Couronne vient chercher ce que demande son contrat. Ce qui arrive au <b>port</b> par les tapis part dans sa cale.</p><p>Le <b>magasin</b> garde le reste : il sert à construire, et le village y prend son poisson, son charbon et ses planches. Un village content donne tous ses colons.</p><p>Les machines tirent leur courant d'un <b>générateur au charbon</b>, par des poteaux. L'hiver, la mer gèle : faites des réserves.</p>`;
  $('#insp').innerHTML=h}
function modal(html){$('#mbox').innerHTML=html;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true;S.modal=null}
function openPlans(col){S.paused=true;S.modal='plan';const n=S.b.some(b=>b.k==='school')?4:3;const pool=PLANS.filter(p=>!S.taken.includes(p.id)).sort(()=>Math.random()-.5).slice(0,n);
  modal(`<h2>${col?'Le col est ouvert !':'Contrat rempli'}</h2><p>${col?'La Couronne est satisfaite : ses ingénieurs ont dégagé le col. La <b>deuxième région</b>, à l\'est, est à vous (grand gisement de fer, forêt). ':''}Le navire a pris sa cargaison et laisse un plan. Choisissez-en un.</p><div class="cards">${pool.map(p=>`<button data-id="${p.id}"><b>${p.t}</b><span>${p.d}</span></button>`).join('')}</div>`);
  $('#mbox').querySelectorAll('.cards button').forEach(b=>b.onclick=()=>{const p=PLANS.find(q=>q.id===b.dataset.id);p.f();S.taken.push(p.id);closeModal();S.paused=false;sfx('plan');toast('Plan adopté : '+p.t+'.','ok');buildTools()})}
function yearEnd(){S.paused=true;S.modal='an';const nH=S.b.filter(b=>b.k==='house').length,m=S.b.filter(isMach).length,tl=S.b.filter(b=>b.k==='belt').length;
  modal(`<h2>L'an ${S.year} est passé</h2><p>La colonie a tenu l'hiver avec <b>${nH} maisons</b>, <b>${m} machines</b> et <b>${tl} tapis</b>. Le village est content à ${Math.round(S.happy*100)} %.</p>
  <p>Dans le vrai jeu, une année ferait à peu près une séance. La nouvelle année apporte des contrats plus gros ; la carte, elle, reste la même et grandit avec vous.</p>
  <div class="acts"><button class="on" id="cont">Continuer</button></div>`);$('#cont').onclick=()=>{closeModal();S.paused=false}}
function intro(){S.modal='intro';modal(`<h2>Avant l'hiver · maquette 5</h2><p>La même 3D faite main, sur une <b>grande carte</b> qui dure : la côte du Nord. Un an passe en quatre saisons, à peu près une séance de jeu.</p>
  <p><b>Le port</b> : à chaque saison sauf l'hiver, un navire de la Couronne vient chercher son contrat (lingots, puis planches). Il repart avec, et laisse un plan. Le contrat de l'été ouvre <b>le col</b> vers une deuxième région.</p>
  <p><b>Le village</b> : les maisons prennent au magasin du poisson, du charbon pour se chauffer et des planches. Content, il donne tous ses colons. <b>L'énergie</b> : un générateur au charbon alimente les machines par des poteaux (touche <b>E</b>). <b>L'hiver</b>, la mer gèle : plus de pêche ni de navire, et deux fois plus de chauffage.</p>
  <p><b>Débits</b> : chaque machine affiche ce qu'elle produit par minute (touche <b>F</b> pour tout voir), le <b>bilan</b> en bas à droite compare production et consommation, et l'<b>entrepôt tampon</b> amortit les à-coups. <b>Vue plan</b> (Tab) : les virages y sont enfin dessinés, et on y copie-colle.</p>
  <p>Pour commencer : touche 1, puis glisse le long des pointillés pour amener le charbon à la fonderie.</p>
  <div class="acts"><button class="on" id="go">Commencer</button></div>`);$('#go').onclick=()=>{audioInit();closeModal();S.paused=false}}

/* ---------- copier-coller (vue plan) ---------- */
const selList=()=>{const r=S.selR;return r?S.b.filter(b=>b.w===1&&b.x>=r.x0&&b.x<=r.x1&&b.y>=r.y0&&b.y<=r.y1):[]};
function copySel(){const l=selList();if(!l.length){toast('Sélectionne d\'abord un morceau d\'usine (glisser dans la vue plan).','warn');return}
  const x0=Math.min(...l.map(b=>b.x)),y0=Math.min(...l.map(b=>b.y));S.clip=l.map(b=>({k:b.k,dx:b.x-x0,dy:b.y-y0,d:b.d}));
  toast(l.length+' pièces copiées. Ctrl+V pour les coller.','ok');updClip()}
function startPaste(){if(!S.clip){toast('Rien à coller : copie d\'abord une sélection (Ctrl+C).','warn');return}if(S.view!=='p')setView('p');S.paste=true;S.tool=null;S.selR=null;updClip()}
function rotClip(){const c=S.clip.map(p=>({...p,dx:-p.dy,dy:p.dx,d:(p.d+1)%4}));const mx=Math.min(...c.map(p=>p.dx)),my=Math.min(...c.map(p=>p.dy));S.clip=c.map(p=>({...p,dx:p.dx-mx,dy:p.dy-my}))}
function pasteAt(x,y){let ok=0,ko=0;for(const p of S.clip){if(place(p.k,x+p.dx,y+p.dy,p.d,false,true))ok++;else ko++}
  if(ok)sfx('plan');else sfx('non');toast(ok+' pièces posées'+(ko?', '+ko+' impossibles (place prise, terrain ou ressources)':'')+'.',ko?'warn':'ok')}
function delSel(){const l=selList();l.forEach(b=>removeB(b,true));if(l.length){sfx('rm');toast(l.length+' pièces démolies (prix rendu).')}S.selR=null;updClip()}
function updClip(){const n=selList().length;$('#cpy').disabled=!n;$('#pst').disabled=!S.clip;$('#cpy').textContent=n?'Copier '+n+' pièces · Ctrl+C':'Copier · Ctrl+C';$('#pst').textContent=S.paste?'Pose en cours · Échap':S.clip?'Coller '+S.clip.length+' pièces · Ctrl+V':'Coller · Ctrl+V'}
const HINT3D=$('#hint').innerHTML,HINTP='<b>Glisser</b> sélectionner · <b>Ctrl+C</b> copier · <b>Ctrl+V</b> coller · <b>R</b> tourner · <b>Suppr</b> démolir la sélection · <b>clic droit</b> ou <b>clic du milieu</b> glissé : caméra · <b>Tab</b> revenir à la 3D';

/* ---------- entrées ---------- */
const sc=$('#scene');let drag=null;const mouse={x:-1,y:-1};
sc.addEventListener('contextmenu',e=>e.preventDefault());
sc.addEventListener('pointerdown',e=>{audioInit();if(e.button===1||(e.button===2&&S.view==='p'&&!S.tool&&!S.paste)){e.preventDefault();drag={pan:1,sx:e.clientX,sy:e.clientY,cx:cam.x,cy:cam.y};return}
  const p=R.pick(e.clientX,e.clientY);if(!p)return;const x=Math.floor(p.x),y=Math.floor(p.y);
  if(S.paste){if(e.button===2){S.paste=false;updClip();return}if(cell(x,y))pasteAt(x,y);return}
  if(!cell(x,y)){S.sel=null;S.selR=null;return}
  if(e.button===2||S.tool==='rm'){drag={rm:1};removeB(bAt(x,y));return}
  if(e.button!==0)return;
  if(!S.tool){if(S.view==='p'){drag={sel:1,x0:x,y0:y,sx:e.clientX,sy:e.clientY};S.selR=null;S.sel=bAt(x,y)||null;updClip();return}
    S.sel=bAt(x,y)||null;if(!S.sel)drag={pan:1,sx:e.clientX,sy:e.clientY,cx:cam.x,cy:cam.y};return}
  if(S.tool==='belt'){const nb=place('belt',x,y,S.rot);const ex=bAt(x,y);drag={belt:1,lx:x,ly:y,last:nb||(ex&&ex.k==='belt'?ex:null)};if(nb)sfx('pose');return}
  if(place(S.tool,x,y,S.rot))sfx('pose');else if(!canPlace(S.tool,x,y))sfx('non')});
addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(!drag)return;
  if(drag.pan){const k=R.px();cam.x=drag.cx-(e.clientX-drag.sx)/k;cam.y=drag.cy-(e.clientY-drag.sy)/k;return}
  const p=R.pick(e.clientX,e.clientY);if(!p)return;const x=clamp(Math.floor(p.x),0,W-1),y=clamp(Math.floor(p.y),0,H-1);
  if(drag.sel){if(Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)>6){S.sel=null;S.selR={x0:Math.min(drag.x0,x),y0:Math.min(drag.y0,y),x1:Math.max(drag.x0,x),y1:Math.max(drag.y0,y)};updClip()}return}
  if(drag.rm){removeB(bAt(x,y));return}
  if(drag.belt){let guard=0;while((drag.lx!==x||drag.ly!==y)&&guard++<60){const dx=x-drag.lx,dy=y-drag.ly,d=Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);
    if(drag.last&&drag.last.k==='belt')drag.last.d=d;S.rot=d;drag.lx+=D[d][0];drag.ly+=D[d][1];const nb=place('belt',drag.lx,drag.ly,d);if(nb)sfx('pose',.5);const ex=bAt(drag.lx,drag.ly);drag.last=nb||(ex&&ex.k==='belt'?ex:null);if(!nb&&!afford('belt'))break}}});
addEventListener('pointerup',()=>{if(drag&&drag.sel&&S.selR){const n=selList().length;if(n)toast(n+' pièces sélectionnées : Ctrl+C pour copier, Suppr pour démolir.')}drag=null});
sc.addEventListener('wheel',e=>{e.preventDefault();cam.z=clamp(cam.z*Math.exp(-e.deltaY*.0012),.5,2.6)},{passive:false});
const keys=new Set();
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(S.modal){if(k==='enter'||k===' '){const b=$('#mbox .on');if(b){e.preventDefault();b.click()}}return}
  if(e.ctrlKey||e.metaKey){if(k==='c'){e.preventDefault();copySel()}else if(k==='v'){e.preventDefault();startPaste()}return}
  keys.add(k);const dg=/^Digit(\d)$/.exec(e.code);
  if(k===' '){e.preventDefault();S.paused=!S.paused}
  else if(k==='tab'){e.preventDefault();setView(S.view==='p'?'a':'p')}
  else if(k==='e'){setOv(S.ov==='e'?null:'e')}else if(k==='f'){setOv(S.ov==='r'?null:'r')}else if(k==='b'){$('#bilan').hidden=!$('#bilan').hidden;bilKey=''}
  else if(k==='r'){if(S.paste)rotClip();else{S.rot=(S.rot+(e.shiftKey?3:1))%4;if(S.sel&&S.sel.w===1&&!S.tool)S.sel.d=S.rot}}
  else if(k==='escape'){S.tool=null;S.sel=null;S.selR=null;S.paste=false;updClip()}
  else if(k==='delete'||k==='backspace'){if(S.selR)delSel()}
  else if(k==='x'){S.tool=S.tool==='rm'?null:'rm';S.paste=false}
  else if(dg){const i=(+dg[1]+9)%10;pickTool(TOOLS[i].k)}
  else if(k==='+'||k==='=')cam.z=clamp(cam.z*1.15,.5,2.6);else if(k==='-')cam.z=clamp(cam.z/1.15,.5,2.6);
  updTools();updClip()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());

/* ---------- vues ---------- */
const RS={};
function updViewBtns(){document.querySelectorAll('#das button').forEach(b=>{const v=b.dataset.v;b.classList.toggle('on',v==='p'?S.view==='p':S.view!=='p'&&(v==='a'?!S.ov:S.ov===v))})}
function setOv(o){S.ov=o;if(S.view==='p'&&o==='r')setView('a');updViewBtns()}
function setView(v){if(v!=='p'&&!window.THREE){toast('La 3D n\'a pas pu se charger (réseau).','warn');v='p'}
  document.body.dataset.da=v;S.view=v;if(v!=='p'){S.paste=false;S.selR=null}
  for(const k in RS)RS[k].el.style.display='none';
  if(!RS[v])RS[v]=v==='p'?R2D():R3D();R=RS[v];R.el.style.display='block';R.resize();
  $('#hint').innerHTML=v==='p'?HINTP:HINT3D;$('#planB').textContent=v==='p'?'Retour 3D · Tab':'Plan · Tab';updViewBtns();if($('#cpy'))updClip()}
document.querySelectorAll('#das button').forEach(b=>b.onclick=()=>{audioInit();const v=b.dataset.v;if(v==='p')setView(S.view==='p'?'a':'p');else{if(S.view==='p'&&v!=='e')setView('a');setOv(v==='a'?null:S.ov===v?null:v)}});
addEventListener('resize',()=>R&&R.resize());

/* ---------- boucle ---------- */
newGame();buildTools();hookClip();setView('a');intro();
let last=performance.now(),uiT=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  const v=14/cam.z*dt;if(keys.has('z')||keys.has('w')||keys.has('arrowup'))cam.y-=v;if(keys.has('s')||keys.has('arrowdown'))cam.y+=v;if(keys.has('q')||keys.has('a')||keys.has('arrowleft'))cam.x-=v;if(keys.has('d')||keys.has('arrowright'))cam.x+=v;
  cam.x=clamp(cam.x,0,W);cam.y=clamp(cam.y,0,H);
  if(!S.paused){const sd=dt*S.speed,n=Math.ceil(sd/.04);for(let i=0;i<n;i++)step(sd/n)}
  const p=R.pick(mouse.x,mouse.y);S.hover=p&&mouse.x>=0?(x=>cell(x.x,x.y)?x:null)({x:Math.floor(p.x),y:Math.floor(p.y)}):null;
  R.draw(dt,now);
  uiT-=dt;if(uiT<=0){uiT=.15;updHud()}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.AH={get S(){return S},place,TUTO,cam,setView,setOv,step,power}; // pour les essais
