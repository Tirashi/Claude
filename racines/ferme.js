/* Racines : la ferme à aménager (grille de tuiles de 32 px, sprites du pack ×2, caméra qui suit le héros).
   On défriche (hache, pioche), on retourne la terre (houe), on sème, on arrose ; le bois et la pierre servent à
   fabriquer barrières, allées, arroseurs. Toucher une case : le héros y marche (chemin le plus court) puis agit.
   Chargé avant jeu.js ; jeu.js appelle window.RacinesFerme(C) avec ses outils (voir C plus bas). */
window.RacinesFerme=function(C){
const {g,IMG,W,H,S,HR,now}=C;
const TS=32,MW=18,MH=30,WET=6*HR;
/* ---------- les 19 cultures du pack : pousse en heures (seulement quand la terre est humide), prix ---------- */
const CULT=[
 ['radis','Radis',1,1,.5,4,10],['navet','Navet',1,13,1,6,15],['haricot','Haricot vert',13,3,2,10,28],['carotte','Carotte',13,11,2,10,26],
 ['oignon','Oignon',1,15,3,12,36],['fraise','Fraise',13,9,4,15,50],['patate','Patate douce',13,13,4,14,46],['betterave','Betterave',1,7,5,18,60],
 ['chou','Chou-fleur',1,3,6,20,75],['tomate','Tomate',13,17,6,22,80],['piment','Piment',1,11,8,25,100],['ble','Blé',13,7,8,12,60],
 ['mais','Maïs',13,5,10,30,130],['aubergine','Aubergine',1,19,12,35,160],['hibiscus','Hibiscus',1,17,12,40,170],['raisin','Raisin',13,1,16,45,230],
 ['carambole','Carambole',13,15,24,60,360],['citrouille','Citrouille',1,5,24,55,340],['pasteque','Pastèque',1,9,36,80,540]
].map(([k,n,pk,ry,h,graine,vente])=>({k,n,pk,y:ry*16,dur:h*HR,h,graine,vente,st:[],rec:[]}));
const CU={};CULT.forEach(c=>CU[c.k]=c);
const QUAL=[['',1],['argent',1.25],['or',1.5],['violette',2]];
const CUEIL={champi:['Champignon',15],fleur:['Fleur sauvage',6]};
function scan(){const s=C.mk(400,336),x=s.getContext('2d');x.drawImage(IMG.crops,0,0);
  const vide=(px,py)=>{const d=x.getImageData(px,py,16,32).data;for(let i=3;i<d.length;i+=4)if(d[i])return false;return true;};
  CULT.forEach(c=>{const h0=c.pk===1?8:20;for(let k=c.pk+1;k<h0;k++)if(!vide(k*16,c.y-16))c.st.push(k);for(let k=h0;k<h0+4;k++)if(!vide(k*16,c.y-16))c.rec.push(k);});}
/* ---------- objets ---------- */
const DEF={
 arbre:{hp:4,outil:'hache',res:['bois',4],puis:'souche',bloc:1,spr:['trees',54,8,36,56],nom:'Arbre'},
 fruitier:{hp:4,outil:'hache',res:['bois',4],puis:'souche',bloc:1,spr:['fruit',70,24,36,56],nom:'Pommier'},
 souche:{hp:2,outil:'hache',res:['bois',2],bloc:1,spr:['trees',100,40,23,24],nom:'Souche'},
 tronc:{hp:2,outil:'hache',res:['bois',3],bloc:1,spr:['forage',64,0,16,16],nom:'Branches'},
 buisson:{hp:1,outil:'hache',res:['bois',1],bloc:1,nom:'Buisson'},
 rocher:{hp:2,outil:'pioche',res:['pierre',2],bloc:1,nom:'Rocher'},
 herbe:{hp:1,outil:null,spr:['forage',48,0,16,16],nom:'Mauvaise herbe'},
 champi:{hp:1,outil:null,cueille:'champi',nom:'Champignon'},
 fleur:{hp:1,outil:null,cueille:'fleur',nom:'Fleur sauvage'},
 bord:{hp:0,bloc:1,spr:['trees',54,8,36,56]},
 /* fabriqués */
 barriere:{fab:1,bloc:1,nom:'Barrière'},
 portail:{fab:1,bloc:0,nom:'Portail'},
 arroseur:{fab:1,bloc:1,nom:'Arroseur',zone:1},
 arroseur2:{fab:1,bloc:1,nom:'Arroseur de cuivre',zone:2},
 epouvantail:{fab:1,bloc:1,spr:['objects',0,0,16,32],nom:'Épouvantail'},
 lanterne:{fab:1,bloc:1,spr:['objects',80,32,16,32],nom:'Lanterne'},
 /* décor fixe */
 lampe:{bloc:1,spr:['objects',80,32,16,32]},boite:{bloc:1,spr:['objects',48,48,16,16]},caisse:{bloc:1,spr:['objects',80,0,16,32],nom:'Caisse du marché'}
};
const FAB=[
 ['barriere','Barrière',{bois:1}],['portail','Portail',{bois:2}],['allee','Allée de terre',{}],['dalles','Allée de pierre',{pierre:1}],
 ['arroseur','Arroseur',{pierre:2,bois:1}],['arroseur2','Arroseur de cuivre',{cuivre:2,pierre:2}],['lanterne','Lanterne',{bois:2,pierre:1}],['epouvantail','Épouvantail',{bois:4}]
];
const SOL={herbe:0,terre:1,allee:2,dalles:3};
/* ---------- état ---------- */
let sol,obj,cul,wet,F={argent:20,graines:{radis:6,navet:2},sac:{},cult:'radis',fab:'barriere',spawn:0,vu:false};
const P={x:4*TS+16,y:7*TS+26,path:[],face:0,anim:null,act:null,moving:false};
const cam={x:0,y:0};
const grid=v=>{const a=[];for(let y=0;y<MH;y++)a.push(Array(MW).fill(v));return a;};
function hs(x,y){let h=(x*73856093)^(y*19349663);h=(h^(h>>>13))*1274126177;return (h>>>0)%1000;}
const BAT={maison:{x0:2,x1:5,y0:3,y1:5,porte:[3,6],scene:'maison',spr:[104,15,64,68],cx:4*TS,by:6*TS},
  grange:{x0:9,x1:14,y0:2,y1:5,porte:[12,6],scene:'grange',spr:[11,516,90,81],cx:12*TS+8,by:6*TS},
  mine:{x0:13,x1:15,y0:22,y1:23,porte:[14,24],scene:'mine',im:'mines',spr:[96,192,48,60],cx:14*TS+16,by:24*TS}};
/* l'enclos des bêtes, devant la grange (barrières que le joueur peut déplacer, portail sous la porte) */
function enclos(){for(let y=7;y<=12;y++)for(let x=10;x<=16;x++){if(obj[y][x]&&obj[y][x].k!=='bord')obj[y][x]=null;sol[y][x]=sol[y][x]===SOL.terre?0:sol[y][x];cul[y][x]=null;
  if(y===7||y===12||x===10||x===16)obj[y][x]={k:x===12&&y===7?'portail':'barriere'};}F.enclos=1;}
/* une allée à travers la forêt jusqu'à l'entrée de la mine */
function route(){const r=[];for(let y=7;y<=24;y++)r.push([9,y]);for(let x=10;x<=14;x++)r.push([x,24]);
  r.forEach(([x,y])=>{if(sol[y][x]===SOL.terre||cul[y][x])return;if(obj[y][x]&&obj[y][x].k!=='bord')obj[y][x]=null;if(!sol[y][x])sol[y][x]=SOL.allee;});F.route=1;}
function degager(){for(const k in BAT){const b=BAT[k];for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++)obj[y][x]=null;obj[b.porte[1]][b.porte[0]]=null;}}
function inBat(x,y){for(const k in BAT){const b=BAT[k];if(x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1)return b;}return null;}
function neuve(){
  sol=grid(0);obj=grid(null);cul=grid(null);wet=grid(0);
  const put=(k,x,y)=>{if(x<0||y<0||x>=MW||y>=MH||obj[y][x]||inBat(x,y))return false;obj[y][x]={k,hp:DEF[k].hp};return true;};
  for(let x=1;x<=15;x++)sol[6][x]=SOL.allee;for(let y=7;y<=9;y++)sol[y][4]=SOL.allee;
  /* lisière : arbres de bordure */
  for(let y=1;y<MH;y+=2){put('bord',0,y);put('bord',MW-1,y+1);}
  for(let x=1;x<MW-1;x+=2)put('bord',x,MH-1);
  [0,7,16].forEach(x=>put('bord',x,1));
  put('lampe',6,5);put('boite',1,5);put('caisse',7,5);route();
  /* la nature sauvage : clairsemée près de la maison, dense plus bas */
  let n=0;
  for(let y=7;y<MH-1;y++)for(let x=1;x<MW-1;x++){
    if(sol[y][x])continue;const r=hs(x*7+3,y*13+5),dense=y>=12;
    if(y<=9&&x>=2&&x<=8)continue;if(y>=20&&y<=26&&x>=11)continue;
    const p=dense?r/1400:r/2800;
    if(p<.08){if(!obj[y][x-1]&&!(y>0&&obj[y-1][x]&&DEF[obj[y-1][x].k].spr&&obj[y-1][x].k==='arbre'))put(hs(x,y)%9===0?'fruitier':'arbre',x,y);}
    else if(p<.15)put('rocher',x,y);
    else if(p<.19)put('souche',x,y);
    else if(p<.23)put('tronc',x,y);
    else if(p<.30)put('buisson',x,y);
    else if(p<.42)put('herbe',x,y);
    else if(p<.45)put(hs(y,x)%2?'champi':'fleur',x,y);
  }
  enclos();
  F.spawn=now();
}
/* ---------- utilitaires de grille ---------- */
const dans=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
function bloque(x,y){if(!dans(x,y))return true;if(inBat(x,y))return true;const o=obj[y][x];return !!(o&&DEF[o.k].bloc);}
function arrose(x,y){ /* couvert par un arroseur ? */
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const a=x+dx,b=y+dy;if(!dans(a,b))continue;const o=obj[b][a];if(!o)continue;
    if(o.k==='arroseur'&&Math.abs(dx)+Math.abs(dy)===1)return true;if(o.k==='arroseur2'&&Math.abs(dx)<=1&&Math.abs(dy)<=1&&(dx||dy))return true;}
  return false;}
