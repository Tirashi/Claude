/* ======================================================================
   port.js (Orbital Corp, lot 3 du 19/12) : le port et ses contrats, d'après le concept v3 du 18/12.
   - Le terminal du port (14 × 10 depuis le 24/12, quatre trappes côté terre) va de la plage au bord de l'eau ;
     le navire s'amarre au quai par l'arrière. Modèles port et navire (nb6.py), animés à la fin de modeles3d.js.
   - Trois contrats au choix, chacun d'un client à spécialité (compagnie minière, bâtisseur de tours, chantier naval,
     firme d'électronique). On en accepte un : le terminal ne prend que ses pièces. Livré, le navire part, puis revient
     avec la récompense : une recette alternative au choix parmi deux, propre à ce client. Elle « déplace le goulot »
     (ni meilleure ni pire en tout) et s'ajoute aux recettes de l'assembleuse I ou II.
   - Les commandes grossissent avec les phases livrées (S.orb) ; un client sans recette à offrir ne revient plus
     (d'autres clients et recettes viendront avec les paliers 3 à 6).
   Chargé après palier2.js, avant ui.js.
   ====================================================================== */
const PORTK={w:14,h:10,part:20,loin:25,retour:20};// taille du terminal ; durées du voyage (s)
const CLIENTS=[
  {id:'mine',nom:'Compagnie minière',sp:'Économiser le minerai',col:'#c98a4a',veut:[['lingot',0,1.6],['plaque',0,1],['lcuivre',1,1.2],['fil',1,1.6]],alt:['plaqriv','filetire']},
  {id:'tours',nom:'Bâtisseur de tours',sp:'Béton et fondations',col:'#b9b3a4',veut:[['beton',0,1.4],['plaque',0,1],['verre',1,1]],alt:['betarm','betpro']},
  {id:'naval',nom:'Chantier naval',sp:'Moteurs et coques',col:'#4f8fd0',veut:[['plaque',0,1],['engrenage',0,.8],['moteur',1,.35],['batterie',1,.35]],alt:['platlam','motengr']},
  {id:'elec',nom:'Firme d\'électronique',sp:'Variantes des circuits',col:'#3fae6a',min:1,veut:[['fil',1,1.6],['circuit',1,.6],['aimant',1,.6]],alt:['circverre','aimfrit']}];
const CLK={};for(const c of CLIENTS)CLK[c.id]=c;
// les recettes alternatives : m = assembleuse I (une entrée) ou II (deux)
const ALTS={
  plaqriv:{nom:'Plaque rivetée',m:'asm',inp:{lingot:2,beton:1},out:'plaque',n:3,cad:15,plus:'moins de fer par plaque',moins:'prend du béton'},
  filetire:{nom:'Fil étiré',m:'asm1',inp:{lcuivre:1},out:'fil',n:3,cad:20,plus:'3 fils par lingot au lieu de 2',moins:'plus lent (20 / min au lieu de 30)'},
  betarm:{nom:'Béton armé',m:'asm',inp:{calcaire:2,lingot:1},out:'beton',n:4,cad:20,plus:'deux fois plus de béton par calcaire',moins:'prend du fer'},
  betpro:{nom:'Béton prompt',m:'asm',inp:{calcaire:1,silice:1},out:'beton',n:2,cad:20,plus:'sans fer, quatre fois plus de béton par calcaire',moins:'prend du sable siliceux'},
  platlam:{nom:'Plaque laminée',m:'asm1',inp:{lingot:2},out:'plaque',n:1,cad:15,plus:'plus rapide (15 / min au lieu de 10)',moins:'2 lingots par plaque au lieu de 1,5'},
  motengr:{nom:'Moteur à engrenages',m:'asm',inp:{engrenage:3,fil:2},out:'moteur',n:1,cad:5,plus:'sans aimant',moins:'plus d\'engrenages et du fil'},
  circverre:{nom:'Circuit sur verre',m:'asm',inp:{verre:1,fil:2},out:'circuit',n:1,cad:10,plus:'sans plaque, un fil de moins',moins:'il faut du verre'},
  aimfrit:{nom:'Aimant fritté',m:'asm1',inp:{lingot:3},out:'aimant',n:1,cad:5,plus:'sans cuivre',moins:'lent (5 / min) et gourmand en fer'}};
