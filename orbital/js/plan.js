/* ---------- vue plan (plan d'ingénieur) sur la grille fine : copier-coller ---------- */
// 16/12 (« textes trop flous ») : le texte est écrit à l'échelle de l'écran, en pixels entiers, et plus du tout quand il serait illisible (dézoom)
function txt(c,s,x,y,size,col,font,align='center'){const m=c.getTransform(),px=size*Math.hypot(m.a,m.b);if(px<7)return;c.save();c.setTransform(1,0,0,1,0,0);
  c.font=Math.round(px)+'px '+font;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,Math.round(m.a*x+m.c*y+m.e),Math.round(m.b*x+m.d*y+m.f));c.restore()}
const PF='Architects Daughter',PL='rgba(234,242,255,.92)',PY='#ffd15c',PT='#7fe6d2',PO='#ffab5c';
const LBL={drill:'FOREUSE',saw:'FORESTIÈRE',smelter:'FONDERIE',wire:'TRÉFILERIE',press:'PRESSE',asm:'ASSEMBLEUSE',fishery:'PÊCHERIE',gen:'CENTRALE',stock:'STOCKAGE',market:'MARCHÉ',house:'IMMEUBLE',depot:'ENTREPÔT',port:'PORT',pole:'',merge:'',split:''};
const PI_='#5fe8cf';
function planBelt(c,b,ghost){const sh=ghost?{rel:0,start:0,end:0}:beltShape(b),din=(b.d+sh.rel)%4,cx=b.x+.5,cy=b.y+.5;
  c.lineCap='butt';c.strokeStyle='#0f3560';c.lineWidth=.62;c.beginPath();c.moveTo(cx-D[din][0]*.5,cy-D[din][1]*.5);c.lineTo(cx,cy);c.lineTo(cx+D[b.d][0]*.5,cy+D[b.d][1]*.5);c.stroke();
  c.strokeStyle='rgba(234,242,255,.75)';c.lineWidth=.04;for(const s of[-1,1]){const p=(d)=>[D[d][1]*.3*s,-D[d][0]*.3*s];const[a1,a2]=p(din),[b1,b2]=p(b.d);c.beginPath();c.moveTo(cx-D[din][0]*.5+a1,cy-D[din][1]*.5+a2);c.lineTo(cx+a1+b1-(sh.rel?0:a1),cy+a2+b2-(sh.rel?0:a2));c.lineTo(cx+D[b.d][0]*.5+b1,cy+D[b.d][1]*.5+b2);c.stroke()}
  if(sh.end&&!ghost){c.strokeStyle=PY;c.lineWidth=.08;const px=D[b.d][1]*.3,py=-D[b.d][0]*.3,ex=cx+D[b.d][0]*.48,ey=cy+D[b.d][1]*.48;c.beginPath();c.moveTo(ex-px,ey-py);c.lineTo(ex+px,ey+py);c.stroke()}
  const q=(S.bphase+.5)%1-.5,ax=cx+D[b.d][0]*q*.6,ay=cy+D[b.d][1]*q*.6,tx=D[b.d][0],ty=D[b.d][1];
  c.strokeStyle='rgba(255,209,92,.7)';c.lineWidth=.06;c.beginPath();c.moveTo(ax-tx*.1-ty*.16,ay-ty*.1+tx*.16);c.lineTo(ax+tx*.08,ay+ty*.08);c.lineTo(ax-tx*.1+ty*.16,ay-ty*.1-tx*.16);c.stroke()}
function planItem(c,it,x,y){c.save();c.translate(x,y);c.strokeStyle='#eaf2ff';c.lineWidth=.03;c.fillStyle={fer:'#a9c8ea',cuivre:'#7fe0b8',charbon:'#0b1f36',bois:'#e8cc94',lingot:'#ffd34d',lcuivre:'#ff9a52',plaque:'#cfe0f0',fil:'#ff8a3a',moteur:'#b8c8d8',poisson:'#9fd8ff'}[it];c.beginPath();
  if(it==='fer'||it==='cuivre')c.arc(0,0,.16,0,7);else if(it==='charbon')c.rect(-.14,-.14,.28,.28);else if(it==='plaque')c.rect(-.2,-.14,.4,.28);else if(it==='moteur'){c.rect(-.17,-.13,.34,.26);c.moveTo(.17,0);c.lineTo(.24,0)}else if(it==='fil'){c.arc(0,0,.16,0,7);c.moveTo(.06,0);c.arc(0,0,.06,0,7)}else if(it==='bois')c.rect(-.22,-.09,.44,.18);
  else if(it==='poisson'){c.ellipse(-.03,0,.16,.09,0,0,7)}else{c.moveTo(-.2,.1);c.lineTo(.2,.1);c.lineTo(.14,-.1);c.lineTo(-.14,-.1);c.closePath()}
  c.fill();c.stroke();c.restore()}
