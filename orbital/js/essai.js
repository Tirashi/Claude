/* ---------- essai.js : la « Grande usine » de l'essai de charge, et sa mesure (refaits le 28/12) ----------
   Une usine de fin de partie sur toute l'île : tous les bâtiments qu'on peut construire aujourd'hui, avec leur courant, au travail,
   des marchandises sur les tapis et des vaisseaux en vol. Les machines dont un ingrédient viendrait de trop loin en ont une
   grosse réserve (GARDE) : elles travaillent sans s'arrêter, et l'usine est la même à chaque essai.
   La mesure passe trois vues fixes, résolution bloquée, et donne un texte à copier. Rien n'est sauvegardé (S.essai). */
const GARDE=1e6;
const ESSAI={rate:[],
  // un tapis de a à b : le plus court, avec des passages quand il faut croiser un autre tapis. Fenêtre autour des deux bâtiments
  chemin(o,b){const x0=Math.max(0,Math.min(o.x,b.x)-22),y0=Math.max(0,Math.min(o.y,b.y)-22),x1=Math.min(W-1,Math.max(o.x,b.x+b.fw)+22),y1=Math.min(H-1,Math.max(o.y,b.y+b.fh)+22),w=x1-x0+1,h=y1-y0+1,N=w*h*4;
    const goal=goalIn(b),dist=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N),file=[];
    const ok=(x,y)=>{if(x<x0||y<y0||x>x1||y>y1)return false;const c=cell(x,y);return!!c&&!c.b&&!c.gh&&(FLAT.includes(c.t)||c.t==='foret'||c.t==='roche')&&!(S.cond&&S.cond.has(y*W+x)&&0)};
    const droit=(x,y,d)=>{const q=bAt(x,y);return!!q&&q.k==='belt'&&q.d===d};
    const met=(k,v)=>{file.push([v,k]);let i=file.length-1;while(i){const p=(i-1)>>1;if(file[p][0]<=file[i][0])break;[file[p],file[i]]=[file[i],file[p]];i=p}};
    const ote=()=>{const t=file[0],l=file.pop();if(file.length){file[0]=l;let i=0;for(;;){const a=2*i+1,c=a+1;let m=i;if(a<file.length&&file[a][0]<file[m][0])m=a;if(c<file.length&&file[c][0]<file[m][0])m=c;if(m===i)break;[file[m],file[i]]=[file[i],file[m]];i=m}}return t};
    const cle=(x,y,d)=>((y-y0)*w+x-x0)*4+d,pas=(k,v,de)=>{if(v<dist[k]){dist[k]=v;prev[k]=de;met(k,v)}};
    if(!ok(o.x,o.y))return null;for(let d=0;d<4;d++)if(d!==opp(o.d))pas(cle(o.x,o.y,d),1+(d!==o.d?3:0),-1);
    while(file.length){const[v,k]=ote();if(done[k])continue;done[k]=1;const d=k&3,x=((k>>2)%w)+x0,y=((k>>2)/w|0)+y0;
      if(goal(x,y,d)){const L=[];for(let q=k;q>=0;q=prev[q])L.push([((q>>2)%w)+x0,((q>>2)/w|0)+y0,q&3]);return L.reverse()}
      const nx=x+D[d][0],ny=y+D[d][1];
      if(ok(nx,ny)){for(let e=0;e<4;e++)if(e!==opp(d))pas(cle(nx,ny,e),v+1+(e!==d?3:0),k);continue}
      // croiser : une case droite avant et après le pont, pour nous comme pour l'autre
      const q=nx>=x0&&ny>=y0&&nx<=x1&&ny<=y1?bAt(nx,ny):null;if(!q||q.k!=='belt'||q.d%2===d%2||prev[k]<0||(prev[k]&3)!==d)continue;
      const u=D[q.d];if(!droit(nx-u[0],ny-u[1],q.d)||!droit(nx+u[0],ny+u[1],q.d))continue;
      const mx=nx+D[d][0],my=ny+D[d][1];if(ok(mx,my))pas(cle(mx,my,d),v+9,k)}
    return null},
  bati(k,s,d=0){return s?placeRaw(k,s[0],s[1],d,true,true):null},
  relie(a,b,sortie){if(!a||!b)return false;
    for(const o of a.P.outs.slice(sortie||0,sortie===undefined?9:sortie+1)){const L=this.chemin(o,b);if(!L)continue;const cr=[];
      L.forEach(([x,y,d],i)=>{const c=cell(x,y);if(c.t==='foret'||c.t==='roche'){if(c.t==='foret'&&R3&&R3.couper)R3.couper(x,y);c.t='herbe';S.mapv++}placeRaw('belt',x,y,d,true,true);
        const n=L[i+1];if(n&&Math.abs(n[0]-x)+Math.abs(n[1]-y)===2)cr.push([x+D[d][0],y+D[d][1],d])});
      for(const[x,y,d]of cr){const e=bAt(x,y);if(!placeRaw('cross',x,y,d,true,true,e.d))this.rate.push('passage')}
      return true}
    this.rate.push(a.k+' → '+b.k);return false},
  // une machine près d'un point ; reserve : ce qu'elle a déjà en stock
  mach(k,x,y,R,rec,reserve){const b=this.bati(k,findSpot(k,Math.round(x),Math.round(y),R));if(!b){this.rate.push(k+' sans place');return null}
    if(rec)b.rec=rec;for(const r of reserve||[])b.inv[r]=GARDE;return b},
  // une conduite entre deux bâtiments (le plus court chemin, sous les tapis)
  conduite(a,b){const bord=q=>{const L=[];for(let j=-1;j<=q.fh;j++)for(let i=-1;i<=q.fw;i++)if((i<0||i>=q.fw)!==(j<0||j>=q.fh))L.push([q.x+i,q.y+j]);return L};
    const but=new Set(bord(b).map(([x,y])=>y*W+x)),pre=new Map(),f=[];for(const[x,y]of bord(a))if(cell(x,y)&&!why('cond',x,y,0)){pre.set(y*W+x,-1);f.push(y*W+x)}
    for(let i=0;i<f.length&&i<12000;i++){const k=f[i];if(but.has(k)){for(let q=k;q>=0;q=pre.get(q))S.cond.add(q);S.condV=(S.condV||0)+1;return true}
      const x=k%W,y=k/W|0;for(const[dx,dy]of D){const n=(y+dy)*W+x+dx;if(cell(x+dx,y+dy)&&!pre.has(n)&&!why('cond',x+dx,y+dy,0)){pre.set(n,k);f.push(n)}}}
    this.rate.push('conduite '+a.k+' → '+b.k);return false},
  champ(x,y,w,h){AH_EN.setSol(w,h);const s=findSpot('solaire',Math.round(x),Math.round(y),22);const b=this.bati('solaire',s);AH_EN.setSol(6,5);return b},
  // le courant d'un quartier : chaque machine doit être couverte ; les poteaux partent de la source la plus proche
  courant(L){const N=S.b.filter(isNet).map(b=>({b,...ctr(b)}));
    for(const m of L){if(!m||!kwOf(m)||isNet(m))continue;const c=ctr(m);if(N.some(n=>footDist(m,n.x,n.y)<=PW[n.b.k].cov))continue;
      let q=null,bd=1e9;for(const n of N){const d=Math.hypot(n.x-c.x,n.y-c.y);if(d<bd){bd=d;q=n}}
      if(!q||bd>60){const w=this.bati('wind',findSpot('wind',m.x-5,m.y-5,14));if(!w){this.rate.push('courant '+m.k);continue}q={b:w,...ctr(w)};N.push(q)}
      let x=q.x,y=q.y,t=0;while(footDist(m,x,y)>6.5&&t++<14){const dx=c.x-x,dy=c.y-y,l=Math.hypot(dx,dy),g=Math.min(8,l);const s=findSpot('pole',Math.round(x+dx/l*g),Math.round(y+dy/l*g),3);
        const p=this.bati('pole',s);if(!p)break;x=p.x+.5;y=p.y+.5;N.push({b:p,x,y})}
      if(footDist(m,x,y)>7)this.rate.push('courant '+m.k)}},
  ligneHT(a,b){if(!a||!b)return;const p=ctr(a),q=ctr(b),l=Math.hypot(q.x-p.x,q.y-p.y),n=Math.ceil(l/25);for(let i=0;i<=n;i++)this.bati('hv',findSpot('hv',Math.round(p.x+(q.x-p.x)*i/n)+6,Math.round(p.y+(q.y-p.y)*i/n)+6,6))}
};
function grandeUsine(){const E=ESSAI,n0=S.b.length;E.rate=[];S.essai=true;S.fz.free=true;const M0=S.bmk;
  // toute la recherche faite, sauf une, que les laboratoires poursuivent sans fin
  {const done={};for(const t of AH_RCH.TECHS)if(t.id!=='station')done[t.id]=true;AH_RCH.charger({done,cur:'station',prog:{},file:[]})}
  if(S.site){Object.assign(S.site,{stage:5,have:{},ph:'pret',t:0});S.orb=5}
  const hangars=[];
  try{
    for(const s of S.srcs||[])E.mach('geo',s.x,s.y,3);
    const Q=(IL.FUT||[]).filter(q=>['petrole','uranium','terres'].includes(q[0])).concat(BLOBS);let nq=0;
    for(const[t,gx,gy,gr]of Q){
      if(S.b.some(b=>b.k==='drill'&&Math.hypot(b.x-gx,b.y-gy)<gr+4))continue;// le gisement du départ est déjà exploité
      S.bmk=nq++%3+1;const L=[],R=Math.ceil(gr)+4,m=(...a)=>{const b=E.mach(...a);if(b)L.push(b);return b};
      const pui=(k,n)=>{const o=[];for(let i=0;i<n;i++){const s=findSpot(k,Math.round(gx)-2,Math.round(gy)-2,R),b=E.bati(k,s);if(b){o.push(b);L.push(b)}}return o};
      if(t==='petrole'&&cell(gx|0,gy|0)&&cell(gx|0,gy|0).t==='mer')continue;// nappe au large : rien ne s'y pose
      const dr=pui({petrole:'puits',uranium:'minu',terres:'mint'}[t]||'drill',t==='uranium'||t==='terres'?2:t==='petrole'?3:4);
      if(!dr.length){E.rate.push(t+' : rien sur le gisement');continue}
      const ox=gx+gr;
      let h=E.mach('depot',ox+40,gy-4,26);if(!h)h=E.mach('depot',gx-gr-30,gy-4,26);if(!h)continue;h.niv=nq%2+1;hangars.push(h);
      const fin=b=>E.relie(b,h),vers=(b,c)=>{if(!b)return;if(!c||!E.relie(b,c)){if(c)E.rate.pop();fin(b)}};
      if(t==='fer'){const f=dr.map(d=>{const u=m('smelter',d.x+d.fw+6,d.y,14);E.relie(d,u);return u});
        const a=m('asm1',ox+22,gy-14,14,'engrenage'),b=m('asm1',ox+22,gy-4,14,'plaque'),ac=m('acierie',ox+22,gy+8,14,null,['charbon']);
        vers(f[0],a);vers(f[1],b);vers(f[2],ac);if(f[3])fin(f[3]);const p=m('asm1',ox+31,gy+8,12,'poutre');vers(ac,p);[a,b,p].filter(Boolean).forEach(fin)}
      else if(t==='cuivre'){const f=dr.map(d=>{const u=m('smelter',d.x+d.fw+6,d.y,14);E.relie(d,u);return u});
        const a=m('asm1',ox+20,gy-10,14,'fil'),c=m('asm',ox+30,gy-10,14,'circuit',['plaque']),s=m('asm',ox+22,gy+4,14,'supra',['terres']);vers(f[0],a);vers(a,c);vers(f[1],s);
        const mo=m('asm',ox+30,gy+14,14,'moteur',['engrenage','aimant']);[c,s,mo,f[2],f[3]].filter(Boolean).forEach(fin)}
      else if(t==='calcaire'){for(const d of dr){const u=m('cim',d.x+d.fw+6,d.y,16);E.relie(d,u);if(u)fin(u)}}
      else if(t==='silice'){dr.forEach((d,i)=>{const u=i%2?m('fourarc',d.x+d.fw+6,d.y,16,null,['charbon']):m('smelter',d.x+d.fw+6,d.y,14);E.relie(d,u);
          if(i%2){const s=m('asm',ox+24,gy+(i-2)*8,14,'semi',['fil']);vers(u,s);if(s)fin(s)}else if(u)fin(u)})}
      else if(t==='charbon'){const o=m('tour',ox+12,gy-6,14);if(o){o.mode='offre';o.res='charbon';o.n=60;o.resv=0;E.relie(dr[0],o)}
        const st=m('stock',ox+14,gy+6,12);if(st){E.relie(dr[1],st);fin(st)}const ac=m('acierie',ox+22,gy+12,14,null,['lingot']);E.relie(dr[2],ac);if(ac)fin(ac);if(dr[3])fin(dr[3]);
        const f=m('fab',ox+26,gy-14,14,nq%2?'micro':'module',['circuit','semi','plastique','poutre','verre','processeur']);if(f)fin(f)}
      else if(t==='petrole'){const r=m('raff',ox+10,gy,18);if(r){dr.forEach(d=>E.conduite(d,r));const f=m('fab',ox+24,gy-10,14,'micro',['circuit','semi']),a=m('asm',ox+24,gy+4,14,'fibre',['charbon']);
          E.relie(r,f,0);E.relie(r,a,1);[f,a].filter(Boolean).forEach(fin)}}
      else dr.forEach(fin);
      // du courant sur place : éoliennes, champ solaire, batteries
      for(let i=0;i<3;i++)L.push(E.mach('wind',gx-4+i*9,gy-gr-10,14));
      if(nq%2)E.champ(gx,gy+gr+12,10,8);if(nq%3===0)m('bat',ox+8,gy+gr+4,14);
      E.courant(L)}
    S.bmk=2;
    // les tours en demande : leurs vaisseaux vont chercher le charbon à l'autre bout de l'île
    for(const h of hangars.slice(0,8)){const o=E.mach('tour',h.x-9,h.y+10,14);if(!o)continue;o.mode='demande';o.res='charbon';o.n=0;o.resv=0;E.relie(o,h);E.courant([o])}
    // les laboratoires en pile
    for(const h of hangars.slice(3,7)){const l=E.mach('lab',h.x+2,h.y-12,14,null,['paquet1','paquet2','paquet3','paquet4','paquet5','paquet6']);if(l){l.et=5;l.id=++S.nid;E.courant([l])}}
    // les grandes centrales au bord de la mer, avec leurs pompes ; l'enrichisseur nourrit la fission
    for(const[k,x,y,np]of[['fission',560,250,2],['fission',330,300,2],['fusion',470,275,2],['fusion',215,290,2]]){let p=null;
      const e=E.mach('pompe',x,y,46);if(!e)continue;const c=E.mach(k,e.x,e.y-14,26,null,k==='fission'?['combustible']:null);if(!c)continue;E.conduite(e,c);L2.push(e,c);
      for(let i=1;i<np;i++){p=E.mach('pompe',e.x+5,e.y,30);if(p){E.conduite(p,c);L2.push(p)}}
      if(k==='fission'){const r=E.mach('enrich',c.x-10,c.y,16,null,['uranium']);if(r){E.conduite(e,r);E.relie(r,c);L2.push(r);c.inv.combustible=GARDE}}}
    E.courant(L2);
    for(const f of['forestière 1','forestière 2','forestière 3']){const h=hangars[+f.slice(-1)*3];if(!h)continue;const s=E.mach('saw',h.x-12,h.y-12,30);if(s)E.relie(s,h)}
    for(let i=1;i<hangars.length;i++){const a=hangars[i-1],b=hangars[i];if(Math.hypot(a.x-b.x,a.y-b.y)<170)E.ligneHT(a,b)}
    // un séparateur ou un fusionneur au milieu de quelques lignes droites
    {let i=0;const T=S.b.filter(b=>b.k==='belt');for(const b of T){if(++i%60)continue;const p=bAt(b.x-D[b.d][0],b.y-D[b.d][1]),q=bAt(b.x+D[b.d][0],b.y+D[b.d][1]);if(p&&q&&p.k==='belt'&&q.k==='belt'&&p.d===b.d&&q.d===b.d)placeRaw(i%120?'split':'merge',b.x,b.y,b.d,true,true)}}
  }catch(e){console.error('grande usine',e);E.rate.push(String(e))}finally{S.fz.free=false;S.bmk=M0}
  if(E.rate.length)console.warn('grande usine, pas posé : '+E.rate.join(', '));
  S.ver++;S.mapv++;S.ghv++;try{buildTools()}catch(e){}return S.b.length-n0}