const altEq=A=>Object.entries(A.inp).map(([r,n])=>n+' '+(RC[r]||r).toLowerCase()).join(' + ')+' → '+A.n+' '+(RC[A.out]||A.out).toLowerCase();
const altClient=id=>CLIENTS.find(c=>c.alt.includes(id));
const altOk=id=>!!(S&&S.tech&&S.tech['alt_'+id]);
// une commande d'un client : deux de ses pièces (celles des paliers ouverts), en quantités qui grandissent avec les phases
function tirer(excl){const o=S.orb||0,L=CLIENTS.filter(c=>(c.min||0)<=o&&c.alt.some(a=>!altOk(a))&&!excl.includes(c.id));if(!L.length)return null;
  const c=L[Math.floor(Math.random()*L.length)],P=c.veut.filter(v=>v[1]<=o).sort(()=>Math.random()-.5).slice(0,2),base=150*(1+.6*o),need={};
  for(const[r,,k]of P)need[r]=Math.max(20,Math.round(base*k/10)*10);return{c:c.id,need}}
const portB=()=>S.b.find(b=>b.k==='port');
const ctrFrac=C=>{if(!C)return 0;let a=0,n=0;for(const[r,q]of Object.entries(C.need)){n+=q;a+=Math.min(q,S.port.have[r]||0)}return n?a/n:0};
function portItem(){const P=S.port;if(!P)return null;const C=P.act>=0&&P.off[P.act];
  if(P.nav!=='quai')return['port',P.nav==='retour'?'retour':'en mer','',P.nav==='retour'?'Le navire revient avec ta récompense':'Le navire est en mer'];
  if(C)return['port',Math.round(ctrFrac(C)*100)+' %','','Contrat en cours : '+CLK[C.c].nom+', '+Math.round(ctrFrac(C)*100)+' % livré (clic : aller au port)'];
  const n=P.off.filter(Boolean).length;return['port',n?n+' offre'+(n>1?'s':''):'—',n?'warn':'',n?'Le port : '+n+' contrat'+(n>1?'s':'')+' à choisir (clic : aller au port)':'Le port : plus de client pour l\'instant']}

