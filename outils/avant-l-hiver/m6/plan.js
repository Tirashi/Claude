/* ---------- vue plan (plan d'ingénieur) : mêmes formes de tapis que la 3D ---------- */
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mixA=(a,b,t)=>{const A=hex(a),B=hex(b);return A.map((v,i)=>v+(B[i]-v)*t)};
const mix=(a,b,t)=>'rgb('+mixA(a,b,t).map(Math.round).join(',')+')';
const rgb2hex=s=>'#'+s.match(/\d+/g).map(v=>(+v).toString(16).padStart(2,'0')).join('');
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function txt(c,s,x,y,size,col,font,align='center'){c.save();c.translate(x,y);c.scale(.01,.01);c.font=size*100+'px '+font;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,0,0);c.restore()}
const PF='Architects Daughter',PL='rgba(234,242,255,.92)',PY='#ffd15c',PT='#7fe6d2',PO='#ffab5c';
// trajet d'un tapis en coordonnées de la carte
function beltPath(b,n){const sh=beltShape(b);return{sh,pts:beltPts(sh.rel,n).map(p=>{const[x,z]=toWorld(b.d,p.x,p.z),[tx,tz]=toWorld(b.d,p.tx,p.tz);return{x:b.x+.5+x,y:b.y+.5+z,tx,ty:tz}})}}
function planBelt(c,b,ghost){const{sh,pts}=beltPath(b,sh0(b)?10:1);
  const L=pts.map(p=>[p.x-p.ty*.3,p.y+p.tx*.3]),Rr=pts.map(p=>[p.x+p.ty*.3,p.y-p.tx*.3]);
  c.beginPath();L.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));for(let i=Rr.length-1;i>=0;i--)c.lineTo(...Rr[i]);c.closePath();c.fillStyle='#0f3560';c.fill();
  c.strokeStyle='rgba(234,242,255,.9)';c.lineWidth=.035;[L,Rr].forEach(E=>{c.beginPath();E.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.stroke()});
  if(sh.start&&!ghost){c.beginPath();c.moveTo(...L[0]);c.lineTo(...Rr[0]);c.stroke()}
  if(sh.end&&!ghost){c.strokeStyle=PY;c.lineWidth=.06;c.beginPath();c.moveTo(...L[L.length-1]);c.lineTo(...Rr[Rr.length-1]);c.stroke()}
  c.strokeStyle='rgba(255,209,92,.6)';c.lineWidth=.028;
  for(let i=0;i<2;i++){const q=beltLocal(sh.rel,(i/2+S.bphase)%1),[x,z]=toWorld(b.d,q.x,q.z),[tx,tz]=toWorld(b.d,q.tx,q.tz),cx=b.x+.5+x,cy=b.y+.5+z;
    c.beginPath();c.moveTo(cx-tx*.08-tz*.13,cy-tz*.08+tx*.13);c.lineTo(cx+tx*.05,cy+tz*.05);c.lineTo(cx-tx*.08+tz*.13,cy-tz*.08-tx*.13);c.stroke()}}
const sh0=b=>beltShape(b).rel;
function planItem(c,it,x,y){c.save();c.translate(x,y);c.strokeStyle='#eaf2ff';c.lineWidth=.022;c.fillStyle={fer:'#ff9a62',cuivre:'#7fe0b8',charbon:'#0b1f36',bois:'#e8cc94',lingot:'#ffd34d',lcuivre:'#ff9a52',plaque:'#cfe0f0',fil:'#ff8a3a',poisson:'#9fd8ff'}[it];c.beginPath();
  if(it==='fer'||it==='cuivre')c.arc(0,0,.1,0,7);else if(it==='charbon')c.rect(-.09,-.09,.18,.18);else if(it==='bois')c.rect(-.14,-.06,.28,.12);else if(it==='plaque')c.rect(-.15,-.1,.3,.2);else if(it==='fil'){c.arc(0,0,.11,0,7);c.moveTo(.04,0);c.arc(0,0,.04,0,7)}
  else if(it==='poisson'){c.ellipse(-.02,0,.11,.06,0,0,7);c.moveTo(.08,0);c.lineTo(.15,-.06);c.lineTo(.15,.06);c.closePath()}
  else{c.moveTo(-.14,.07);c.lineTo(.14,.07);c.lineTo(.09,-.07);c.lineTo(-.09,-.07);c.closePath()}
  c.fill();c.stroke();c.restore()}