const humide=(x,y,t)=>sol[y][x]===SOL.terre&&(arrose(x,y)||wet[y][x]>t);
/* croissance : on compte le temps passé en terre humide depuis le dernier calcul */
const duree=c=>c.f?C.SPDEF[c.f].dur:CU[c.k].dur;
function pousse(x,y,t){const c=cul[y][x];if(!c)return;t=t||now();if(t<=c.t)return;const avant=c.g;
  if(arrose(x,y))c.g+=t-c.t;else{const fin=Math.min(t,wet[y][x]);if(fin>c.t)c.g+=fin-c.t;}c.t=t;
  if(c.f&&!c.b&&c.g>=duree(c)){c.b=t-(c.g-duree(c));c.nx=c.b+GRAINES;}}
function toutPousser(t){for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(cul[y][x])pousse(x,y,t);}
const GRAINES=12*HR;
function stade(c){if(c.f){const k=c.g/duree(c);return k<.2?0:k<.55?1:k<1?2:3;}const cu=CU[c.k],n=cu.st.length;if(c.g>=cu.dur)return n-1;return Math.min(n-2,Math.floor(c.g/cu.dur*(n-1)));}
const mur=c=>c.g>=duree(c);
const nomC=c=>c.f?C.SPDEF[c.f].n:CU[c.k].n;
/* ---------- chemin le plus court (BFS sur la grille) ---------- */
function chemin(fx,fy,buts){
  const key=(x,y)=>y*MW+x,prev=new Map([[key(fx,fy),-1]]),q=[[fx,fy]];
  const ok=new Set(buts.map(([x,y])=>key(x,y)));
  for(let i=0;i<q.length;i++){const [x,y]=q[i];if(ok.has(key(x,y))){const p=[];let k=key(x,y);while(k!==-1){p.unshift([k%MW,(k/MW)|0]);k=prev.get(k);}return p;}
    [[0,1],[0,-1],[1,0],[-1,0]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy,k=key(a,b);if(!dans(a,b)||prev.has(k)||bloque(a,b))return;prev.set(k,key(x,y));q.push([a,b]);});}
  return null;
}
const tuileDe=()=>[Math.floor(P.x/TS),Math.floor(P.y/TS)];
function allerVers(tx,ty,act,surPlace){
  const [px,py]=tuileDe();
  let buts=[[tx,ty+1],[tx-1,ty],[tx+1,ty],[tx,ty-1]].filter(([x,y])=>!bloque(x,y));
  if(surPlace&&!bloque(tx,ty))buts=[[tx,ty]];
  if(!buts.length&&!bloque(tx,ty))buts=[[tx,ty]];
  const p=chemin(px,py,buts);
  if(!p){C.bulle('Je ne peux pas y aller',...ecran(tx*TS+16,ty*TS));return;}
  p.shift();P.path=p;P.act=act?()=>{if(!(tx===Math.floor(P.x/TS)&&ty===Math.floor(P.y/TS))){const dx=tx*TS+16-P.x,dy=ty*TS+20-P.y;P.face=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3);}act();}:null;
}
const ecran=(x,y)=>[x-cam.x,y-cam.y];
function geste(kind,cb,dur){P.anim={t0:S.t,dur:dur||460,kind,cb};}
/* ---------- actions ---------- */
function gagner(k,n,x,y){C.gain(k,n,x,y);}
function majArgent(){C.argent(F.argent);}
function cueillir(x,y,o){const d=DEF[o.k];obj[y][x]=null;
  if(d.cueille){F.sac['f:'+d.cueille]=(F.sac['f:'+d.cueille]||0)+1;C.floatTxt('+1 '+CUEIL[d.cueille][0],x*TS+16,y*TS);}
  else{C.floatTxt('Arrachée',x*TS+16,y*TS);if(Math.random()<.12){const c=CULT[hs(x+y,Date.now()%97)%4];F.graines[c.k]=(F.graines[c.k]||0)+1;C.floatTxt('+1 graine de '+c.n.toLowerCase(),x*TS+16,y*TS-18);C.dock();}}
  C.save();}
