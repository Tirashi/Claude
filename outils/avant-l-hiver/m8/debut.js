/* ---------- Avant l'hiver, maquette 13 : le vrai début de partie (window.DEBUT, après beton.js, avant ui.js) ----------
   On part du Refuge seul, de l'entrepôt et du port, avec le lot de caisses débarqué par le navire. Premier courant : l'éolienne
   (gratuite à faire tourner, suit le vent). Un tutoriel en étapes fait poser le minimum ; le jeu est en pause pendant qu'on lit
   une étape, et le calendrier reste arrêté au printemps tant que l'installation n'est pas faite (le Refuge vit alors sur les caisses). */
const DEBUT=!!window.DEBUT;
const WIND={kw:5,sillage:.2,rayon:8,plancher:.4};// 16/12 : 8 → 5 kW par bon vent, et −20 % par autre éolienne à moins de 8 cases (au moins 40 %)
// le vent : deux houles lentes sur un temps qui avance même quand le calendrier est arrêté ; plus fort l'hiver
function windF(){const t=S&&S.wt||0,s=S?S.season:0,v=.62+.22*Math.sin(t/19)+.1*Math.sin(t/6.1+1.3);return Math.max(.12,Math.min(1.15,v))*[1,.85,1.1,1.3][s]}
// maquette 20 : chaque case a son vent (côtes, crêtes et plateau ventés ; creux et abri des forêts calmes) : × 0,4 à × 2
function ventIci(x,y,fw=4,fh=4){if(!IL)return 1;let s=0,n=0;for(let j=0;j<fh;j+=1.5)for(let i=0;i<fw;i+=1.5){s+=IL.vent(x+i+.5,y+j+.5);n++}return IL.ventX(s/n)}
const ventLib=m=>(m<.75?'abrité':m<1.1?'moyen':m<1.5?'venté':'très venté')+' (× '+String(m).replace('.',',')+')';
function sillage(b){if(!b||b.x===undefined||!S||!S.b)return 1;if(b.svv===S.ver)return b.sv;let n=0;const cx=b.x+b.fw/2,cy=b.y+b.fh/2;
  for(const o of S.b)if(o!==b&&o.k==='wind'&&!o.gh&&Math.hypot(o.x+o.fw/2-cx,o.y+o.fh/2-cy)<WIND.rayon)n++;b.svv=S.ver;b.sv=Math.max(WIND.plancher,1-WIND.sillage*n);return b.sv}
