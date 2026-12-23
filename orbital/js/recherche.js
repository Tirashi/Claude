/* ======================================================================
   recherche.js (lot D2, 17/12) : la recherche à paquets, façon Dyson Sphere Program.
   - Deux paquets de recherche fabriqués par l'usine : I (assembleuse I : 2 lingots de fer → 1 paquet, 15 / min) et
     II (assembleuse II réglée sur le paquet : 1 plaque + 2 béton → 1 paquet, 10 / min). Le III (terres rares de l'île
     du large) viendra plus tard.
   - Le laboratoire (4 × 4, une trappe d'entrée) reçoit les paquets par tapis et fait avancer la recherche en cours :
     10 paquets / min par étage. On l'EMPILE : poser un laboratoire sur un autre ajoute un étage (3 au plus au départ,
     5 puis 8 avec la recherche) ; un seul tapis nourrit toute la pile.
   - L'arbre : une portion s'ouvre à chaque lancement (satellite d'observation, d'alerte, de frappe). On choisit une
     recherche, les suivantes vont dans la file. Clic sur « Recherche » dans le bandeau noir.
   Chargé après chasse.js (gisements.js pour la maquette 17), avant ui.js.
   ====================================================================== */
const RCH={par:10,cap:12,max0:3};// paquets par minute et par étage ; réserve par sorte et par étage ; étages au départ
const PAQ={paquet1:{nom:'Paquet de recherche I',court:'Paquet I',col:'#d64a3a',col2:'#ffb3a8'},paquet2:{nom:'Paquet de recherche II',court:'Paquet II',col:'#2f74d0',col2:'#a9cdff'}};
const RASM={moteur:{nom:'Moteur',inp:{plaque:1,fil:4},out:'moteur',n:1,cad:5},
  paquet2:{nom:'Paquet de recherche II',inp:{plaque:1,beton:2},out:'paquet2',n:1,cad:10,tech:'asm2'}};
const BASE0={drn:null,rng:null,can:null,sil:null};
const PORTIONS=['Dès le départ','Après les fondations','Après l\'ancrage','Après la tour d\'ancrage'];
const TECHS=[
  {id:'cuivre',por:0,nom:'Le cuivre',cost:{paquet1:20},don:'Foreuse sur le cuivre, fonderie du cuivre, fil de cuivre, pylône haute tension',fait(){S.tech.cuivre=true}},
  {id:'drones1',por:0,nom:'Drones rapides',cost:{paquet1:30},don:'Les drones de construction volent 30 % plus vite',fait(){DRN.v=BASE0.drn*1.3}},
  {id:'asm2',por:0,nom:'Assembleuse II',req:['cuivre'],cost:{paquet1:40},don:'L\'assembleuse II : moteurs, et le paquet de recherche II',fait(){S.tech.asm2=true}},
  {id:'labo5',por:0,nom:'Laboratoires à 5 étages',req:['asm2'],cost:{paquet1:40,paquet2:10},don:'Une pile de laboratoires monte jusqu\'à 5 étages (3 au départ)',fait(){S.labMax=Math.max(S.labMax,5)}},
  {id:'portee',por:1,nom:'Hangars à longue portée',cost:{paquet1:40,paquet2:20},don:'Rayon d\'action des hangars +25 %',fait(){DRN.range=Math.round(BASE0.rng*1.25)}},
  {id:'profil',por:1,nom:'Éoliennes profilées',cost:{paquet1:30,paquet2:30},don:'Le sillage ne vole plus que 10 % par éolienne voisine (20 % avant)',fait(){WIND.sillage=BASE0.sil/2}},
  {id:'labo8',por:1,nom:'Laboratoires à 8 étages',req:['labo5'],cost:{paquet1:80,paquet2:40},don:'Une pile monte jusqu\'à 8 étages',fait(){S.labMax=Math.max(S.labMax,8)}},
  {id:'bois',por:2,nom:'Centrale à bois',avenir:1,cost:{paquet1:60,paquet2:40},don:'Brûle le bois des exploitations forestières'},
  {id:'conduites',por:2,nom:'Pompe et conduites',avenir:1,cost:{paquet1:60,paquet2:60},don:'Pomper l\'eau et la conduire, prêt pour la pétrochimie'},
  {id:'vapeur',por:2,nom:'Centrale à charbon à vapeur',avenir:1,req:['conduites'],cost:{paquet1:80,paquet2:80},don:'Charbon et eau : bien plus de courant'},
  {id:'tapis2',por:2,nom:'Tapis Mark II',avenir:1,cost:{paquet1:80,paquet2:60},don:'180 objets / min'},
  {id:'solaire',por:3,nom:'Champs solaires',avenir:1,cost:{paquet1:100,paquet2:100},don:'Des panneaux posés en glissant une zone'},
  {id:'paquet3',por:3,nom:'Paquet de recherche III',avenir:1,cost:{paquet1:120,paquet2:120},don:'Les terres rares de l\'île du large'}];
