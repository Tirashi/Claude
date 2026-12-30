/* ---------- son ---------- */
let AC=null,muted=false,lastDing=0;
function audioInit(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function tone(f,d,type,v,f2,delay=0){if(!AC||muted)return;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.05)}
function thud(v=1){if(!AC||muted)return;const t=AC.currentTime,n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*.25,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);n.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=420;const g=AC.createGain();g.gain.value=.22*v;n.connect(f).connect(g).connect(AC.destination);n.start(t)}
function sfx(k,v=1){if(k==='pose'){tone(440,.09,'triangle',.07*v,300);thud(v)}else if(k==='tapis')tone(620,.05,'triangle',.04*v,520);else if(k==='rm')tone(250,.12,'square',.025,120);else if(k==='non')tone(150,.15,'sawtooth',.025);
  else if(k==='ding'){const n=performance.now();if(n-lastDing<300)return;lastDing=n;tone(988,.2,'sine',.025);tone(1319,.3,'sine',.02,0,.07)}
  else if(k==='plan')[523,659,784,1047].forEach((f,i)=>tone(f,.35,'triangle',.05,0,i*.08))}

/* ---------- interface ---------- */
let toastT={};
function toast(s,k=''){const n=performance.now();if(toastT[s]&&n-toastT[s]<2500)return;toastT[s]=n;const d=document.createElement('div');d.className='pn '+k;d.textContent=s;$('#toast').prepend(d);while($('#toast').children.length>3)$('#toast').lastChild.remove();setTimeout(()=>d.remove(),5200)}
const nf=v=>v===.5?'½':String(v).replace('.',',');
const costTxt=k=>k==='rm'?'Rend tout le prix':k==='zone'?'Gratuit · immeuble : '+costTxt('house'):Object.entries(K[k].cost).map(([r,n])=>nf(n)+' '+rn(r)).join(' · ')+(k==='belt'?' / case':'');
const icoHTML=(r)=>`<canvas data-r="${r}"></canvas>`;
// prix d'un bâtiment dans le menu : une pastille par ressource (icône + nombre), en rouge celles qui manquent
const costHTML=k=>{if(k==='rm'||k==='zone')return costTxt(k);const fp=isNode({k})||isPole({k})?'':`<b class="fp">${K[k].w}×${K[k].h}</b>`;
  return fp+Object.entries(cost(k)).map(([r,n])=>`<i class="${(S.st[r]||0)<n?'no':''}" title="${rn(r)}">${icoHTML(r)}${nf(n)}</i>`).join('')+(k==='belt'?'<b class="fp">/ case</b>':'')};
const fillIcons=el=>el.querySelectorAll('canvas[data-r]').forEach(c=>{c.width=c.height=44;iconRes(c.getContext('2d'),c.dataset.r,22,22,17);c.removeAttribute('data-r')});
const PACKOF={cuivre:'la recherche « Le cuivre »',usinage:'la recherche'};
// colonne de construction : une rangée d'onglets (catégories + Démolir), puis les pièces de la catégorie ouverte
const keyOf=k=>(TOOLS.find(t=>t.k===k)||{}).key||'';
function buildTools(){if(!S.cat)S.cat='log';const cat=CATS.find(c=>c.id===S.cat);
  $('#tools').innerHTML=`<div id="cats">${CATS.map(c=>`<button data-cat="${c.id}" class="${c.id===S.cat&&S.catOpen?'cur':''}" title="${c.nom}"><svg viewBox="0 0 24 24">${ICON[c.ico]}</svg>${c.nom}</button>`).join('')}<button data-k="rm" class="rmb" title="Démolir (glisser pour en démolir plusieurs) · X"><svg viewBox="0 0 24 24">${ICON.rm}</svg>Démolir</button>${S.catOpen?`<div class="tt">${cat.nom}</div>`:''}</div>`+
    (S.catOpen?cat.ks:[]).map(k=>`<button data-k="${k}" title="${K[k].desc}"><svg viewBox="0 0 24 24">${ICON[k]}</svg><span>${K[k].court||K[k].nom}</span><span class="k">${keyOf(k)}</span><span class="c"></span></button>`).join('')+
    (S.catOpen?'<div class="rot" id="rotL"></div>':'')+'<div id="clip"><button id="cpy">Copier · Ctrl+C</button><button id="pst">Coller · Ctrl+V</button></div>';
  $('#tools').querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{audioInit();pickTool(b.dataset.k)});
  $('#tools').querySelectorAll('button[data-cat]').forEach(b=>b.onclick=()=>{audioInit();const c=b.dataset.cat;if(S.cat===c&&S.catOpen){S.catOpen=false;if(S.tool&&S.tool!=='rm')S.tool=null}else{S.cat=c;S.catOpen=true}buildTools();updTools()});hookClip();if(S.view)updClip()}
function pickTool(k){S.paste=false;if(k!=='rm'&&(catOf(k)!==S.cat||!S.catOpen)){S.cat=catOf(k);S.catOpen=true;buildTools()}if(k!=='rm'&&locked(k)){toast(K[k].nom+' : se débloque avec '+(PACKOF[K[k].tech]||'la recherche')+'.','warn');return}S.tool=S.tool===k?null:k;if(S.tool)S.sel=null;S.bprev=null;S.zprev=null;updTools();updClip()}
const ARW=['→ vers l\'est','↓ vers le sud','← vers l\'ouest','↑ vers le nord'];
function hookClip(){$('#cpy').onclick=copySel;$('#pst').onclick=()=>S.paste?(S.paste=false,updClip()):startPaste()}
function updTools(){$('#tools').querySelectorAll('button[data-k]').forEach(b=>{const k=b.dataset.k;b.classList.toggle('on',S.tool===k);b.classList.toggle('lock',k!=='rm'&&locked(k));b.classList.toggle('poor',k!=='rm'&&!afford(k));
    const c=b.querySelector('.c');if(c){const h=costHTML(k);if(c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h;fillIcons(c)}}});
  if($('#rotL'))$('#rotL').textContent=S.tool==='zone'?'Glisser pour tracer le quartier':S.tool==='belt'?(S.bmkMax>1?'Tapis Mark '+['','I','II','III'][S.bmk||1]+' (reprendre le tapis : changer de niveau ; tracer sur un tapis l\'améliore) · ':'')+'Glisser : ligne droite, un coude au plus ; en travers d\'un tapis : passage':isPole({k:S.tool})?'Clic : un '+(S.tool==='hv'?'pylône':'poteau')+' · glisser : une ligne reliée':ONBELT.includes(S.tool)?'Sortie '+ARW[S.rot]+' · R · ou clic sur un tapis pour le remplacer':'Sortie '+ARW[S.rot]+' · R'}