const L2=[];

if(window.FUSEE){
  // les laboratoires ne finissent jamais, et les hangars gardent de quoi bâtir
  step=(f=>function(dt){const r=f(dt);if(S.essai&&!S.paused&&S.rch&&S.rch.prog)S.rch.prog={};return r})(step);
  {const st=document.createElement('style');st.textContent=`#esb,#esr{position:fixed;left:50%;transform:translateX(-50%);z-index:31;background:rgba(12,16,20,.94);color:#dfe7ee;border:1px solid rgba(255,255,255,.12);border-radius:8px;font:13px/1.5 Outfit,Inter,sans-serif}
#esb{top:56px;padding:8px 12px;display:flex;gap:10px;align-items:center}#esr{top:110px;padding:14px 16px;max-width:92vw}
#esr pre{font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;margin:8px 0;white-space:pre;overflow:auto;user-select:text}#esb button,#esr button{padding:6px 12px}`;document.head.appendChild(st)}
  // les vues : l'endroit le plus bâti de l'usine, de loin, à mi-distance et de près
  const coeur=()=>{const L=S.b.filter(b=>b.k!=='belt'&&b.k!=='pole'&&b.k!=='hv').map(ctr);let m=L[0],bn=-1;for(const c of L){let n=0;for(const q of L)if(Math.hypot(c.x-q.x,c.y-q.y)<45)n++;if(n>bn){bn=n;m=c}}return m};
  const VUES=[['large',230],['moyenne',95],['proche',38]];
  let enCours=false;
  const image=()=>new Promise(r=>requestAnimationFrame(r)),att=ms=>new Promise(r=>setTimeout(r,ms));
  async function mesurer(){if(enCours)return;enCours=true;const bar=document.getElementById('esb'),c=coeur(),R=[],cam=R3.cam,sp=S.speed;const o=document.getElementById('esr');if(o)o.remove();
    window.AH_FIXE=true;S.paused=false;S.speed=1;S.sel=null;
    for(const[i,[nom,dist]]of VUES.entries()){Object.assign(cam,{tx:c.x,tz:c.y,dist,yaw:.42,pitch:.86});if(bar)bar.firstChild.textContent='Mesure '+(i+1)+' / '+VUES.length+' (vue '+nom+') : ne touche à rien…';
      await att(2500);const T=[];let s=0,d=0,k=0,t0=performance.now(),a=t0;const M=CF.mes.tot={sim:0,dr:0};
      while(a-t0<6000){await image();const n=performance.now();T.push(n-a);a=n;Object.assign(cam,{tx:c.x,tz:c.y,dist,yaw:.42,pitch:.86})}
      const n=T.length,moy=(a-t0)/n;T.sort((x,y)=>y-x);const lent=T.slice(0,Math.max(1,Math.round(n/100)));s=M.sim/n;d=M.dr/n;CF.mes.tot=null;const I=R3.info?R3.info():{};
      R.push([nom,(1000/moy).toFixed(0),(1000/(lent.reduce((x,y)=>x+y,0)/lent.length)).toFixed(0),s.toFixed(1),d.toFixed(1),Math.max(0,moy-s-d).toFixed(1),I.calls||0,((I.triangles||0)/1e6).toFixed(2)])}
    window.AH_FIXE=false;S.speed=sp;enCours=false;
    let ob=0;for(const b of S.b)if(b.item)ob++;const ma=S.b.filter(b=>isMach(b)),col=(t,n)=>String(t).padEnd(n);
    const q=document.getElementById('qual'),txt='ESSAI DE CHARGE 2 · '+new Date().toLocaleDateString('fr-FR')+'\n'+
      [['vue','images/s','au pire','simulation','préparer','attente','dessins','triangles (M)'],...R].map(l=>l.map((t,i)=>col(t,[9,10,9,12,10,9,9,13][i])).join('')).join('\n')+'\n'+
      'bâtiments '+S.b.filter(b=>b.k!=='belt').length+' · tapis '+S.b.filter(b=>b.k==='belt').length+' · objets '+ob+' · machines au travail '+ma.filter(b=>b.work).length+'/'+ma.length+' · courant '+Math.round(S.pw.sup)+'/'+Math.round(S.pw.dem)+' kW\n'+
      'qualité '+(q?q.textContent.split(' ')[0]:'?')+' · écran '+innerWidth+'×'+innerHeight+' ×'+(window.AH_PRD||1).toFixed(2)+'\n'+'carte : '+CF.gpu().replace(/^ANGLE \(|\)$/g,'').replace(/Direct3D.*$/,'').slice(0,60);
    if(bar)bar.firstChild.textContent='Grande usine : mesure finie.';
    const e=document.createElement('div');e.id='esr';e.innerHTML='<b>Résultat de la mesure</b> (temps en ms par image)<pre></pre><button class="on" id="esc">Copier</button> <button id="esf">Fermer</button>';e.querySelector('pre').textContent=txt;document.body.appendChild(e);
    e.querySelector('#esf').onclick=()=>e.remove();
    e.querySelector('#esc').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(_){const g=getSelection(),r=document.createRange();r.selectNodeContents(e.querySelector('pre'));g.removeAllRanges();g.addRange(r);try{ok=document.execCommand('copy')}catch(_){}}
      e.querySelector('#esc').textContent=ok?'Copié':'Sélectionné : Ctrl+C'};
    return txt}
  function barre(){if(document.getElementById('esb'))return;const b=document.createElement('div');b.id='esb';b.innerHTML='<span>Grande usine : essai non sauvegardé.</span><button class="on">Lancer la mesure (30 s)</button>';document.body.appendChild(b);b.querySelector('button').onclick=()=>{mesurer().catch(e=>{enCours=false;window.AH_FIXE=false;console.error(e);toast('La mesure a échoué : '+e.message,'warn')})}}
  function lancer(){const n=usineTuto()+grandeUsine();S.paused=false;tuPasser();
    // l'usine tourne un peu plus d'une minute avant d'être montrée : les tapis sont chargés dès la première image
    const p=S.speed;for(let i=0;i<75/.08;i++)step(.08);S.speed=p;const c=coeur();Object.assign(R3.cam,{tx:c.x,tz:c.y,dist:120});barre();return n}
  tuLire=(f=>function(i){f(i);const b=document.getElementById('tuusine');if(i!==0||!b||document.getElementById('tugrande'))return;
    const g=document.createElement('button');g.id='tugrande';g.textContent='Grande usine (essai de charge)';g.title='Une usine de fin de partie sur toute l\'île, avec tous les bâtiments, et une mesure de fluidité à copier. Ta partie sauvegardée n\'est pas touchée.';
    b.after(g);g.onclick=()=>{audioInit();closeModal();g.disabled=true;toast('Construction de la grande usine : quelques secondes…','ok');setTimeout(()=>{const n=lancer();toast('Grande usine bâtie : '+n+' bâtiments et tapis.','ok')},60)}})(tuLire);
  if(S.modal==='tuto'&&S.tu&&S.tu.i===0)tuLire(0);
  window.AH_ESSAI={lancer,mesurer,coeur,rate:()=>ESSAI.rate};// pour les essais
}