function frapper(x,y,o){const d=DEF[o.k];
  geste(d.outil==='hache'?'chop':'mine',()=>{if(obj[y][x]!==o)return;o.hp--;o.sh=1;C.eclat(x*TS+16,y*TS+16,d.outil==='hache'?'#9a6a3a':'#a8a8a0');
    if(o.hp<=0){gagner(d.res[0],d.res[1],x*TS+16,y*TS-6);if(d.puis){obj[y][x]={k:d.puis,hp:DEF[d.puis].hp};}else obj[y][x]=null;}
    C.save();});}
function recolter(x,y){const c=cul[y][x],cu=CU[c.k],r=Math.random(),q=r<.7?0:r<.9?1:r<.98?2:3;
  cul[y][x]=null;F.sac[c.k+':'+q]=(F.sac[c.k+':'+q]||0)+1;
  C.floatTxt(cu.n+(q?' '+QUAL[q][0]+' ★':''),x*TS+16,y*TS-4);C.save();}
function infoCulture(x,y){const c=cul[y][x],t=now();pousse(x,y,t);
  const reste=duree(c)-c.g,h=humide(x,y,t);
  if(c.f&&mur(c)){C.decouvrir(c.f);C.bulle(nomC(c)+' · graines '+(t>=c.nx?'prêtes !':'dans '+C.fmt(c.nx-t)),...ecran(x*TS+16,y*TS-30));return;}
  C.bulle(nomC(c)+' · '+(mur(c)?'prête !':(c.f?'fleurit':'mûre')+' dans '+C.fmt(reste)+(h?'':' de terre humide · elle a soif')),...ecran(x*TS+16,y*TS-10));}
/* une fleur épanouie donne deux graines toutes les 12 h ; une sur cinq peut devenir une espèce voisine */
function grainesFleur(x,y){const c=cul[y][x],t=now(),R=C.RING,i=R.indexOf(c.f);
  for(let k=0;k<2;k++){let sp=c.f;if(Math.random()<.22){const v=[R[(i+1)%R.length],R[(i+R.length-1)%R.length],R[(i+2)%R.length],R[(i+R.length-2)%R.length]];sp=v[Math.floor(Math.random()*v.length)];}
    C.S.seeds[sp]=(C.S.seeds[sp]||0)+1;C.floatTxt('+1 graine de '+C.SPDEF[sp].n,x*TS+16,y*TS-6-k*18);C.decouvrir(sp);}
  c.nx=t+GRAINES;C.dock();C.save();}