$('#spd').innerHTML=['Pause','×1','×2','×4','Son'].map((s,i)=>`<button data-i="${i}">${s}</button>`).join('');
$('#spd').querySelectorAll('button').forEach(b=>b.onclick=()=>{audioInit();const i=+b.dataset.i;if(i===0)S.paused=!S.paused;else if(i===4)muted=!muted;else{S.speed=i===3?4:i;S.paused=false}});
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')};
const dureeMin=m=>m>=90?'longtemps':Math.round(m)+' min';
let ctrKey='',resKey='';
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
  const V=S.vil,E=r=>`<div title="${RN[r]} à l'entrepôt central">${RC[r]}<b>${Math.floor(S.st[r])}</b></div>`;
  const tient=V.use.charbon?V.charbon/V.use.charbon:99,tp=V.use.poisson?V.poisson/V.use.poisson:99;
  const resH=`<i>Entrepôt<small>construire</small></i>`+(window.HUDRES||['bois','lingot','lcuivre','plaque','fil','moteur']).map(E).join('')+
    (REF?refugeHud(s):`<i>Village<small>marchés</small></i><div class="${V.poisson<1&&V.n?'bad':''}">Poisson<b>${Math.floor(V.poisson)}</b>${V.n?'tient '+dureeMin(tp):'—'}</div><div class="${V.charbon<1&&V.n?'bad':''}">Charbon<b>${Math.floor(V.charbon)}</b>${V.n?(s>=2&&tient<6?'<em class="w">tient '+dureeMin(tient)+'</em>':'tient '+dureeMin(tient)):'—'}</div>`+
    `<div class="${S.happy<.6?'bad':''}">Bonheur<b>${Math.round(S.happy*100)} %</b>${V.n} immeubles</div><div class="${S.busy>=S.colons?'bad':''}">Ouvriers<b>${S.busy} / ${S.colons}</b>au travail</div>`)+`<div class="${S.pw.r<1?'bad':''}">Électricité<b>${S.pw.dem} / ${Math.round(S.pw.sup)}</b>${S.pw.r<1?'manque : '+Math.round(S.pw.r*100)+' %':'kW'}</div>${REF?'':`<div class="${S.growWhy&&S.zones.length?'warn':''}" title="${S.growWhy?'Le village ne grandit pas : '+S.growWhy:'Le village grandit'}">Croissance<b>${S.growWhy?'arrêt':'+1 / '+GROW+' s'}</b>${S.growWhy?'survole':'immeubles'}</div>`}`;if(resH!==resKey){resKey=resH;$('#res').innerHTML=resH}
  $('#spd').querySelectorAll('button').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('on',i===0?S.paused:i===4?!muted:!S.paused&&S.speed===(i===3?4:i))});
  updTools();updInsp();updBilan();updViewBtns()}
let bilKey='';
function updBilan(){if($('#bilan').hidden)return;const rows=RES.map(r=>{const p=flow('p',r),c=flow('c',r),e=flow('e',r),n=p-c-e;return{r,p,c,e,n}});
  const f=v=>v<.05?'–':v.toFixed(v<10?1:0).replace('.',',');const V=S.vil;
  const stk=r=>r==='poisson'||r==='charbon'?Math.floor(V[r])+'<small> mag.</small>':Math.floor(S.st[r]);
  const html=`<h3 title="Glisser pour déplacer">Bilan par minute <small>sur la dernière minute · glisser pour déplacer</small></h3><table><tr><th>Ressource</th><th>Produit</th><th>Consommé</th><th>Port</th><th>Net</th><th>Stock</th></tr>`+
    rows.map(o=>`<tr><td>${icoHTML(o.r)}${RC[o.r]}</td><td>${f(o.p)}</td><td>${f(o.c)}</td><td>${f(o.e)}</td><td class="${o.n<-.05?'neg':o.n>.05?'pos':''}">${Math.abs(o.n)<.05?'0':(o.n>0?'+':'−')+f(Math.abs(o.n))}</td><td>${stk(o.r)}</td></tr>`).join('')+
    `</table><div class="pw"><span>Électricité</span><span><b>${S.pw.dem} kW</b> demandés · <b>${Math.round(S.pw.sup)} kW</b> produits</span></div><p class="nb">Stock : l'entrepôt central, sauf poisson et charbon (marchés du village). Les aires de stockage ne comptent pas : ce sont des tampons sur les lignes.</p>`;
  if(html!==bilKey){bilKey=html;$('#bilan').innerHTML=html;fillIcons($('#bilan'));hookBilan()}}
// la fenêtre du bilan se déplace par son titre
function hookBilan(){const h=$('#bilan h3');if(!h)return;h.onpointerdown=e=>{e.preventDefault();const r=$('#bilan').getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top;
  const mv=ev=>{const el=$('#bilan');el.style.left=clamp(ev.clientX-ox,0,innerWidth-r.width)+'px';el.style.top=clamp(ev.clientY-oy,0,innerHeight-40)+'px';el.style.right='auto';el.style.bottom='auto'};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)}}
const SUPPLY={fer:['foreuse sur du fer',15],cuivre:['foreuse sur du cuivre',15],charbon:['foreuse sur du charbon',15],bois:['forestière',15],lingot:['fonderie de fer',15],lcuivre:['fonderie de cuivre',15],fil:['tréfilerie',30],plaque:['presse',10]};
const TERR={herbe:'Prairie',foret:'Forêt',fer:'Gisement de fer',charbon:'Gisement de charbon',cuivre:'Gisement de cuivre',roche:'Rochers',mer:'Mer du Nord',greve:'Grève en pente',sable:'Plage',mont:'Montagne',col:'Le col',quai:'Quai du port'};
const TD={herbe:'presque tout.',foret:'rien : la forestière se pose au bord.',fer:'foreuse ou tapis.',charbon:'foreuse ou tapis.',cuivre:'foreuse (recherche « Le cuivre ») ou tapis.',roche:'tout : les rochers sont déblayés quand on construit.',mer:'rien : les pêcheries se posent au bord.',greve:'rien (trop en pente), mais une pêcherie peut la toucher.',sable:'tout, et la pêcherie au bord de l\'eau.',mont:'rien.',col:'rien tant que le col est fermé.',quai:'rien : il est réservé au port.'};
const RECETTE={smelter:'1 minerai → 1 lingot',wire:'1 lingot de cuivre → 2 fils',press:'3 lingots de fer → 2 plaques',asm:'1 plaque + 4 fils → 1 moteur'};
function zoneHtml(z,L){const m=marketOf(z),hs=housesOf(z).length;let h=`<h2>Quartier d'habitation</h2><p>${z.w} × ${z.h} cases · ${hs} immeuble${hs>1?'s':''} sur ${z.lots.length} lots · ${hs*8} ouvriers logés.</p>`;
  h+=L('Marché aux vivres',m?'collé au quartier':'aucun',m?'ok':'bad');if(m)h+=L('Poisson au marché',Math.floor(m.inv.poisson),m.inv.poisson>0?'ok':'bad')+L('Charbon au marché',Math.floor(m.inv.charbon),m.inv.charbon>0?'ok':'bad');
  h+=`<div class="st ${S.growWhy?'bad':'ok'}">${hs>=z.lots.length?'Quartier plein : trace une autre zone':S.growWhy?'Ne grandit pas : '+S.growWhy:'Un immeuble de plus toutes les '+GROW+' s'}</div>`;
  return h+`<p class="small">Démolir (X) sur une rue vide efface le quartier et ses immeubles (prix rendu).</p>`}