function windKW(b){let m=1;if(IL&&b&&b.x!==undefined){if(b.vx===undefined)b.vx=ventIci(b.x,b.y,b.fw,b.fh);m=b.vx}return WIND.kw*windF()*m*sillage(b)}
const windTxt=w=>(w<.35?'faible':w<.7?'moyen':w<1?'bon':'fort')+' ('+Math.round(w*100)+' %)';
const LOT={bois:150,lingot:34,beton:10,charbon:40};// les caisses du navire
if(DEBUT){
  K.wind={nom:'Éolienne',w:4,h:4,cost:{bois:10,lingot:2},desc:'Donne jusqu\'à 5 kW selon le vent, sans rien brûler (une autre éolienne à moins de 8 cases lui vole 20 % du vent), et alimente les machines à 7 cases autour (liaison 12 cases avec un poteau). Quand le vent tombe, les machines ralentissent ; l\'hiver, il souffle plus fort.'};
  PW.wind={cov:7,link:12,top:1.3};
  SAW.per=1.5;SAW.max=30;// la forestière : le bois est la première matière, il ne doit pas freiner le départ
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='gen'),0,{k:'wind',key:'V'});
  CATS.find(c=>c.id==='ene').ks=['wind','gen','pole','hv'];
  ICON.wind='<path d="M12 11v10M9 21h6"/><circle cx="12" cy="9" r="1.4"/><path d="M12 7.6V2M13.2 9.8l5 2.6M10.8 9.8l-5 2.6"/>';LBL.wind='EOLIENNE';
  newGame=(f=>function(){f();
    // les emplacements du départ des maquettes précédentes servent de conseils, puis on rase tout sauf le Refuge, l'entrepôt et le port
    const sp={};for(const b of S.b)if(b.k==='saw')sp.saw=[b.x,b.y];// la forestière de l'ancien départ sert de repère (bord d'un bois)
    for(const b of S.b.slice())if(!['port','depot','refuge'].includes(b.k))removeB(b,true);
    Object.assign(S.st,LOT);S.st.calcaire=0;TUTO=[];S.tuto=false;S.recu={};S.wt=0;
    S.tu={i:0,sp,freeze:true,off:false,cible:null};S.ver++})(newGame);
  // le calendrier arrêté : le temps du jeu ne compte pas, le Refuge ne brûle rien (il vit sur les caisses)
  step=(f=>function(dt){if(S&&!S.paused&&!S.over)S.wt=(S.wt||0)+dt;const fr=S&&S.tu&&S.tu.freeze&&!S.tu.off,t0=S.time;f(dt);if(fr)S.time=t0})(step);
  refugeStep=(f=>function(dt,s){const fr=S.tu&&S.tu.freeze&&!S.tu.off;if(!fr)return f(dt,s);refInit();const p=S.ref.pop;S.ref.pop=0;f(dt,s);S.ref.pop=p})(refugeStep);
  // pas de raid la première année : le radar reste muet
  refugeSeason=(f=>function(s,si){if(s===2&&si<4&&S.seasonLast>=0){refInit();toast('L\'automne. Le radar ne capte rien… pour l\'instant. Remplis la réserve de charbon avant l\'hiver.','warn');return}return f(s,si)})(refugeSeason);
  refugeHud=(f=>function(s){const h=f(s);return S.year===0&&!S.raid?h.replace(/<div>Prochain raid[\s\S]*$/,'<div>Radar<b>muet</b>première année</div>'):h})(refugeHud);
  refugeIntro=function(){tuLire(0)};
}
// une place libre pour k, au plus près de (cx, cy)
// emplacement conseillé : libre, et à 2 cases au moins des autres bâtiments et chantiers (retour du 14/12 : fonderie collée aux éoliennes)
function libreAutour(x,y,fw,fh,m){for(let j=-m;j<fh+m;j++)for(let i=-m;i<fw+m;i++){const c=cell(x+i,y+j);if(c&&(c.gh||c.b&&!isNode(c.b)))return false}return true}
function findSpot(k,cx,cy,R){let best=null,bd=1e9,best2=null,bd2=1e9;const[fw,fh]=dims(k,0);for(let y=Math.round(cy-R);y<=cy+R;y++)for(let x=Math.round(cx-R);x<=cx+R;x++){const d=Math.hypot(x-cx,y-cy);if(d>=bd&&d>=bd2)continue;if(why(k,x,y,0))continue;
    if(d<bd2){best2=[x,y,fw,fh];bd2=d}if(d<bd&&libreAutour(x,y,fw,fh,2)){best=[x,y,fw,fh];bd=d}}return best||best2}