function agir(x,y){
  const t=now(),o=obj[y][x],c=cul[y][x],s=sol[y][x],tool=S.tool,[sx,sy]=ecran(x*TS+16,y*TS-6);
  if(o){const d=DEF[o.k];
    if(o.k==='caisse'){marche();return;}
    if(d.fab){if(tool==='construire'||tool==='main'){reprendre(x,y);}else C.bulle(d.nom+' · le marteau la reprend',sx,sy);return;}
    if(!d.hp)return;
    if(!d.outil){cueillir(x,y,o);return;}
    if(tool!==d.outil){C.bulle(d.nom+' : il me faut '+(d.outil==='hache'?'la hache':'la pioche'),sx,sy);return;}
    frapper(x,y,o);return;}
  if(c){
    if(tool==='houe'){geste('hoe',()=>{if(c.f)C.S.seeds[c.f]=(C.S.seeds[c.f]||0)+1;cul[y][x]=null;C.floatTxt(c.f?'Arrachée (graine rendue)':'Arrachée',x*TS+16,y*TS);C.dock();C.save();});return;}
    if(c.f&&mur(c)&&tool!=='arrosoir'){pousse(x,y,t);C.decouvrir(c.f);if(t>=c.nx){geste('idle',()=>grainesFleur(x,y),200);return;}infoCulture(x,y);return;}
    if(mur(c)&&tool!=='arrosoir'){geste('idle',()=>recolter(x,y),200);return;}
    if(tool==='arrosoir'){geste('water',()=>{pousse(x,y,t);wet[y][x]=now()+WET;C.eau(x*TS+16,y*TS+28);C.save();});return;}
    infoCulture(x,y);return;}
  if(tool==='houe'){
    if(s===SOL.herbe){geste('hoe',()=>{sol[y][x]=SOL.terre;wet[y][x]=0;C.save();});return;}
    if(s===SOL.terre){geste('hoe',()=>{sol[y][x]=SOL.herbe;wet[y][x]=0;C.save();});return;}
    C.bulle('On ne laboure pas une allée (le marteau la reprend)',sx,sy);return;}
  if(tool==='arrosoir'){if(s===SOL.terre){geste('water',()=>{wet[y][x]=now()+WET;C.eau(x*TS+16,y*TS+28);C.save();});}else C.bulle('Rien à arroser ici',sx,sy);return;}
  if(tool==='graines'){
    if(s!==SOL.terre){C.bulle('Il faut d’abord retourner la terre (la houe)',sx,sy);return;}
    const k=F.cult,fl=k.startsWith('f:'),sp=k.slice(2),stock=fl?C.S.seeds:F.graines,cle=fl?sp:k;
    if(!(stock[cle]>0)){C.bulle(fl?'Plus de graines de cette fleur':'Plus de graines : va à la caisse du marché',sx,sy);return;}
    stock[cle]--;cul[y][x]=fl?{f:sp,g:0,t}:{k,g:0,t};C.floatTxt(fl?C.SPDEF[sp].n:CU[k].n,x*TS+16,y*TS);C.graine(x*TS+16,y*TS+20);
    if(!(stock[cle]>0)){const autre=CULT.find(q=>F.graines[q.k]>0);if(autre)F.cult=autre.k;else{const f=C.RING.find(q=>C.S.seeds[q]>0);if(f)F.cult='f:'+f;}}
    C.dock();C.save();return;}
  if(tool==='construire'){construire(x,y);return;}
}
function construire(x,y){
  const [sx,sy]=ecran(x*TS+16,y*TS-6),f=FAB.find(q=>q[0]===F.fab),cout=f[2];
  if(cul[y][x]){C.bulle('Une culture pousse ici',sx,sy);return;}
  const sur=F.fab==='allee'||F.fab==='dalles';
  if(sur){const v=SOL[F.fab];
    if(sol[y][x]===v){reprendre(x,y);return;}
    if(sol[y][x]===SOL.terre){C.bulle('Rebouche d’abord la terre (la houe)',sx,sy);return;}
    if(!C.canPay(cout)){C.bulle('Il manque : '+C.costPlain(cout),sx,sy);return;}
    if(sol[y][x])rendre(sol[y][x]===SOL.dalles?{pierre:1}:{});
    C.pay(cout);sol[y][x]=v;C.save();C.strip();return;}
  if(!C.canPay(cout)){C.bulle('Il manque : '+C.costPlain(cout),sx,sy);return;}
  const [px,py]=tuileDe();if(px===x&&py===y){C.bulle('Je suis dessus !',sx,sy);return;}
  C.pay(cout);obj[y][x]={k:F.fab};C.floatTxt('Posé !',x*TS+16,y*TS);toutPousser();C.save();C.strip();
}
function rendre(c){Object.keys(c).forEach(k=>S.res[k]=(S.res[k]||0)+c[k]);}
function reprendre(x,y){const o=obj[y][x],t=now();
  if(o&&DEF[o.k].fab){toutPousser(t);const f=FAB.find(q=>q[0]===o.k);rendre(f[2]);obj[y][x]=null;C.floatTxt('Repris',x*TS+16,y*TS);C.save();C.strip();return;}
  if(sol[y][x]===SOL.allee||sol[y][x]===SOL.dalles){rendre(sol[y][x]===SOL.dalles?{pierre:1}:{});sol[y][x]=SOL.herbe;C.floatTxt('Repris',x*TS+16,y*TS);C.save();C.strip();}
}
/* ---------- le marché : vendre la récolte, acheter des graines ---------- */
function prixSac(k){const [a,b]=k.split(':');if(a==='f')return CUEIL[b][1];return Math.round(CU[a].vente*QUAL[+b][1]);}
function nomSac(k){const [a,b]=k.split(':');if(a==='f')return CUEIL[b][0];return CU[a].n+(+b?' '+QUAL[+b][0]+' ★':'');}
function icSac(k){const [a,b]=k.split(':');if(a==='f')return a==='f'&&b==='champi'?C.icon('forage',0,0):C.icon('natdecor',0,32);const cu=CU[a];return C.icon('crops',cu.rec[+b]*16,cu.y);}
function marche(){
  const cles=Object.keys(F.sac).filter(k=>F.sac[k]>0),tot=cles.reduce((s,k)=>s+prixSac(k)*F.sac[k],0);
  let h='<h1>Le marché</h1><small>'+F.argent+' pièces · la récolte se vend ici, les graines s’achètent ici</small>';
  h+='<h2 class="mh">Vendre</h2>';
  h+=cles.length?'<div class="sac">'+cles.map(k=>`<div><img class="ic" src="${icSac(k)}">${nomSac(k)} ×${F.sac[k]}<br><small>${prixSac(k)} p. pièce</small></div>`).join('')+'</div><button class="gros" id="vendre">Tout vendre · '+tot+' pièces</button>':'<p class="vide">Rien à vendre : récolte d’abord tes cultures.</p>';
  h+='<h2 class="mh">Graines</h2><div class="boutique">'+CULT.map(c=>`<div><img class="ic" src="${C.icon('crops',c.pk*16,c.y)}"><b>${c.n}</b><small>${c.h<1?c.h*60+' min':c.h+' h'} · vend ${c.vente}</small><span>×${F.graines[c.k]||0}</span><button data-k="${c.k}" data-n="1" ${F.argent<c.graine?'disabled':''}>${c.graine} p.</button><button data-k="${c.k}" data-n="5" ${F.argent<c.graine*5?'disabled':''}>×5</button></div>`).join('')+'</div>';
  h+='<small>Une culture ne pousse que dans une terre humide : un arrosage tient '+WET/HR+' h, un arroseur arrose tout seul.</small>';
  C.over(h);
  const v=document.getElementById('vendre');if(v)v.onclick=()=>{F.argent+=tot;cles.forEach(k=>delete F.sac[k]);majArgent();C.save();marche();C.toast('+'+tot+' pièces');};
  document.querySelectorAll('.boutique button').forEach(b=>b.onclick=()=>{const c=CU[b.dataset.k],n=+b.dataset.n;if(F.argent<c.graine*n)return;F.argent-=c.graine*n;F.graines[c.k]=(F.graines[c.k]||0)+n;F.cult=c.k;majArgent();C.dock();C.save();marche();});
}
/* ---------- la bande du bas : graines ou objets à fabriquer ---------- */
function bande(){
  const st=document.getElementById('strip');
  if(S.scene!=='ferme'){if(!S.edit)st.classList.add('hide');return;}
  if(S.tool!=='graines'&&S.tool!=='construire'){st.classList.add('hide');return;}
  st.innerHTML='';st.classList.remove('hide');
  const bt=(src,nom,sub,sel,f)=>{const b=document.createElement('button');b.className=sel?'sel':'';b.innerHTML=`<img src="${src}"><span>${nom}</span><small>${sub}</small>`;b.onclick=f;st.appendChild(b);};
  if(S.tool==='graines'){
    const own=CULT.filter(c=>F.graines[c.k]>0);
    own.forEach(c=>bt(C.icon('crops',c.pk*16,c.y),c.n.split(' ')[0],'×'+F.graines[c.k],F.cult===c.k,()=>{F.cult=c.k;bande();C.dock();}));
    C.RING.filter(k=>C.S.seeds[k]>0).forEach(k=>bt(C.ICU['s_'+k],C.SPDEF[k].n.split('-')[0],'fleur ×'+C.S.seeds[k],F.cult==='f:'+k,()=>{F.cult='f:'+k;bande();C.dock();}));
    bt(C.uiSrc('cart'),'Marché',own.length?'acheter':'plus de graines',false,()=>allerVers(7,5,marche));
  } else FAB.forEach(([k,n,c])=>bt(iconeFab(k),n,Object.keys(c).length?Object.keys(c).map(r=>c[r]+' '+C.LBL[r].toLowerCase()).join(', '):'gratuit',F.fab===k,()=>{F.fab=k;bande();}));
}
const ICF={};
function iconeFab(k){if(ICF[k])return ICF[k];const c=C.mk(16,16),x=c.getContext('2d');
  if(k==='barriere')x.drawImage(IMG.fences,0,0,16,16,0,0,16,16);
  else if(k==='allee')x.drawImage(IMG.allee,9*16,2*16,16,16,0,0,16,16);
  else if(k==='dalles')x.drawImage(IMG.dalles,9*16,2*16,16,16,0,0,16,16);
  else if(k==='arroseur')x.drawImage(IMG.sprink,16,16,16,16,0,0,16,16);
  else if(k==='arroseur2')x.drawImage(IMG.sprink,16,64,16,16,0,0,16,16);
  else{const s=DEF[k].spr;x.drawImage(IMG[s[0]],s[1],s[2],s[3],s[4],0,0,8,16);x.drawImage(IMG[s[0]],s[1],s[2],s[3],s[4],4,0,8,16);}
  return ICF[k]=c.toDataURL();}