const LBL={drill:'FOREUSE',saw:'SCIERIE',smelter:'FONDERIE',wire:'TRÉFILERIE',press:'PRESSE',fishery:'PÊCHERIE',gen:'CENTRALE',stock:'SILO',house:'MAISONS',pole:''};
function planMach(c,b,now,ghost){const x=b.x,y=b.y;c.lineWidth=.035;c.strokeStyle=PL;
  if(b.k==='depot'||b.k==='port'){c.fillStyle='#10396a';c.fillRect(x+.08,y+.08,b.w-.16,b.h-.16);c.strokeRect(x+.08,y+.08,b.w-.16,b.h-.16);c.strokeRect(x+.16,y+.16,b.w-.32,b.h-.32);
    txt(c,b.k==='depot'?'ENTREPÔT':'PORT · niv. '+S.tier,x+b.w/2,y+.45,.26,'#eaf2ff',PF);
    const src=b.k==='depot'?S.st:S.hold,keys=RES.filter(r=>(src[r]||0)>=1).slice(0,4);keys.forEach((r,i)=>txt(c,Math.floor(src[r])+' '+rn(r),x+b.w/2,y+.78+i*.26,.2,'rgba(234,242,255,.8)',PF));return}
  if(b.k==='pole'){c.beginPath();c.arc(x+.5,y+.5,.14,0,7);c.fillStyle=S.on&&S.on.has(b)?PY:'#10396a';c.fill();c.stroke();c.beginPath();c.moveTo(x+.3,y+.5);c.lineTo(x+.7,y+.5);c.stroke();return}
  if(b.k==='house'){c.fillStyle='#10396a';c.fillRect(x+.14,y+.18,.72,.66);c.strokeRect(x+.14,y+.18,.72,.66);c.beginPath();c.moveTo(x+.14,y+.18);c.lineTo(x+.86,y+.84);c.moveTo(x+.86,y+.18);c.lineTo(x+.14,y+.84);c.lineWidth=.018;c.stroke();
    txt(c,LBL[b.k],x+.5,y+.95,.12,'rgba(234,242,255,.8)',PF);if(b.k==='house'&&!ghost){c.fillStyle=S.sat.heat?PY:'#ff9a85';c.beginPath();c.arc(x+.75,y+.28,.06,0,7);c.fill()}return}
  c.fillStyle='#10396a';c.fillRect(x+.1,y+.1,.8,.8);c.strokeRect(x+.1,y+.1,.8,.8);
  c.save();c.translate(x+.5,y+.5);c.rotate(b.d*Math.PI/2);
  if(hasOut(b)){c.strokeStyle=PO;c.lineWidth=.05;c.beginPath();c.moveTo(.4,-.13);c.lineTo(.55,0);c.lineTo(.4,.13);c.stroke()}
  c.strokeStyle=PT;c.lineWidth=.04;for(let li=1;li<4;li++){const s=(b.d+li)%4;if(recipe(b).inp&&takesFrom(b,s)||b.k==='gen'){c.save();c.rotate(li*Math.PI/2);c.beginPath();c.moveTo(.55,-.1);c.lineTo(.42,0);c.lineTo(.55,.1);c.stroke();c.restore()}}
  c.strokeStyle=b.work?PY:PL;c.lineWidth=.03;
  if(b.k==='drill'){c.beginPath();c.arc(0,0,.24,0,7);c.stroke();c.save();c.rotate(b.work?now*.008:0);for(let i=0;i<3;i++){c.rotate(Math.PI*2/3);c.beginPath();c.moveTo(0,0);c.lineTo(.2,0);c.stroke()}c.restore()}
  if(b.k==='saw'){c.beginPath();c.moveTo(-.25,.25);c.lineTo(0,-.25);c.lineTo(.25,.25);c.closePath();c.stroke()}
  if(b.k==='smelter'){c.strokeRect(-.26,-.26,.52,.52);c.beginPath();c.arc(0,0,.12,0,7);c.stroke()}
  if(b.k==='wire'){c.beginPath();c.arc(-.06,0,.18,0,7);c.moveTo(.02,0);c.arc(-.06,0,.07,0,7);c.moveTo(.12,0);c.lineTo(.3,0);c.stroke()}
  if(b.k==='press'){c.strokeRect(-.26,.1,.52,.14);c.strokeRect(-.16,-.26,.32,.2);c.beginPath();c.moveTo(0,-.06);c.lineTo(0,.1);c.stroke()}
  if(b.k==='fishery'){c.beginPath();c.ellipse(-.04,0,.2,.11,0,0,7);c.moveTo(.16,0);c.lineTo(.28,-.1);c.lineTo(.28,.1);c.closePath();c.stroke()}
  if(b.k==='gen'){c.beginPath();c.moveTo(.06,-.28);c.lineTo(-.12,.04);c.lineTo(.02,.04);c.lineTo(-.06,.28);c.lineTo(.14,-.06);c.lineTo(0,-.06);c.closePath();c.stroke()}
  if(b.k==='stock'){const f=b.n?b.n/K.stock.cap:0;c.strokeRect(-.28,-.28,.56,.56);c.fillStyle='rgba(255,209,92,.5)';c.fillRect(-.28,.28-.56*f,.56,.56*f)}
  c.restore();
  txt(c,LBL[b.k],x+.5,y+.82,.12,'rgba(234,242,255,.8)',PF);
  if(!ghost&&b.id){let lab,col=PY;
    if(b.k==='stock')lab=b.n+' / '+K.stock.cap+(b.res?' '+rn(b.res):'');
    else if(b.k==='gen')lab='20 kW';
    else{const m=mOut(b);lab=(m===null?'—':Math.round(m))+' / '+Math.round(cadence(b))+' par min';if(!b.work){col='#ff9a85'}}
    txt(c,lab,x+.5,y-.14,.2,col,PF)}
  if(!ghost&&needsColon(b)&&!b.staff){c.fillStyle=PY;c.beginPath();c.arc(x+.88,y+.12,.13,0,7);c.fill();txt(c,'!',x+.88,y+.13,.2,'#0c2a4c',PF)}
  if(!ghost&&kwOf(b)&&!b.cov){c.fillStyle='#ff9a85';c.beginPath();c.arc(x+.12,y+.12,.13,0,7);c.fill();txt(c,'⚡',x+.12,y+.13,.16,'#0c2a4c','sans-serif')}}