function updInsp(){
  const hv=S.hover,b=S.sel||(!S.tool?S.hovB:null);let h='';const L=(a,v,c='')=>`<div class="l"><span>${a}</span><b class="${c}">${v}</b></div>`;
  if(b){h=`<h2>${K[b.k].nom}</h2><p>${K[b.k].desc}</p>`;
    if(REF&&RINSP[b.k])h+=RINSP[b.k](b,L);
    else if(b.k==='depot')h+=RES.filter(r=>r!=='poisson').map(r=>L(RN[r],Math.floor(S.st[r]))).join('')+`<div class="tip">Le poisson et le charbon des habitants vont au <b>marché aux vivres</b>, pas ici.</div>`;
    else if(b.k==='port'){h+=L('Niveau',S.tier+' / 4')+`<p>${PORTN[S.tier-1]}.</p>`;const Lv=LIVRAISONS[S.liv];if(Lv)h+=Object.entries(Lv.need).map(([r,n])=>L(RN[r]+' à bord',Math.floor(S.hold[r]||0)+' / '+n,(S.hold[r]||0)>=n?'ok':'')).join('');
      h+=`<div class="tip">Le port ne prend que ce que demande la livraison en cours : le reste attend sur les tapis. Un <b>séparateur</b> en amont envoie le surplus ailleurs (à l'entrepôt, par exemple).</div>`}
    else if(b.k==='belt')h+=L('Transporte',b.item?rn(b.item):'rien')+(S.bmkMax>1?L('Niveau','Mark '+['','I','II','III'][b.mk||1]):'')+L('Débit maximum',Math.round(BELTV[b.mk||1]*60)+' / min')+(b.stuck?`<div class="st bad">Bouché : la suite ne prend plus rien</div>`:'')+PASSAGE.info(b);
    else if(b.k==='merge'||b.k==='split')h+=L('Contient',b.item?rn(b.item):'rien')+(b.stuck?`<div class="st bad">Bouché</div>`:'')+`<p class="small">R pour le tourner.</p>`;
    else if(b.k==='house'){const z=S.zones.find(z=>z.id===b.zone);h+=L('Ouvriers logés','8')+L('Poisson',nf(FOOD)+' / min',z&&z.food?'ok':'bad')+L('Charbon (chauffage)',HEAT[S.season].toFixed(1).replace('.',',')+' / min',z&&z.heat?'ok':'bad');
      h+=`<div class="st ${S.happy>=.75?'ok':'bad'}">${S.happy>=.75?'Le village est content : tout le monde travaille.':S.happy>=.45?'Le village grogne : un quart des ouvriers reste chez soi.':'Le village souffre : la moitié des ouvriers reste chez soi.'}</div>`}
    else if(b.k==='market'){const z=zoneOfMarket(b),n=z?housesOf(z).length:0,uf=FOOD*n,uc=HEAT[S.season]*n;
      h+=L('Quartier servi',z?n+' immeubles':'aucun : colle-le à une zone',z?'ok':'bad')+L('Poisson',Math.floor(b.inv.poisson)+' / '+MCAP,b.inv.poisson>0?'ok':'bad')+L('Charbon',Math.floor(b.inv.charbon)+' / '+MCAP,b.inv.charbon>0?'ok':'bad');
      if(n)h+=L('Mangé',nf(+uf.toFixed(1))+' poisson / min')+L('Brûlé ('+SAISONS[S.season].toLowerCase()+')',nf(+uc.toFixed(1))+' charbon / min')+L('Le charbon tient',uc?dureeMin(b.inv.charbon/uc):'—',b.inv.charbon/uc<4?'bad':'ok');
      h+=`<div class="tip">L'hiver, le chauffage brûle ${nf(HEAT[3])} charbon par immeuble et par minute : il faut une vraie ligne de charbon jusqu'ici.</div>`}
    else if(isPole(b)){const on=S.on&&S.on.has(b);h+=L('Liaison',PW[b.k].link+' cases')+L('Alimente',PW[b.k].cov+' cases autour')+`<div class="st ${on?'ok':'bad'}">${on?'Relié au réseau':'Pas relié : approche-le d\'un poteau, d\'un pylône ou d\'une centrale reliés'}</div><p class="small">Suppr ou X pour le démolir.</p>`}
    else if(b.k==='stock'){h+=L('Contenu',b.res?b.n+' '+rn(b.res):'vide')+L('Capacité',SCAP);const fi=bFlow(b,b.res),fo=bFlow(b);if(b.res&&fi!==null)h+=L('Entre',Math.round(fi)+' / min')+L('Sort',Math.round(fo)+' / min');
      h+=`<div class="tip">Un tampon se remplit quand l'amont va plus vite que l'aval, et se vide dans le cas contraire. Il ne compte pas dans les stocks : ce qu'il garde n'est pas encore arrivé.</div>`}
    else if(b.k==='wind'){const on=S.on&&S.on.has(b),w=windF();h+=L('Vent',windTxt(w))+(IL?L('Emplacement',ventLib(b.vx||ventIci(b.x,b.y))):'')+L('Puissance',nf(+windKW(b).toFixed(1))+' kW sur '+(IL?+(WIND.kw*(b.vx||1)).toFixed(1):WIND.kw)+' au plus')+(typeof sillage==='function'&&sillage(b)<1?L('Sillage','−'+Math.round(100-100*sillage(b))+' % (éoliennes trop proches)'):'')+L('Liaison',PW.wind.link+' cases')+L('Alimente',PW.wind.cov+' cases autour');
      h+=`<div class="tip">Une éolienne ne brûle rien et trahit à peine l'usine, mais elle suit le vent : quand il tombe, les machines qu'elle alimente ralentissent. L'hiver, le vent souffle plus fort.</div>`}
    else if(FUEL[b.k]){const F=FUEL[b.k],ld=S.pw.load;h+=L(RN[F.r]+' en attente',(b.inv[F.r]||0)+' / 4')+(F.eau?L('Eau reçue',Math.round((b.eauR||0)*100)+' %',(b.eauR||0)>=.999?'ok':'bad'):'')+L('Puissance',F.kw+' kW')+L('Charge du réseau',Math.round(ld*100)+' %')+L(RN[F.r]+' brûlé','≈ '+(60/F.f*ld).toFixed(1).replace('.',',')+' / min')+(F.eau?L('Eau bue','≈ '+Math.round(F.eau*ld)+' / min'):'');
      h+=`<div class="st ${b.work?'ok':'bad'}">${!b.staff?'Sans ouvrier':b.work?'Tourne':F.eau&&!(b.eauR>0)?'Pas d\'eau : relie-la à une pompe par une conduite':((b.inv[F.r]||0)||b.fuel>0)?'Au repos : personne ne tire de courant':'Plus de '+rn(F.r)+' !'}</div>`}
    else{const cad=cadence(b),m=mOut(b);h+=L('Produit',(m===null?'—':Math.round(m))+' / min, sur '+Math.round(cad)+' possibles',m!==null&&m<cad*.8?'bad':'ok');
      if(b.k==='drill')h+=L('Gisement',rn(b.res));if(b.k==='asm1')h+=recChooser(b);else if((b.k==='asm'||b.k==='fab')&&typeof recChooser2==='function')h+=recChooser2(b);else if(RECETTE[b.k])h+=L('Recette',b.k==='smelter'&&b.ore==='cuivre'?'1 minerai de cuivre → 1 lingot':b.k==='smelter'&&b.ore==='silice'?'2 sable siliceux → 1 verre':RECETTE[b.k]);if(b.k==='saw')h+=L('Arbres à 3 cases',b.n);
      if(kwOf(b))h+=L('Électricité',kwOf(b)+' kW'+(b.cov?(S.pw.r<1?' · '+Math.round(S.pw.r*100)+' %':''):' · aucune'),b.cov&&S.pw.r>=1?'ok':'bad');
      const inp=recipe(b).inp,per=perOf(b);let tip='';
      if(inp)for(const[r,n]of Object.entries(inp)){const need=cad*n/per,got=bFlow(b,r);h+=L('Il lui faut',nf(need)+' '+rn(r)+' / min');h+=L('Il en arrive',(got===null?'—':Math.round(got))+' / min',got!==null&&got<need*.8?'bad':'ok');
        if(got!==null&&got<need*.8&&SUPPLY[r]){const miss=need-got,[w,f]=SUPPLY[r];const k=miss/f;tip+=`Il manque ≈ ${Math.round(miss)} ${rn(r)} / min : environ ${k<.75?'une demie':k<1.4?'une':Math.round(k)} ${w}${k>=1.4?'s':''} de plus. `}}
      let s,c='ok';const frozen=b.k==='fishery'&&winter();
      if(!b.staff){s='Sans ouvrier : il faut un village plus grand ou plus heureux';c='bad'}else if(kwOf(b)&&!b.cov){s='Pas d\'électricité : pose un poteau à moins de 7 cases';c='bad'}else if(frozen){s='La mer gèle : pêche ralentie de moitié';c='bad'}
      else if(b.work)s=b.pf<1?'Travaille au ralenti : '+(causeOf(b)||'il manque de l\'électricité'):'Travaille';else if(b.out.length>=2){s='Sortie bloquée : rien ne prend sa production';c='bad'}
      else if(inp){s='Attend : '+Object.keys(inp).filter(r=>(b.inv[r]||0)<inp[r]).map(rn).join(' et ');c='bad'}else s='À l\'arrêt';
      h+=`<div class="st ${c}">${s}</div>`;if(tip)h+=`<div class="tip">${tip}</div>`;if(b.P&&b.P.ins.length)h+=`<p class="small">Entrée : la trappe vert d'eau · sortie : la trappe orange.</p>`}
    if(b.k!=='depot'&&b.k!=='port'&&b.k!=='refuge'&&!isPole(b))h+=`<p class="small">Suppr pour démolir (rend tout le prix)${b.k!=='belt'&&b.k!=='house'?' · R pour tourner':''}.</p>`}
  else if(hv){const g=cell(hv.x,hv.y),z=zoneAt(hv.x,hv.y);
    if(S.tool==='zone'){const r=S.zprev;h=`<h2>${K.zone.nom}</h2><p>${K.zone.desc}</p>`+(r?L('Taille',(r.x1-r.x0+1)+' × '+(r.y1-r.y0+1))+`<div class="st ${r.ok?'ok':'bad'}">${r.ok?'Possible ici':'Impossible : '+zoneWhy(r.x0,r.y0,r.x1,r.y1)}</div>`:'')+`<div class="tip">Puis pose un <b>marché aux vivres</b> (M) collé à son bord, et amène-lui du poisson et du charbon.</div>`}
    else if(S.tool&&S.tool!=='rm'){const k=S.tool,a=anchor(k,hv,S.rot),w=why(k,a.x,a.y,S.rot),[fw,fh]=dims(k,S.rot);h=`<h2>${K[k].nom}</h2><p>${K[k].desc}</p>${!isNode({k})?L('Empreinte',fw+' × '+fh+' cases'):''}${RECETTE[k]?L('Recette',RECETTE[k]):''}${L('Prix',costTxt(k),afford(k)?'':'bad')}${kwOf({k})?L('Électricité',kwOf({k})+' kW'):''}${IL&&k==='wind'&&!w?L('Vent ici',ventLib(ventIci(a.x,a.y,fw,fh))):''}<div class="st ${w?'bad':'ok'}">${w?'Impossible ici : '+w:'Possible ici'}</div>`;
      if(K[k].in||K[k].out)h+=`<p class="small">${K[k].in?'Flèches <b style="color:#2ee0bd">vert d\'eau</b> : où les tapis entrent. ':''}${K[k].out?'Flèche <b style="color:#ff8a2a">orange</b> : où sort la production. ':''}Une flèche <b style="color:#5dff6a">verte</b> touche déjà un tapis dans le bon sens. R pour tourner.</p>`;
      if(k==='market'){const near=S.zones.some(z=>Math.max(z.x-(a.x+fw),0,a.x-(z.x+z.w))===0&&Math.max(z.y-(a.y+fh),0,a.y-(z.y+z.h))===0);h+=`<div class="st ${near?'ok':'bad'}">${near?'Collé à un quartier':'Pas collé à un quartier : il ne servira à rien'}</div>`}}
    else if(z)h=zoneHtml(z,L);
    else if(S.tool)h=`<h2>${TERR[g.t]}</h2><p>${g.lock&&!S.col?'Derrière le col, encore fermé : il n\'est pas encore ouvert. On y voit du fer, du cuivre et du charbon.':'On peut y poser : '+TD[g.t]}</p>`}
  else h='';
  if(h!==inspKey){inspKey=h;$('#insp').innerHTML=h;$('#insp').hidden=!h;fillIcons($('#insp'))}}