const nbK=(k,res)=>S.b.filter(b=>b.k===k&&(!res||b.res===res)).length;
const recu=r=>Math.floor(S.recu&&S.recu[r]||0);
const besoinHiver=()=>Math.round((S.ref?S.ref.pop:40)*HEATR[3]*SEASON/60);
// une cible conseillée [x, y, largeur, hauteur], au plus près de l'entrepôt pour garder des tapis courts (recalculée à chaque tic)
function depC(){const d=S.b.find(b=>b.k==='depot');return[d.x+d.fw/2,d.y+d.fh/2]}
function gisement(t){const[dx,dy]=depC();let best=null,bd=1e9;for(const g of BLOBS)if(g[0]===t){const d=Math.hypot(g[1]-dx,g[2]-dy);if(d<bd){bd=d;best=g}}return best}
const versDep=(x,y,f)=>{const[dx,dy]=depC();return[x+(dx-x)*f,y+(dy-y)*f]};
function tuSpot(n){const first=(k,res)=>S.b.find(b=>b.k===k&&(!res||b.res===res)),ore=t=>{const g=gisement(t);return g&&findSpot('drill',g[1]-2,g[2]-2,Math.ceil(g[3])+3)};
  if(n==='saw'){const s=S.tu.sp.saw;return s&&findSpot('saw',s[0],s[1],8)}
  if(n==='fer'||n==='charbon'||n==='charbon2')return ore(n==='charbon2'?'charbon':n);
  if(n==='calc')return ore('calcaire');
  if(n==='wind'){const d=first('drill','fer'),g=gisement('fer');if(!d&&!g)return null;const[x,y]=versDep(d?d.x:g[1],d?d.y:g[2],.3);return findSpot('wind',x,y,12)}
  if(n==='smelter'){const d=first('drill','fer'),g=gisement('fer');if(!d&&!g)return null;const[x,y]=versDep(d?d.x:g[1],d?d.y:g[2],.4);return findSpot('smelter',x-2,y-2,12)}
  if(n==='cim'){const d=first('drill','calcaire'),g=gisement('calcaire');if(!d&&!g)return null;const[x,y]=versDep(d?d.x:g[1],d?d.y:g[2],.45);return findSpot('cim',x-3,y-2,12)}
  if(n==='gen'){const d=first('drill','charbon');const g=gisement('charbon');if(!g)return null;const[x,y]=versDep(d?d.x:g[1],d?d.y:g[2],.3);return findSpot('gen',x-3,y-3,12)}
  return null}