if(window.FUSEE){
  // ---- le terminal ----
  K.port={nom:'Terminal du port',court:'Port',w:PORTK.w,h:PORTK.h,cost:{},in:[[3,2],[3,5],[3,8],[3,11]],
    desc:'Le navire des clients s\'amarre à la cale. Accepte un contrat dans cette fiche : le terminal ne prend, par ses quatre trappes côté terre, que les pièces de la commande. Livré, le navire part et revient avec une recette alternative au choix.'};
  LBL.port='PORT';ICON.port='<path d="M12 3v14M8 7h8"/><circle cx="12" cy="4" r="1.5"/><path d="M4 13c0 4 3.5 7 8 7s8-3 8-7"/><path d="M2 13h4M18 13h4"/>';
  // le terminal et l'état des contrats (aussi pour une partie sauvegardée avant le lot 3)
  function assurerPort(){if(!portB()){const x0=Math.round((QX0+QX1)/2-PORTK.w/2),y0=QZ-10;
      for(let j=-1;j<=PORTK.h;j++)for(let i=-1;i<=PORTK.w;i++){const c=cell(x0+i,y0+j);if(c&&!c.b&&c.t!=='mer'&&c.t!=='quai')c.t='herbe'}
      for(let j=0;j<PORTK.h;j++)for(let i=0;i<PORTK.w;i++){const c=cell(x0+i,y0+j);if(c&&!c.b)c.t='herbe'}
      const w=why('port',x0,y0,0);if(w)console.warn('port :',w);mkB('port',x0,y0,0);S.mapv++;S.ver++}
    if(!S.port){S.port={off:[],act:-1,have:{},nav:'quai',t:0,gagne:[],fini:0};for(let i=0;i<3;i++)S.port.off.push(tirer(S.port.off.filter(Boolean).map(o=>o.c)))}}
  // une partie d'avant le 24/12 : le terminal n'avait que 4 cases de profondeur. Ce qui est bâti entre lui et le quai est
  // retiré de la sauvegarde P avant la reprise, remboursé avec son contenu ; le terminal passe en premier. Rend le nombre de bâtiments retirés
  function liberer(P){const q=P.b.find(b=>b[0]==='port');if(!q)return 0;const[,X,Y]=q;let n=0;
    const rend=(k,x,y,d,xt,plein)=>{if(!K[k]||k==='port')return false;const[w,h]=xt&&xt.fw?[xt.fw,xt.fh]:dims(k,d);if(x+w<=X||x>=X+PORTK.w||y+h<=Y||y>=Y+PORTK.h)return false;
      const ct=k==='belt'&&xt&&xt.mk>1?BMKC[xt.mk]:K[k].cost||{};for(const[r,m]of Object.entries(ct))P.st[r]=(P.st[r]||0)+m;
      if(plein){if(k==='stock'&&plein[6]&&plein[7])P.st[plein[6]]=(P.st[plein[6]]||0)+plein[7];for(const[r,m]of Object.entries(plein[8]||{}))if(r in P.st&&m>0)P.st[r]+=m}
      return true};
    P.b=[q,...P.b.filter(b=>{if(b===q)return false;const o=rend(b[0],b[1],b[2],b[3],b[13],b);if(o)n++;return!o})];P.gh=(P.gh||[]).filter(g=>!rend(g[0],g[1],g[2],g[3],g[6]));return n}
  window.AH_PORT={get P(){return S.port},portB,assurerPort,liberer,ALTS,CLIENTS};// pour les essais
  newGame=(f=>function(){f();S.port=null;for(const id in ALTS)S.tech['alt_'+id]=false;assurerPort()})(newGame);

  // ---- les recettes alternatives rejoignent les assembleuses (cachées tant qu'on ne les a pas gagnées) ----
  for(const[id,A]of Object.entries(ALTS)){const R={nom:A.nom,inp:A.inp,out:A.out,n:A.n,cad:A.cad,tech:'alt_'+id,alt:1,txt:altEq(A)};if(A.m==='asm1')R1[id]=R;else RASM[id]=R}
  const sansAlts=(T,f)=>{const mis={};for(const k in T)if(T[k].alt&&!S.tech[T[k].tech]){mis[k]=T[k];delete T[k]}try{return f()}finally{Object.assign(T,mis)}};
  recChooser=(f=>function(b){return sansAlts(R1,()=>f(b))})(recChooser);
  {const r2=window.recChooser2;if(r2)window.recChooser2=b=>sansAlts(RASM,()=>r2(b))}
  refugeRecs=(f=>function(RECS,SUPPLY,RECETTE){f(RECS,SUPPLY,RECETTE);
    for(const[id,A]of Object.entries(ALTS))if(!RECS.some(x=>x.tech==='alt_'+id))RECS.push({r:A.out,by:A.m,inp:A.inp,n:A.n,rate:A.cad,tech:'alt_'+id})})(refugeRecs);
  setTimeout(()=>{if(typeof PACKOF!=='undefined')for(const id in ALTS)PACKOF['alt_'+id]='un contrat du port ('+altClient(id).nom.toLowerCase()+')'},0);

  // ---- le terminal ne prend que les pièces du contrat accepté ----
  accept=(f=>function(t,it,m){if(t.k!=='port')return f(t,it,m);const P=S.port;if(!P||P.nav!=='quai'||P.act<0)return false;const C=P.off[P.act];
    if(!C||!C.need[it]||(P.have[it]||0)>=C.need[it])return false;P.have[it]=(P.have[it]||0)+1;if(t.ra)cnt(t.ra,it);return true})(accept);

  // ---- le voyage du navire ----
  function portStep(dt){if(!S.port||!portB())assurerPort();const P=S.port;P.t+=dt;
    if(P.nav==='quai'){const C=P.act>=0&&P.off[P.act];
      if(C&&!P.choix&&Object.entries(C.need).every(([r,q])=>(P.have[r]||0)>=q)){P.nav='part';P.t=0;toast(CLK[C.c].nom+' : commande livrée ! Le navire appareille, il reviendra avec ta récompense.','ok');sfx('plan')}
      if(P.t>2){P.t=0;for(let i=0;i<3;i++)if(!P.off[i]&&i!==P.act){P.off[i]=tirer(P.off.filter(Boolean).map(o=>o.c));if(P.off[i]){toast('Le port : un nouveau client propose un contrat ('+CLK[P.off[i].c].nom.toLowerCase()+').','ok')}}}}
    else if(P.nav==='part'&&P.t>=PORTK.part){P.nav='loin';P.t=0}
    else if(P.nav==='loin'&&P.t>=PORTK.loin){P.nav='retour';P.t=0}
    else if(P.nav==='retour'&&P.t>=PORTK.retour){P.nav='quai';P.t=0;P.choix=true}
    if(P.choix&&!S.modal)recompense()}
  step=(f=>function(dt){f(dt);if(!S.over)portStep(dt)})(step);

  // ---- la récompense : une recette au choix ----
  function recompense(){const P=S.port,C=P.off[P.act];if(!C){P.choix=false;return}const c=CLK[C.c],L=c.alt.filter(a=>!altOk(a));
    if(!L.length){finContrat(null);return}
    S.modal='port';S.paused=true;
    modal(`<h2>${c.nom} : contrat livré</h2><p>Le navire est de retour. Pour te remercier, le client t'offre <b>une recette alternative</b>. Choisis celle que tu gardes : elle s'ajoute aux recettes de l'assembleuse, l'autre reste chez lui.</p>
      <div class="altc">${L.map(id=>{const A=ALTS[id];return`<button data-alt="${id}"><b>${A.nom}</b><span class="eq">${Object.entries(A.inp).map(([r,n])=>n+icoHTML(r)).join(' + ')} → ${A.n}${icoHTML(A.out)}</span>
        <small>${A.m==='asm1'?'Assembleuse I':'Assembleuse II'} · ${A.cad} / min</small><span class="pl">+ ${A.plus}</span><span class="mo">− ${A.moins}</span></button>`}).join('')}</div>`);
    fillIcons($('#mbox'))}
  function finContrat(id){const P=S.port,C=P.off[P.act];if(id){S.tech['alt_'+id]=true;P.gagne.push(id);toast('Nouvelle recette : '+ALTS[id].nom+' ('+(ALTS[id].m==='asm1'?'assembleuse I':'assembleuse II')+'). Choisis-la dans la fiche d\'une assembleuse.','ok');sfx('ding')}
    P.fini++;P.choix=false;P.have={};const a=P.act;P.act=-1;P.off[a]=null;P.off[a]=tirer(P.off.filter(Boolean).map(o=>o.c));
    S.ver++;try{buildTools();updTools()}catch(e){}}
  addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-alt]');if(!t||S.modal!=='port')return;closeModal();S.paused=false;finContrat(t.dataset.alt)});
  {const st=document.createElement('style');st.textContent=`
#mbox .altc{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
#mbox .altc button{display:flex;flex-direction:column;gap:4px;text-align:left;padding:10px 12px;border-radius:8px;border:1px solid var(--ln);background:rgba(255,255,255,.04);color:inherit;font:inherit;cursor:pointer}
#mbox .altc button:hover{border-color:#f2b431;background:rgba(242,180,49,.1)}#mbox .altc b{font-size:15px}#mbox .altc .eq{display:flex;align-items:center;gap:3px;font-size:13px}
#mbox .altc canvas,#insp .ctr canvas{width:18px;height:18px;vertical-align:middle}#mbox .altc small{color:var(--mu)}#mbox .altc .pl{color:#8fdc9a;font-size:12.5px}#mbox .altc .mo{color:#ffb38a;font-size:12.5px}
#insp .ctr{border:1px solid var(--ln);border-radius:7px;padding:7px 9px;margin:7px 0;background:rgba(255,255,255,.03)}
#insp .ctr .cl{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}#insp .ctr .nd{display:flex;gap:10px;flex-wrap:wrap;margin:4px 0;font-variant-numeric:tabular-nums}
#insp .ctr .rw{font-size:12px;color:var(--mu)}#insp .ctr button{margin-top:5px;padding:4px 10px}#insp .ctr .pb{height:5px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:5px}#insp .ctr .pb i{display:block;height:100%;border-radius:3px;background:#f2b431}`;document.head.appendChild(st)}

  // ---- la fiche du terminal : les contrats ----
  RINSP.port=(b,L)=>{const P=S.port;if(!P)return'';let h='';
    if(P.nav!=='quai'){const T={part:PORTK.part+PORTK.loin+PORTK.retour,loin:PORTK.loin+PORTK.retour,retour:PORTK.retour}[P.nav]-P.t;
      return h+`<div class="st">${P.nav==='retour'?'Le navire revient avec ta récompense':'Le navire est en mer'} · ${Math.max(0,Math.ceil(T))} s</div>`}
    const C=P.act>=0&&P.off[P.act];
    if(C){const c=CLK[C.c];return h+`<div class="ctr"><span class="cl" style="color:${c.col}">${c.nom}</span><div class="nd">${Object.entries(C.need).map(([r,q])=>`<span>${icoHTML(r)} ${Math.min(q,Math.floor(P.have[r]||0))} / ${q}</span>`).join('')}</div>
      <div class="pb"><i style="width:${ctrFrac(C)*100}%"></i></div><div class="rw">Récompense au choix : ${c.alt.filter(a=>!altOk(a)).map(a=>ALTS[a].nom).join(' ou ')}</div><button data-ctrx="1">Abandonner ce contrat</button></div>
      <div class="tip">Amène les pièces par tapis jusqu'aux trappes côté terre. Le terminal refuse tout le reste : un séparateur en amont envoie le surplus ailleurs.</div>`}
    const O=P.off.map((C,i)=>{if(!C)return'';const c=CLK[C.c];return`<div class="ctr"><span class="cl" style="color:${c.col}">${c.nom}</span> <small>${c.sp.toLowerCase()}</small>
      <div class="nd">${Object.entries(C.need).map(([r,q])=>`<span>${icoHTML(r)} ${q}</span>`).join('')}</div><div class="rw">Récompense au choix : ${c.alt.filter(a=>!altOk(a)).map(a=>ALTS[a].nom).join(' ou ')}</div><button data-ctr="${i}">Accepter</button></div>`}).join('');
    return h+(O||'<div class="st">Plus de client pour l\'instant : d\'autres viendront avec les phases de l\'ascenseur.</div>')+(P.gagne.length?L('Recettes gagnées',P.gagne.map(a=>ALTS[a].nom).join(', ')):'')};
  addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('[data-ctr],[data-ctrx]');if(!t||!S.port)return;const P=S.port;
    if(t.dataset.ctrx){if(P.act>=0){toast('Contrat abandonné : les pièces déjà livrées sont perdues.','warn');P.act=-1;P.have={}}}
    else if(P.act<0&&P.nav==='quai'){const i=+t.dataset.ctr;if(!P.off[i])return;P.act=i;P.have={};toast('Contrat accepté : '+CLK[P.off[i].c].nom+'. Le terminal attend ses pièces.','ok')}
    sfx('pose');S.ver++});
  // le bandeau : clic sur le port → la caméra y va et sa fiche s'ouvre
  addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#bnSt [data-k="port"]');if(!t)return;const b=portB();if(!b)return;const c=ctr(b),C=R3.cam;
    C.tx=c.x;C.tz=c.y+4;C.dist=Math.max(34,Math.min(C.dist,60));S.sel=b;S.view='3d'});

  // ---- 3D : terminal, portique, conteneurs et navire (modèle écrit en code) ----
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    models(Mo,H){if(base.models)base.models(Mo,H);const{T,mat,box,cyl,slab,glow,beam}=H;
      const conc=mat('#a7a59d',{roughness:.95}),dark=mat('#2a2e33',{roughness:.6}),jaune=mat('#e2ad2b',{roughness:.5,metalness:.2}),blanc=mat('#eef0ee',{roughness:.45}),
        coque=mat('#2f4a66',{roughness:.5,metalness:.2}),rouge=mat('#a8382c',{roughness:.6}),pont=mat('#6d7378',{roughness:.8}),vitre=mat('#7fd3ff',{roughness:.15,emissive:'#3aa6e8',emissiveIntensity:.6});
      const COLS=['#b23a2b','#2f6ea6','#e2ad2b','#4f7f63','#d8682a','#8a8f96'].map(c=>mat(c,{roughness:.6}));
      Mo.port=(g0,b)=>{/* secours si les modèles Blender manquent */const B=.16,W=PORTK.w,Hh=4,g=new T.Group();g0.add(g);slab(g,W,PORTK.h,conc);g.position.z=-3;g.children.forEach(o=>o.position.z+=3);
        // hangar du terminal et quai de chargement
        box(5,2.6,3,-W/2+3.2,B,-.2,blanc,g);box(5.1,.18,3.1,-W/2+3.2,B+2.6,-.2,dark,g);box(1.6,1.8,.06,-W/2+3.2,B,1.33,dark,g);
        for(let i=0;i<4;i++)box(.9,.25,.5,-W/2+2.5+i*3,B,-Hh/2+.3,jaune,g);// les quatre trappes
        // portique jaune qui enjambe le quai
        const gx=2.6;for(const s of[-1,1]){box(.35,6,.35,gx+s*2.4,B,-1.2,jaune,g);box(.35,6,.35,gx+s*2.4,B,1.2,jaune,g)}box(5.2,.6,2.8,gx,B+6,0,jaune,g);
        const bras=box(1,.5,14,gx,B+6.2,5,jaune,g);const chariot=new T.Group();g.add(chariot);box(1.2,.7,1.2,0,0,0,dark,chariot);chariot.position.set(gx,B+5.6,1);
        // conteneurs empilés sur le quai : ils suivent la livraison
        const pile=[];for(let i=0;i<8;i++){const c=box(2,.9,.95,-1.6+Math.floor(i/4)*2.2,B+(i%2)*.92,.4+(Math.floor(i/2)%2)*1,COLS[i%6],g);pile.push(c)}
        cyl(.07,4.5,W/2-.5,B,-Hh/2+.4,dark,g,6);glow(g,W/2-.5,B+4.6,-Hh/2+.4,.7,0xfff1c0);
        // le navire : poupe à la cale, proue vers le large ; il part au sud et revient
        const nav=new T.Group();g.add(nav);const L=24,Bn=6.4,z0=8.9;
        box(Bn,2.2,L-3,0,-1.2,0,coque,nav);const pr=new T.Mesh(new T.CylinderGeometry(Bn/2,Bn/2,2.2,3,1),coque);pr.rotation.y=Math.PI/2;pr.scale.set(1,1,1.2);pr.position.set(0,-.1,L/2-1.5+.6);nav.add(pr);
        box(Bn+.05,.5,L-3,0,-1.25,0,rouge,nav);box(Bn-.4,.12,L-3.4,0,1,0,pont,nav);
        box(Bn-.6,2.8,3.4,0,1.1,-L/2+3.4,blanc,nav);box(Bn-.4,.9,3.6,0,3.9,-L/2+3.4,blanc,nav);box(Bn-.2,.5,.08,0,4.15,-L/2+5.25,vitre,nav);
        cyl(.55,1.6,0,4.8,-L/2+2.4,rouge,nav,12);beam([0,4.8,-L/2+4.2],[0,7.6,-L/2+4.2],.06,blanc,nav,6);
        const trappe=mat('#3d6b5a',{roughness:.7});for(let r=0;r<4;r++){box(Bn-1.2,.22,2.7,0,1.17,-3.6+r*3,trappe,nav);box(Bn-1,.08,.12,0,1.3,-3.6+r*3,dark,nav)}
        const cargo=[];for(let i=0;i<12;i++){const c=box(1.8,.95,2.5,(i%3-1)*1.95,1.76,-3.6+Math.floor(i/3)*3,COLS[(i*5)%6],nav);cargo.push(c)}
        box(Bn-.4,.9,.3,0,1.5,L/2-3.6,blanc,nav);beam([0,1.2,L/2-4],[0,5.2,L/2-4],.07,dark,nav,6)
        const feux=[glow(nav,0,7.8,-L/2+4.2,.9,0xffffff),glow(nav,Bn/2,3,-L/2+5,.6,0x30ff60),glow(nav,-Bn/2,3,-L/2+5,.6,0xff3020)];
        nav.position.set(0,0,z0+L/2);
        return{anim(dt,t){const P=S.port;if(!P)return;const C=P.act>=0&&P.off[P.act],f=P.nav!=='quai'?1:C?ctrFrac(C):0;
          pile.forEach((c,i)=>c.visible=P.nav==='quai'&&C&&f>i/8);cargo.forEach((c,i)=>c.visible=P.nav!=='quai'||f>i/12);
          let dz=0,vis=true;if(P.nav==='part')dz=Math.pow(Math.min(1,P.t/PORTK.part),2)*160;else if(P.nav==='loin')vis=false;else if(P.nav==='retour')dz=Math.pow(1-Math.min(1,P.t/PORTK.retour),2)*160;
          nav.visible=vis;nav.position.z=z0+L/2+dz;nav.position.y=Math.sin(t*.7)*.08;nav.rotation.z=Math.sin(t*.5)*.012;
          chariot.position.z=C&&P.nav==='quai'?1+6*(.5+.5*Math.sin(t*.6)):1;feux.forEach(l=>{if(l&&l.material)l.material.opacity=.6+.4*Math.sin(t*3)})}}};
      // les modèles Blender dès qu'ils sont chargés (24/12)
      const code=Mo.port;Mo.port=(g,b)=>window.B3D&&B3D.on&&B3D.sc&&B3D.sc.port&&B3D.sc.navire&&!b.vueCode?B3DM.batiment('port',g,b,H):code(g,b)}});
}
