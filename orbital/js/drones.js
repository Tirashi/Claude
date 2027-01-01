/* ======================================================================
   drones.js (lot D4, 17/12) : le ciel vit.
   1. Drones au repos : un drone de construction resté posé quelques secondes décolle et tourne au-dessus de son hangar
      (feux, traînée, bourdonnement), puis revient se poser ; dès qu'un plan l'attend, il part de là où il est.
   2. Hangar II : amélioration sur place d'un hangar (recherche « Hangar II »), même empreinte et mêmes trappes, plus haut,
      6 drones (trois aires sur la terrasse, trois sur le toit arrière). Modèle Blender `hangar2`.
   3. Tours logistiques (recherche « Tours logistiques », 5 × 5) : chaque tour traite UNE ressource, en offre (elle reçoit
      par ses trois entrées et garde jusqu'à 200) ou en demande (elle ressort par sa trappe avant). Les tours en demande
      envoient leurs 2 vaisseaux chercher la ressource dans les tours en offre, n'importe où sur l'île, 30 par voyage.
      Modèle Blender `tourlog`.
   Chargé après deblocage.js, avant ui.js.
   ====================================================================== */
const RONDE={v:5,att:[8,22],duree:[18,40],r:[5,9],alt:[8.5,11.5]};
const H2={cost:{beton:20,lingot:20,plaque:8},n:6};
const TL={cap:200,lot:30,n:2,v:24,alt:13,kw:3,charge:.8};
const VOL={acc:14,frein:10,glisse:1.3,monte:.6,sous:.3};// vaisseaux : élan, freinage (cases/s²), durées du glissement et de l'accrochage, hauteur d'approche sous la pince
const TLRES=['bois','fer','cuivre','charbon','calcaire','lingot','lcuivre','plaque','fil','moteur','beton','obus','paquet1','paquet2'];
const alea=([a,b])=>a+Math.random()*(b-a);
if(window.FUSEE){
  // ---- les recherches (portion de départ) ----
  if(typeof TECHS!=='undefined'){const j=TECHS.findIndex(t=>t.por>0);
    TECHS.splice(j<0?TECHS.length:j,0,
      {id:'tours',por:0,nom:'Tours logistiques',req:['cuivre'],cost:{paquet1:30},don:'Des tours qui s\'échangent une ressource par vaisseaux, sur toute l\'île',fait(){S.tech.tours=true}},
      {id:'hangar2',por:0,nom:'Hangar II',req:['drones1'],cost:{paquet1:40},don:'Améliorer un hangar sur place : 6 drones au lieu de 3',fait(){S.tech.hangar2=true}});
    TK.tours=TECHS.find(t=>t.id==='tours');TK.hangar2=TECHS.find(t=>t.id==='hangar2')}
  newGame=(f=>function(){f();S.tech.tours=false;S.tech.hangar2=false;S.tv=[]})(newGame);
  setTimeout(()=>{if(typeof PACKOF!=='undefined')PACKOF.tours='la recherche « Tours logistiques »'},0);

  // ---- la tour logistique ----
  K.tour={nom:'Tour logistique',court:'Tour logistique',w:5,h:5,cost:{beton:12,lingot:10,plaque:6},kw:TL.kw,tech:'tours',in:[[1,2],[2,2],[3,2]],out:[[0,2]],
    desc:'Une ressource au choix (dans sa fiche). En offre, elle reçoit par ses trois entrées et garde jusqu\'à 200 ; en demande, ses 2 vaisseaux vont la chercher dans les tours en offre, n\'importe où sur l\'île (30 par voyage), et elle la ressort par sa trappe avant.'};
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='rm'),0,{k:'tour',key:'Y'});
  {const c=CATS.find(c=>c.id==='log');if(c&&!c.ks.includes('tour'))c.ks.splice(c.ks.indexOf('depot'),0,'tour')}
  ICON.tour='<path d="M12 21V9M8 21h8M9 9h6l-1-4h-4z"/><path d="M5 6c2-2 4-3 7-3s5 1 7 3"/><circle cx="12" cy="3" r=".6"/>';LBL.tour='TOUR LOGISTIQUE';
  if(typeof B3D_K!=='undefined')B3D_K.tour='tourlog';
  const tInit=b=>{if(b.mode===undefined){b.mode='offre';b.n=b.n||0;if(b.res===undefined)b.res=null;b.resv=0}};
  const vols=b=>(S.tv||[]).filter(v=>v.h===b.id);
  accept=(f=>function(t,it,m){if(t.k!=='tour')return f(t,it,m);tInit(t);if(t.mode!=='offre')return false;
    if(t.res&&t.res!==it||t.n>=TL.cap)return false;t.res=it;t.n++;if(t.ra)cnt(t.ra,it);return true})(accept);
  removeB=(f=>function(b,q){const tour=b&&b.k==='tour'&&S.b.includes(b),res=tour&&b.res,n=tour?b.n||0:0;const r=f(b,q);
    if(tour&&!S.b.includes(b)){if(res&&n)S.st[res]=(S.st[res]||0)+n;
      S.tv=S.tv.filter(v=>{if(v.h===b.id){if(v.load&&v.r)S.st[v.r]=(S.st[v.r]||0)+v.load;const o=parId(v.src);if(o&&v.st==='aller')o.resv=Math.max(0,(o.resv||0)-v.take);return false}return true});
      for(const v of S.tv)if(v.src===b.id&&v.st!=='retour'){v.st='retour';v.take=0}}return r})(removeB);
  // les bras d'amarrage (17/12) : le vaisseau-cargo s'accroche par le dos sous un bras, sur un côté du haut de la tour
  // (modèle Blender : pince à z = ±1,5, son bas à 4,26 ; la pince du cargo est à 0,71 au-dessus de son origine)
  const TPY=4.87,DKZ=1.5,DKY=3.55,DKA=2.6;// dessus de la plateforme, côté et hauteur de l'amarrage, recul de l'approche
  function tPad(b,i){const c=ctr(b),[lx,lz]=toWorld(b.d,0,i?DKZ:-DKZ),[ox,oz]=toWorld(b.d,0,i?1:-1);
    return{x:c.x+lx,y:DKY,z:c.y+lz,ox,oz,yaw:-b.d*Math.PI/2}}
  // l'élévateur de chaque bras (26/12) : e.h hauteur de la fourche, e.o ouverture des volets, e.c conteneur dessus (seulement changé volets fermés), e.r sa ressource
  const EH=2.15,EB=.4,elv=(b,i)=>(b.el||(b.el=[0,1].map(()=>({h:0,o:0,c:0,r:null}))))[i];
  const quai=(v,b)=>b.id===v.h?v.pad:v.pq||0;// le bras visé par un vaisseau : le sien chez lui, un bras libre ailleurs
  const occupe=(b,i,v)=>S.tv.some(w=>w!==v&&quai(w,b)===i&&(w.app===b.id||w.vise===b.id||w.st==='charge'&&w.src===b.id||w.st==='depose'&&w.h===b.id||w.st==='dock'&&w.h===b.id&&b.mode==='demande'||w.part===b.id));
  function elevStep(b,dt){const c=ctr(b);for(let i=0;i<2;i++){const e=elv(b,i);let w=null,D=26;
      for(const v of S.tv){const ch=(v.st==='aller'||v.st==='charge')&&v.src===b.id,de=(v.st==='retour'&&v.load&&!v.sort||v.st==='depose')&&v.h===b.id;if(!ch&&!de||quai(v,b)!==i)continue;
        const d=Math.hypot(v.x-c.x,v.z-c.y);if(d<D){D=d;w={v,c:ch?1:0}}}
      let th=0,to=e.h>.01?1:0;
      if(w){if(e.c!==w.c&&e.h<=.01&&e.o<=.01){e.c=w.c;e.r=w.v.r}
        if(e.c===w.c&&(w.c||e.o>0||e.h<=.01)){to=1;if(e.o>=.99)th=w.c?(w.v.st==='charge'?EH:EH-EB):w.v.st==='depose'?EH-.12:EH-EB-.15}}// à vide, la fourche attend plus bas que le conteneur qui arrive
      e.o+=Math.max(-dt/.3,Math.min(dt/.3,to-e.o));const ve=dt*Math.min(3.2,.3+5*Math.abs(th-e.h));e.h+=Math.max(-ve,Math.min(ve,th-e.h))}}
  const appr=p=>({x:p.x+p.ox*DKA,y:p.y-VOL.sous,z:p.z+p.oz*DKA});
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*t*(t*(6*t-15)+10)};
  const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
  function tourStep(dt){if(!S.tv)S.tv=[];for(const b of S.b)if(b.k==='tour')elevStep(b,dt);
    for(const b of S.b){if(b.k!=='tour')continue;tInit(b);
      while(vols(b).length<TL.n){const i=vols(b).length,p=tPad(b,i);S.tv.push({id:++S.nid,h:b.id,pad:i,x:p.x,y:p.y,z:p.z,yaw:-b.d*Math.PI/2,st:'dock',load:0,r:null,take:0})}
      if(b.mode==='demande'&&b.res&&b.n>0&&push(b,b.res))b.n--;
      b.work=b.mode==='demande'?vols(b).some(v=>v.st!=='dock'):b.n>0}
    for(const v of S.tv){const h=parId(v.h);if(!h)continue;const hp=tPad(h,v.pad);if(v.st==='retour'){if(v.app!==h.id)v.app=0;if(v.vise!==h.id)v.vise=0;if(v.att!==h.id)v.att=0}
      // vol (01/01) : le vaisseau prend et perd son élan, tourne et change d'altitude en douceur ; v.s vitesse, v.w rotation, v.vy montée, v.pi assiette
      const voler=(p,arr,yf)=>{const dx=p.x-v.x,dz=p.z-v.z,L=Math.hypot(dx,dz),pres=L<7&&yf!==undefined,ya=pres?yf:L>.3?Math.atan2(dz,dx):v.yaw,ey=wrapA(ya-v.yaw),s0=v.s||0;
        v.w=(v.w||0)+(ey*9-(v.w||0)*6)*dt;v.yaw+=v.w*dt;
        // l'altitude : croisière au loin, descente sur les 16 dernières cases
        const q=ease((L-1.5)/15),yt=p.y+(Math.max(TL.alt,p.y)-p.y)*q,dy=yt-v.y;v.vy=(v.vy||0)+Math.max(-14,Math.min(14,dy*9-(v.vy||0)*6))*dt;v.y+=v.vy*dt;
        // l'allure : freiner à temps, attendre d'être tourné et d'avoir pris un peu de hauteur avant de s'élancer
        let vt=Math.min(TL.v,Math.sqrt(2*VOL.frein*L)+.12);if(L>7)vt*=(.12+.88*Math.max(0,Math.cos(ey))**2)*Math.min(1,.3+Math.max(0,v.y-p.y)/4);
        v.s=s0+Math.max(-VOL.frein*1.4*dt,Math.min(VOL.acc*dt,vt-s0));const d=Math.min(L,v.s*dt);if(L>1e-4){v.x+=dx/L*d;v.z+=dz/L*d}
        v.pi=(v.pi||0)+((pres?0:-.05*v.s/TL.v)-.011*(v.s-s0)/Math.max(dt,1e-3)-(v.pi||0))*Math.min(1,dt*3.5);
        if(L<.06&&Math.abs(v.y-p.y)<.05&&(yf===undefined||Math.abs(wrapA(yf-v.yaw))<.04))arr()};
      // manœuvre au bras, chronométrée : de D (où il est) à p ; en arrivant il glisse un peu sous la pince puis monte s'y accrocher, en partant l'inverse
      const manoeuvre=(p,yaw,entre)=>{const m=v.man||(v.man={t:0,x:v.x,y:v.y,z:v.z,a:v.yaw});m.t+=dt;const u=ease((m.t-(entre?0:VOL.monte*.7))/VOL.glisse),h=ease((m.t-(entre?VOL.glisse*.92:0))/VOL.monte);
        v.x=m.x+(p.x-m.x)*u;v.z=m.z+(p.z-m.z)*u;v.y=m.y+(p.y-m.y)*h;v.yaw=m.a+wrapA(yaw-m.a)*ease(m.t/.5);v.s=v.w=v.vy=0;v.pi=(v.pi||0)*(1-Math.min(1,dt*3.5));
        if(m.t<VOL.glisse*(entre?.92:1)+VOL.monte*(entre?1:.7))return false;v.man=null;return true};
      // s'amarrer : descendre à l'écart du bras, puis glisser de côté jusqu'à la pince ; repartir : glisser d'abord vers l'extérieur
      // si le bras est pris (deux tours qui se servent au même endroit), attendre plus haut, à l'écart
      const amarrer=(b,arr)=>{if(v.app!==b.id){if(b.id!==v.h&&v.vise!==b.id&&occupe(b,quai(v,b),v)&&!occupe(b,1-quai(v,b),v))v.pq=1-quai(v,b);
          const i=quai(v,b),p=tPad(b,i),a=appr(p);
          if(v.vise!==b.id){const pris=occupe(b,i,v);if(!pris&&Math.hypot(a.x-v.x,a.z-v.z)<10)v.vise=b.id;v.att=pris?b.id:0;
            if(pris){const k=1+2.4*S.tv.filter(w=>w!==v&&w.att===b.id&&quai(w,b)===i&&w.id<v.id).length;return voler({x:a.x+p.ox*k,y:TPY+3.4,z:a.z+p.oz*k},()=>{},p.yaw)}}
          return voler(a,()=>{v.app=b.id;v.vise=0;v.man=null},p.yaw)}
        const p=tPad(b,quai(v,b));if(manoeuvre(p,p.yaw,1)){v.app=0;v.x=p.x;v.y=p.y;v.z=p.z;v.yaw=p.yaw;arr()}};
      const partir=b=>{const p=tPad(b,quai(v,b));v.sort=appr(p);v.sortY=p.yaw;v.app=v.vise=v.att=0;v.part=b.id;v.man=null};
      if(v.sort&&v.st!=='dock'&&v.st!=='charge'){if(manoeuvre(v.sort,v.sortY,0)){v.sort=null;v.part=0}continue}
      if(v.st==='dock'){v.x=hp.x;v.y=hp.y;v.z=hp.z;v.yaw=hp.yaw;
        if(h.mode!=='demande'||!h.res||!h.cov||S.pw.r<.05)continue;
        const enVol=vols(h).reduce((s,w)=>s+(w.st!=='dock'?w.take||w.load:0),0),veut=TL.cap-h.n-enVol;if(veut<TL.lot/2)continue;
        let best=null,bs=-1e9;const hc=ctr(h);
        for(const o of S.b){if(o.k!=='tour'||o===h||o.mode!=='offre'||o.res!==h.res)continue;const dispo=(o.n||0)-(o.resv||0);if(dispo<1)continue;const oc=ctr(o);
          const sc=Math.min(dispo,TL.lot)*10-Math.hypot(oc.x-hc.x,oc.y-hc.y)*.05;if(sc>bs){bs=sc;best=o}}
        if(!best)continue;v.take=Math.min(TL.lot,veut,(best.n||0)-(best.resv||0));best.resv=(best.resv||0)+v.take;v.src=best.id;v.st='aller';v.r=h.res;v.pq=v.pad;partir(h);continue}
      if(v.st==='aller'){const o=parId(v.src);if(!o||o.res!==v.r){v.st='retour';v.take=0;continue}amarrer(o,()=>{v.st='charge';v.t=TL.charge});continue}
      if(v.st==='charge'){const o=parId(v.src);if(!o){v.st='retour';v.take=0;continue}v.t-=dt;const e=elv(o,quai(v,o));if(v.t>0||e.h<EH-.02||!e.c)continue;
        e.c=0;const n=Math.min(v.take,o.n||0);o.n-=n;o.resv=Math.max(0,(o.resv||0)-v.take);v.load=n;v.take=0;v.st='retour';partir(o);continue}
      if(v.st==='retour')amarrer(h,()=>{if(v.load){v.st='depose';v.t=.15}else v.st='dock'});
      else if(v.st==='depose'){v.x=hp.x;v.y=hp.y;v.z=hp.z;v.yaw=hp.yaw;v.t-=dt;const e=elv(h,v.pad);if(v.t>0||e.h<EH-.14||e.c)continue;e.c=1;e.r=v.r;{if(h.res===v.r&&h.mode==='demande'){h.n+=v.load;S.ev.push({r:v.r,id:h.id})}else S.st[v.r]=(S.st[v.r]||0)+v.load}v.load=0;v.st='dock'}}}

  // ---- les drones de construction au repos, et ceux du hangar II ----
  const PADS2=[[-1.85,1.8,1.78],[0,1.8,1.78],[1.85,1.8,1.78],[-1.85,-1.86,4.34],[0,-1.86,4.34],[1.85,-1.86,4.34]];
  padPos=(f=>function(h,i){if((h.niv||1)<2)return f(h,i);
    if(!(window.B3D&&B3D.ok&&B3D.on)){const p=f(h,i%3);if(i>=3)p.y+=.7;return p}
    const c=ctr(h),q=PADS2[i]||PADS2[0],[lx,lz]=toWorld(h.d,q[0],q[1]);return{x:c.x+lx,y:q[2]+.24,z:c.y+lz}})(padPos);
  cdStep=(f=>function(dt){
    for(const b of S.b)if(b.k==='depot'&&b.drn&&(b.niv||1)>=2){let n=S.cd.filter(d=>d.h===b.id).length;
      while(n<H2.n){const p=padPos(b,n);S.cd.push({id:++S.nid,h:b.id,pad:n,x:p.x,y:p.y,z:p.z,yaw:-b.d*Math.PI/2,st:'dock',task:[],ti:0});n++}}
    for(const d of S.cd){const h=parId(d.h);if(!h)continue;const hc=ctr(h);
      if(d.st==='dock'){d.idle=(d.idle||0)+dt;if(!d.iw)d.iw=alea(RONDE.att);
        if(d.idle>d.iw&&!S.atk){d.st='ronde';d.rt=alea(RONDE.duree);d.rr=alea(RONDE.r);d.alt=alea(RONDE.alt);d.sens=Math.random()<.5?-1:1;d.ra=Math.atan2(d.z-hc.y,d.x-hc.x);d.iw=0;d.idle=0}continue}
      d.idle=0;if(d.st!=='ronde')continue;
      const t=nextTask(d,hc);if(t){d.task=t;d.ti=0;d.st='go';h.mv=(h.mv||0)+1;continue}
      d.rt-=dt;if(d.rt<=0||S.atk&&S.atk.ph!=='fini'){d.st='back';d.task=[];continue}
      d.ra+=dt*RONDE.v/d.rr*d.sens;const tx=hc.x+Math.cos(d.ra)*d.rr,tz=hc.y+Math.sin(d.ra)*d.rr,ty=d.alt+Math.sin(d.ra*2+d.id)*.5,k=auDessus(d,h,hc)?Math.min(1,dt*1.4):0;
      d.x+=(tx-d.x)*k;d.z+=(tz-d.z)*k;d.y+=(ty-d.y)*Math.min(1,dt*.9);d.yaw=Math.atan2(Math.cos(d.ra)*d.sens,-Math.sin(d.ra)*d.sens)}
    f(dt)})(cdStep);
  step=(f=>function(dt){f(dt);if(!S.paused&&!S.over&&S.gh)tourStep(dt)})(step);

  // ---- améliorer un hangar sur place ----
  function hangarII(b){if(!b||b.k!=='depot'||(b.niv||1)>=2)return;if(!S.tech.hangar2){toast('Hangar II : se débloque avec la recherche « Hangar II ».','warn');sfx('non');return}
    const m=Object.entries(H2.cost).filter(([r,n])=>(S.st[r]||0)<n);if(m.length){toast('Hangar II : il manque '+m.map(([r,n])=>(n-Math.floor(S.st[r]||0))+' '+rn(r)).join(', ')+'.','warn');sfx('non');return}
    for(const[r,n]of Object.entries(H2.cost))S.st[r]-=n;b.niv=2;S.ver++;sfx('pose');
    for(const d of S.cd)if(d.h===b.id&&d.st==='dock'){const p=padPos(b,d.pad);d.x=p.x;d.y=p.y;d.z=p.z}
    const c=ctr(b);if(FZHOOK.T)for(let k=0;k<18;k++)FZHOOK.spawn(true,c.x+(Math.random()-.5)*6,1+Math.random()*4,c.y+(Math.random()-.5)*6,{vy:1.4,life:.8,s0:.6,s1:.1,op:.9,col:0x9ae6ff});
    toast('Hangar II : trois rangées de casiers et trois aires de plus, 3 drones en renfort.','ok')}
  {const r0=RINSP.depot;RINSP.depot=(b,L)=>{let h=r0?r0(b,L):'';h=L('Niveau',(b.niv||1)>=2?'Hangar II':'Hangar I')+h;
    if((b.niv||1)<2){if(S.tech.hangar2)h+=`<div class="acts" style="margin-top:8px"><button id="h2B" class="on">Améliorer en hangar II · ${Object.entries(H2.cost).map(([r,n])=>icoHTML(r)+' '+n).join(' ')}</button></div>`;
      else h+='<div class="tip">La recherche <b>Hangar II</b> permet de l\'améliorer sur place : 6 drones.</div>'}return h}}
  addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#h2B')){audioInit();hangarII(S.sel)}});

  // ---- fiche de la tour : offre ou demande, et la ressource ----
  RINSP.tour=(b,L)=>{tInit(b);const vs=vols(b),air=vs.filter(v=>v.st!=='dock').length;
    let h=`<div class="recs tmode">${['offre','demande'].map(m=>`<button data-tmode="${m}" class="${b.mode===m?'on':''}"><span class="nm">${m==='offre'?'Offre':'Demande'}</span><small>${m==='offre'?'reçoit par tapis, fournit les autres':'ses vaisseaux vont chercher'}</small></button>`).join('')}</div>`;
    h+=L('Ressource',b.res?rn(b.res):(b.mode==='offre'?'la première qui arrive':'à choisir'),b.res?'':'bad')+L('Contenu',(b.n||0)+' / '+TL.cap)+L('Vaisseaux',air+' en vol sur '+vs.length);
    if(b.mode==='demande'&&!b.cov)h+='<div class="st bad">Pas d\'électricité : les vaisseaux restent posés</div>';
    else if(b.mode==='demande'&&b.res&&!S.b.some(o=>o.k==='tour'&&o!==b&&o.mode==='offre'&&o.res===b.res))h+=`<div class="st bad">Aucune tour n'offre ${rn(b.res)}</div>`;
    h+=`<div class="tres">${TLRES.filter(r=>RN[r]).map(r=>`<button data-tres="${r}" class="${b.res===r?'on':''}" title="${rn(r)}">${icoHTML(r)}</button>`).join('')}</div>`;
    return h+'<div class="tip">Une tour en <b>demande</b> envoie ses 2 vaisseaux dans les tours en <b>offre</b> de la même ressource, partout sur l\'île, et ressort ce qu\'ils rapportent par sa trappe avant.</div>'};
  addEventListener('pointerdown',e=>{const b=S&&S.sel;if(!b||b.k!=='tour'||!e.target.closest)return;
    const m=e.target.closest('[data-tmode]'),r=e.target.closest('[data-tres]');if(!m&&!r)return;tInit(b);
    const vider=()=>{if(b.n&&b.res){S.st[b.res]=(S.st[b.res]||0)+b.n;toast(b.n+' '+rn(b.res)+' rendus au stock des hangars.','ok')}b.n=0};
    if(m&&m.dataset.tmode!==b.mode){vider();b.mode=m.dataset.tmode;if(b.mode==='offre'&&!b.n)b.res=b.res||null}
    else if(r){const x=r.dataset.tres;if(b.res===x)return;vider();b.res=x}else return;
    sfx('pose');S.ver++;if(typeof updInsp==='function')updInsp()});
  {const st=document.createElement('style');st.textContent=`#insp .tmode{grid-template-columns:1fr 1fr}#insp .tres{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}
#insp .tres button{width:34px;height:34px;padding:2px}#insp .tres button canvas{width:28px;height:28px}#insp .tres button.on{border-color:var(--ac);background:rgba(242,180,49,.18)}`;document.head.appendChild(st)}

  // ---- 3D : la tour (modèle écrit en code si Blender manque), l'icône de sa ressource, les vaisseaux, les traînées ----
  const teinte=r=>(typeof PAQ!=='undefined'&&PAQ[r]&&PAQ[r].col)||({bois:'#9a6a3a',fer:'#7d8fa3',cuivre:'#c4743e',charbon:'#333',calcaire:'#d8d2c0',beton:'#a9a9a2',lingot:'#b9c2cb',lcuivre:'#d98a4e',plaque:'#c9ced3',fil:'#c87a3a',moteur:'#56606a',obus:'#c4a23e'})[r]||'#c4823e';
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    models(M,H){if(base.models)base.models(M,H);const{mat,box,cyl,slab,glow}=H;
      const wall=mat('#e4e6e3',{roughness:.5,metalness:.1}),dark=mat('#2a2e33',{roughness:.6}),blu=mat('#3a8fd0',{roughness:.4,emissive:'#2a7fc0',emissiveIntensity:.6});
      const code=(g,b)=>{const B=.16;slab(g,5,5,mat('#9a9890',{roughness:.95}));box(3,1.5,3,0,B,0,wall,g);cyl(.6,3,0,B+1.5,0,wall,g,20);cyl(1.55,.12,0,TPY-.2,0,dark,g,32);
        for(const y of[2.3,3.2,4.1])cyl(.63,.07,0,y,0,blu,g,20);glow(g,0,TPY+.8,0,.4,0xff5040);return{}};
      M.tour=(g,b)=>window.B3D&&B3D.on&&B3D.sc&&B3D.sc.tourlog&&!b.vueCode&&typeof B3DM!=='undefined'?B3DM.batiment('tour',g,b,H):code(g,b)},
    init(o){if(base.init)base.init(o);this.T=o.T;this.sc=o.scene;this.tvP=[];this.tic=new Map();this.ticTx={}},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!this.T)return;const T=this.T;
      // traînées des drones en vol (repos et transport)
      if(FZHOOK.T){for(const d of S.cd)if(d.st==='ronde'&&Math.random()<dt*7)FZHOOK.spawn(true,d.x,d.y-.05,d.z,{vx:0,vy:0,life:.9,s0:.28,s1:.04,op:.5,col:0x8fe6ff});
        for(const v of S.tv||[])if(v.st==='aller'||v.st==='retour')if(Math.random()<dt*(1.5+6.5*(v.s||0)/TL.v))FZHOOK.spawn(true,v.x-Math.cos(v.yaw)*1.2,v.y+.47,v.z-Math.sin(v.yaw)*1.2,{vx:0,vy:0,life:1.1,s0:.32,s1:.05,op:.5,col:0xffc46b})}
      // les vaisseaux : le cargo Blender (17/12 : conteneur de la couleur de la ressource, accroché sous le bras de la tour) ;
      // sans le modèle, l'ancien drone de construction agrandi avec une caisse
      let i=0;for(const v of S.tv||[]){const p=this.tvP[i]||(this.tvP[i]=(()=>{
          if(window.B3D&&B3D.sc&&B3D.sc.cargo&&typeof B3DM!=='undefined'){const g=new T.Group(),s=B3DM.copie('cargo');g.add(s);this.sc.add(g);const q={g,R:[],cargo:1,ct:null,mats:[]};
            s.traverse(n=>{if(n.name==='Conteneur')q.ct=n});
            if(q.ct)q.ct.traverse(n=>{if(n.isMesh&&n.material&&/creme/i.test(n.material.name||'')){n.material=n.material.clone();q.mats.push(n.material)}});
            q.box={set visible(x){if(q.ct)q.ct.visible=x}};q.box.material={color:{set:c=>q.mats.forEach(m=>m.color.set(c).convertSRGBToLinear())}};return q}
          const q=FZHOOK.mkCD();q.g.scale.setScalar(.72);q.beam.visible=false;
          q.box=new T.Mesh(new T.BoxGeometry(.62,.46,.62),new T.MeshStandardMaterial({color:0xc4823e,roughness:.7}));q.box.position.y=-.55;q.g.add(q.box);return q})());i++;
        p.g.visible=true;if(v.st==='dock'){const h=parId(v.h);if(h&&(h.mode!=='demande'||occupe(h,v.pad,v)))p.g.visible=false}/* une tour en offre laisse ses bras libres aux visiteurs */p.g.position.set(v.x,v.y+Math.sin(t*2.1+i)*.08*Math.min(1,(v.s||0)/3),v.z);p.g.rotation.order='YXZ';p.g.rotation.y=-v.yaw;p.g.rotation.z=(v.pi||0)*(p.cargo?1:2);p.g.rotation.x=Math.max(-.3,Math.min(.3,(v.w||0)*.16*Math.min(1,(v.s||0)/6)));
        p.R.forEach((r,k)=>r.rotation.y=v.st==='dock'?k:t*45+k);if(p.cr)p.cr.visible=false;p.box.visible=!!v.load;
        if(v.load&&p.boxR!==v.r){p.boxR=v.r;p.box.material.color.set(teinte(v.r))}}
      for(;i<this.tvP.length;i++)this.tvP[i].g.visible=false;
      // les conteneurs portés par les élévateurs, pris au modèle du cargo et teintés comme les siens
      if(window.B3D&&B3D.sc&&B3D.sc.cargo&&typeof B3DM!=='undefined'){const C=this.ctE||(this.ctE=[]);let n=0;
        for(const b of S.b){if(b.k!=='tour'||!b.el)continue;b.el.forEach((e,i)=>{if(!e.c||e.o<.02)return;let q=C[n];
            if(!q){const s=B3DM.copie('cargo'),g=new T.Group(),k=s.getObjectByName('Conteneur');if(!k)return;g.add(k);q=C[n]={g,m:[],r:0};this.sc.add(g);k.traverse(o=>{if(o.isMesh&&/creme/i.test(o.material.name||'')){o.material=o.material.clone();q.m.push(o.material)}})}
            n++;const p=tPad(b,i);q.g.visible=true;q.g.position.set(p.x,p.y-EH+e.h,p.z);q.g.rotation.y=-p.yaw;if(q.r!==e.r){q.r=e.r;q.m.forEach(m=>m.color.set(teinte(e.r)).convertSRGBToLinear())}})}
        for(;n<C.length;n++)C[n].g.visible=false}
      // au-dessus de chaque tour : l'icône de sa ressource, cadre vert (offre) ou orange (demande)
      const tex=(r,m)=>{const k=r+m;return this.ticTx[k]||(this.ticTx[k]=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
        x.fillStyle='rgba(20,24,28,.85)';x.beginPath();x.roundRect?x.roundRect(6,6,116,116,22):x.rect(6,6,116,116);x.fill();x.lineWidth=8;x.strokeStyle=m==='offre'?'#5fdc8a':'#f2a431';x.stroke();iconRes(x,r,64,64,34);
        const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;return tx})())};
      const vus=new Set();for(const b of S.b){if(b.k!=='tour')continue;vus.add(b.id);let q=this.tic.get(b.id);
        if(!q){q=new T.Sprite(new T.SpriteMaterial({depthWrite:false,toneMapped:false}));q.scale.set(1.2,1.2,1);this.sc.add(q);this.tic.set(b.id,q)}
        q.visible=S.view==='3d'&&!!b.res;if(!q.visible)continue;const c=ctr(b);q.position.set(c.x,TPY+2.6+Math.sin(t*1.5+b.id)*.08,c.y);const k=b.res+b.mode;
        if(q.userData.k!==k){q.userData.k=k;q.material.map=tex(b.res,b.mode);q.material.needsUpdate=true}}
      for(const[id,q]of this.tic)if(!vus.has(id)){this.sc.remove(q);this.tic.delete(id)}}});

  // ---- le bourdonnement des drones en vol près de la caméra ----
  {let G=null;setInterval(()=>{if(typeof AC==='undefined'||!AC||typeof R3==='undefined'||!R3||!R3.cam||!S)return;
    if(!G){try{G=AC.createGain();G.gain.value=0;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=700;f.connect(G);G.connect(AC.destination);
      for(const[hz,ty]of[[176,'sawtooth'],[179.5,'triangle'],[352,'triangle']]){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=hz;g.gain.value=ty==='sawtooth'?.25:.5;o.connect(g).connect(f);o.start()}}catch(e){G=null;return}}
    const cm=R3.cam,on=!S.paused&&!muted&&S.view!=='p'&&!document.hidden;let w=0;
    if(on){for(const d of S.cd)if(d.st!=='dock'){const k=Math.max(0,1-Math.hypot(d.x-cm.tx,d.z-cm.tz)/55);w+=k}for(const v of S.tv||[])if(v.st==='aller'||v.st==='retour')w+=Math.max(0,1-Math.hypot(v.x-cm.tx,v.z-cm.tz)/55)}
    const zoom=Math.max(.1,Math.min(1,1.5-cm.dist/90));G.gain.setTargetAtTime(on?Math.min(.035,.012*Math.sqrt(w))*zoom:0,AC.currentTime,.5)},250)}

  window.AH_DRN={elv,quai,occupe,EH,hangarII,tourStep,tPad,TL,RONDE,H2};// pour les essais
}