let inspKey='';
/* ---------- recettes : chaque ressource, ce qui la fabrique, ce qu'il faut, à quoi elle sert ---------- */
const RECS=[{r:'fer',by:'drill',rate:15,note:'sur un gisement de fer'},{r:'charbon',by:'drill',rate:15,note:'sur un gisement de charbon'},{r:'cuivre',by:'drill',rate:15,note:'sur un gisement de cuivre',tech:'cuivre'},
  {r:'bois',by:'saw',rate:'jusqu\'à 24',note:'selon les arbres à 3 cases'},{r:'poisson',by:'fishery',rate:12,note:'au bord de l\'eau ; moitié moins l\'hiver'},
  {r:'lingot',by:'smelter',inp:{fer:1},n:1,rate:15},{r:'lcuivre',by:'smelter',inp:{cuivre:1},n:1,rate:15,tech:'cuivre'},{r:'fil',by:'wire',inp:{lcuivre:1},n:2,rate:30,tech:'cuivre'},
  {r:'plaque',by:'press',inp:{lingot:3},n:2,rate:10,tech:'usinage'},{r:'moteur',by:'asm',inp:{plaque:1,fil:4},n:1,rate:5,tech:'usinage'}];
if(REF)refugeRecs(RECS,SUPPLY,RECETTE);
function usesOf(r){const u=RECS.filter(x=>x.inp&&x.inp[r]).map(x=>K[x.by].court||K[x.by].nom);if(r==='charbon')u.push('Centrale (6 / min)','Marché : chauffage');if(r==='poisson')u.push('Marché : nourriture');
  const bt=Object.keys(K).filter(k=>K[k].cost&&K[k].cost[r]&&!['house'].includes(k)).length;if(bt)u.push('Construction');if(LIVRAISONS.some(L=>L.need[r]))u.push('Livraisons au port');return u}
function openRecettes(){S.modal='rec';const fmt=v=>nf(+(+v).toFixed(1));
  const rows=RECS.map(x=>{const lk=x.tech&&!S.tech[x.tech],per=x.n||1,cyc=typeof x.rate==='number'?x.rate/per:0;
    const inp=x.inp?Object.entries(x.inp).map(([r,q])=>`<span class="eq">${q} ${icoHTML(r)}</span>`).join(' + ')+` → <span class="eq">${per} ${icoHTML(x.r)}</span>`:'<span class="mu">'+x.note+'</span>';
    const need=x.inp?Object.entries(x.inp).map(([r,q])=>fmt(q*cyc)+' '+rn(r)).join(' + ')+' / min':'—';
    return`<tr class="${lk?'lk':''}"><td class="it">${icoHTML(x.r)}${RN[x.r]}</td><td><button data-k="${x.by}">${K[x.by].court||K[x.by].nom}</button>${lk?'<div class="mu">'+(PACKOF[x.tech]||'la recherche')+'</div>':''}</td><td>${inp}</td><td>${typeof x.rate==='number'?x.rate:x.rate} / min${x.inp?'<div class="mu">il lui faut '+need+'</div>':''}</td><td class="mu">${usesOf(x.r).join(' · ')||'—'}</td></tr>`}).join('');
  modal(`<h2>Recettes</h2><p>Ce que fabrique chaque machine à pleine cadence, ce qu'il lui faut, et où va le résultat. Pour qu'une ligne tourne rond, l'amont doit fournir au moins ce que l'aval consomme : un tapis porte jusqu'à <b>${Math.round(BELT*60)} objets / min</b> (plus avec les tapis Mark II et III). Clique sur une machine pour la construire.</p>
  <table class="rec"><tr><th>Ressource</th><th>Fabriquée par</th><th>Recette</th><th>Cadence</th><th>Sert à</th></tr>${rows}</table>
  <div class="acts"><button class="on" id="recX">Fermer · J</button></div>`);fillIcons($('#mbox'));
  $('#recX').onclick=closeModal;$('#mbox').querySelectorAll('.rec button[data-k]').forEach(b=>b.onclick=()=>{closeModal();pickTool(b.dataset.k)})}