/* ---------- dessin ---------- */
const FC={0:[3,3],1:[3,2],2:[0,0],3:[0,3],4:[3,0],5:[3,1],6:[0,1],7:[0,2],8:[2,0],9:[2,3],10:[1,0],11:[1,3],12:[2,1],13:[2,2],14:[1,1],15:[1,2]};
const T=(im,c,r,x,y)=>g.drawImage(IMG[im],c*16,r*16,16,16,x,y,TS,TS);
const spr=(im,sx,sy,w,h,cx,by)=>g.drawImage(IMG[im],sx,sy,w,h,Math.round(cx-w),Math.round(by-h*2),w*2,h*2);
function dessinObj(o,x,y){const d=DEF[o.k],cx=x*TS+16,by=y*TS+TS,sh=o.sh>0?Math.sin(S.t/25)*o.sh*2:0;
  if(o.k==='barriere'||o.k==='portail'){const f=(a,b)=>dans(a,b)&&obj[b][a]&&(obj[b][a].k==='barriere'||obj[b][a].k==='portail');const m=(f(x,y-1)?1:0)+(f(x+1,y)?2:0)+(f(x,y+1)?4:0)+(f(x-1,y)?8:0),[fc,fr]=FC[m];
    if(o.k==='barriere'){T('fences',fc,fr,x*TS,y*TS);return;}
    /* portail ouvert : seulement les deux poteaux */
    g.drawImage(IMG.fences,fc*16,fr*16,5,16,x*TS,y*TS,10,TS);g.drawImage(IMG.fences,fc*16+11,fr*16,5,16,x*TS+22,y*TS,10,TS);return;}
  if(o.k==='arroseur'||o.k==='arroseur2'){const r=o.k==='arroseur'?0:48,fr=1+Math.floor(S.t/160)%4;g.globalAlpha=.55;g.drawImage(IMG.sprink,fr*48,r,48,48,x*TS-TS,y*TS-TS,96,96);g.globalAlpha=1;g.drawImage(IMG.sprink,16,r+16,16,16,x*TS,y*TS,TS,TS);return;}
  if(o.k==='rocher'){g.drawImage(IMG.stones,(1+x%2)*16,(y%3)*16,16,16,x*TS+sh,y*TS,TS,TS);return;}
  if(o.k==='buisson'){g.drawImage(IMG.natdecor,(x%4)*16,16,16,16,x*TS+sh,y*TS,TS,TS);return;}
  if(o.k==='champi'){g.drawImage(IMG.forage,(x%2)*16,0,16,16,x*TS,y*TS,TS,TS);return;}
  if(o.k==='fleur'){g.drawImage(IMG.natdecor,(x%4)*16,(2+y%2)*16,16,16,x*TS,y*TS,TS,TS);return;}
  const s=d.spr;spr(s[0],s[1],s[2],s[3],s[4],cx+sh,by);}
