/* ---------- sauvegarde.js : sauvegarde de la partie et amélioration sur place (retours du 16/12, lot C) ----------
   1. Sauvegarde automatique toutes les 30 s et en quittant la page (localStorage orbital.partie) : stocks, bâtiments
      (sens, recette, contenu des aires de stockage, inventaires), plans en attente, arbres marqués, terrain modifié
      (arbres abattus : la différence avec la carte de départ), fusée (étape, chargement, satellites), signature, temps,
      tutoriel. Pas gardés : les objets sur les tapis, les drones en vol, les attaques en cours (elles reprennent du radar).
      Une copie de secours (orbital.partie.secours) garde la partie trouvée au lancement.
      Au lancement, la première fenêtre propose « Continuer la partie » ; « Recommencer la partie » (menu Échap) efface tout.
   2. Améliorer sur place : un bouton dans la fiche d'un bâtiment qui a un niveau supérieur (UPG) : on paie la différence,
      un plan du niveau II remplace le I au même endroit, même sens. Seulement entre bâtiments de même empreinte, mêmes trappes
      et mêmes recettes (16/12) : aucun pour l'instant (foreuse II et stockage II à venir). */
{
  const CLE='orbital.partie',SEC='orbital.partie.secours',T0=S.g.map(c=>c.t);
  let charge=false,derniere=0;

  // lot D5 : niveau d'un tapis, taille d'un champ solaire
  const xtr=b=>b.mk>1||b.k==='solaire'?{mk:b.mk,fw:b.fw,fh:b.fh}:0;
  const avecX=(k,x,fn)=>{if(k!=='solaire'||!x||!window.AH_EN)return fn();const w=AH_EN.SOL.w,h=AH_EN.SOL.h;AH_EN.setSol(x.fw,x.fh);try{return fn()}finally{AH_EN.setSol(w,h)}};
  function etat(){
    const terr=[];for(let i=0;i<S.g.length;i++)if(S.g[i].t!==T0[i])terr.push(i,S.g[i].t);
    const site=S.site?{stage:S.site.stage,have:S.site.have,ph:S.site.ph==='compte'||S.site.ph==='vol'?'pret':S.site.ph}:null;
    return{v:1,date:Date.now(),time:S.time,st:S.st,orb:S.orb||0,conc:S.conc||null,port:S.port||null,srcs:S.srcs||null,sig:S.sig||0,site,dep:K.depot&&K.depot.cost,atkN:S.atkN||0,
      b:S.b.filter(b=>b.k!=='site').map(b=>[b.k,b.x,b.y,b.d,b.du,b.rec,b.res,b.n,b.inv,b.hno,b.et,b.niv,b.mode,xtr(b),b.e||b.fuel?[b.e||0,b.fuel||0]:0]),cond:S.cond?[...S.cond]:[],rch:window.AH_RCH?AH_RCH.etat():null,
      gh:(S.gh||[]).map(g=>[g.k,g.x,g.y,g.d,g.du,g.rec,xtr(g)]),ab:(S.ab||[]).filter(a=>!a.gone).map(a=>[a.x,a.y]),terr,
      tu:S.tu?{i:S.tu.i,off:S.tu.off,freeze:S.tu.freeze}:null}}
  // copie de secours : la partie trouvée au lancement, mise de côté juste avant que cette session écrive par-dessus la première fois
  let secours=false;
  function copier(){if(secours)return;secours=true;try{const t=localStorage.getItem(CLE);if(t&&JSON.parse(t).b.length)localStorage.setItem(SEC,t)}catch(e){console.warn('copie de secours',e)}}
  function sauver(){if(!S||S.essai||S.over||!charge&&!S.b.some(b=>b.k==='depot'))return;copier();try{localStorage.setItem(CLE,JSON.stringify(etat()));derniere=Date.now()}catch(e){console.warn('sauvegarde',e)}}
  const lire=(cle=CLE)=>{try{return JSON.parse(localStorage.getItem(cle)||'null')}catch(e){return null}};
  window.AH_EFFACER=()=>{if(S&&S.essai){arret=true;return}/* l'essai de charge ne touche pas à la vraie partie */localStorage.removeItem(CLE);localStorage.removeItem(SEC);arret=true};let arret=false;
  setInterval(()=>{if(!arret&&!S.paused)sauver()},30000);
  addEventListener('beforeunload',()=>{if(!arret)sauver()});
  addEventListener('visibilitychange',()=>{if(document.hidden&&!arret)sauver()});

  // un bâtiment sauvegardé était valable : si une règle le refuse quand même, on le repose tant que ses cases sont libres
  function reposer(k,x,y,d,du){const b=placeRaw(k,x,y,d,true,true,du);if(b)return b;const[fw,fh]=dims(k,d);
    for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(!c||c.b)return null}
    console.warn('reprise : reposé malgré « '+why(k,x,y,d)+' »',k,x,y);return mkB(k,x,y,d,du)}
  // rend le nombre de bâtiments qui n'ont pas pu être reposés (0 si tout est revenu)
  function charger(P){
    copier();let perdus=0;const sousPort=window.AH_PORT?AH_PORT.liberer(P):0;// le terminal agrandi le 24/12
    if(sousPort)setTimeout(()=>toast('Le port va maintenant jusqu\'au quai : '+sousPort+' bâtiment'+(sousPort>1?'s':'')+' qui s\'y trouvai'+(sousPort>1?'en':'')+'t '+(sousPort>1?'ont':'a')+' été démonté'+(sousPort>1?'s':'')+' et remboursé'+(sousPort>1?'s':'')+'.','warn'),1500);
    // d'abord les recherches et les recettes gagnées : sans elles, les bâtiments débloqués seraient refusés (22/12)
    if(window.AH_RCH)AH_RCH.charger(P.rch);if(P.port)for(const a of P.port.gagne||[])S.tech['alt_'+a]=true;
    // on vide la carte (sauf le site de lancement), puis on repose tout tel quel
    for(const b of S.b.slice()){if(b.k==='site')continue;for(let j=0;j<b.fh;j++)for(let i=0;i<b.fw;i++){const c=cell(b.x+i,b.y+j);if(c&&c.b===b)c.b=null}S.b.splice(S.b.indexOf(b),1)}
    for(const g of (S.gh||[]).slice())ghostCancel(g);
    for(let i=0;i<P.terr.length;i+=2){const c=S.g[P.terr[i]];if(!c)continue;const av=c.t;c.t=P.terr[i+1];
      if(av==='foret'&&c.t!=='foret'&&R3&&R3.couper){const n=P.terr[i];R3.couper(n%W,(n/W)|0)}}
    if(P.dep&&K.depot)K.depot.cost=P.dep;if(P.srcs)S.srcs=P.srcs;// les sources chaudes avant les bâtiments (la géothermie s'y pose)
    // ni portée des drones ni ordre des hangars pendant la reprise (le port est sauvegardé avant le premier hangar)
    const lib=S.fz&&S.fz.free;if(S.fz)S.fz.free=true;
    PASSAGE.libre=true;// les règles du passage ne refusent rien à une partie d'avant elles
    try{for(const[k,x,y,d,du,rec,res,n,inv,hno,et,niv,mode,xt,en]of P.b){if(!K[k]){perdus++;continue}const b=avecX(k,xt,()=>reposer(k,x,y,d,du));if(!b){perdus++;console.warn('reprise : perdu',k,x,y);continue}if(en){b.e=en[0];b.fuel=en[1]}if(xt&&xt.mk)b.mk=xt.mk;
      if(rec!==undefined)b.rec=rec;if(res!==undefined&&res!==null)b.res=res;if(n!==undefined&&n!==null)b.n=n;if(inv)b.inv=inv;if(hno)b.hno=hno;if(et)b.et=et;if(niv)b.niv=niv;if(mode){b.mode=mode;b.resv=0}}}finally{if(S.fz)S.fz.free=lib}
    // les plans en attente : leur prix est déjà dans les stocks sauvegardés
    const st0=Object.assign({},S.st);for(const r in S.st)S.st[r]=1e9;
    for(const[k,x,y,d,du,rec,xt]of P.gh){if(!K[k])continue;const m0=S.bmk;if(xt&&xt.mk)S.bmk=xt.mk;const g=avecX(k,xt,()=>place(k,x,y,d,false,true,du));S.bmk=m0;if(!g){perdus++;console.warn('reprise : plan perdu',k,x,y)}else if(rec!==undefined)g.rec=rec}
    PASSAGE.libre=false;PASSAGE.reprise();
    if(S.cond){S.cond=new Set(P.cond||[]);S.condV=(S.condV||0)+1}
    for(const r in st0)S.st[r]=0;Object.assign(S.st,P.st);
    for(const[x,y]of P.ab){const c=cell(x,y);if(c&&c.t==='foret'&&!c.cut){c.cut=true;S.ab.push({ab:1,x,y,c,st:'att',p:0})}}
    if(P.site&&S.site){Object.assign(S.site,{stage:P.site.stage,have:P.site.have||{},ph:P.site.ph,t:0})}
    S.orb=P.orb;if(P.conc)S.conc=P.conc;if(P.port)S.port=P.port;S.sig=P.sig;S.atkN=P.atkN;S.time=P.time||0;
    if(P.tu&&S.tu){S.tu.off=P.tu.off;S.tu.freeze=P.tu.freeze;S.tu.i=P.tu.i}
    S.abV=(S.abV||0)+1;S.ghv=(S.ghv||0)+1;S.mapv++;S.ver++;charge=true;S._ouv=null;// le menu se recale sans annonce (lot D3)
    try{buildTools();updTools()}catch(e){}
    return perdus}

  const quand=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'à l\'instant':m<60?'il y a '+m+' min':m<1440?'il y a '+Math.round(m/60)+' h':'il y a '+Math.round(m/1440)+' j'};
  // la première fenêtre (tutoriel, étape 0) : bouton « Continuer la partie » en tête
  // + « Copie de secours » quand elle contient plus de bâtiments que la partie (ou que la partie est illisible)
  function boutonCont(){if(charge)return;const P=lire(),Q=lire(SEC),a=document.querySelector('#mbox .acts');if(!a||$('#tucont')||$('#tusec'))return;
    const ajoute=(id,txt,P,on)=>{const b=document.createElement('button');b.id=id;if(on)b.className='on';b.innerHTML=txt+' <small style="opacity:.75;font-weight:400">('+quand(P.date)+' · '+P.b.length+' bâtiments)</small>';
      a.insertBefore(b,a.firstChild);b.onclick=()=>reprendre(P)};
    if(Q&&Q.b&&(!P||!P.b||Q.b.length>P.b.length))ajoute('tusec','Copie de secours',Q,!P);
    if(P&&P.b)ajoute('tucont','Continuer la partie',P,true)}
  function reprendre(P){audioInit();closeModal();
    try{const n=charger(P);if(n)toast('Partie reprise, mais '+n+' bâtiment'+(n>1?'s':'')+' sur '+P.b.length+' n\'ont pas pu être reposés. La partie d\'origine reste dans la copie de secours.','warn');
      else toast('Partie reprise : '+P.b.length+' bâtiments, '+P.gh.length+' plans en attente.','ok')}
    catch(e){console.error(e);arret=true;toast('La sauvegarde n\'a pas pu être relue : elle est gardée telle quelle, rien ne sera enregistré par-dessus.','warn')}
    S.paused=false;if(S.tu&&!S.tu.off&&S.tu.i>0)tuLire(S.tu.i)}
  if(typeof tuLire==='function')tuLire=(f=>function(i){f(i);if(i===0)boutonCont()})(tuLire);
  if(S.modal==='tuto'&&S.tu&&S.tu.i===0)boutonCont();// la fenêtre est déjà ouverte (ui.js l'ouvre avant ce fichier)
  window.AH_SAUVE={sauver,lire,charger,etat,SEC};// pour les essais

  /* ---- 2. améliorer sur place ---- */
  // 16/12 : seulement si le niveau supérieur garde la même empreinte, les mêmes trappes et les mêmes recettes (sinon c'est un autre
  // bâtiment, pas une amélioration : l'assembleuse I → assembleuse est donc retirée). Candidats à venir : foreuse II, stockage II.
  const CAND={drill:'drill2',stock:'stock2'};
  const recs=k=>(typeof RECS!=='undefined'?RECS.filter(r=>r.by===k).map(r=>r.r).sort().join():'');
  const memeP=(a,b)=>JSON.stringify(a||[])===JSON.stringify(b||[]);
  const compatible=(a,b)=>K[a]&&K[b]&&K[a].w===K[b].w&&K[a].h===K[b].h&&memeP(K[a].in,K[b].in)&&memeP(K[a].out,K[b].out)&&recs(a)===recs(b);
  const UPG={};for(const[a,b]of Object.entries(CAND))if(compatible(a,b))UPG[a]=b;
  const diff=(a,b)=>{const o={};for(const[r,n]of Object.entries(K[b].cost||{})){const v=n-((K[a].cost||{})[r]||0);if(v>0)o[r]=v}return o};
  function ameliorer(b){const k2=UPG[b.k];if(!k2||!K[k2])return;if(typeof locked==='function'&&locked(k2)){toast(K[k2].nom+' : pas encore débloquée.','warn');sfx('non');return}
    const need=diff(b.k,k2),manque=Object.entries(need).filter(([r,n])=>(S.st[r]||0)+((K[b.k].cost||{})[r]||0)<(K[k2].cost[r]||0));
    if(manque.length){toast('Pour l\'améliorer, il manque '+manque.map(([r,n])=>n+' '+rn(r)).join(', ')+'.','warn');sfx('non');return}
    const{x,y,d,k}=b,rec=b.rec;GESTE.n++;GESTE.actif=true;
    removeB(b,true);let o=place(k2,x,y,d,false,true);
    if(!o){const w=why(k2,x,y,d);o=place(k,x,y,d,false,true);if(o&&rec!==undefined)o.rec=rec;toast('Impossible de l\'améliorer ici'+(w?' : '+w:'')+'.','warn');sfx('non')}
    else{toast(K[k].nom+' → '+K[k2].nom+' : un drone vient faire la transformation.','ok');sfx('pose');S.sel=null}
    setTimeout(()=>GESTE.actif=false,0)}
  let ikey='';
  updInsp=(f=>function(){f();const b=S.sel;const box=$('#insp');if(!box||box.hidden||!b||b.gh||!UPG[b.k]||!S.b.includes(b)){ikey='';return}
    if(box.querySelector('#upgB'))return;const k2=UPG[b.k],need=diff(b.k,k2);
    box.insertAdjacentHTML('beforeend',`<div class="acts" style="margin-top:10px"><button id="upgB" class="on" title="Remplacé sur place, même sens ; ${K[k2].w}×${K[k2].h} au lieu de ${K[b.k].w}×${K[b.k].h}">Améliorer en ${K[k2].court||K[k2].nom} · ${Object.entries(need).map(([r,n])=>icoHTML(r)+' '+n).join(' ')||'gratuit'}</button></div>`);
    fillIcons(box);box.querySelector('#upgB').onclick=()=>{audioInit();ameliorer(b)}})(updInsp);
  window.AH_UPG={ameliorer,UPG,compatible};
}