function modal(html){$('#mbox').innerHTML=html;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true;S.modal=null}
function openPack(L){S.paused=true;S.modal='pack';const nx=LIVRAISONS[S.liv];
  modal(`<h2>Livraison n° ${S.liv} partie !</h2><p>Le navire a pris toute sa cargaison. En échange, la Couronne envoie :</p>
  <div class="cards"><div class="card"><b>${L.titre}</b><span>${L.d}</span></div><div class="card"><b>Port, niveau ${S.tier}</b><span>${PORTN[S.tier-1]}. Le prochain navire est plus gros.</span></div></div>
  ${nx?`<p>Livraison suivante : <b>${Object.entries(nx.need).map(([r,n])=>n+' '+rn(r)).join(', ')}</b>.</p>`:''}
  <div class="acts"><button class="on" id="cont">Continuer</button></div>`);
  sfx('plan');$('#cont').onclick=()=>{closeModal();S.paused=false;buildTools()}}
function intro(){if(REF)return refugeIntro();S.modal='intro';modal(`<h2>Avant l'hiver · maquette ${ECH>1?10:8}</h2>${ECH>1?'<p><b>Essai d\'échelle :</b> la même carte que la maquette 8, mais tout ce qui est posé dessus (bâtiments, arbres, navires, tapis) est deux fois plus petit : une ancienne case en vaut quatre.</p>':''}<p>À l'échelle et dans la direction artistique de la maquette 7 : une case vaut à peu près un mètre, les machines prennent plusieurs cases et les tapis sont fins, sur pilotis.</p>
  <p><b>Les recettes</b>, comme dans les grands jeux d'usine : plus c'est élaboré, plus il en faut. Fonderie : 1 minerai → 1 lingot. Tréfilerie : 1 lingot de cuivre → 2 fils. Presse : 3 lingots → 2 plaques. Assembleuse : 1 plaque + 4 fils → 1 moteur. Le charbon chauffe le village et fait tourner la centrale. Chaque machine a ses <b>trappes</b> : vertes pour entrer, orange pour sortir (R pour tourner).</p>
  <p><b>Le village</b> : trace une <b>zone d'habitation</b> (H) ; rues et immeubles y poussent tout seuls si son <b>marché</b> (M), collé au quartier, a du poisson et du charbon, et si l'entrepôt a de quoi bâtir. <b>Les livraisons</b> n'ont pas de date limite et débloquent des packs.</p>
  <p><b>Caméra</b> : glisser pour déplacer, clic droit glissé pour tourner, molette pour zoomer, ZQSD et A / E. <b>Débits</b> : F ; <b>énergie</b> : N ; <b>bilan</b> : B ;${IL?' <b>vents</b> : U ;':''} <b>recettes</b> : J ; <b>vue plan</b> et copier-coller : Tab.</p>
  <p><b>Construire</b> : les pièces sont rangées par catégorie à gauche. Un tapis tracé en travers d'un autre pose un <b>passage</b> (l'un enjambe l'autre) ; un séparateur ou un fusionneur se pose directement sur un tapis ; les poteaux se tirent en ligne en glissant (le pylône haute tension, plus tard, porte le courant bien plus loin).</p>
  <p>Pour commencer : touche <b>1</b>, puis trace des tapis le long des chevrons jaunes pour amener le charbon de la deuxième foreuse au marché aux vivres.</p>
  <div class="acts"><button class="on" id="go">Commencer</button></div>`);$('#go').onclick=()=>{audioInit();closeModal();S.paused=false}}

/* ---------- copier-coller (vue plan) ---------- */
const selList=()=>{const r=S.selR;return r?S.b.filter(b=>b.k!=='depot'&&b.k!=='port'&&b.k!=='house'&&b.k!=='refuge'&&b.x>=r.x0&&b.y>=r.y0&&b.x+b.fw-1<=r.x1&&b.y+b.fh-1<=r.y1):[]};
function copySel(){const l=selList();if(!l.length){toast('Sélectionne d\'abord un morceau d\'usine (glisser dans la vue plan).','warn');return}
  const x0=Math.min(...l.map(b=>b.x)),y0=Math.min(...l.map(b=>b.y));S.clip=l.map(b=>({k:b.k,dx:b.x-x0,dy:b.y-y0,d:b.d,du:b.du}));
  toast(l.length+' pièces copiées. Ctrl+V pour les coller.','ok');updClip()}
function startPaste(){if(!S.clip){toast('Rien à coller : copie d\'abord une sélection (Ctrl+C).','warn');return}if(S.view!=='p')setView('p');S.paste=true;S.tool=null;S.selR=null;updClip()}
function rotClip(){const c=S.clip.map(p=>{const[fw,fh]=dims(p.k,p.d);return{k:p.k,d:(p.d+1)%4,du:p.du===undefined?undefined:(p.du+1)%4,dx:-p.dy-fh,dy:p.dx}});const mx=Math.min(...c.map(p=>p.dx)),my=Math.min(...c.map(p=>p.dy));S.clip=c.map(p=>({...p,dx:p.dx-mx,dy:p.dy-my}))}
function pasteAt(x,y){let ok=0,ko=0;const order=[...S.clip].sort((a,b)=>rangPose(a)-rangPose(b)).map(p=>({...p,x:x+p.dx,y:y+p.dy}));PASSAGE.avec(order,()=>{for(const p of order){if(place(p.k,p.x,p.y,p.d,false,true,p.du))ok++;else ko++}});
  if(ok)sfx('plan');else sfx('non');toast(ok+' pièces posées'+(ko?', '+ko+' impossibles (place prise, terrain ou ressources)':'')+'.',ko?'warn':'ok')}
function delSel(){const l=selList();PASSAGE.lot(()=>l.forEach(b=>removeB(b,true)));if(l.length){sfx('rm');toast(l.length+' pièces démolies (prix rendu).')}S.selR=null;updClip()}
function updClip(){const n=selList().length;$('#cpy').disabled=!n;$('#pst').disabled=!S.clip;$('#cpy').textContent=n?'Copier '+n+' pièces · Ctrl+C':'Copier · Ctrl+C';$('#pst').textContent=S.paste?'Pose en cours · Échap':S.clip?'Coller '+S.clip.length+' pièces · Ctrl+V':'Coller · Ctrl+V'}
// la barre d'aide ne montre que les touches utiles à ce qu'on est en train de faire (rien quand on regarde)
let hintKey=null;
function hintTxt(){const t=S.tool,P=S.view==='p';
  if(S.paste)return'<b>Clic</b> coller · <b>R</b> tourner · <b>Échap</b> annuler';
  if(t==='belt')return'<b>Glisser</b> tracer · <b>R</b> sens · en travers d\'un tapis : passage · <b>Échap</b> annuler';
  if(isPole({k:t}))return'<b>Clic</b> un '+(t==='hv'?'pylône':'poteau')+' · <b>glisser</b> une ligne · <b>Échap</b> annuler';
  if(t==='zone')return'<b>Glisser</b> tracer le quartier · <b>Échap</b> annuler';
  if(t==='rm')return'<b>Clic</b> une pièce · <b>glisser</b> une zone · <b>F</b> filtre · <b>clic droit</b> annuler';
  if(t)return'<b>Clic</b> poser · <b>R</b> tourner · <b>Échap</b> annuler';
  if(P&&S.selR)return'<b>Ctrl+C</b> copier · <b>Suppr</b> démolir · <b>R</b> tourner · <b>Échap</b>';
  if(S.sel)return'<b>Suppr</b> démolir'+(S.sel.k!=='belt'&&S.sel.k!=='house'&&S.sel.k!=='depot'&&S.sel.k!=='port'&&S.sel.k!=='refuge'?' · <b>R</b> tourner':'')+' · <b>Échap</b>';
  if(P)return'<b>Glisser</b> sélectionner · <b>clic droit</b> glissé déplacer · <b>Tab</b> 3D';
  return''}
