/* Orbital Corp : les règles du passage (26/12).
   Un seul pont, à plat, qui a besoin d'une case de tapis droite de chaque côté : ce sont ses rampes. Deux passages voisins, ou séparés
   d'une seule case, font un long pont. Le jeu choisit la voie qui monte ; il refuse seulement si aucune des deux n'a la place.
   Le dessin des rampes et la hauteur des marchandises sont dans sim.js (rampe, profil, surPente) et modeles3d.js (belts). */
const rangPose=p=>p.k==='cross'?2:isNode(p)?1:0;// ordre de pose d'un groupe : machines, tapis, puis passages (leurs rampes sont là)
const PASSAGE=(()=>{
  const REGLE='il faut une case de tapis droite de chaque côté du pont, sans rien qui arrive par le côté';
  const P={REGLE,libre:false},cle=(x,y)=>x+','+y;
  let X=null;// passages à venir du groupe qu'on est en train de poser : ils comptent comme voisins les uns des autres
  const libre=()=>P.libre||!!(S.fz&&S.fz.free);
  // la pièce d'une case : ce qui change (m), un passage à venir, un plan de chantier, puis ce qui est bâti
  const voir=(m,x,y)=>{const k=cle(x,y);if(m&&m.has(k))return m.get(k);if(X&&X.has(k))return X.get(k);const c=cell(x,y);return c?c.gh||c.b||null:null};
  const pousse=(q,x,y)=>{if(q&&!isNode(q)&&!q.P&&K[q.k]&&q.fw)q.P=ports(q);return feeds(q,x,y)};
  const enX=(m,p)=>{const[fw,fh]=p.fw?[p.fw,p.fh]:dims(p.k,p.d),q=p.fw?p:{...p,fw,fh};for(let j=0;j<fh;j++)for(let i=0;i<fw;i++)m.set(cle(p.x+i,p.y+j),q)};
  // la case d'avant (s = -1) ou d'après (s = 1) d'un pont de sens d : '' bonne, 'vide', 'non'
  function cote(m,x,y,d,s){const a=x+s*D[d][0],b=y+s*D[d][1],q=voir(m,a,b);if(!q)return'vide';if(q.k==='cross')return q.d===d?'':'non';if(q.k!=='belt'||q.d!==d)return'non';
    for(const n of[(d+1)%4,(d+3)%4])if(pousse(voir(m,a-D[n][0],b-D[n][1]),a,b)===n)return'non';return''}
  const bon=(c,m)=>!cote(m,c.x,c.y,c.d,-1)&&!cote(m,c.x,c.y,c.d,1);
  // les passages autour d'une empreinte
  function autour(x,y,fw,fh){const L=[];for(let j=-2;j<fh+2;j++)for(let i=-2;i<fw+2;i++){const c=cell(x+i,y+j);if(!c)continue;const q=c.gh&&c.gh.k==='cross'?c.gh:!c.gh&&c.b&&c.b.k==='cross'?c.b:null;if(q)L.push(q)}return L}
  // ce changement (liste de pièces) prive-t-il de sa rampe un passage qui allait bien ?
  P.gene=L=>{if(libre())return null;let m=null;for(const p of L){const[fw,fh]=p.fw?[p.fw,p.fh]:dims(p.k,p.d);
      // une machine agit aussi par ses sorties : une case de plus autour
      for(const c of autour(p.x,p.y,fw,fh)){if(!m){m=new Map();L.forEach(q=>enX(m,q))}if(m.has(cle(c.x,c.y)))continue;if(bon(c,null)&&!bon(c,m))return c}}return null};
  // qui passe au-dessus en (x, y) ? {d, du, plus : rampes à poser en même temps} ou {err}
  P.choix=(x,y,d,du,m)=>{let g=null;for(const[a,b]of[[d,du],[du,d]]){const plus=[];let ok=true;
      for(const s of[-1,1]){const r=cote(m,x,y,a,s);if(!r)continue;const ax=x+s*D[a][0],ay=y+s*D[a][1];if(r==='vide'&&!whyBase('belt',ax,ay,a))plus.push({k:'belt',x:ax,y:ay,d:a});else{ok=false;break}}
      if(!ok)continue;const L=[{k:'cross',x,y,d:a,du:b},...plus];
      if(plus.length){const n=new Map(m||[]);L.forEach(q=>enX(n,q));if(!bon(L[0],n))continue}// quelque chose pousse sur le côté de la rampe à poser
      if(!m&&P.gene(L)){g=1;continue}return{d:a,du:b,plus,inv:a!==d}}
    return{err:g?'c\'est la rampe d\'un autre passage':REGLE}};
  // tout un tracé : chaque tapis croisé reçoit un passage {x, y, d, du, inv}, ou manque dans la réponse
  P.trace=pts=>{const m=new Map(),C=[],R=new Map();pts.forEach(([x,y,d],i)=>{const ex=bAt(x,y);if(ex&&ex.k==='belt'&&crossHere(pts,i,ex)){const c={k:'cross',x,y,d,du:ex.d,fw:1,fh:1,n:0};C.push(c);m.set(cle(x,y),c)}else if(!ex||ex.k==='belt')m.set(cle(x,y),{k:'belt',x,y,d,fw:1,fh:1})});
    if(!C.length)return R;
    // un croisement va bien s'il a ses deux rampes et n'en prend aucune à un passage déjà là
    const va=c=>bon(c,m)&&!autour(c.x,c.y,1,1).some(q=>!m.has(cle(q.x,q.y))&&bon(q,null)&&!bon(q,m));
    for(let t=0;t<2*C.length+1;t++){let ch=false;for(const c of C){if(c.n>1||va(c))continue;c.n++;ch=true;if(c.n===1){const d=c.d;c.d=c.du;c.du=d;c.inv=true}else m.delete(cle(c.x,c.y))}if(!ch)break}
    for(const c of C)if(c.n<2)R.set(cle(c.x,c.y),c);return R};
  // poser un groupe dont on connaît d'avance les passages
  P.avec=(L,fn)=>{const X0=X;X=new Map(X||[]);for(const p of L)if(p.k==='cross')X.set(cle(p.x,p.y),{...p,fw:1,fh:1});return P.lot(()=>{try{return fn()}finally{X=X0}})};

  /* ---- quand une rampe s'en va, le pont s'en va et le tapis du dessous reste ---- */
  let prof=0,sus=new Set();
  P.lot=fn=>{prof++;try{return fn()}finally{if(!--prof)verifier()}};
  function verifier(){if(!sus.size)return;prof++;let n=0;try{while(sus.size){const L=[...sus];sus.clear();for(const c of L)if(!libre()&&voir(null,c.x,c.y)===c&&!bon(c,null)){P.retirer(c);n++}}}finally{prof--}
    if(n)toast(n>1?n+' passages retirés avec leurs rampes : les tapis du dessous restent en place.':'Passage retiré avec sa rampe : le tapis du dessous reste en place.')}
  P.retirer=c=>{if(c.gh){ghostCancel(c);return}const q=crossSubs(c)[1],it=q.item,p=q.p;P.lot(()=>{removeB(c,true);if(S.b.includes(c))return;const l=P.libre;P.libre=true;let b;try{b=placeRaw('belt',c.x,c.y,c.du,true,true)}finally{P.libre=l}
      if(!b)return;b.mk=c.mk||1;if(it){b.item=it;b.p=p;b.from=c.du}const pr=BMKC[b.mk];if(Object.entries(pr).every(([r,n])=>(S.st[r]||0)>=n))for(const[r,n]of Object.entries(pr))S.st[r]-=n})};
  const note=b=>{if(b&&!libre())for(const c of autour(b.x,b.y,b.fw,b.fh))if(c!==b&&bon(c,null))sus.add(c)};
  removeB=(f=>function(b,q){return P.lot(()=>{if(b&&S.b.includes(b))note(b);return f(b,q)})})(removeB);
  ghostCancel=(f=>function(g){return P.lot(()=>{note(g);return f(g)})})(ghostCancel);
  ghostDone=(f=>function(g){return P.lot(()=>f(g))})(ghostDone);

  /* ---- la règle à la pose ---- */
  const whyBase=why;
  why=function(k,x,y,d){const w=whyBase(k,x,y,d);if(w||k==='rm'||!K[k]||libre())return w;
    if(k==='cross'){const n=X&&X.get(cle(x,y));if(n&&bon(n,null))return null;const ex=bAt(x,y),b=ex?ex.d:n?n.du:(d+1)%4;return P.choix(x,y,d%2===b%2?(b+1)%4:d,b).err||null}
    return P.gene([{k,x,y,d}])?'c\'est la place d\'une rampe de passage':null};
  place=(f=>function(k,x,y,d,free,quiet,du){return P.lot(()=>{if(free||libre())return f(k,x,y,d,free,quiet,du);const c=cell(x,y);
    if(k==='belt'&&c&&c.gh&&c.gh.k==='belt'&&c.gh.d!==d&&P.gene([{k,x,y,d}]))return null;
    if(k!=='cross')return f(k,x,y,d,free,quiet,du);
    if(whyBase(k,x,y,d))return null;const n=nodeDir(k,x,y,d,du),a=n.d,b=du===undefined||du%2===a%2?n.du===undefined?(a+1)%4:n.du:du,v=X&&X.get(cle(x,y));
    let ch=v&&v.d===a&&v.du===b&&bon(v,null)?{d:a,du:b,plus:[]}:P.choix(x,y,a,b);
    if(ch.err){if(!quiet){toast('Passage impossible : '+ch.err+'.','warn');sfx('non')}return null}
    const o=f(k,x,y,ch.d,free,quiet,ch.du);if(!o)return null;for(const r of ch.plus)place('belt',r.x,r.y,r.d,false,true);sus.add(o);return o})})(place);
  // R sur un pont : l'autre voie passe au-dessus ; une rampe ne se tourne pas
  rotateSel=(f=>function(dir){const b=S.sel;if(b&&b.k==='cross'){const m=new Map([[cle(b.x,b.y),{...b,d:b.du,du:b.d}]]);
      if(!bon(m.get(cle(b.x,b.y)),m)||autour(b.x,b.y,1,1).some(c=>c!==b&&bon(c,null)&&!bon(c,m))){toast('L\'autre tapis n\'a pas la place de monter : '+REGLE+'.','warn');sfx('non');return}
      const[o,u]=crossSubs(b),d=b.d;b.d=b.du;b.du=d;const[o2,u2]=crossSubs(b);o2.item=u.item;o2.p=u.p;u2.item=o.item;u2.p=o.p;if(R3&&R3.refaire)R3.refaire(b);S.ver++;sfx('pose');return}
    if(b&&b.k==='belt'&&autour(b.x,b.y,1,1).some(c=>bon(c,null)&&Math.abs(c.x-b.x)+Math.abs(c.y-b.y)===1&&c.d===b.d)){toast('C\'est la rampe d\'un passage : elle reste droite.','warn');sfx('non');return}
    return P.lot(()=>f(dir))})(rotateSel);

  /* ---- la fiche, et les parties d'avant la règle ---- */
  const etat=b=>bon(b,null)?'':'<div class="st bad">À refaire : '+REGLE+'</div><div class="tip">Ce passage date d\'avant la règle : il marche, mais son pont n\'a pas ses rampes. Démolis-le et retrace le tapis avec une case droite de chaque côté.</div>';
  RINSP.cross=(b,L)=>{const[o,u]=crossSubs(b);return L('Sur le pont',o.item?rn(o.item):'rien')+L('Dessous',u.item?rn(u.item):'rien')+etat(b)+(bon(b,null)?'<div class="tip">R échange les deux voies : l\'autre tapis passe au-dessus.</div>':'')};
  P.info=b=>{const r=rampe(b);return r?'<div class="tip">'+(r==='h'?'Relie deux ponts':'Rampe d\'un passage')+' : elle reste droite, et rien ne peut y arriver par le côté. La démolir retire le pont, le tapis du dessous reste.</div>':''};
  // reprise d'une partie : un passage sans place pour ses rampes est retourné si l'autre voie l'a ; sinon il reste, signalé
  P.reprise=()=>{let n=0;for(const b of S.b){if(b.k!=='cross'||bon(b,null))continue;const v={...b,d:b.du,du:b.d},m=new Map([[cle(b.x,b.y),v]]);if(bon(v,m)&&!autour(b.x,b.y,1,1).some(c=>c!==b&&bon(c,null)&&!bon(c,m))){b.d=v.d;b.du=v.du}else n++}
    if(n)setTimeout(()=>toast(n+' passage'+(n>1?'s':'')+' d\'avant sans place pour les rampes : '+(n>1?'ils marchent':'il marche')+' toujours, la fiche dit comment '+(n>1?'les':'le')+' refaire.','warn'),2500);return n};
  P.bon=b=>bon(b,null);return P})();