function planMach(c,b,now,ghost){const x=b.x,y=b.y,fw=b.fw,fh=b.fh;c.lineWidth=.07;c.strokeStyle=PL;c.fillStyle='#10396a';c.fillRect(x+.1,y+.1,fw-.2,fh-.2);c.strokeRect(x+.1,y+.1,fw-.2,fh-.2);
  if(isPole(b)){c.beginPath();c.arc(x+.5,y+.5,b.k==='hv'?.42:.28,0,7);c.fillStyle=S.on&&S.on.has(b)?PY:'#10396a';c.fill();c.stroke();return}
  if(b.k==='cross'){const cx=x+.5,cy=y+.5;planBelt(c,{k:'belt',x,y,d:b.du,fw:1,fh:1},ghost);c.fillStyle='#10396a';c.strokeStyle=PY;c.lineWidth=.06;
    const ax=D[b.d][0],ay=D[b.d][1];c.fillRect(cx-.42*Math.abs(ax)-.22*Math.abs(ay),cy-.42*Math.abs(ay)-.22*Math.abs(ax),.84*Math.abs(ax)+.44*Math.abs(ay),.84*Math.abs(ay)+.44*Math.abs(ax));
    c.beginPath();c.moveTo(cx-ax*.3-ay*.14,cy-ay*.3+ax*.14);c.lineTo(cx+ax*.3,cy+ay*.3);c.lineTo(cx-ax*.3+ay*.14,cy-ay*.3-ax*.14);c.stroke();
    if(!ghost)for(const q of crossSubs(b))if(q.item){const p=beltItemPos(q);planItem(c,q.item,p.x,p.y)}return}
  if(b.k==='merge'||b.k==='split'){const cx=x+.5,cy=y+.5,col=b.k==='merge'?PI_:PO;c.strokeStyle=col;c.lineWidth=.08;const ar=(d,inw)=>{const dx=D[d][0],dy=D[d][1],ax=cx+dx*(inw?-.1:.38),ay=cy+dy*(inw?-.1:.38);c.beginPath();c.moveTo(ax-dx*.18-dy*.14,ay-dy*.18+dx*.14);c.lineTo(ax,ay);c.lineTo(ax-dx*.18+dy*.14,ay-dy*.18-dx*.14);c.stroke()};
    if(b.k==='merge'){[b.d,(b.d+1)%4,(b.d+3)%4].forEach(d=>ar(d,true));ar(b.d,false)}else{ar(b.d,true);splitDirs(b).forEach(d=>ar(d,false))}if(b.item&&!ghost)planItem(c,b.item,cx,cy);return}
  if(b.k==='depot'||b.k==='port'){c.strokeRect(x+.3,y+.3,fw-.6,fh-.6)}
  const cx=x+fw/2,cy=y+fh/2,sz=Math.min(fw,fh);
  if(b.P){const tick=(p,col,inward)=>{const dx=D[p.d][0],dy=D[p.d][1],ox=p.x+.5,oy=p.y+.5,s=inward?1:-1,ex=inward?ox+dx*.5:ox-dx*.5,ey=inward?oy+dy*.5:oy-dy*.5;
      c.fillStyle=col;c.fillRect(ex-Math.abs(dy)*.4-Math.abs(dx)*.12,ey-Math.abs(dx)*.4-Math.abs(dy)*.12,Math.abs(dy)*.8+Math.abs(dx)*.24,Math.abs(dx)*.8+Math.abs(dy)*.24);
      c.strokeStyle=col;c.lineWidth=.1;const ax=inward?ox+dx*.1:ox-dx*.05,ay=inward?oy+dy*.1:oy-dy*.05;c.beginPath();c.moveTo(ax-dx*.3-dy*.25,ay-dy*.3+dx*.25);c.lineTo(ax,ay);c.lineTo(ax-dx*.3+dy*.25,ay-dy*.3-dx*.25);c.stroke()};
    b.P.ins.forEach(p=>tick(p,PI_,true));b.P.outs.forEach(p=>tick(p,PO,false))}
  c.strokeStyle=b.work?PY:PL;c.lineWidth=.08;c.save();c.translate(cx,cy);const r=sz*.22;
  if(b.k==='drill'){c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.save();c.rotate(b.work?now*.004:0);for(let i=0;i<3;i++){c.rotate(Math.PI*2/3);c.beginPath();c.moveTo(0,0);c.lineTo(r*.85,0);c.stroke()}c.restore()}
  else if(b.k==='saw'){c.beginPath();c.moveTo(-r,r);c.lineTo(0,-r);c.lineTo(r,r);c.closePath();c.stroke()}
  else if(b.k==='smelter'){c.strokeRect(-r,-r,2*r,2*r);c.beginPath();c.arc(0,0,r*.45,0,7);c.stroke()}
  else if(b.k==='wire'){c.beginPath();c.arc(-r*.2,0,r*.7,0,7);c.moveTo(0,0);c.arc(-r*.2,0,r*.25,0,7);c.stroke()}
  else if(b.k==='press'){c.strokeRect(-r,r*.3,2*r,r*.5);c.strokeRect(-r*.6,-r,r*1.2,r*.8);c.beginPath();c.moveTo(0,-r*.2);c.lineTo(0,r*.3);c.stroke()}
  else if(b.k==='fishery'){c.beginPath();c.ellipse(-r*.15,0,r*.75,r*.42,0,0,7);c.moveTo(r*.6,0);c.lineTo(r,-r*.38);c.lineTo(r,r*.38);c.closePath();c.stroke()}
  else if(FUEL[b.k]){c.beginPath();c.moveTo(r*.2,-r);c.lineTo(-r*.45,r*.15);c.lineTo(.05*r,r*.15);c.lineTo(-r*.2,r);c.lineTo(r*.5,-r*.2);c.lineTo(0,-r*.2);c.closePath();c.stroke()}
  else if(b.k==='asm'){c.beginPath();c.arc(0,0,r*.5,0,7);for(let i=0;i<8;i++){const a=i*Math.PI/4;c.moveTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6);c.lineTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9)}c.stroke()}
  else if(b.k==='market'){c.strokeRect(-r*1.4,-r*.6,r*2.8,r*1.4);c.beginPath();c.moveTo(-r*1.6,-r*.6);c.lineTo(-r*1.2,-r*1.2);c.lineTo(r*1.2,-r*1.2);c.lineTo(r*1.6,-r*.6);c.stroke()}
  else if(b.k==='stock'){const f=b.n?b.n/SCAP:0;c.strokeRect(-r*1.2,-r*1.2,r*2.4,r*2.4);c.fillStyle='rgba(255,209,92,.5)';c.fillRect(-r*1.2,r*1.2-r*2.4*f,r*2.4,r*2.4*f)}
  else if(b.k==='house'){c.strokeRect(-r*1.6,-r*1.2,r*3.2,r*2.4);c.lineWidth=.04;c.beginPath();c.moveTo(-r*1.6,-r*1.2);c.lineTo(r*1.6,r*1.2);c.moveTo(r*1.6,-r*1.2);c.lineTo(-r*1.6,r*1.2);c.stroke()}
  c.restore();
  txt(c,LBL[b.k]+(b.k==='port'?' · niv. '+S.tier:''),cx,y+fh-.65,b.k==='depot'||b.k==='port'?.8:.55,'rgba(234,242,255,.85)',PF);
  if(!ghost&&b.id){let lab=null,col=PY;
    if(b.k==='stock')lab=b.n+' / '+SCAP+(b.res?' '+rn(b.res):'');else if(b.k==='market'){lab=Math.floor(b.inv.poisson)+' poisson · '+Math.floor(b.inv.charbon)+' charbon';if(b.inv.poisson<1||b.inv.charbon<1)col='#ff9a85'}else if(b.k==='gen')lab='20 kW';else if(b.k==='depot'){const ks=RES.filter(r=>S.st[r]>=1).slice(0,5);ks.forEach((r,i)=>txt(c,Math.floor(S.st[r])+' '+rn(r),cx,y+1.1+i*.85,.6,'rgba(234,242,255,.8)',PF))}
    else if(isMach(b)){const m=mOut(b);lab=(m===null?'—':Math.round(m))+' / '+Math.round(cadence(b))+' par min';if(!b.work)col='#ff9a85'}
    if(lab)txt(c,lab,cx,y-.6,.62,col,PF);
    if(needsColon(b)&&!b.staff){c.fillStyle=PY;c.beginPath();c.arc(x+fw-.6,y+.6,.42,0,7);c.fill();txt(c,'!',x+fw-.6,y+.62,.6,'#0c2a4c',PF)}
    if(kwOf(b)&&!b.cov){c.fillStyle='#ff9a85';c.beginPath();c.arc(x+.6,y+.6,.42,0,7);c.fill();txt(c,'⚡',x+.6,y+.62,.5,'#0c2a4c','sans-serif')}}}