function updHint(){const h=hintTxt();if(h!==hintKey){hintKey=h;$('#hint').innerHTML=h;$('#hint').hidden=!h}}

/* ---------- vues ---------- */
let R3=null,R2=null,R=null;
function updViewBtns(){document.querySelectorAll('#views button').forEach(b=>{const v=b.dataset.v;b.classList.toggle('on',v==='p'?S.view==='p':v==='b'?!$('#bilan').hidden:S.ov===v)})}
function setOv(o){S.ov=o;if(S.view==='p'&&(o==='r'||o==='w'))setView('3d');updViewBtns()}
if(IL)$('#ventB').hidden=false;// carte des vents (15/12), seulement sur l'île
function setView(v){if(v==='3d'&&!R3){toast('La 3D n\'a pas pu se charger (réseau).','warn');v='p'}
  S.view=v;document.body.dataset.v=v;if(v==='3d'){S.paste=false;S.selR=null}
  if(v==='p'&&!R2)R2=R2D();if(R3)R3.el.style.display=v==='3d'?'block':'none';if(R2)R2.el.style.display=v==='p'?'block':'none';R=v==='p'?R2:R3;R.resize();
  if(v==='p'&&R3){R2.pc.x=R3.cam.tx;R2.pc.y=R3.cam.tz}else if(v==='3d'&&R2&&R3){R3.cam.tx=R2.pc.x;R3.cam.tz=R2.pc.y}
$('#planB').textContent=v==='p'?'Retour 3D · Tab':'Plan · Tab';updViewBtns();if($('#cpy'))updClip()}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{audioInit();const v=b.dataset.v;if(v==='j'){openRecettes();return}if(v==='p')setView(S.view==='p'?'3d':'p');else if(v==='b'){$('#bilan').hidden=!$('#bilan').hidden;bilKey=''}else{if(S.view==='p'&&(v==='r'||v==='w'))setView('3d');setOv(S.ov===v?null:v)}updViewBtns()});
addEventListener('resize',()=>R&&R.resize());

/* ---------- tracé des tapis : ligne droite, un coude au plus ---------- */
function beltPath(x0,y0,x1,y1,axis){if(x0===x1&&y0===y1)return[[x0,y0,S.rot]];const pts=[];let x=x0,y=y0;
  const legs=axis==='y'?[[0,y1-y0],[x1-x0,0]]:[[x1-x0,0],[0,y1-y0]];
  for(const[dx,dy]of legs){const n=Math.abs(dx||dy),d=dx>0?0:dx<0?2:dy>0?1:3;for(let i=0;i<n;i++){pts.push([x,y,d]);x+=D[d][0];y+=D[d][1]}}
  const last=pts[pts.length-1][2];pts.push([x,y,last]);
  // chaque case pointe vers la suivante
  for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,e]=pts[i+1];pts[i][2]=c>a?0:c<a?2:e>b?1:3}
  // lot D5 : le tapis du niveau choisi (S.bmk) ; tracer sur un tapis d'un niveau plus bas l'améliore
  const mk=S.bmk||1,bc=BMKC[mk],bud=Object.assign({},S.st),pay=c=>{const e=Object.entries(c);if(!e.every(([r,n])=>(bud[r]||0)>=n))return false;for(const[r,n]of e)bud[r]-=n;return true};
  // les croisements du tracé (26/12) : passage.js choisit qui monte sur le pont, ou refuse s'il manque une case droite pour les rampes
  const PX=PASSAGE.trace(pts);
  return pts.map(([x,y,d],i)=>{const ex=bAt(x,y);let ok,cr=false;
    if(ex&&ex.k==='belt'){cr=crossHere(pts,i,ex)?PX.get(x+','+y)||'non':false;ok=cr?cr!=='non'&&pay(K.cross.cost):ex.d!==d&&PASSAGE.gene([{k:'belt',x,y,d}])?false:(ex.mk||1)<mk?pay(bc):true}
    else ok=!why('belt',x,y,d)&&pay(bc);return[x,y,d,ok,cr]})}
// le tracé traverse ce tapis tout droit et en travers : on pose un passage au lieu de le détourner
const crossHere=(pts,i,ex)=>i>0&&i<pts.length-1&&pts[i-1][2]===pts[i][2]&&ex.d%2!==pts[i][2]%2;
function layBelts(path){let n=0,ko=0,turned=0,cr=0,up=0,serre=0;const mk=S.bmk||1,X=path.filter(p=>p[4]&&p[4]!=='non').map(p=>p[4]);
  PASSAGE.avec(X,()=>{for(const[x,y,d,ok,cross]of path){const ex=bAt(x,y);if(cross)continue;
    if(ex&&ex.k==='belt'){if(ex.d!==d){if(PASSAGE.gene([{k:'belt',x,y,d}])){ko++;serre++;continue}ex.d=d;turned++;S.ver++}
      if((ex.mk||1)<mk){if(ok&&Object.entries(BMKC[mk]).every(([r,q])=>(S.st[r]||0)>=q)){for(const[r,q]of Object.entries(BMKC[ex.mk||1]))S.st[r]+=q;for(const[r,q]of Object.entries(BMKC[mk]))S.st[r]-=q;ex.mk=mk;up++;S.ver++}else ko++}continue}
    if(place('belt',x,y,d,false,true))n++;else{ko++;if(PASSAGE.gene([{k:'belt',x,y,d}]))serre++}}
    // les ponts à la fin : leurs rampes sont là
    for(const[x,y,,,cross]of path)if(cross){if(cross!=='non'&&place('cross',x,y,cross.d,false,true,cross.du))cr++;else{ko++;if(cross==='non')serre++}}});
  if(up){toast(up+' case'+(up>1?'s':'')+' de tapis amélioré'+(up>1?'es':'')+' en Mark '+['','I','II','III'][mk]+' ('+Math.round(BELTV[mk]*60)+' / min).','ok');if(!n)sfx('tapis')}
  if(n||turned||cr)sfx('tapis');if(n||cr)thud(.5);if(cr)toast(cr>1?cr+' passages posés : les tapis se croisent sans se mélanger.':X[0].inv?'Passage posé : pas la place de monter sur ce tracé, c\'est l\'autre tapis qui enjambe.':'Passage posé : ce tapis enjambe l\'autre, chacun garde sa direction.','ok');
  if(serre)toast('Passage impossible : '+PASSAGE.REGLE+'.','warn');else if(ko)toast(ko+' cases impossibles'+(S.st.bois<.5?' : plus de bois':' (place prise, terrain ou ressources)')+'.','warn')}

/* ---------- entrées ---------- */
// Maj + glisser : une rangée de bâtiments identiques, collés et alignés sur l'axe dominant du geste
function linePath(k,a0,a1){const[fw,fh]=dims(k,S.rot),ax=Math.abs(a1.x-a0.x)/fw>=Math.abs(a1.y-a0.y)/fh,st=ax?fw:fh,dl=ax?a1.x-a0.x:a1.y-a0.y,n=Math.min(24,1+Math.round(Math.abs(dl)/st)),sg=Math.sign(dl)||1,c=cost(k);
  let can=Infinity;for(const r in c)if(c[r]>0)can=Math.min(can,Math.floor((S.st[r]||0)/c[r]));const L=[];
  for(let i=0;i<n;i++){const x=a0.x+(ax?i*st*sg:0),y=a0.y+(ax?0:i*st*sg),ok=!why(k,x,y,S.rot)&&can>0;if(ok)can--;L.push([x,y,ok])}return L}