function hauteur(o){const s=DEF[o.k].spr;return s?s[4]*2:TS;}
const PSC=2/3,putF=(cv,cx,by)=>g.drawImage(cv,Math.round(cx-cv.width*PSC/2),Math.round(by-cv.height*PSC),cv.width*PSC,cv.height*PSC);
function dessinFleur(c,x,y){const i=stade(c),P=C.SPDEF[c.f],cx=x*TS+16,by=y*TS+TS-2,SP=C.SPR;
  if(i===0)putF(SP.seeds,cx,by);else if(i===1)putF(SP.sprout,cx,by);else if(i===2){putF(SP.budp,cx,by);g.fillStyle=P.bud;g.fillRect(cx-2,by-SP.budp.height*PSC+1,4,4);}
  else{putF(P.fleur,cx+Math.round(Math.sin(S.t/700+x)*0.7),by);if(c.nx&&now()>=c.nx){g.fillStyle='#fff3a0';g.fillRect(cx+10,by-54+Math.round(Math.sin(S.t/300+x)*2),4,4);}}}
function dessinCulture(c,x,y){if(c.f){dessinFleur(c,x,y);return;}const cu=CU[c.k],i=stade(c);g.drawImage(IMG.crops,cu.st[i]*16,cu.y-16,16,32,x*TS,y*TS+TS-64+2,TS,64);
  if(mur(c)){const by=y*TS-14+Math.sin(S.t/220+x)*2;g.fillStyle='rgba(255,251,233,.95)';g.beginPath();g.arc(x*TS+16,by,9,0,7);g.fill();g.drawImage(IMG.crops,cu.rec[0]*16,cu.y,16,16,x*TS+8,by-8,16,16);}}
function dessinHeros(){const f=P.face,dir=f===0?'down':f===3?'up':'side',flip=f===1;let kind,fr;
  if(P.anim){kind=P.anim.kind;const n=kind==='idle'?6:7,k=(S.t-P.anim.t0)/P.anim.dur;fr=Math.min(n-1,Math.floor(k*n));}
  else if(P.moving){kind='walk';fr=Math.floor(S.t/100)%6;}else{kind='idle';fr=Math.floor(S.t/260)%6;}
  const im=IMG['boy_'+kind+'_'+dir],x=Math.round(P.x),y=Math.round(P.y);
  if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(im,fr*64,0,64,64,-64,y-82,128,128);g.restore();}else g.drawImage(im,fr*64,0,64,64,x-64,y-82,128,128);}