function planTerrain(c){c.clearRect(0,0,W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=S.g[y*W+x],t=g.t;
    if(t==='mer'){c.fillStyle='rgba(8,30,60,.6)';c.fillRect(x,y,1,1)}
    else if(t==='greve'||t==='mont'){c.fillStyle=t==='mont'?'rgba(234,242,255,.13)':'rgba(234,242,255,.07)';c.fillRect(x,y,1,1)}
    else if(t==='quai'){c.fillStyle='rgba(234,242,255,.1)';c.fillRect(x,y,1,1)}
    else if(ORE.includes(t)){c.fillStyle={calcaire:'rgba(240,236,220,.3)',fer:'rgba(255,154,98,.22)',charbon:'rgba(4,14,28,.5)',cuivre:'rgba(127,224,184,.2)',silice:'rgba(255,236,170,.28)'}[t];c.fillRect(x,y,1,1)}
    else if(t==='foret'){if((x+y)%2===0){c.strokeStyle='rgba(234,242,255,.45)';c.lineWidth=.06;c.beginPath();c.arc(x+.5,y+.5,.34,0,7);c.stroke()}}
    else if(t==='roche'){c.fillStyle='rgba(234,242,255,.35)';c.beginPath();c.arc(x+.5,y+.5,.28,0,7);c.fill()}
    else if(t==='col'){c.fillStyle='rgba(234,242,255,.2)';c.fillRect(x+.3,y+.3,.4,.4)}
    if(g.lock&&t!=='mer'&&t!=='mont'){c.fillStyle='rgba(5,18,36,.5)';c.fillRect(x,y,1,1)}}
  c.lineWidth=.03;c.strokeStyle='rgba(234,242,255,.07)';for(let x=0;x<=W;x++){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<=H;y++){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  c.strokeStyle='rgba(234,242,255,.18)';c.lineWidth=.05;for(let x=0;x<=W;x+=10){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<=H;y+=10){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  const lab=(s,x,y,w)=>{c.fillStyle='#103a68';c.fillRect(x-w/2,y-.6,w,1.2);txt(c,s,x,y,.8,'#eaf2ff',PF)};
  const names={fer:'Fe — fer',charbon:'C — charbon',cuivre:'Cu — cuivre'};for(const[t,x,y]of BLOBS)lab(names[t],x,y,t==='fer'?5:6.4);
  lab('Mer du Nord',90,82,8);lab(S.col?'Région 2':'Région 2 — col fermé',128,10,S.col?6:11)}
function R2D(){
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');$('#scene').appendChild(cv);
  const TP=IL?6:ECH>1?8:12,terr=document.createElement('canvas');terr.width=W*TP;terr.height=H*TP;const tc=terr.getContext('2d');
  const pc={x:40*ECH,y:50*ECH,z:ECH>1?.6:1};let dpr=1,cw=1,ch=1,base=10,tKey='';const k=()=>base*pc.z;
  function resize(){dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;cv.width=cw*dpr;cv.height=ch*dpr;cv.style.width=cw+'px';cv.style.height=ch+'px';base=Math.min(cw/70,ch/45)}
  function pick(cx,cy){const z=k();return{x:(cx-cw/2)/z+pc.x,y:(cy-ch/2)/z+pc.y}}
  const fake=(kind,x,y,d)=>{const[fw,fh]=dims(kind,d),f={k:kind,x,y,d,fw,fh,work:false,staff:true,out:[],inv:{poisson:0,charbon:0},cov:true,n:0};f.P=ports(f);return f};
  function draw(dt,now){
    const key=S.mapv+':'+S.col;if(key!==tKey){tKey=key;tc.setTransform(TP,0,0,TP,0,0);planTerrain(tc)}
    ctx.setTransform(dpr,0,0,dpr,0,0);const gr=ctx.createRadialGradient(cw/2,ch/2,0,cw/2,ch/2,Math.max(cw,ch)*.7);gr.addColorStop(0,'#16477c');gr.addColorStop(1,'#0b2c52');ctx.fillStyle=gr;ctx.fillRect(0,0,cw,ch);
    const z=k();ctx.setTransform(dpr*z,0,0,dpr*z,dpr*(cw/2-pc.x*z),dpr*(ch/2-pc.y*z));
    ctx.strokeStyle='rgba(234,242,255,.8)';ctx.lineWidth=.15;ctx.strokeRect(-.5,-.5,W+1,H+1);ctx.drawImage(terr,0,0,W,H);
    const showE=S.ov==='e'||isNet({k:S.tool});
    if(S.nodes){if(showE)for(const n of S.nodes){const c=ctr(n);ctx.fillStyle=S.on.has(n)?'rgba(255,209,92,.07)':'rgba(255,154,133,.06)';ctx.beginPath();ctx.arc(c.x,c.y,PW[n.k].cov+(PROD[n.k]&&n.k!=='wind'?n.fw/2:.5),0,7);ctx.fill();ctx.strokeStyle=S.on.has(n)?'rgba(255,209,92,.4)':'rgba(255,154,133,.35)';ctx.lineWidth=.08;ctx.stroke()}
      ctx.setLineDash([.4,.25]);ctx.lineWidth=.08;for(const[a,b]of S.links){const A=ctr(a),B=ctr(b);ctx.strokeStyle=S.on.has(a)?'rgba(255,209,92,.85)':'rgba(234,242,255,.35)';ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke()}ctx.setLineDash([])}
    for(const z of S.zones){ctx.fillStyle='rgba(234,242,255,.16)';for(const[x,y]of z.roads)ctx.fillRect(x,y,1,1);ctx.strokeStyle='rgba(234,242,255,.35)';ctx.lineWidth=.05;ctx.setLineDash([.3,.2]);for(const l of z.lots)if(!l.b)ctx.strokeRect(l.x+.2,l.y+.2,5.6,4.6);ctx.setLineDash([.6,.35]);ctx.strokeStyle=PY;ctx.lineWidth=.12;ctx.strokeRect(z.x,z.y,z.w,z.h);ctx.setLineDash([]);txt(ctx,'QUARTIER',z.x+z.w/2,z.y+.9,.7,PY,PF)}
    if(S.tuto&&TUTO.length){ctx.save();ctx.strokeStyle=PY;ctx.lineWidth=.25;ctx.setLineDash([.5,.4]);ctx.lineDashOffset=-now*.003;ctx.beginPath();TUTO.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x+.5,y+.5));ctx.stroke();ctx.restore();const m=TUTO[Math.floor(TUTO.length*.3)];txt(ctx,'Amène ce charbon au magasin du village',m[0]+8,m[1],1,PY,PF)}
    // conduites (lot D5) : un trait bleu de case en case, sous les tapis
    if(S.cond&&S.cond.size){ctx.strokeStyle='rgba(110,190,255,.9)';ctx.lineWidth=.22;ctx.lineCap='round';ctx.beginPath();for(const i of S.cond){const x=i%W,y=(i/W)|0;ctx.moveTo(x+.5,y+.5);if(S.cond.has(i+1)&&x+1<W)ctx.lineTo(x+1.5,y+.5);ctx.moveTo(x+.5,y+.5);if(S.cond.has(i+W))ctx.lineTo(x+.5,y+1.5);ctx.moveTo(x+.5,y+.5);ctx.lineTo(x+.5,y+.501)}ctx.stroke();ctx.lineCap='butt'}
    if(S.tool==='cond'&&S.cprev)for(const[x,y,ok]of S.cprev){ctx.fillStyle=ok?'rgba(124,255,154,.5)':'rgba(255,120,100,.55)';ctx.fillRect(x+.2,y+.2,.6,.6)}
    for(const b of S.b)if(b.k==='belt')planBelt(ctx,b);
    for(const b of S.b)if(b.k!=='belt')planMach(ctx,b,now);
    for(const b of S.b)if(b.k==='belt'&&b.item){const p=beltItemPos(b);planItem(ctx,b.item,p.x,p.y)}
    if(S.tool==='belt'&&S.bprev){ctx.globalAlpha=.7;for(const[x,y,d,ok]of S.bprev){planBelt(ctx,fake('belt',x,y,d),1);if(!ok){ctx.fillStyle='rgba(255,120,100,.55)';ctx.fillRect(x,y,1,1)}}ctx.globalAlpha=1}
    if((S.tool==='zone'||S.tool==='solaire')&&S.zprev){const r=S.zprev;ctx.fillStyle=r.ok?'rgba(255,209,92,.18)':'rgba(255,120,100,.35)';ctx.fillRect(r.x0,r.y0,r.x1-r.x0+1,r.y1-r.y0+1);ctx.strokeStyle=r.ok?PY:'#ff8a70';ctx.lineWidth=.12;ctx.strokeRect(r.x0,r.y0,r.x1-r.x0+1,r.y1-r.y0+1)}
    const hv=S.hover;
    if(hv&&!S.paste){const b=bAt(hv.x,hv.y);
      if(S.tool&&S.tool!=='rm'&&S.tool!=='belt'&&S.tool!=='zone'&&S.tool!=='cond'){const a=anchor(S.tool,hv,S.rot),f=fake(S.tool,a.x,a.y,S.rot),ok=!why(S.tool,a.x,a.y,S.rot)&&afford(S.tool);ctx.globalAlpha=.6;planMach(ctx,f,now,1);ctx.globalAlpha=1;ctx.fillStyle=ok?'rgba(234,242,255,.16)':'rgba(255,120,100,.45)';ctx.fillRect(f.x,f.y,f.fw,f.fh);
        if(isNet({k:S.tool})){const c=ctr(f);ctx.strokeStyle=PY;ctx.setLineDash([.4,.3]);ctx.lineWidth=.1;ctx.beginPath();ctx.arc(c.x,c.y,PW[S.tool].cov+(PROD[S.tool]&&S.tool!=='wind'?K[S.tool].w/2:.5),0,7);ctx.stroke();ctx.setLineDash([])}}
      else if(b){ctx.strokeStyle=S.tool==='rm'?'#ff6b5a':PY;ctx.lineWidth=.15;ctx.strokeRect(b.x+.05,b.y+.05,b.fw-.1,b.fh-.1)}}
    if(S.tool==='rm'&&window.CF&&CF.rect&&CF.vis&&CF.vis.length){ctx.fillStyle='rgba(255,59,42,.35)';ctx.strokeStyle='#ff3b2a';ctx.lineWidth=.12;for(const q of CF.vis){ctx.fillRect(q.x,q.y,q.fw,q.fh);ctx.strokeRect(q.x+.06,q.y+.06,q.fw-.12,q.fh-.12)}}
    if(S.selR){const r=S.selR;ctx.strokeStyle=PY;ctx.lineWidth=.15;ctx.setLineDash([.5,.3]);ctx.lineDashOffset=-now*.004;ctx.strokeRect(r.x0,r.y0,r.x1-r.x0+1,r.y1-r.y0+1);ctx.setLineDash([]);ctx.fillStyle='rgba(255,209,92,.07)';ctx.fillRect(r.x0,r.y0,r.x1-r.x0+1,r.y1-r.y0+1)}
    if(S.paste&&hv&&S.clip){ctx.globalAlpha=.55;for(const p of S.clip){const f=fake(p.k,hv.x+p.dx,hv.y+p.dy,p.d);p.k==='belt'?planBelt(ctx,f,1):planMach(ctx,f,now,1);if(why(p.k,f.x,f.y,p.d)){ctx.fillStyle='rgba(255,120,100,.6)';ctx.fillRect(f.x,f.y,f.fw,f.fh)}}ctx.globalAlpha=1}
    if(S.sel){const b=S.sel;ctx.strokeStyle=PY;ctx.lineWidth=.2;ctx.setLineDash([.4,.25]);ctx.strokeRect(b.x-.1,b.y-.1,b.fw+.2,b.fh+.2);ctx.setLineDash([])}}
  return{el:cv,resize,pick,draw,pc,k};
}