const sc=$('#scene');let drag=null;const mouse={x:-1,y:-1};
sc.addEventListener('contextmenu',e=>e.preventDefault());
const cellOf=p=>p?{x:Math.floor(p.x),y:Math.floor(p.y)}:null;
const target=c=>S.view==='3d'?(S.hovB||(c&&bAt(c.x,c.y))):(c&&bAt(c.x,c.y));
sc.addEventListener('pointerdown',e=>{audioInit();const p=R.pick(e.clientX,e.clientY),c=cellOf(p);
  if(e.button===2||e.button===1){e.preventDefault();drag={cam:1,btn:e.button,sx:e.clientX,sy:e.clientY,moved:false,c0:S.view==='p'?{x:R2.pc.x,y:R2.pc.y}:{yaw:R3.cam.yaw,pitch:R3.cam.pitch},g0:p};return}
  if(e.button!==0||!c)return;
  if(S.paste){if(cell(c.x,c.y))pasteAt(c.x,c.y);return}
  if(S.tool==='rm'){drag={rm:1,x0:c.x,y0:c.y,c};return}
  if(S.tool==='belt'){drag={belt:1,x0:c.x,y0:c.y,axis:null};S.bprev=beltPath(c.x,c.y,c.x,c.y);return}
  if(isPole({k:S.tool})){drag={pole:S.tool,x0:c.x,y0:c.y};S.pprev=polePath(c.x,c.y,c.x,c.y,S.tool);return}
  if(S.tool==='zone'){drag={zone:1,x0:c.x,y0:c.y};S.zprev={x0:c.x,y0:c.y,x1:c.x,y1:c.y,ok:false};return}
  if(S.tool&&e.shiftKey&&!isNode({k:S.tool})){const a=anchor(S.tool,c,S.rot);drag={line:S.tool,a0:a};S.lprev=linePath(S.tool,a,a);return}
  if(S.tool){const a=anchor(S.tool,c,S.rot);if(place(S.tool,a.x,a.y,S.rot))sfx('pose');else{const w=why(S.tool,a.x,a.y,S.rot);if(w){toast('Impossible ici : '+w+'.','warn');sfx('non')}}return}
  if(S.view==='p'){drag={sel:1,x0:c.x,y0:c.y,sx:e.clientX,sy:e.clientY};S.selR=null;S.sel=bAt(c.x,c.y)||null;updClip();return}
  drag={pan3:1,sx:e.clientX,sy:e.clientY,moved:false,g0:p,hit:target(c)||null}});
// un glissement dont on n'a jamais reçu le relâchement (fenêtre passée devant, perte du focus) : on l'abandonne sans rien poser
function dropDrag(){if(!drag)return;drag=null;S.pprev=S.zprev=S.lprev=null;if(S.tool==='belt')S.bprev=null}
addEventListener('blur',dropDrag);addEventListener('pointercancel',dropDrag);
addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(!drag)return;if(e.buttons===0){dropDrag();return}const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
  if(drag.cam||drag.pan3){if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;if(!drag.moved)return;
    if(S.view==='p'){const k=R2.k();R2.pc.x=drag.c0?drag.c0.x-dx/k:R2.pc.x;R2.pc.y=drag.c0?drag.c0.y-dy/k:R2.pc.y;return}
    const cm=R3.cam;if(drag.cam&&drag.btn===2){cm.yaw=drag.c0.yaw-dx*.005;cm.pitch=clamp(drag.c0.pitch+dy*.004,.4,1.45);return}
    // déplacement « à la main » : le point du sol saisi reste sous le curseur
    if(!drag.g0)return;const q=R3.pick(e.clientX,e.clientY);if(!q)return;cm.tx=clamp(cm.tx+drag.g0.x-q.x,0,W);cm.tz=clamp(cm.tz+drag.g0.y-q.y,0,H+10);return}
  const c=cellOf(R.pick(e.clientX,e.clientY));if(!c)return;const x=clamp(c.x,0,W-1),y=clamp(c.y,0,H-1);
  if(drag.sel){if(Math.abs(dx)+Math.abs(dy)>6){S.sel=null;S.selR={x0:Math.min(drag.x0,x),y0:Math.min(drag.y0,y),x1:Math.max(drag.x0,x),y1:Math.max(drag.y0,y)};updClip()}return}
  if(drag.rm){if(window.CF&&(x!==drag.x0||y!==drag.y0||CF.rect)){CF.rect={x0:Math.min(drag.x0,x),y0:Math.min(drag.y0,y),x1:Math.max(drag.x0,x),y1:Math.max(drag.y0,y)};if(S.view==='p')S.selR=CF.rect}return}
  if(drag.belt){if(!drag.axis&&(x!==drag.x0||y!==drag.y0))drag.axis=Math.abs(x-drag.x0)>=Math.abs(y-drag.y0)?'x':'y';S.bprev=beltPath(drag.x0,drag.y0,x,y,drag.axis);return}
  if(drag.pole){S.pprev=polePath(drag.x0,drag.y0,x,y,drag.pole);return}
  if(drag.line){S.lprev=linePath(drag.line,drag.a0,anchor(drag.line,c,S.rot));return}
  if(drag.zone){const r={x0:Math.min(drag.x0,x),y0:Math.min(drag.y0,y),x1:Math.max(drag.x0,x),y1:Math.max(drag.y0,y)};r.ok=!zoneWhy(r.x0,r.y0,r.x1,r.y1);S.zprev=r}});
addEventListener('pointerup',e=>{if(!drag)return;
  if(drag.rm){const gR=window.AH_GRM;window.AH_GRM=null;if(window.CF&&CF.rect){const r=CF.rect;CF.rect=null;if(S.view==='p')S.selR=null;CF.demolir(r)}
    else if(gR&&typeof ghostCancel==='function'){ghostCancel(gR);sfx('rm');toast('Plan annulé : matériaux rendus.')}
    else{const c=drag.c,b=target(c);if(b)removeB(b);else{const z=zoneAt(c.x,c.y);if(z){removeZone(z);toast('Quartier effacé (prix des immeubles rendu).')}}}}
  if(drag.cam&&!drag.moved&&drag.btn===2){if(S.tool||S.paste){S.tool=null;S.paste=false;S.bprev=S.zprev=null;updClip()}else{S.sel=null;S.selR=null;updClip()}}
  if(drag.pan3&&!drag.moved){S.sel=drag.hit}
  if(drag.belt&&S.bprev){layBelts(S.bprev);S.bprev=null}
  if(drag.line&&S.lprev){let n=0,ko=0;for(const[x,y]of S.lprev){if(place(drag.line,x,y,S.rot,false,true))n++;else ko++}S.lprev=null;
    if(n){sfx('pose');if(n>1||ko)toast(n+' × '+K[drag.line].nom+(ko?' ('+ko+' impossible'+(ko>1?'s':'')+')':'')+'.',ko?'warn':'ok')}else{const w=why(drag.line,drag.a0.x,drag.a0.y,S.rot);toast('Impossible ici : '+(w||'pas assez de matériaux')+'.','warn');sfx('non')}}
  if(drag.pole&&S.pprev){const L=S.pprev;S.pprev=null;if(L.length===1&&!L[0][3]){const[x,y]=L[0];if(place(drag.pole,x,y,0))sfx('pose');else{const w=why(drag.pole,x,y,0);toast('Impossible ici : '+(w||'pas assez de matériaux')+'.','warn');sfx('non')}}
    else{let n=0,ko=0;for(const[x,y,ok,ex]of L){if(ex)continue;if(ok&&place(drag.pole,x,y,0,false,true))n++;else ko++}if(n){const nm=drag.pole==='hv'?'pylône':'poteau';sfx('pose');toast(n+' '+nm+(n>1?'s':'')+' posé'+(n>1?'s':'')+(ko?', '+ko+' impossible'+(ko>1?'s':''):'')+'.',ko?'warn':'ok')}else if(ko){toast('Rien de posé : terrain occupé ou plus assez de matériaux.','warn');sfx('non')}}}
  if(drag.zone&&S.zprev){const r=S.zprev;if(r.x0===r.x1&&r.y0===r.y1)toast('Glisse pour tracer le quartier (9 × 7 cases au moins).','warn');else{const w=zoneWhy(r.x0,r.y0,r.x1,r.y1);if(w){toast('Impossible : '+w+'.','warn');sfx('non')}else{placeZone(r.x0,r.y0,r.x1,r.y1);toast('Quartier tracé. Colle-lui un marché aux vivres (M) et approvisionne-le en poisson et en charbon.','ok')}}S.zprev=null}
  if(drag.sel&&S.selR){const n=selList().length;if(n)toast(n+' pièces sélectionnées : Ctrl+C pour copier, Suppr pour démolir.')}
  drag=null});