function draw(){
  const t=now(),x0=Math.max(0,Math.floor(cam.x/TS)),x1=Math.min(MW-1,Math.floor((cam.x+W)/TS)),y0=Math.max(0,Math.floor(cam.y/TS)),y1=Math.min(MH-1,Math.floor((cam.y+H)/TS));
  g.fillStyle='#3f7a1c';g.fillRect(cam.x,cam.y,W,H);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=hs(x,y)%10;T('grass',k<6?3:k<8?4:5,0,x*TS,y*TS);}
  const on=v=>(a,b)=>dans(a,b)&&sol[b][a]===v;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const s=sol[y][x];if(!s)continue;
    if(s===SOL.terre){const [a,b]=C.blobTuile(on(SOL.terre),x,y);T(humide(x,y,t)?'wetdirt':'dirt',a,b,x*TS,y*TS);}
    else{const [a,b]=C.blobTuile(on(s),x,y);T(s===SOL.allee?'allee':'dalles',a,b,x*TS,y*TS);}}
  const L=[];
  for(let y=y0;y<=Math.min(MH-1,y1+4);y++)for(let x=x0;x<=x1;x++){
    const o=obj[y][x];if(o){const plat=o.k==='barriere'||o.k==='champi'||o.k==='fleur'||o.k==='herbe';L.push([y*TS+(plat?TS-6:TS),()=>dessinObj(o,x,y)]);}
    const c=cul[y][x];if(c)L.push([y*TS+TS-2,()=>dessinCulture(c,x,y)]);}
  for(const k in BAT){const b=BAT[k];L.push([b.by,()=>{g.drawImage(IMG[b.im||'build'],b.spr[0],b.spr[1],b.spr[2],b.spr[3],b.cx-b.spr[2],b.by-b.spr[3]*2,b.spr[2]*2,b.spr[3]*2);}]);}
  C.ANIM.forEach(a=>{if(a.x>cam.x-80&&a.x<cam.x+W+80)L.push([a.y,()=>dessinBete(a)]);});
  L.push([P.y,dessinHeros]);
  L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  /* case visée par l'outil en cours */
  if(P.cible&&S.t-P.cible[2]<700){g.strokeStyle='rgba(255,255,255,'+(.8-(S.t-P.cible[2])/900)+')';g.lineWidth=2;g.strokeRect(P.cible[0]*TS+1,P.cible[1]*TS+1,TS-2,TS-2);}
}
function dessinBete(a){const im=IMG[a.sheet],f=a.face,row=f===0?2:f===3?0:4,flip=f===1;
  const n=a.moving?Math.floor(S.t/130+a.t*7)%10:0,r=row+(n>=6?1:0),c=n%6,x=Math.round(a.x),y=Math.round(a.y);
  if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(im,c*64,r*64,64,64,-64,y-100,128,128);g.restore();}else g.drawImage(im,c*64,r*64,64,64,x-64,y-100,128,128);
  if(a.ready){const by=y-a.h-4+Math.sin(S.t/300+a.t)*2,ic=C.IC[a.prod];g.fillStyle='rgba(255,251,233,.95)';g.strokeStyle='#6d3a1b';g.lineWidth=2;g.beginPath();g.arc(x,by-8,12,0,7);g.fill();g.stroke();g.drawImage(ic,x-9,by-17,18,18);}}
/* les bêtes restent dans la zone qu'on atteint depuis l'enclos sans passer une barrière ni un portail (au plus 90 cases, sinon près de la grange) */
let zone=[],zt=0;
function calcZone(){const s0=[13,9],vu=new Set([s0[1]*MW+s0[0]]),q=[s0];
  for(let i=0;i<q.length&&q.length<=90;i++){const [x,y]=q[i];[[0,1],[0,-1],[1,0],[-1,0]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy,k=b*MW+a;if(!dans(a,b)||vu.has(k)||bloque(a,b)||(obj[b][a]&&obj[b][a].k==='portail')||sol[b][a]===SOL.terre)return;vu.add(k);q.push([a,b]);});}
  if(q.length>90){zone=[];for(let y=8;y<=11;y++)for(let x=10;x<=16;x++)if(!bloque(x,y))zone.push([x,y]);}else zone=q;}
function betes(dt){zt-=dt;if(zt<=0){zt=2;calcZone();}if(!zone.length)return;
  C.ANIM.forEach(a=>{
    if(!a.ici){const [x,y]=zone[Math.floor(Math.random()*zone.length)];a.x=x*TS+16;a.y=y*TS+24;a.tx=a.x;a.ty=a.y;a.h0=a.h0||a.h;a.h=a.h0*2/3;a.ici=1;}
    const tx=Math.floor(a.x/TS),ty=Math.floor(a.y/TS);if(!zone.some(z=>z[0]===tx&&z[1]===ty)&&!a.moving){const [x,y]=zone[0];a.tx=x*TS+16;a.ty=y*TS+24;}
    if(Math.random()<dt*.3){const [x,y]=zone[Math.floor(Math.random()*zone.length)];a.tx=x*TS+16;a.ty=y*TS+24;}
    const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
    if(d>2){const v=(a.k==='hen'?28:18)*dt;a.moving=true;a.x+=dx/d*Math.min(v,d);a.y+=dy/d*Math.min(v,d);a.face=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3);}else a.moving=false;});}
function lumieres(){const l=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const o=obj[y][x];if(o&&(o.k==='lanterne'||o.k==='lampe'))l.push([x*TS+16-cam.x,y*TS-10-cam.y,110]);}
  l.push([BAT.maison.cx-cam.x,BAT.maison.by-50-cam.y,80]);return l;}