const TK={};for(const t of TECHS)TK[t.id]=t;
// une recherche est ouverte si sa portion l'est, ses prérequis faits, et qu'elle existe déjà dans la maquette
const rDispo=t=>!!S.rch&&!S.rch.done[t.id]&&!t.avenir&&(S.orb||0)>=t.por&&(t.req||[]).every(r=>S.rch.done[r]);
const rFrac=t=>{if(!t||!S.rch)return 0;let a=0,n=0;for(const[p,q]of Object.entries(t.cost)){n+=q;a+=Math.min(q,(S.rch.prog[p]||0))}return n?a/n:0};

if(window.FUSEE){
  RES.push('paquet1','paquet2');for(const p in PAQ){RN[p]=PAQ[p].nom;if(typeof RC!=='undefined')RC[p]=PAQ[p].court}
  if(typeof VRAC!=='undefined'){}// les paquets voyagent en caisse, pas en vrac
  R1.paquet1={nom:'Paquet de recherche I',inp:{lingot:2},out:'paquet1',n:1,cad:15,txt:'2 lingots de fer → 1 paquet de recherche I'};
  // l'assembleuse II se débloque par la recherche (avant : dès le départ avec le pack Usinage)
  K.asm.tech='asm2';K.asm.desc='Deux trappes d\'entrée à l\'arrière, une recette au choix (dans sa fiche) : 1 plaque et 4 bobines de fil donnent 1 moteur (5 / min), ou 1 plaque et 2 béton donnent 1 paquet de recherche II (10 / min).';
  K.lab={nom:'Laboratoire',court:'Laboratoire',w:4,h:4,cost:{beton:8,lingot:6},kw:4,in:[[2,1]],
    desc:'Reçoit les paquets de recherche par tapis et fait avancer la recherche choisie (10 paquets / min par étage). Pose un autre laboratoire PAR-DESSUS pour ajouter un étage : un seul tapis nourrit toute la pile.'};
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='rm'),0,{k:'lab',key:'O'});
  {const c=CATS.find(c=>c.id==='usi');if(c&&!c.ks.includes('lab'))c.ks.push('lab')}
  ICON.lab='<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/>';LBL.lab='LABORATOIRE';
  if(typeof SIGK!=='undefined')SIGK.lab=1;
  BASE0.drn=DRN.v;BASE0.rng=DRN.range;BASE0.can=CANON.range;BASE0.sil=WIND.sillage;
  const ETAT0=()=>({done:{},cur:null,prog:{},file:[]});
  newGame=(f=>function(){f();S.rch=ETAT0();S.labMax=RCH.max0;DRN.v=BASE0.drn;DRN.range=BASE0.rng;CANON.range=BASE0.can;WIND.sillage=BASE0.sil;S.tech.asm2=false})(newGame);
  // les recherches déjà faites (sauvegarde, grande usine) : on repart des valeurs de base et on rejoue leurs effets
  function rejouer(){S.labMax=RCH.max0;DRN.v=BASE0.drn;DRN.range=BASE0.rng;CANON.range=BASE0.can;WIND.sillage=BASE0.sil;S.tech.asm2=false;S.tech.cuivre=false;
    for(const t of TECHS)if(S.rch.done[t.id]&&t.fait)t.fait();S.ver++;try{buildTools();updTools()}catch(e){}}
  if(typeof grandeUsine==='function')grandeUsine=(f=>function(){const n=f();S.rch.done.cuivre=true;rejouer();return n})(grandeUsine);

  // ---- l'empilage : un laboratoire posé sur un autre lui ajoute un étage ----
  const labSous=(k,x,y,d)=>{if(k!=='lab')return null;const[fw,fh]=dims(k,d);for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(c&&c.b&&c.b.k==='lab'&&!c.b.gh)return c.b}return null};
  why=(f=>function(k,x,y,d){const l=labSous(k,x,y,d);if(l)return(l.et||1)>=S.labMax?'pile au maximum ('+S.labMax+' étages)':null;return f(k,x,y,d)})(why);
  function empiler(l,free,quiet){const et=l.et||1;
    if(et>=S.labMax){if(!quiet){toast('Pile au maximum : '+S.labMax+' étages. '+(S.labMax<8?'La recherche « Laboratoires à '+(S.labMax<5?5:8)+' étages » permet d\'aller plus haut.':''),'warn');sfx('non')}return null}
    if(!free&&!afford('lab')){if(!quiet){toast('Laboratoire : il manque '+missTxt('lab')+'.','warn');sfx('non')}return null}
    if(!free)for(const[r,n]of Object.entries(K.lab.cost))S.st[r]-=n;
    l.et=et+1;l.id=++S.nid;S.ver++;// nouvel identifiant : le modèle 3D est refait avec un étage de plus
    if(!quiet){sfx('pose');toast('Laboratoire : '+l.et+' étages ('+l.et*RCH.par+' paquets / min).','ok')}return l}
  place=(f=>function(k,x,y,d,free,quiet,du){const l=labSous(k,x,y,d);if(l)return empiler(l,free,quiet);return f(k,x,y,d,free,quiet,du)})(place);
  // démolir une pile rend le prix de chaque étage
  removeB=(f=>function(b,q){const n=b&&b.k==='lab'&&S.b.includes(b)?(b.et||1)-1:0;const r=f(b,q);if(n>0&&!S.b.includes(b))for(const[k,v]of Object.entries(K.lab.cost))S.st[k]+=v*n;return r})(removeB);

  // ---- les paquets entrent par la trappe ----
  accept=(f=>function(t,it,m){if(t.k!=='lab')return f(t,it,m);if(!PAQ[it])return false;if((t.inv[it]||0)>=RCH.cap*(t.et||1))return false;
    t.inv[it]=(t.inv[it]||0)+1;if(t.ra)cnt(t.ra,it);cnt(S.fl.c,it);return true})(accept);

  // ---- l'avance de la recherche ----
  function suivante(){const R=S.rch;while(R.file.length){const id=R.file.shift();if(rDispo(TK[id])){R.cur=id;R.prog={};return}}R.cur=null}
  function labStep(dt){const R=S.rch;if(!R)return;if(!R.cur||!rDispo(TK[R.cur]))suivante();const t=R.cur&&TK[R.cur];
    for(const b of S.b){if(b.k!=='lab')continue;b.work=false;b.attend=null;if(!t||!b.cov)continue;
      const veut=()=>Object.entries(t.cost).filter(([p,q])=>(R.prog[p]||0)<q&&(b.inv[p]||0)>=1).map(([p])=>p);
      let v=veut();if(!v.length){b.attend=Object.entries(t.cost).filter(([p,q])=>(R.prog[p]||0)<q).map(([p])=>p);b.acc=0;continue}
      b.work=true;b.acc=(b.acc||0)+dt*RCH.par/60*(b.et||1)*S.pw.r;
      while(b.acc>=1&&v.length){const p=v[0];b.inv[p]--;R.prog[p]=(R.prog[p]||0)+1;b.acc-=1;v=veut();v.sort((a,c)=>(R.prog[a]||0)/t.cost[a]-(R.prog[c]||0)/t.cost[c])}}
    if(t&&Object.entries(t.cost).every(([p,q])=>(R.prog[p]||0)>=q)){R.done[t.id]=true;if(t.fait)t.fait();R.cur=null;R.prog={};suivante();
      toast('Recherche terminée : '+t.nom+'. '+t.don+'.','ok');sfx('ding');S.ver++;try{buildTools();updTools()}catch(e){}if(S.modal==='rch')ouvrir()}}
  step=(f=>function(dt){f(dt);if(!S.over)labStep(dt)})(step);

  // ---- modèle 3D : le modèle Blender « laboratoire » (nb6.py, 23/12) ; le modèle écrit en code (touche M) reste en secours ----
  // la pile : Corps = rez-de-chaussée, un module (Phase2, Carrousel2, Verriere2) par étage au-dessus, le toit (Phase3…) posé sur le dernier
  const ETAGE=1.3;let verre=null;// hauteur d'un étage : LAB_E de nb6.py ; verre : matière partagée par tous les laboratoires
  if(typeof B3D_K!=='undefined'&&window.B3D&&B3D.sc&&B3D.sc.laboratoire)B3D_K.lab='laboratoire';
  function pile(r,g,b){const N={};g.traverse(o=>{if(o.name&&!N[o.name])N[o.name]=o});const n=b.et||1,mod=['Phase2','Carrousel2','Verriere2'].map(k=>N[k]);
    if(mod.some(o=>!o)||!N.Cabine||!N.PaquetMC)return r;
    const car=[N.Carrousel1];if(n>1)car.push(N.Carrousel2);
    for(let i=2;i<n;i++)mod.forEach((o,j)=>{const c=o.clone(true);c.position.y+=ETAGE*(i-1);o.parent.add(c);if(j===1)car.push(c)});
    if(n<2)mod.forEach(o=>o.parent.remove(o));
    for(const k of['Phase3','Verriere3','Parabole','Helice0'])if(N[k])N[k].position.y+=ETAGE*(n-2);
    let lu=null;for(const o of[...car,N.Cabine,N.PaquetMC])o.userData.dyn=1;
    g.traverse(o=>{if(/^Verriere\d$/.test(o.name)){o.userData.dyn=1;o.traverse(q=>{if(!q.isMesh)return;if(!verre){verre=q.material.clone();verre.name='verreLab';verre.transparent=true;verre.opacity=.2;verre.depthWrite=false}q.material=verre;q.castShadow=false})}
      // chambres de mesure : une matière par laboratoire, elles s'éteignent quand il attend
      if(o.isMesh&&o.material&&o.material.name==='lueurLab'){if(!lu){lu=o.material.clone();lu.userData.e0=lu.emissiveIntensity}o.material=lu;o.userData.dyn=1}});
    const a0=r.anim,Y0=N.Cabine.position.y,ss=(u,p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)};let cy=0,vi=0,et=0;
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const w=!!b.work;vi+=((w?1:0)-vi)*Math.min(1,dt*2);
      car.forEach((o,i)=>o.rotation.y+=dt*(i%2?-.7:.7)*vi);if(lu)lu.emissiveIntensity=lu.userData.e0*(.12+.88*vi);
      // un voyage dure de 4 à 9 s selon l'étage servi, chacun son tour ; à l'arrêt, la cabine finit son voyage et attend en bas
      const H=.12+ETAGE*et,T=1.2+.5*H,D=2*T+1.6;if(w||cy>0){cy+=dt;if(cy>=D){cy=0;et=(et+1)%n}}
      N.Cabine.position.y=Y0+H*(ss(cy,.6,.6+T)-ss(cy,1.2+T,1.2+2*T));N.PaquetMC.position.y=N.Cabine.position.y+.05;N.PaquetMC.visible=cy>0?cy<.9+T:w}})}
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    items(RG,RM,o){if(base.items)base.items(RG,RM,o);const T=o.T;
      for(const p in PAQ){const g=new T.BoxGeometry(.3,.3,.3);RG[p]=g;RM[p]=new T.MeshStandardMaterial({color:PAQ[p].col,roughness:.35,metalness:.1,emissive:PAQ[p].col,emissiveIntensity:.25})}},
    models(M,H){if(base.models)base.models(M,H);const{mat,box,cyl,slab,glow}=H;
      const conc=mat('#9a9890',{roughness:.95}),wall=mat('#e4e6e3',{roughness:.5,metalness:.1}),dark=mat('#2a2e33',{roughness:.6}),
        vitre=mat('#7fd3ff',{roughness:.15,metalness:.2,emissive:'#3aa6e8',emissiveIntensity:.8}),stl=mat('#8a939b',{roughness:.4,metalness:.6}),yel=mat('#e2ad2b',{roughness:.5});
      const code=(g,b)=>{const B=.16,E=1.05,n=b.et||1;slab(g,4,4,conc);box(3.6,.25,3.6,0,B,0,dark,g);
        for(let i=0;i<n;i++){const y=B+.25+i*E;box(3.2,E-.12,3.2,0,y,0,wall,g);box(3.26,.16,3.26,0,y+E-.28,0,vitre,g);box(3.3,.06,3.3,0,y+E-.12,0,stl,g);
          for(const x of[-1.5,1.5])box(.12,E-.12,.12,x,y,1.5,dark,g),box(.12,E-.12,.12,x,y,-1.5,dark,g)}
        const top=B+.25+n*E;cyl(1.1,.18,0,top-.06,0,stl,g,24);const dome=cyl(.9,.5,0,top+.1,0,vitre,g,24);
        cyl(.05,1.1,0,top+.55,0,stl,g,6);const lp=glow(g,0,top+1.7,0,.45,0x8fdcff);box(1.2,.5,.12,0,B,1.95,yel,g);
        return{anim(dt,t){dome.rotation.y+=dt*(b.work?1.2:0);if(lp&&lp.material)lp.material.opacity=b.work?.6+.4*Math.sin(t*5):.25}}};
      M.lab=(g,b)=>typeof B3DM!=='undefined'&&B3D_K.lab&&B3D.on&&!b.vueCode?pile(B3DM.batiment('lab',g,b,H),g,b):code(g,b)}});

  // ---- icônes des paquets : une petite caisse colorée, marquée I ou II ----
  iconRes=(f=>function(c,it,x,y,r){const P=PAQ[it];if(!P)return f(c,it,x,y,r);c.save();c.translate(x,y);
    c.fillStyle=P.col;c.beginPath();c.moveTo(0,-r*.95);c.lineTo(r*.9,-r*.45);c.lineTo(r*.9,r*.55);c.lineTo(0,r*1.0);c.lineTo(-r*.9,r*.55);c.lineTo(-r*.9,-r*.45);c.closePath();c.fill();
    c.fillStyle=P.col2;c.beginPath();c.moveTo(0,-r*.95);c.lineTo(r*.9,-r*.45);c.lineTo(0,r*.05);c.lineTo(-r*.9,-r*.45);c.closePath();c.fill();
    c.fillStyle='#fff';c.font='700 '+Math.round(r*.8)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(it==='paquet1'?'I':'II',0,r*.48);c.restore()})(iconRes);

  // ---- recettes de l'assembleuse II, dans sa fiche ----
  window.recChooser2=b=>`<div class="recs">${Object.entries(RASM).map(([k,R])=>{const lk=R.tech&&!S.tech[R.tech],cur=(b.rec||'circuit')===k;
    return`<button data-rec2="${k}" class="${cur?'on':''}" ${lk?'disabled':''}><span class="big">${icoHTML(R.out)}</span><span class="nm">${R.nom}</span>
      <span class="eq">${Object.entries(R.inp).map(([r,n])=>n+icoHTML(r)).join('+')}→${R.n}${icoHTML(R.out)}</span><small>${lk?'🔒 recherche':R.cad+' / min'}</small></button>`}).join('')}</div>`;
  addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('[data-rec2]');if(!t||!S.sel||S.sel.k!=='asm')return;const r=t.dataset.rec2,R=RASM[r];
    if(R.tech&&!S.tech[R.tech])return;const b=S.sel;if((b.rec||'circuit')===r)return;for(const q in b.inv)S.st[q]=(S.st[q]||0)+Math.floor(b.inv[q]);b.inv={};b.out=[];b.t=0;b.rec=r;S.ver++;sfx('pose')});
  refugeRecs=(f=>function(RECS,SUPPLY,RECETTE){f(RECS,SUPPLY,RECETTE);
    RECS.push({r:'paquet1',by:'asm1',inp:R1.paquet1.inp,n:1,rate:15},{r:'paquet2',by:'asm',inp:RASM.paquet2.inp,n:1,rate:10,tech:'asm2'});
    SUPPLY.paquet1=['assembleuse I sur le paquet I',15];SUPPLY.paquet2=['assembleuse II sur le paquet II',10];RECETTE.lab='paquets de recherche → recherche'})(refugeRecs);
  setTimeout(()=>{if(typeof PACKOF!=='undefined'){PACKOF.cuivre='la recherche « Le cuivre »';PACKOF.asm2='la recherche « Assembleuse II »'}},0);

  // ---- fiche du laboratoire ----
  RINSP.lab=(b,L)=>{const R=S.rch,t=R&&R.cur&&TK[R.cur],et=b.et||1;let h=L('Étages',et+' / '+S.labMax)+L('Débit',et*RCH.par+' paquets / min au plus');
    for(const p in PAQ)h+=L('Réserve · '+PAQ[p].court,Math.floor(b.inv[p]||0)+' / '+RCH.cap*et);
    h+=L('Recherche',t?t.nom+' · '+Math.round(rFrac(t)*100)+' %':'aucune','');
    const s=!t?['Aucune recherche choisie : clic sur « Recherche » dans le bandeau','bad']:!b.cov?['Pas d\'électricité','bad']:b.work?['Cherche',' ok']:['Attend : '+(b.attend||[]).map(p=>PAQ[p].court).join(' ou '),'bad'];
    return h+`<div class="st ${s[1]}">${s[0]}</div><div class="tip">Pose un autre laboratoire <b>par-dessus</b> pour ajouter un étage. Les paquets se fabriquent à l'assembleuse I (paquet I) et à l'assembleuse II (paquet II).</div>`};

  // ---- l'arbre de recherche ----
  const st=document.createElement('style');st.textContent=`
#mbox .rt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:8px}
#mbox .rt .col h3{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mu);margin:0 0 6px}#mbox .rt .col.ferme h3{opacity:.6}
#mbox .tc{display:block;width:100%;text-align:left;margin:0 0 6px;padding:8px 9px;border-radius:6px;border:1px solid var(--ln);background:rgba(255,255,255,.03);cursor:pointer;color:inherit;font:inherit}
#mbox .tc b{display:block;font-size:13px}#mbox .tc small{display:block;color:var(--mu);font-size:11.5px;line-height:1.3;margin:2px 0 4px}
#mbox .tc .co{display:flex;gap:8px;align-items:center;font-size:12px}#mbox .tc .co canvas{width:18px;height:18px;vertical-align:middle}
#mbox .tc.fait{border-color:rgba(143,220,154,.5);background:rgba(143,220,154,.08)}#mbox .tc.cur{border-color:#f2b431;background:rgba(242,180,49,.12)}
#mbox .tc.file{border-color:rgba(242,180,49,.45)}#mbox .tc.non{opacity:.45;cursor:default}#mbox .tc .pb{height:4px;border-radius:2px;background:rgba(255,255,255,.1);margin-top:5px}
#mbox .tc .pb i{display:block;height:100%;border-radius:2px;background:#f2b431}#mbox .tc em{float:right;font-style:normal;font-size:11px;color:var(--mu)}
#mbox .rsum{display:flex;gap:16px;flex-wrap:wrap;font-size:12.5px;color:var(--mu)}#mbox .rsum b{color:var(--tx,#fff)}`;document.head.appendChild(st);
  function carte(t){const R=S.rch,fait=R.done[t.id],cur=R.cur===t.id,qi=R.file.indexOf(t.id),ok=rDispo(t);
    const cls=fait?'fait':cur?'cur':qi>=0?'file':ok?'':'non';
    const etat=fait?'faite':cur?Math.round(rFrac(t)*100)+' %':qi>=0?'file n° '+(qi+1):t.avenir?'à venir':(S.orb||0)<t.por?'portion fermée':!ok?'prérequis : '+(t.req||[]).filter(r=>!R.done[r]).map(r=>TK[r].nom).join(', '):'disponible';
    return`<button class="tc ${cls}" data-tech="${t.id}"><em>${etat}</em><b>${t.nom}</b><small>${t.don}</small>
      <span class="co">${Object.entries(t.cost).map(([p,q])=>`${icoHTML(p)} ${cur?Math.min(q,R.prog[p]||0)+' / ':''}${q}`).join('')}</span>${cur?`<span class="pb"><i style="width:${rFrac(t)*100}%"></i></span>`:''}</button>`}
  function ouvrir(){S.modal='rch';const labs=S.b.filter(b=>b.k==='lab'),et=labs.reduce((a,b)=>a+(b.et||1),0);
    modal(`<h2>Arbre de recherche</h2><div class="rsum"><span>Laboratoires : <b>${labs.length}</b> (${et} étage${et>1?'s':''})</span><span>Débit au plus : <b>${et*RCH.par} paquets / min</b></span><span>Piles : <b>${S.labMax} étages</b> au plus</span><span>Portions ouvertes : <b>${Math.min(4,(S.orb||0)+1)} / 4</b></span></div>
      <p style="margin:6px 0 0;font-size:12.5px">Clic sur une recherche disponible pour la lancer, ou la mettre dans la file si une autre est en cours (clic de nouveau pour la retirer). Chaque phase livrée de l'ascenseur ouvre une portion.</p>
      <div class="rt">${PORTIONS.map((n,i)=>`<div class="col ${(S.orb||0)<i?'ferme':''}"><h3>${n}</h3>${TECHS.filter(t=>t.por===i).map(carte).join('')}</div>`).join('')}</div>
      <div class="acts"><button id="rchX">Fermer</button></div>`);fillIcons($('#mbox'));$('#rchX').onclick=()=>closeModal()}
  addEventListener('click',e=>{if(typeof S==='undefined'||!S)return;
    if(e.target.closest&&e.target.closest('#bnd .rch')){audioInit();ouvrir();return}
    const c=e.target.closest&&e.target.closest('[data-tech]');if(!c||S.modal!=='rch')return;const t=TK[c.dataset.tech],R=S.rch;
    if(!rDispo(t)){if(R.cur!==t.id)sfx('non');return}
    if(R.cur===t.id)return;const qi=R.file.indexOf(t.id);if(qi>=0)R.file.splice(qi,1);else if(!R.cur){R.cur=t.id;R.prog={};toast('Recherche lancée : '+t.nom+'.','ok')}else R.file.push(t.id);sfx('pose');ouvrir()});
  setInterval(()=>{if(S&&S.modal==='rch'&&S.rch&&S.rch.cur){const c=document.querySelector('#mbox .tc.cur');if(c){const t=TK[S.rch.cur];c.querySelector('em').textContent=Math.round(rFrac(t)*100)+' %';const i=c.querySelector('.pb i');if(i)i.style.width=rFrac(t)*100+'%'}}},500);

  // ---- pour le bandeau et la sauvegarde ----
  window.AH_RCH={TECHS,ouvrir,rejouer,
    resume(){const R=S.rch,t=R&&R.cur&&TK[R.cur];if(t)return{f:rFrac(t),txt:t.nom+' · '+Math.round(rFrac(t)*100)+' %'};
      const n=TECHS.filter(rDispo).length;return{f:0,txt:n?'aucune · clic pour choisir ('+n+' disponible'+(n>1?'s':'')+')':'rien de disponible'}},
    etat:()=>({done:S.rch.done,cur:S.rch.cur,prog:S.rch.prog,file:S.rch.file}),
    charger(P){if(!P)return;S.rch=Object.assign(ETAT0(),P);rejouer()}};
}
