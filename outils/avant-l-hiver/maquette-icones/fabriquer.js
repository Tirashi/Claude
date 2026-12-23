// fabrique maquettes/avant-l-hiver-icones.html : comparaison des icônes de ressources (16/12)
const fs=require('fs');
const cap=JSON.parse(fs.readFileSync('/tmp/claude-0/s/022675276525/scratchpad/captures.json','utf8'));
const r3d=fs.readFileSync('/home/user/Claude/outils/avant-l-hiver/m8/r3d.js','utf8').split('\n');
const i0=r3d.findIndex(l=>l.startsWith('function iconRes(')),i1=r3d.findIndex((l,i)=>i>i0&&l.startsWith('function rr('));
const iconRes=r3d.slice(i0,i1).join('\n');
const html=`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Avant l'hiver — icônes des ressources</title>
<style>
:root{--bg:#12161a;--pn:#1d2228;--ln:#2c343c;--tx:#e4e9ee;--mu:#8e9aa5;--ac:#5fd4ff}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:14px/1.45 Outfit,system-ui,sans-serif;padding:16px}
h1{font-size:20px;margin:0 0 4px}p.sub{color:var(--mu);margin:0 0 14px;max-width:900px}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.col{background:var(--pn);border:1px solid var(--ln);border-radius:10px;padding:12px}
.col h2{font-size:15px;margin:0 0 2px}.col .tag{display:inline-block;font-size:11px;color:#0d1216;background:var(--ac);border-radius:4px;padding:1px 6px;margin-right:6px;font-weight:700}
.col .tag.ref{background:#5a646d;color:#e4e9ee}.col p{color:var(--mu);margin:2px 0 10px;font-size:12.5px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.ecran{background:#1d2228;border:2px solid #5fd4ff;border-radius:4px;aspect-ratio:4/3;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden}
.ecran canvas,.ecran img{width:78%;height:78%;object-fit:contain}
.ecran.lab canvas{height:62%}.ecran .nm{font-size:9.5px;font-weight:700;letter-spacing:.4px;color:#dfe8ef;text-transform:uppercase;margin-top:1px}
.lg{font-size:10.5px;color:var(--mu);text-align:center;margin-top:2px}
h3{font-size:12px;color:var(--mu);text-transform:uppercase;letter-spacing:.6px;margin:12px 0 6px}
.trio{display:flex;gap:8px}.trio .ecran{flex:1}
.rec{display:flex;align-items:center;gap:6px;background:#141a1f;border:1px solid var(--ln);border-radius:6px;padding:6px 8px;font-size:13px;margin-bottom:5px}
.rec canvas,.rec img{width:22px;height:22px}.rec .ar{color:var(--mu)}
.toit{background:#e9ecee;border-radius:10px;padding:14px;display:flex;justify-content:center;margin-top:4px}
.toit .ecran{width:62%;border-width:3px}
.note{background:#141a1f;border-left:3px solid var(--ac);padding:8px 10px;border-radius:4px;color:var(--mu);font-size:12.5px;margin-top:14px;max-width:900px}
</style></head><body>
<h1>Icônes des ressources : quatre colonnes</h1>
<p class="sub">Retour du 16/12 : « on ne voit pas assez la différence entre une plaque, un lingot ou du béton ». Chaque colonne montre les 12 ressources sur l'écran du toit d'un stockage, le trio qui se confondait en grand, puis la petite taille (recettes, menus).</p>
<div class="cols" id="cols"></div>
<div class="note"><b>A</b> : les vraies images des modèles 3D du jeu (photographiés ici dans le jeu lui-même) ; on les refait d'un coup si un modèle change. <b>B</b> : dessinées en 2D, en relief, une silhouette par ressource (brique, plaque fine, cube, bobine…). <b>C</b> (hors rétro, interface moderne) : pastille de la couleur de la famille (minerai, métal, construction, électricité, défense), pictogramme blanc et nom court ; se lit même en très petit, plus « tableau de bord » que « objet ».</div>
<script>
${iconRes}
const CAP=${JSON.stringify(cap)};
const N=['bois','fer','cuivre','charbon','calcaire','lingot','lcuivre','plaque','fil','beton','moteur','obus'];
const NOM={bois:'Bois',fer:'Minerai de fer',cuivre:'Minerai de cuivre',charbon:'Charbon',calcaire:'Calcaire',lingot:'Lingot de fer',lcuivre:'Lingot de cuivre',plaque:'Plaque de fer',fil:'Fil de cuivre',beton:'Béton',moteur:'Moteur',obus:'Munitions'};
const COURT={bois:'Bois',fer:'Fer',cuivre:'Cuivre',charbon:'Charbon',calcaire:'Calcaire',lingot:'Lingot Fe',lcuivre:'Lingot Cu',plaque:'Plaque',fil:'Fil',beton:'Béton',moteur:'Moteur',obus:'Munitions'};

/* ---------- B : pictogrammes en relief (lumière en haut à gauche, contour sombre) ---------- */
function picto(c,it,S,mono){c.save();c.translate(S/2,S/2);{const k={fer:1.3,cuivre:1.3,charbon:1.3,bois:1.35,moteur:1.25,obus:1.25,fil:1.12}[it];if(k){c.scale(k,k);c.translate(0,S*.02)}}const r=S*.42;c.lineJoin='round';c.lineWidth=S*.025;
  const OUT=mono?'rgba(0,0,0,0)':'#0b0e11';const W=mono?['#fff','#fff','#fff']:null;
  // boîte isométrique : dessus en losange centré en (x,y), largeur w (vers la droite), profondeur d (vers la gauche), hauteur h
  const box=(x,y,w,d,h,cT,cL,cR)=>{const ax=w*.87/2,ay=w*.5/2,bx=d*.87/2,by=d*.5/2;
    const top=[[x-ax-bx,y+ay-by],[x+ax-bx,y-ay-by],[x+ax+bx,y-ay+by],[x-ax+bx,y+ay+by]];
    const poly=(pts,f)=>{c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath();c.fillStyle=mono?'#fff':f;c.fill();c.strokeStyle=OUT;c.stroke()};
    const dn=p=>[p[0],p[1]+h];
    poly([top[0],top[3],dn(top[3]),dn(top[0])],cL);poly([top[3],top[2],dn(top[2]),dn(top[3])],cR);poly(top,cT);return top};
  const chunks=(A,spark)=>{const poly=(ox,oy,rr,k,f,st)=>{c.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2+k,q=rr*(.8+.2*Math.sin(i*2.1+k*4));c[i?'lineTo':'moveTo'](ox+Math.cos(a)*q,oy+Math.sin(a)*q*.8)}c.closePath();c.fillStyle=mono?'#fff':f;c.fill();if(st){c.strokeStyle=OUT;c.stroke()}};
    // trois cailloux : silhouette sombre, face éclairée en haut à gauche, petit reflet
    for(const[ox,oy,rr,k]of[[-r*.36,r*.24,r*.46,.4],[r*.38,r*.28,r*.4,1.3],[0,-r*.16,r*.54,2.2]]){poly(ox,oy,rr,k,A[0],true);if(!mono){poly(ox-rr*.14,oy-rr*.18,rr*.66,k+.3,A[1]);poly(ox-rr*.3,oy-rr*.36,rr*.26,k+.9,A[2])}}
    if(!mono&&spark){c.fillStyle=spark;[[r*.42,r*.18],[-r*.42,r*.18],[r*.08,-r*.02]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,r*.06,0,7);c.fill()})}};
  if(it==='fer')chunks(['#55626f','#7f93a8','#d6e8f8'],'#bfe2ff');
  else if(it==='cuivre')chunks(['#8a4a2a','#c8763c','#ffc48f'],'#55e0b0');
  else if(it==='charbon')chunks(['#15171b','#2b2f35','#8e99aa']);
  else if(it==='calcaire'){box(0,-r*.05,r*1.05,r*.8,r*.55,'#f0ead8','#c9c1aa','#ddd5bf');if(!mono){c.strokeStyle='#b3aa90';c.lineWidth=S*.012;for(const k of[.18,.36])c.beginPath(),c.moveTo(-r*.8,r*(.1+k)),c.lineTo(0,r*(.5+k)),c.stroke()}}
  else if(it==='lingot'||it==='lcuivre'){const cu=it==='lcuivre',P=cu?['#ffb98a','#b8582a','#de7f45']:['#f2f6fa','#8f99a3','#c0c9d2'];
    // brique trapézoïdale : dessus étroit, flancs en pente
    const pts=(k)=>{};c.beginPath();const y0=-r*.05;
    const tl=[-r*.55,y0-r*.28],tr=[r*.25,y0-r*.62],br=[r*.55,y0-r*.44],bl=[-r*.25,y0-r*.1];
    const Bl=[-r*.95,y0+r*.18],Bf=[-r*.05,y0+r*.62],Br=[r*.95,y0+r*.12];
    const poly=(p,f)=>{c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();c.fillStyle=mono?'#fff':f;c.fill();c.strokeStyle=OUT;c.stroke()};
    poly([tl,bl,Bf,Bl],P[1]);poly([bl,br,Br,Bf],P[2]);poly([tl,tr,br,bl],P[0]);
    if(!mono){c.fillStyle=cu?'#c96a35':'#9aa4ad';c.font='700 '+(r*.32)+'px system-ui';c.save();c.translate(0,y0-r*.36);c.transform(1,-.45,0.9,.45,0,0);c.textAlign='center';c.fillText(cu?'Cu':'Fe',0,r*.1);c.restore()}}
  else if(it==='plaque'){for(let k=2;k>=0;k--)box(0,r*.12-k*r*.17,r*1.25,r*1.25,r*.07,k?'#aeb8c2':'#e6edf3','#6d7781','#8e98a2');
    if(!mono){c.fillStyle='#5d6670';[[-r*.55,r*.12-r*.34+.0],[r*.55,r*.12-r*.34],[0,-r*.36-r*.34+r*.12],[0,r*.36-r*.34+r*.12]].forEach(([a,b])=>{c.beginPath();c.ellipse(a*.8,b,r*.05,r*.03,0,0,7);c.fill()})}}
  else if(it==='beton'){box(0,-r*.02,r*1.1,r*1.1,r*.85,'#c9cac5','#8b8d88','#a6a8a3');if(!mono){c.fillStyle='rgba(60,60,58,.45)';for(let i=0;i<14;i++){const a=Math.sin(i*12.9)*.5,b=Math.cos(i*7.1)*.5;c.beginPath();c.arc(a*r*1.1,r*.25+b*r*.5+(i%2?r*.15:0),r*.03,0,7);c.fill()}}}
  else if(it==='bois'){const lg=(x,y,f)=>{c.fillStyle=mono?'#fff':'#7a5030';c.beginPath();c.moveTo(x-r*.7,y-r*.24);c.lineTo(x+r*.1,y-r*.24);c.lineTo(x+r*.1,y+r*.24);c.lineTo(x-r*.7,y+r*.24);c.closePath();c.fill();c.strokeStyle=OUT;c.stroke();
      c.fillStyle=mono?'#fff':'#e6bd80';c.beginPath();c.ellipse(x+r*.1,y,r*.2,r*.24,0,0,7);c.fill();c.stroke();if(!mono){c.strokeStyle='#a97b45';c.lineWidth=S*.01;c.beginPath();c.ellipse(x+r*.1,y,r*.1,r*.12,0,0,7);c.stroke();c.lineWidth=S*.025}};
    lg(r*.05,r*.3);lg(r*.55,r*.3);lg(r*.3,-r*.12)}
  else if(it==='fil'){const fl=(f)=>mono?'#fff':f;c.fillStyle=fl('#3d6f94');c.beginPath();c.ellipse(0,-r*.62,r*.62,r*.2,0,0,7);c.fill();c.strokeStyle=OUT;c.stroke();
    c.fillStyle=fl('#c8692e');c.fillRect(-r*.45,-r*.6,r*.9,r*1.15);c.strokeRect(-r*.45,-r*.6,r*.9,r*1.15);
    if(!mono){c.strokeStyle='#f3a46a';c.lineWidth=S*.012;for(let k=0;k<7;k++){c.beginPath();c.moveTo(-r*.45,-r*.5+k*r*.15);c.lineTo(r*.45,-r*.45+k*r*.15);c.stroke()}c.lineWidth=S*.025}
    c.fillStyle=fl('#4f87b0');c.beginPath();c.ellipse(0,r*.58,r*.62,r*.2,0,0,7);c.fill();c.strokeStyle=OUT;c.stroke();c.fillStyle=fl('#2c4e69');c.beginPath();c.ellipse(0,-r*.62,r*.16,r*.06,0,0,7);c.fill()}
  else if(it==='moteur'){const fl=(f)=>mono?'#fff':f;c.fillStyle=fl('#2d3238');c.fillRect(-r*.8,r*.35,r*1.4,r*.18);c.strokeStyle=OUT;c.strokeRect(-r*.8,r*.35,r*1.4,r*.18);
    c.fillStyle=fl('#4f9c6a');c.beginPath();c.roundRect?c.roundRect(-r*.7,-r*.35,r*1.15,r*.75,r*.3):c.rect(-r*.7,-r*.35,r*1.15,r*.75);c.fill();c.stroke();
    if(!mono){c.strokeStyle='#3a7a52';for(let k=0;k<4;k++){c.beginPath();c.moveTo(-r*.5+k*r*.25,-r*.33);c.lineTo(-r*.5+k*r*.25,r*.38);c.stroke()}}
    c.fillStyle=fl('#aeb7c0');c.fillRect(r*.45,-r*.08,r*.45,r*.18);c.strokeStyle=OUT;c.strokeRect(r*.45,-r*.08,r*.45,r*.18);c.fillStyle=fl('#1e2226');c.fillRect(-r*.35,-r*.62,r*.4,r*.28);c.strokeRect(-r*.35,-r*.62,r*.4,r*.28)}
  else if(it==='obus'){for(const[o,dy]of[[-r*.45,.08],[0,-.04],[r*.45,.08]]){const fl=(f)=>mono?'#fff':f;c.fillStyle=fl('#c99a3a');c.fillRect(o-r*.16,-r*.2+dy*r,r*.32,r*.8);c.strokeStyle=OUT;c.strokeRect(o-r*.16,-r*.2+dy*r,r*.32,r*.8);
    c.fillStyle=fl('#b0793a');c.beginPath();c.moveTo(o-r*.16,-r*.2+dy*r);c.quadraticCurveTo(o-r*.16,-r*.62+dy*r,o,-r*.72+dy*r);c.quadraticCurveTo(o+r*.16,-r*.62+dy*r,o+r*.16,-r*.2+dy*r);c.closePath();c.fill();c.stroke();
    if(!mono){c.fillStyle='#c0392b';c.fillRect(o-r*.16,r*.38+dy*r,r*.32,r*.08)}}}
  c.restore()}

/* ---------- C : pastille de la couleur de la famille + pictogramme blanc ---------- */
const FAM={bois:'#6a8a3a',fer:'#5a6c80',cuivre:'#b0622e',charbon:'#3a3f47',calcaire:'#a89a6c',lingot:'#4d7fa8',lcuivre:'#c46a2c',plaque:'#4d7fa8',fil:'#d08a24',beton:'#8a8f8a',moteur:'#d08a24',obus:'#b83a32'};
function pastille(c,it,S){c.fillStyle=FAM[it];c.beginPath();c.roundRect?c.roundRect(S*.06,S*.06,S*.88,S*.88,S*.2):c.rect(S*.06,S*.06,S*.88,S*.88);c.fill();
  c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=S*.03;c.stroke();c.save();c.translate(S*.12,S*.1);c.scale(.76,.76);picto(c,it,S,true);c.restore()}

/* ---------- mise en page ---------- */
function mk(kind,it,S){if(kind==='A'){const im=new Image();im.src=CAP[it];return im}
  const cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');
  if(kind==='ref')iconRes(c,it,S/2,S/2,S*.4);else if(kind==='B')picto(c,it,S,false);else pastille(c,it,S);return cv}
function ecran(kind,it,S,lab){const e=document.createElement('div');e.className='ecran'+(lab?' lab':'');e.appendChild(mk(kind,it,S));if(lab){const n=document.createElement('div');n.className='nm';n.textContent=COURT[it];e.appendChild(n)}return e}
const COLS=[['ref','Actuel','ref','Les icônes du jeu aujourd\\'hui.'],['A','Photo du modèle 3D','A','Le modèle Blender de la ressource, rendu en image.'],['B','Pictogrammes en relief','B','Redessinés en 2D, une silhouette par ressource.'],['C','Pastilles et nom court','C','Couleur de famille, pictogramme blanc, nom sur l\\'écran.']];
const host=document.getElementById('cols');
for(const[kind,titre,tag,desc]of COLS){const col=document.createElement('div');col.className='col';
  col.innerHTML='<h2><span class="tag'+(kind==='ref'?' ref':'')+'">'+(kind==='ref'?'AVANT':kind)+'</span>'+titre+'</h2><p>'+desc+'</p><h3>Sur le toit du stockage</h3>';
  const toit=document.createElement('div');toit.className='toit';toit.appendChild(ecran(kind,'plaque',160,kind==='C'));col.appendChild(toit);
  const h=document.createElement('h3');h.textContent='Les 12 ressources';col.appendChild(h);
  const g=document.createElement('div');g.className='grid';for(const it of N){const w=document.createElement('div');w.appendChild(ecran(kind,it,96,kind==='C'));if(kind!=='C'){const l=document.createElement('div');l.className='lg';l.textContent=COURT[it];w.appendChild(l)}g.appendChild(w)}col.appendChild(g);
  const h2=document.createElement('h3');h2.textContent='Le trio qui se confondait';col.appendChild(h2);
  const t=document.createElement('div');t.className='trio';for(const it of['lingot','plaque','beton'])t.appendChild(ecran(kind,it,128,kind==='C'));col.appendChild(t);
  const h3=document.createElement('h3');h3.textContent='En petit (recettes)';col.appendChild(h3);
  for(const[a,na,b,nb]of[['lingot',2,'plaque',1],['calcaire',2,'beton',1],['fer',1,'lingot',1],['cuivre',1,'fil',2]]){const rec=document.createElement('div');rec.className='rec';
    rec.append(na+' ×',mk(kind,a,44),Object.assign(document.createElement('span'),{className:'ar',textContent:'→'}),nb+' ×',mk(kind,b,44),' '+NOM[b]);col.appendChild(rec)}
  host.appendChild(col)}
</script></body></html>`;
fs.writeFileSync('/home/user/Claude/maquettes/avant-l-hiver-icones.html',html);console.log('ok',html.length);