/* ---- les étapes ---- */
const TUS=[
  {t:'Avant l\'hiver · maquette 13 : le vrai début de partie',but:'Commencer',done:()=>true,lire:()=>`
    <p>Les robots ont balayé le monde. Sur cette île froide du Nord, le <b>Refuge</b> abrite les derniers humains. Le navire vient de débarquer leurs caisses à l'<b>entrepôt central</b> : <b>${LOT.bois} bois, ${LOT.lingot} lingots, ${LOT.beton} béton et ${LOT.charbon} charbon</b>. Pas une seule machine : tout est à bâtir.</p>
    <p>Le Refuge n'a qu'un besoin : <b>la chaleur</b>. Il brûle le charbon de l'entrepôt, énormément l'hiver. Si la chaleur tombe à zéro, la partie est perdue.</p>
    <p>Ce tutoriel te guide pas à pas. <b>Le jeu est en pause pendant que tu lis</b>, et <b>le calendrier reste arrêté au printemps</b> tant que tu t'installes : prends ton temps. Une balise jaune montre où construire.</p>
    <p class="small">Caméra : ZQSD ou flèches pour te déplacer, molette pour zoomer. Démolir (X) rembourse tout. Espace met en pause. Survole un bouton du menu pour voir sa fiche ; <b>I</b> ou un clic de la molette sur un bâtiment le reprend en main (pipette).</p>`},
  {t:'1. Le bois',k:()=>nbK('saw')?'belt':'saw',at:()=>nbK('saw')?null:'saw',obj:'Amener 5 bois à l\'entrepôt central',prog:()=>Math.min(5,recu('bois'))+' / 5',done:()=>recu('bois')>=5,lire:()=>`
    <p>Presque tout se construit avec du bois. Pose une <b>exploitation forestière</b> (touche <b>5</b>) au bord du bois signalé : plus il y a d'arbres autour, plus elle coupe. Elle marche sans électricité, et une deuxième ne coûte que du bois.</p>
    <p>Puis trace un <b>tapis</b> (touche <b>1</b>, en glissant) depuis sa trappe de sortie, la flèche, jusqu'à une trappe de l'<b>entrepôt central</b>. Tout ce qui entre dans l'entrepôt compte dans tes stocks.</p>`},
  {t:'2. Le vent',k:'wind',at:()=>nbK('wind')>=3?null:'wind',obj:'Poser 3 éoliennes',prog:()=>Math.min(3,nbK('wind'))+' / 3',done:()=>nbK('wind')>=3,lire:()=>`
    <p>Les machines ont besoin de courant, et au début il vient du <b>vent</b>. Pose <b>3 éoliennes</b> (touche <b>V</b>, catégorie Énergie) près du gisement de fer, là où iront les premières machines.</p>
    <p>Une éolienne donne jusqu'à ${WIND.kw} kW selon le vent et alimente les machines à ${PW.wind.cov} cases autour. Plus loin, des <b>poteaux</b> (touche <b>P</b>) portent le courant. Quand le vent faiblit, les machines ralentissent ; l'hiver, il souffle plus fort.</p>`},
  {t:'3. Le fer',k:()=>nbK('drill','fer')?'smelter':'drill',at:()=>nbK('drill','fer')?(nbK('smelter')?null:'smelter'):'fer',obj:'Amener 5 lingots à l\'entrepôt',prog:()=>Math.min(5,recu('lingot'))+' / 5',done:()=>recu('lingot')>=5,lire:()=>`
    <p>Pose une <b>foreuse</b> (touche <b>4</b>) sur le gisement de fer : elle sort 30 minerais par minute. Puis une <b>fonderie</b> (touche <b>6</b>) : un tapis de la foreuse à la fonderie, un autre de la fonderie à l'entrepôt. Les deux doivent être dans la zone d'une éolienne ou d'un poteau.</p>
    <p>Une foreuse nourrit deux fonderies : tu pourras en ajouter une deuxième plus tard.</p>`},
  {t:'4. Le béton',k:()=>nbK('drill','calcaire')?'cim':'drill',at:()=>nbK('drill','calcaire')?(nbK('cim')?null:'cim'):'calc',obj:'Amener 5 béton à l\'entrepôt',prog:()=>Math.min(5,recu('beton'))+' / 5',done:()=>recu('beton')>=5,lire:()=>`
    <p>Le <b>béton</b> sert aux bâtiments solides : centrale, fonderies, canons. Il vient du <b>calcaire</b>, la roche claire signalée. Une foreuse dessus, puis une <b>cimenterie</b> (touche <b>8</b>) : 2 calcaire donnent 1 béton. Une foreuse nourrit exactement une cimenterie.</p>
    <p>Relie la cimenterie à l'entrepôt, sans oublier le courant.</p>`},
  {t:'5. La chaleur',k:()=>nbK('drill','charbon')?'belt':'drill',at:()=>nbK('drill','charbon')?null:'charbon',obj:'Amener 10 charbon à l\'entrepôt',prog:()=>Math.min(10,recu('charbon'))+' / 10',done:()=>recu('charbon')>=10,lire:()=>`
    <p>Le Refuge brûle le charbon de l'entrepôt. Pour l'instant les caisses suffisent, mais l'hiver en dévorera ${besoinHiver()} en une seule saison. Pose une foreuse sur le <b>charbon</b> et amène-le à l'entrepôt.</p>`},
  {t:'6. Le vrai courant',k:()=>nbK('gen')?'drill':'gen',at:()=>nbK('gen')?(nbK('drill','charbon')>=2?null:'charbon2'):'gen',obj:'Allumer une centrale au charbon',prog:()=>nbK('gen')?'nourris-la de charbon':'à construire',done:()=>S.b.some(b=>b.k==='gen'&&(b.fuel>0||b.inv.charbon>0)),lire:()=>`
    <p>Les éoliennes ne suffiront pas longtemps. La <b>centrale au charbon</b> (touche <b>G</b>) donne 20 kW stables, quel que soit le vent. Elle coûte 10 béton et 8 lingots : ceux que tu viens de produire.</p>
    <p>Nourris-la avec une <b>deuxième foreuse de charbon</b>, et relie-la au réseau par des poteaux.</p>
    <p><b>Attention</b> : elle fume. Chaque cheminée fait monter la <b>signature</b> de l'usine (en haut, dans le bandeau du Refuge)… et quelque chose l'écoute.</p>`},
  {t:'7. Avant l\'hiver',free:true,obj:'Remplir la réserve de charbon avant l\'hiver',prog:()=>Math.floor(S.st.charbon)+' charbon / '+besoinHiver()+' pour l\'hiver',done:()=>S.season===3,lire:()=>`
    <p>Tu as les bases. <b>Le calendrier repart</b> : la fin du printemps, l'été, l'automne, puis l'hiver. L'hiver, les foreuses ralentissent de 40 % et le Refuge brûle ${nf(+(S.ref.pop*HEATR[3]).toFixed(1))} charbon par minute.</p>
    <p>Remplis la <b>réserve de charbon</b> de l'entrepôt avant l'hiver : il en faut environ <b>${besoinHiver()}</b> pour la saison (le bandeau du Refuge dit combien de temps elle tiendra). Une foreuse de charbon de plus ne serait pas de trop.</p>
    <p class="small">Les vitesses ×2 et ×4 sont en haut à droite.</p>`},
  {t:'Le premier hiver',but:'Continuer',done:()=>S.year>=1&&S.season>=1,lire:()=>`
    ${S.st.charbon<besoinHiver()?`<p class="tuobj"><b>Attention</b> : la réserve (${Math.floor(S.st.charbon)} charbon) ne tiendra pas tout l'hiver. Vite, une foreuse de charbon de plus !</p>`:''}<p>Le tutoriel s'arrête là : tu as tout ce qu'il faut. Si la réserve tient l'hiver, des survivants accosteront au printemps… et il faudra plus de chaleur.</p>
    <p>Quelques outils : <b>Maj + glisser</b> pose une rangée de bâtiments ; <b>Tab</b> ouvre la vue plan (copier-coller) ; <b>J</b> les recettes ; <b>B</b> le bilan des flux ; <b>I</b> la pipette. Une flèche de trappe <b>verte</b> touche déjà un tapis dans le bon sens ; une pastille au-dessus d'une machine dit ce qui lui manque.</p>
    <p>Le radar reste muet… pour l'instant.</p>`},
  {t:'Le radar s\'affole',k:()=>nbK('asm1')?'canon':'asm1',obj:'Charger un canon de munitions avant l\'automne',prog:()=>nbK('canon')?'amène-lui des munitions':'à construire',done:()=>S.b.some(b=>b.k==='canon'&&b.ammo>=1),lire:()=>`
    <p>« Ils nous ont trouvés. » À l'automne, des drones viendront voler les réserves de l'entrepôt, le charbon d'abord. Ils ne détruisent rien… mais un hiver sans charbon suffit.</p>
    <p>Le <b>canon</b> (touche <b>K</b>) les abat s'il a des <b>munitions</b>. Les munitions sortent d'une <b>assembleuse I</b> (touche <b>7</b>) : 1 lingot donne 2 munitions. Relie l'assembleuse au canon par un tapis ; plein, un canon laisse passer les munitions vers le suivant.</p>`}];
const val=v=>typeof v==='function'?v():v;
function tuCur(){const T=S&&S.tu;return T&&!T.off?TUS[T.i]:null}
function tuCible(){return S&&S.tu&&!S.modal?S.tu.cible:null}
// la balise se tait quand le bâtiment de l'étape est déjà en chantier (le joueur croyait devoir en bâtir un second), et n'est recalculée
// que si la carte a changé
const TU_K={fer:'drill',charbon:'drill',charbon2:'drill',calc:'drill',hangar:'depot',hangar2:'depot'};
function tuCalc(){const u=tuCur(),n=u&&u.at?val(u.at):null;const k=n&&(TU_K[n]||n);
  if(n&&S.gh&&S.gh.some(g=>g.k===k&&!g.gone)){S.tu.cible=null;S.tu.ck='';return}
  const ck=n+'|'+S.ver+'|'+(S.ghv||0)+'|'+(S.tu.i||0);if(ck===S.tu.ck)return;S.tu.ck=ck;S.tu.cible=n?tuSpot(n):null}
function tuMontrer(){const c=tuCible();if(!c||!R3||!R3.cam)return;R3.cam.tx=c[0]+c[2]/2;R3.cam.tz=c[1]+c[3]/2-2;R3.cam.dist=Math.min(R3.cam.dist,95)}
function tuLire(i){const T=S.tu,u=TUS[i];T.i=i;S.paused=true;S.modal='tuto';
  modal(`<h2>${u.t}</h2>${u.lire()}${u.obj?`<p class="tuobj">Objectif : <b>${u.obj}</b></p>`:''}<div class="acts">${i===0?'<button id="tuskip">Passer le tutoriel</button>':''}<button class="on" id="tugo">${u.but||'Compris'}</button></div>`);
  $('#tugo').onclick=()=>{audioInit();closeModal();if(u.free)T.freeze=false;S.paused=false;tuCalc();tuMontrer();tuPanel(true)};
  const sk=$('#tuskip');if(sk)sk.onclick=()=>{audioInit();closeModal();tuPasser();S.paused=false}}
function tuPasser(){S.tu.off=true;S.tu.freeze=false;tuPanel(true);toast('Tutoriel passé : le calendrier tourne. Premier raid à l\'automne de l\'an 2.','ok')}
// l'encart de l'objectif, à droite du menu
let tuKey='';
function tuPanel(force){let el=$('#tut');if(!el){el=document.createElement('div');el.id='tut';el.className='pn';document.body.appendChild(el);
    el.addEventListener('click',e=>{const id=e.target.id;if(id==='tuM')tuMontrer();else if(id==='tuR')tuLire(S.tu.i);else if(id==='tuX')tuPasser()})}
  const u=tuCur();if(!u||!u.obj||S.modal){el.hidden=true;tuKey='';return}el.hidden=false;
  const h=`<b>${u.t}</b><div class="o">${u.obj}</div><div class="pg">${u.prog?u.prog():''}</div>${S.tu.freeze?'<div class="fz">Calendrier arrêté pendant l\'installation</div>':''}<div class="bt">${u.at&&tuCible()?'<button id="tuM">Montrer</button>':''}<button id="tuR">Relire</button><button id="tuX">Passer le tutoriel</button></div>`;
  if(force||h!==tuKey){el.innerHTML=h;tuKey=h}}
// fait clignoter l'outil et sa catégorie
function tuBlink(){document.querySelectorAll('#tools .tu,#bnd .tu').forEach(b=>b.classList.remove('tu'));const u=tuCur();if(!u||!u.k||S.modal)return;const k=val(u.k);if(!k)return;
  if(k==='rch'){const r=document.querySelector('#bnd .rch');if(r)r.classList.add('tu');return}
  const b=document.querySelector(`#tools button[data-k="${k}"]`);if(b)b.classList.add('tu');else{const c=document.querySelector(`#tools button[data-cat="${catOf(k)}"]`);if(c)c.classList.add('tu')}}
function tuTick(){if(!DEBUT||!S||!S.tu)return;const T=S.tu;tuCalc();tuBlink();tuPanel();if(T.off||S.modal||S.over)return;const u=TUS[T.i];
  if(u.done&&u.done()){if(T.i+1<TUS.length){if(u.obj&&!u.free){toast('✓ '+u.obj,'ok');sfx('plan')}tuLire(T.i+1)}else{T.off=true;toast('Tutoriel terminé.','ok')}}}
if(DEBUT){setInterval(tuTick,300);
  const st=document.createElement('style');st.textContent=`
#tut{position:fixed;left:354px;top:186px;width:290px;padding:10px 13px;font-size:13px;z-index:5}
#tut b{display:block;font-size:14px;color:var(--ac);margin-bottom:3px}#tut .o{font-weight:600}#tut .pg{color:var(--mu);margin-top:2px;font-variant-numeric:tabular-nums}
#tut .fz{margin-top:5px;font-size:11.5px;color:var(--mu)}#tut .bt{display:flex;gap:5px;margin-top:8px;flex-wrap:wrap}#tut .bt button{padding:4px 8px;font-size:12px}#tut #tuX{margin-left:auto;opacity:.7}
#tut[hidden]{display:none}#mbox .tuobj{margin-top:10px;padding:7px 10px;border-radius:4px;background:rgba(242,180,49,.12);border:1px solid rgba(242,180,49,.4)}
#tools button.tu,#bnd .rch.tu{animation:tuB 1.1s ease-in-out infinite}@keyframes tuB{0%,100%{box-shadow:0 0 0 0 rgba(242,180,49,0)}50%{box-shadow:0 0 0 3px rgba(242,180,49,.75);border-color:#f2b431}}`;
  document.head.appendChild(st)}

/* ---- 3D : l'éolienne et la balise du tutoriel ---- */
const DEBHOOK={
  models(MODEL,H){const{T,M,mat,add,box,cyl}=H;
    const white=mat('#e9edf0',{roughness:.45,metalness:.1}),grey=mat('#b9c0c6',{roughness:.5,metalness:.3}),red=mat('#c8402e',{roughness:.5});
    MODEL.wind=(g,b)=>{const B=.16,HT=6.6;
      box(3.7,.16,3.7,0,0,0,M.concD,g);cyl(.62,.35,0,B,0,M.concD,g,16);
      add(new T.CylinderGeometry(.15,.3,HT,14),white,0,B+.35+HT/2,0,g);
      box(.62,1.05,.42,1.2,B,1.1,grey,g);box(.66,.06,.46,1.2,B+1.05,1.1,M.steelD,g);// armoire du transformateur
      const nac=new T.Group();nac.position.set(0,B+.35+HT,0);g.add(nac);
      box(.5,.48,1.25,0,-.12,-.2,white,nac);
      const rot=new T.Group();rot.position.set(0,.12,.5);nac.add(rot);
      const hub=add(new T.SphereGeometry(.24,12,8),white,0,0,0,rot);hub.scale.set(1,1,1.5);
      for(let i=0;i<3;i++){const bl=new T.Group();bl.rotation.z=i*Math.PI*2/3;rot.add(bl);box(.24,.8,.06,0,.15,0,white,bl);box(.18,.75,.05,0,.95,0,white,bl);box(.11,.2,.04,0,1.7,0,white,bl);box(.11,.12,.045,0,1.82,0,red,bl)}
      const lt=add(new T.SphereGeometry(.07,8,6),mat('#ff3b2a',{emissive:'#ff2010',emissiveIntensity:1.5}),0,.16,-.75,nac);lt.userData.dyn=1;
      rot.userData.dyn=1;nac.userData.dyn=1;
      return{anim(dt,t){rot.rotation.z-=dt*(b.staff?.6+2.8*windF():0);lt.material.emissiveIntensity=(t%2)<.25?2:.1}}}},
  init(o){const T=o.T,g=new T.Group();g.visible=false;o.scene.add(g);this.g=g;
    const am=new T.MeshBasicMaterial({color:0xffb000,depthTest:false,fog:false});
    this.fill=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffb000,transparent:true,opacity:.3,depthWrite:false,fog:false}));this.fill.renderOrder=4;g.add(this.fill);
    this.edge=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)),new T.LineBasicMaterial({color:0xffd27a,transparent:true,opacity:.9,depthWrite:false}));this.edge.renderOrder=4;g.add(this.edge);
    this.col=new T.Mesh(new T.CylinderGeometry(.5,.5,16,14,1,true),new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide}));this.col.position.y=8;g.add(this.col);
    this.arr=new T.Mesh(new T.ConeGeometry(1,2,4).rotateX(Math.PI),am);this.arr.renderOrder=12;g.add(this.arr)},
  draw(dt,t,o){if(!this.g)return;const c=DEBUT&&tuCible();if(!c){this.g.visible=false;return}const[x,y,w,h]=c;this.g.visible=true;
    this.g.position.set(x+w/2,.14,y+h/2);this.fill.scale.set(w,1,h);this.edge.scale.set(w+.2,1,h+.2);this.fill.material.opacity=.22+.12*Math.sin(t*4);
    const k=clamp(o.cam.dist*.018,1,3.2);this.arr.scale.set(k,k,k);this.col.scale.set(k,1,k);this.arr.position.y=4+1.5*k+Math.sin(t*3)*.7*k;this.arr.rotation.y=t*1.5}};
if(DEBUT){const base=window.R3HOOK||{};window.R3HOOK=Object.assign({},base,{models(M,H){if(base.models)base.models(M,H);DEBHOOK.models(M,H)},
  init(o){if(base.init)base.init(o);DEBHOOK.init(o)},draw(dt,t,o){if(base.draw)base.draw(dt,t,o);DEBHOOK.draw(dt,t,o)}})}
if(DEBUT)window.AH_DEB={removeB,findSpot,tuSpot,tuCalc,tuTick,recu,goalIn,route,place,why,step,get S(){return S},get R3(){return R3}};// pour les essais