function planTerrain(c){c.clearRect(0,0,W,H);
  c.lineWidth=.015;c.strokeStyle='rgba(234,242,255,.08)';for(let x=0;x<=W;x++){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<=H;y++){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  c.strokeStyle='rgba(234,242,255,.17)';c.lineWidth=.025;for(let x=0;x<=W;x+=5){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<=H;y+=5){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  const same=(g,n)=>n&&(n.t===g.t||(g.t==='mer'&&n.t==='eau')||(g.t==='eau'&&n.t==='mer'));
  const edge=(x,y,g)=>{c.strokeStyle='rgba(234,242,255,.85)';c.lineWidth=.035;for(let i=0;i<4;i++){const n=cell(x+D[i][0],y+D[i][1]);if(n&&!same(g,n)){c.beginPath();const a=[[1,0,1,1],[0,1,1,1],[0,0,0,1],[0,0,1,0]][i];c.moveTo(x+a[0],y+a[1]);c.lineTo(x+a[2],y+a[3]);c.stroke()}}};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=S.g[y*W+x];
    if(g.t==='mer'||g.t==='eau'){c.fillStyle='rgba(8,30,60,.55)';c.fillRect(x,y,1,1);c.strokeStyle='rgba(159,224,255,.4)';c.lineWidth=.02;for(let i=0;i<3;i++){c.beginPath();const py=y+.2+i*.3;c.moveTo(x,py);c.bezierCurveTo(x+.25,py-.07,x+.5,py+.07,x+1,py);c.stroke()}edge(x,y,g)}
    if(g.t==='fer'||g.t==='charbon'||g.t==='cuivre'){c.save();c.beginPath();c.rect(x,y,1,1);c.clip();c.strokeStyle='rgba(234,242,255,.42)';c.lineWidth=.02;for(let i=-1;i<6;i++){c.beginPath();c.moveTo(x+i*.2,y);c.lineTo(x+i*.2+1,y+1);c.stroke()}if(g.t==='charbon')for(let i=-1;i<6;i++){c.beginPath();c.moveTo(x+i*.2+1,y);c.lineTo(x+i*.2,y+1);c.stroke()}if(g.t==='cuivre')for(let i=0;i<4;i++){c.beginPath();c.arc(x+.2+hsh(x,y,i)*.6,y+.2+hsh(x,y,i+4)*.6,.06,0,7);c.stroke()}c.restore();edge(x,y,g)}
    if(g.t==='sable'){c.fillStyle='rgba(234,242,255,.35)';for(let i=0;i<5;i++)c.fillRect(x+hsh(x,y,i)*.9,y+hsh(x,y,i+5)*.9,.03,.03)}
    if(g.t==='mont'||g.t==='col'){c.strokeStyle='rgba(234,242,255,.55)';c.lineWidth=.025;if(g.t==='mont'){c.beginPath();c.moveTo(x+.15,y+.8);c.lineTo(x+.5,y+.2);c.lineTo(x+.85,y+.8);c.stroke();c.beginPath();c.moveTo(x+.38,y+.4);c.lineTo(x+.5,y+.48);c.lineTo(x+.62,y+.4);c.stroke()}else{c.setLineDash([.08,.08]);c.beginPath();c.moveTo(x,y+.5);c.lineTo(x+1,y+.5);c.stroke();c.setLineDash([])}}
    if(g.t==='foret'){const tx=x+.5,ty=y+.5,r=.26;c.strokeStyle='rgba(234,242,255,.6)';c.lineWidth=.022;c.beginPath();for(let k=0;k<9;k++){const a=k/9*Math.PI*2;c.arc(tx+Math.cos(a)*r*.82,ty+Math.sin(a)*r*.82,r*.3,a-1.4,a+1.4)}c.stroke()}
    if(g.t==='roche'){c.strokeStyle='rgba(234,242,255,.7)';c.lineWidth=.025;c.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2,r=.28*(.7+hsh(x,y,i)*.4);c[i?'lineTo':'moveTo'](x+.5+Math.cos(a)*r,y+.5+Math.sin(a)*r)}c.closePath();c.stroke()}
    if(g.lock){c.fillStyle='rgba(5,18,36,.55)';c.fillRect(x,y,1,1);c.strokeStyle='rgba(234,242,255,.12)';c.lineWidth=.02;c.beginPath();c.moveTo(x,y+1);c.lineTo(x+1,y);c.stroke()}}
  const lab=(s,x,y,w=2.6)=>{c.fillStyle='#103a68';c.fillRect(x-w/2,y-.2,w,.4);txt(c,s,x,y,.28,'#eaf2ff',PF)};
  lab('Fe — fer',26.5,26.6,1.8);lab('Fe — fer',14.5,24.2,1.8);lab('C — charbon',17.5,21.2,2.2);lab('C — charbon',33.5,12.4,2.2);lab('C — charbon',38.5,31.2,2.2);lab('Cu — cuivre',38.5,22.2,2.2);lab('Cu — cuivre',21.5,33.2,2.2);lab('Mer du Nord',20,1.4,2.6);
  if(!S.col){lab('Région 2 — col fermé',55,10,3.4)}else lab('Région 2',55,10,1.8)}