/* ---------- mise à jour ---------- */
let rel=0;
function update(dt){
  if(P.anim&&S.t-P.anim.t0>=P.anim.dur){const f=P.anim.cb;P.anim=null;if(f)f();}
  if(!P.anim){
    if(P.path.length){const [tx,ty]=P.path[0],gx=tx*TS+16,gy=ty*TS+26,dx=gx-P.x,dy=gy-P.y,d=Math.hypot(dx,dy),v=135*dt;
      P.moving=true;if(Math.abs(dx)>Math.abs(dy))P.face=dx>0?2:1;else if(d>.5)P.face=dy>0?0:3;
      if(d<=v){P.x=gx;P.y=gy;P.path.shift();}else{P.x+=dx/d*v;P.y+=dy/d*v;}}
    else{P.moving=false;if(P.act){const f=P.act;P.act=null;f();}}
  }
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const o=obj[y][x];if(o&&o.sh>0)o.sh=Math.max(0,o.sh-dt*3);}
  betes(dt);
  cam.x=Math.max(0,Math.min(MW*TS-W,P.x-W/2));cam.y=Math.max(0,Math.min(MH*TS-H+64,P.y-H/2));
  rel+=dt;if(rel>20){rel=0;repousse();}
}
/* la nature reprend un peu ses droits : une herbe, des branches ou un caillou par heure (au plus 40) */
function repousse(){const t=now();let n=Math.min(12,Math.floor((t-F.spawn)/HR));if(n<=0)return;F.spawn+=n*HR;
  let deb=0;for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const o=obj[y][x];if(o&&(o.k==='herbe'||o.k==='tronc'||o.k==='rocher'||o.k==='buisson'))deb++;}
  for(let i=0;i<60&&n>0&&deb<40;i++){const x=1+Math.floor(Math.random()*(MW-2)),y=7+Math.floor(Math.random()*(MH-8));
    if(obj[y][x]||sol[y][x]||cul[y][x]||inBat(x,y))continue;const [px,py]=tuileDe();if(px===x&&py===y)continue;
    const r=Math.random();obj[y][x]={k:r<.5?'herbe':r<.7?'tronc':r<.85?'rocher':'champi'};obj[y][x].hp=DEF[obj[y][x].k].hp;n--;deb++;}
  C.save();}
/* ---------- toucher ---------- */
function tap(sx,sy){
  const x=sx+cam.x,y=sy+cam.y;
  /* bâtiments */
  for(const a of C.ANIM){if(Math.abs(x-a.x)<a.h*.5&&y>a.y-a.h&&y<a.y+6){const ax=Math.floor(a.x/TS),ay=Math.floor(a.y/TS);allerVers(ax,ay,()=>C.openAnimal(a));return;}}
  for(const k in BAT){const b=BAT[k];if(x>b.cx-b.spr[2]&&x<b.cx+b.spr[2]&&y>b.by-b.spr[3]*2+10&&y<b.by){
    allerVers(b.porte[0],b.porte[1],()=>{if(b.scene==='grange'){P.face=3;C.openBarn(b.cx-cam.x,b.by-b.spr[3]*2+20-cam.y);}else C.setScene(b.scene);},true);return;}}
  /* objets hauts (arbres, lampe…) : on vise leur dessin */
  let vise=null,best=-1;
  for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const o=obj[ty][tx];if(!o)continue;const h=hauteur(o);if(h<=TS)continue;
    const w=DEF[o.k].spr[3]*2;if(x>tx*TS+16-w/2+4&&x<tx*TS+16+w/2-4&&y>ty*TS+TS-h+6&&y<ty*TS+TS&&ty>best){best=ty;vise=[tx,ty];}}
  const [tx,ty]=vise||[Math.floor(x/TS),Math.floor(y/TS)];
  if(!dans(tx,ty))return;
  const o=obj[ty][tx];
  if(o&&o.k==='bord'){C.bulle('La forêt, trop dense par ici',sx,sy);return;}
  P.cible=[tx,ty,S.t];
  const rien=!o&&!cul[ty][tx]&&(S.tool==='main'||((S.tool==='arrosoir'||S.tool==='graines')&&sol[ty][tx]!==SOL.terre));
  if(rien){allerVers(tx,ty,null,true);return;}
  allerVers(tx,ty,()=>agir(tx,ty));
}
/* ---------- sauvegarde ---------- */
function snapshot(){toutPousser();const o=[],c=[],w=[];
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const a=obj[y][x];if(a)o.push([x,y,a.k,a.hp||0]);const b=cul[y][x];if(b)c.push([x,y,b.k,Math.round(b.g),b.t]);if(wet[y][x]>now())w.push([x,y,wet[y][x]]);}
  return {sol:sol.map(r=>r.join('')),o,c,w,F,p:[P.x,P.y]};}
function charger(d){
  if(!d||!d.sol){neuve();return false;}
  sol=d.sol.map(r=>r.split('').map(Number));obj=grid(null);cul=grid(null);wet=grid(0);
  d.o.forEach(([x,y,k,hp])=>{if(DEF[k])obj[y][x]={k,hp};});d.c.forEach(([x,y,k,gg,t])=>{if(CU[k])cul[y][x]={k,g:gg,t};});d.w.forEach(([x,y,u])=>wet[y][x]=u);
  Object.assign(F,d.F);if(d.p){P.x=d.p[0];P.y=d.p[1];}
  if(!F.enclos)enclos();if(!F.route)route();degager();return true;}
function absence(){let n=0;toutPousser();for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=cul[y][x];if(c&&mur(c))n++;}return n;}
function entrer(){P.path=[];P.act=null;P.anim=null;const [x,y]=tuileDe();if(bloque(x,y)){P.x=4*TS+16;P.y=7*TS+26;}P.face=0;update(0);majArgent();}
function init(d){scan();const ok=charger(d);majArgent();return ok;}
return {init,draw,update,tap,snapshot,lumieres,bande,marche,absence,entrer,CULT,CU,F,P,cam,
  get sol(){return sol;},get obj(){return obj;},get cul(){return cul;},get wet(){return wet;},agir,toutPousser,stade,repousse};
};