sc.addEventListener('wheel',e=>{e.preventDefault();if(S.view==='p')R2.pc.z=clamp(R2.pc.z*Math.exp(-e.deltaY*.0012),.06,5);else R3.cam.dist=clamp(R3.cam.dist*Math.exp(e.deltaY*.0012),25,240*ECH)},{passive:false});
const keys=new Set();
function rotateSel(dir){const b=S.sel,nd=(b.d+dir)%4;if(b.k==='cross'){removeB(b,true);S.sel=place('cross',b.x,b.y,nd,false,true,(b.du+dir)%4)||place('cross',b.x,b.y,b.d,false,true,b.du);return}if(isNode(b)||b.fw===b.fh){removeB(b,true);const nb=place(b.k,b.x,b.y,nd,false,true);S.sel=nb||place(b.k,b.x,b.y,b.d,false,true)}else{removeB(b,true);const nb=place(b.k,b.x,b.y,nd,false,true);if(!nb){S.sel=place(b.k,b.x,b.y,b.d,false,true);toast('Pas la place de la tourner ici.','warn')}else S.sel=nb}}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(S.modal){if(S.modal==='rec'&&(k==='j'||k==='escape')){closeModal();return}if(k==='enter'||k===' '){const b=$('#mbox .on');if(b){e.preventDefault();b.click()}}return}
  if(e.ctrlKey||e.metaKey){if(k==='c'){e.preventDefault();copySel()}else if(k==='v'){e.preventDefault();startPaste()}return}
  keys.add(k);const dg=/^(?:Digit|Numpad)(\d)$/.exec(e.code),tk=dg?dg[1]:k.toUpperCase(),tool=TOOLS.find(t=>t.key===tk&&t.k!=='rm');
  if(k===' '){e.preventDefault();S.paused=!S.paused}
  else if(k==='tab'){e.preventDefault();setView(S.view==='p'?'3d':'p')}
  else if(k==='j'){openRecettes()}
  else if(k==='n'){setOv(S.ov==='e'?null:'e')}else if(k==='u'&&IL){setOv(S.ov==='w'?null:'w')}else if(k==='f'){setOv(S.ov==='r'?null:'r')}else if(k==='b'){$('#bilan').hidden=!$('#bilan').hidden;bilKey='';updViewBtns()}
  else if(k==='r'){if(S.paste)rotClip();else if(S.sel&&!S.tool&&!['depot','port','house','refuge'].includes(S.sel.k))rotateSel(e.shiftKey?3:1);else S.rot=(S.rot+(e.shiftKey?3:1))%4}
  else if(k==='escape'){if(!S.tool&&!S.sel&&!S.selR&&!S.paste&&!S.catOpen&&!drag)S.paused=!S.paused;// rien en cours : Échap met en pause (retour du 14/12)
    if(!S.tool&&!S.sel&&!S.paste&&S.catOpen){S.catOpen=false;buildTools();updTools()}S.tool=null;S.sel=null;S.selR=null;S.paste=false;S.bprev=S.zprev=S.pprev=S.lprev=null;drag=null;updClip()}
  else if(k==='delete'||k==='backspace'){if(S.selR)delSel();else if(S.sel){removeB(S.sel);S.sel=null}}
  else if(k==='x'){S.tool=S.tool==='rm'?null:'rm';S.paste=false}
  else if(tool)pickTool(tool.k)
  else if(k==='+'||k==='='){if(S.view==='p')R2.pc.z=clamp(R2.pc.z*1.15,.06,5);else R3.cam.dist=clamp(R3.cam.dist/1.15,25,240*ECH)}else if(k==='-'){if(S.view==='p')R2.pc.z=clamp(R2.pc.z/1.15,.06,5);else R3.cam.dist=clamp(R3.cam.dist*1.15,25,240*ECH)}
  updTools();updClip()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());

/* ---------- boucle ---------- */
newGame();buildTools();
try{if(window.THREE)R3=R3D()}catch(err){console.error(err)}
setView(R3?'3d':'p');intro();
let last=performance.now(),uiT=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  const typing=k=>keys.has(k)&&!(isPole({k:S.tool})&&k==='p');
  if(S.view==='p'){const v=40/R2.pc.z*dt;if(keys.has('z')||keys.has('w')||keys.has('arrowup'))R2.pc.y-=v;if(keys.has('s')||keys.has('arrowdown'))R2.pc.y+=v;if(keys.has('q')||keys.has('a')||keys.has('arrowleft'))R2.pc.x-=v;if(keys.has('d')||keys.has('arrowright'))R2.pc.x+=v;R2.pc.x=clamp(R2.pc.x,0,W);R2.pc.y=clamp(R2.pc.y,0,H)}
  else{const cm=R3.cam,v=cm.dist*.6*dt,s=Math.sin(cm.yaw),c=Math.cos(cm.yaw);
    if(typing('z')||typing('w')||keys.has('arrowup')){cm.tx-=s*v;cm.tz-=c*v}if(keys.has('s')||keys.has('arrowdown')){cm.tx+=s*v;cm.tz+=c*v}
    if(keys.has('q')||keys.has('arrowleft')){cm.tx-=c*v;cm.tz+=s*v}if(keys.has('d')||keys.has('arrowright')){cm.tx+=c*v;cm.tz-=s*v}
    if(keys.has('a'))cm.yaw+=dt*.8;if(keys.has('e'))cm.yaw-=dt*.8;cm.tx=clamp(cm.tx,0,W);cm.tz=clamp(cm.tz,0,H+10)}
  if(!S.paused){const sd=dt*S.speed,n=Math.ceil(sd/.04);for(let i=0;i<n;i++)step(sd/n)}
  const c=cellOf(R.pick(mouse.x,mouse.y));S.hover=c&&cell(c.x,c.y)?c:null;
  S.hovB=S.view==='3d'&&R3&&(!S.tool||S.tool==='rm')&&!(drag&&(drag.cam||drag.pan3&&drag.moved))?R3.pickB(mouse.x,mouse.y)||(S.hover&&bAt(S.hover.x,S.hover.y))||null:(S.hover&&bAt(S.hover.x,S.hover.y))||null;
  if(S.tool==='belt'&&!(drag&&drag.belt))S.bprev=S.hover?beltPath(S.hover.x,S.hover.y,S.hover.x,S.hover.y):null;
  if(!isPole({k:S.tool})||!(drag&&drag.pole))S.pprev=null;
  R.draw(dt,S.view==='p'?now:t);
  uiT-=dt;if(uiT<=0){uiT=.15;updHud();updHint()}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.AH={get S(){return S},info:()=>R3&&R3.info(),r3:()=>R3,place,why,get TUTO(){return TUTO},get cam(){return R3&&R3.cam},setView,setOv,step,power,anchor,placeZone,growZone,route,ports,pickB:(x,y)=>R3.pickB(x,y),beltPath,layBelts}; // pour les essais