function R2D(){
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');$('#scene').appendChild(cv);
  const TP=48,terr=document.createElement('canvas');terr.width=W*TP;terr.height=H*TP;const tc=terr.getContext('2d');
  let dpr=1,cw=1,ch=1,base=40,tKey='';const k=()=>base*cam.z;
  function resize(){dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;cv.width=cw*dpr;cv.height=ch*dpr;cv.style.width=cw+'px';cv.style.height=ch+'px';base=Math.min((cw-(cw>900?480:60))/24,(ch-190)/16)}
  function pick(cx,cy){const z=k(),o=OFS();return{x:(cx-cw/2-o[0])/z+cam.x,y:(cy-ch/2-o[1])/z+cam.y}}
  const fake=(kind,x,y,d)=>({k:kind,x,y,d,w:1,h:1,work:false,staff:true,out:[],inv:{},cov:true});
  function draw(dt,now){
    const key=S.mapv+':'+S.col;if(key!==tKey){tKey=key;tc.setTransform(TP,0,0,TP,0,0);planTerrain(tc)}
    ctx.setTransform(dpr,0,0,dpr,0,0);const gr=ctx.createRadialGradient(cw/2,ch/2,0,cw/2,ch/2,Math.max(cw,ch)*.7);gr.addColorStop(0,'#16477c');gr.addColorStop(1,'#0b2c52');ctx.fillStyle=gr;ctx.fillRect(0,0,cw,ch);
    const z=k(),o=OFS();ctx.setTransform(dpr*z,0,0,dpr*z,dpr*(cw/2+o[0]-cam.x*z),dpr*(ch/2+o[1]-cam.y*z));
    ctx.strokeStyle='rgba(234,242,255,.8)';ctx.lineWidth=.05;ctx.strokeRect(-.35,-.35,W+.7,H+.7);
    ctx.drawImage(terr,0,0,W,H);
    // réseau électrique : fils et zones
    const showE=S.ov==='e'||S.tool==='pole'||S.tool==='gen';
    if(S.nodes){if(showE)for(const n of S.nodes){ctx.fillStyle=S.on.has(n)?'rgba(255,209,92,.07)':'rgba(255,154,133,.06)';ctx.beginPath();ctx.arc(n.x+.5,n.y+.5,RCOV,0,7);ctx.fill();ctx.strokeStyle=S.on.has(n)?'rgba(255,209,92,.35)':'rgba(255,154,133,.3)';ctx.lineWidth=.03;ctx.stroke()}
      ctx.setLineDash([.12,.08]);ctx.lineWidth=.03;for(const[a,b]of S.links){ctx.strokeStyle=S.on.has(a)?'rgba(255,209,92,.8)':'rgba(234,242,255,.35)';ctx.beginPath();ctx.moveTo(a.x+.5,a.y+.5);ctx.lineTo(b.x+.5,b.y+.5);ctx.stroke()}ctx.setLineDash([])}
    if(S.tuto){ctx.save();ctx.strokeStyle=PY;ctx.lineWidth=.08;ctx.setLineDash([.18,.14]);ctx.lineDashOffset=-now*.0012;ctx.beginPath();ctx.moveTo(31.5,13.5);TUTO.forEach(([x,y])=>ctx.lineTo(x+.5,y+.5));ctx.lineTo(26.6,13.5);ctx.stroke();ctx.restore();txt(ctx,'Amène ce charbon à la fonderie',29,12.2,.36,PY,PF)}
    for(const b of S.b)if(b.k==='belt')planBelt(ctx,b);
    for(const b of S.b)if(b.k!=='belt')planMach(ctx,b,now);
    for(const b of S.b){if(b.k==='belt'&&b.item){const p=beltItemPos(b);planItem(ctx,b.item,p.x,p.y)}else if(b.out&&b.out.length)b.out.forEach((it,i)=>{const[x,z]=toWorld(b.d,.36,(i-.5)*.2);planItem(ctx,it,b.x+.5+x,b.y+.5+z)})}
    const hv=S.hover;
    if(hv&&!S.paste){const b=bAt(hv.x,hv.y);
      if(S.tool&&S.tool!=='rm'){const ok=canPlace(S.tool,hv.x,hv.y)&&afford(S.tool);ctx.globalAlpha=.6;const f=fake(S.tool,hv.x,hv.y,S.rot);S.tool==='belt'?planBelt(ctx,f,1):planMach(ctx,f,now,1);ctx.globalAlpha=1;ctx.fillStyle=ok?'rgba(234,242,255,.16)':'rgba(255,120,100,.45)';ctx.fillRect(hv.x,hv.y,1,1);
        if(S.tool==='pole'||S.tool==='gen'){ctx.strokeStyle=PY;ctx.setLineDash([.15,.1]);ctx.lineWidth=.04;ctx.beginPath();ctx.arc(hv.x+.5,hv.y+.5,RCOV,0,7);ctx.stroke();ctx.setLineDash([])}}
      else if(b){ctx.strokeStyle=S.tool==='rm'?'#ff6b5a':PY;ctx.lineWidth=.06;ctx.strokeRect(b.x+.03,b.y+.03,b.w-.06,b.h-.06)}}
    if(S.selR){const r=S.selR;ctx.strokeStyle=PY;ctx.lineWidth=.06;ctx.setLineDash([.2,.12]);ctx.lineDashOffset=-now*.002;ctx.strokeRect(r.x0,r.y0,r.x1-r.x0+1,r.y1-r.y0+1);ctx.setLineDash([]);ctx.fillStyle='rgba(255,209,92,.07)';ctx.fillRect(r.x0,r.y0,r.x1-r.x0+1,r.y1-r.y0+1)}
    if(S.paste&&hv&&S.clip){ctx.globalAlpha=.55;for(const p of S.clip){const f=fake(p.k,hv.x+p.dx,hv.y+p.dy,p.d);p.k==='belt'?planBelt(ctx,f,1):planMach(ctx,f,now,1);if(!canPlace(p.k,f.x,f.y)){ctx.fillStyle='rgba(255,120,100,.6)';ctx.fillRect(f.x,f.y,1,1)}}ctx.globalAlpha=1}
    if(S.sel){const b=S.sel;ctx.strokeStyle=PY;ctx.lineWidth=.08;ctx.setLineDash([.15,.1]);ctx.strokeRect(b.x-.04,b.y-.04,b.w+.08,b.h+.08);ctx.setLineDash([])}}
  return{el:cv,resize,pick,draw,px:k};
}
