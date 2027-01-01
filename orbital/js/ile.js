/* ---------- Avant l'hiver, maquette 20 : la carte de l'île entière (window.ILE, chargé AVANT sim.js) ----------
   Le plan A de la maquette 19, validé le 15/12 : toute l'île est jouable, la mer autour ; départ au sud-ouest ; montagnes du
   nord percées de deux cols (uranium, stockage des déchets) ; site de lancement sur le cap est ; l'île au large (terres rares)
   reliée par des tours longue portée ; collines à aplanir ; vent d'ouest, fort sur les côtes, les crêtes et le plateau.
   Les coordonnées sont celles du plan (1 unité = 1 case). Les formes reprennent le bruit de la maquette 19 tel quel. */
const ILE_T=window.ILE?(()=>{
  const W=780,H=320,X0=-60,Z0=-60,X1=W+60,Z1=H+60;
  const clampI=(v,a=0,b=1)=>v<a?a:v>b?b:v,smoothI=t=>t*t*(3-2*t);
  // le bruit de la maquette 19 (pour retrouver la même île)
  function hashP(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
  function noiseP(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    const a=hashP(xi,yi),b=hashP(xi+1,yi),c=hashP(xi,yi+1),d=hashP(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
  function fbmP(x,y,o=4){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noiseP(x*f,y*f);a*=.5;f*=2}return s}
  const fbmN=(x,y,o)=>fbmP(x,y,o)/(1-Math.pow(.5,o));// ramené entre 0 et 1
  const sdEll=(x,y,cx,cy,rx,ry)=>Math.hypot((x-cx)/rx,(y-cy)/ry)-1;
  const ILOT=[712,250,52,38],RELAIS=[[548,214],[614,234],[662,246]];// 15/12 : l'île au large, plus grande et plus loin (115 cases de mer)
  const COLS=[150,390],COLLINES=[[300,128,46,16],[470,150,26,14],[120,170,22,12],[372,236,20,11]];
  const DEPART=[200,228];
  const eIle=(x,y)=>sdEll(x,y,282,166,262,146)+(fbmP(x*.022,y*.022,4)-.5)*.62+(fbmP(x*.08,y*.08,2)-.5)*.08;
  const eIlot=(x,y)=>sdEll(x,y,...ILOT)+(fbmP(x*.07,y*.07,3)-.5)*.5;
  const relais=(x,y)=>Math.hypot(x-RELAIS[1][0],y-RELAIS[1][1])<8+(fbmP(x*.3,y*.3,2)-.5)*3;
  const terre0=(x,y)=>eIle(x,y)<0||eIlot(x,y)<0||relais(x,y);
  // la cale de débarquement : un bord de côte droit au sud du départ
  const CX=[DEPART[0]-4,DEPART[0]+10];let QZ=DEPART[1];while(QZ<H&&terre0(CX[0]+7,QZ))QZ++;
  const PORT=x=>x>CX[0]&&x<CX[1];
  const terre=(x,y)=>Math.abs(x-(CX[0]+CX[1])/2)<(CX[1]-CX[0])/2+3&&y>QZ-16&&y<QZ+10?y<QZ:terre0(x,y);
  // distance (en cases) à la côte, > 0 sur terre : deux passes de chanfrein sur une grille d'une case
  const NX=X1-X0+1,NZ=Z1-Z0+1,DL=new Float32Array(NX*NZ),DS=new Float32Array(NX*NZ);
  {const L=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)L[j*NX+i]=terre(X0+i,Z0+j)?1:0;
    const pass=(Dt,dedans)=>{const I=1e6;for(let k=0;k<NX*NZ;k++)Dt[k]=L[k]===dedans?I:0;const a=1,b=1.4142;
      for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;let v=Dt[k];if(!v)continue;if(i)v=Math.min(v,Dt[k-1]+a);if(j){v=Math.min(v,Dt[k-NX]+a);if(i)v=Math.min(v,Dt[k-NX-1]+b);if(i<NX-1)v=Math.min(v,Dt[k-NX+1]+b)}Dt[k]=v}
      for(let j=NZ-1;j>=0;j--)for(let i=NX-1;i>=0;i--){const k=j*NX+i;let v=Dt[k];if(!v)continue;if(i<NX-1)v=Math.min(v,Dt[k+1]+a);if(j<NZ-1){v=Math.min(v,Dt[k+NX]+a);if(i<NX-1)v=Math.min(v,Dt[k+NX+1]+b);if(i)v=Math.min(v,Dt[k+NX-1]+b)}Dt[k]=v}};
    pass(DL,1);pass(DS,0)}
  // DL : sur terre, distance à la mer ; DS : en mer, distance à la terre (bord à mi-case)
  const dAt=(x,z)=>{const fx=clampI(x-.5-X0,0,NX-1.001),fz=clampI(z-.5-Z0,0,NZ-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,
    s=k=>DL[k]?DL[k]-.5:-(DS[k]-.5),a=s(j*NX+i),b=s(j*NX+i+1),c=s((j+1)*NX+i),d=s((j+1)*NX+i+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
  // l'ascenseur orbital (23 × 23, Orbital Corp) : sur le cap est, le plus à l'est possible avec 3 cases de terre tout autour
  let SITE=[495,159];for(let x0=495;x0>420;x0--){let ok=true;for(let z=156;z<=185&&ok;z++)for(let x=x0-3;x<=x0+26;x++)if(dAt(x+.5,z+.5)<3){ok=false;break}if(ok){SITE=[x0,159];break}}
  const montY=x=>92+(fbmP(x*.03,3,3)-.5)*46;
  const colK=x=>Math.max(...COLS.map(c=>smoothI(clampI((13-Math.abs(x-c))/5))));
  const colline=(x,y)=>{let q=9;for(const[cx,cy,rx,ry]of COLLINES)q=Math.min(q,sdEll(x,y,cx,cy,rx,ry)+(fbmP(x*.09,y*.09,3)-.5)*.5);return q};
  // le relief (même échelle que la maquette 17 : SEA = −0,9, montagnes ×1,2, gradins de 2,6)
  function rawH(x,z){const d=dAt(x,z);
    if(d<0)return PORT(x)&&z<QZ+12?-14:Math.max(-14,-2.6+d*.8);
    let h=PORT(x)?0:-2.6+2.6*smoothI(clampI(d/5));
    if(eIle(x,z)<.2){const m=clampI((montY(x)-z)/11)*(1-colK(x));
      if(m>0){let mh=m*(7+fbmN(x*.02,z*.02,4)*26)+(fbmN(x*.1,z*.1,2)-.5)*1.6*m;mh=Math.max(0,mh)*smoothI(clampI(d/28));const st=2.6;mh=Math.floor(mh/st)*st+Math.pow((mh%st)/st,3)*st;h+=mh*1.2}}
    if(Math.hypot(x-728,z-240)<9){const k=smoothI(clampI((9-Math.hypot(x-728,z-240))/5));h+=k*(4+fbmN(x*.2,z*.2,2)*3)}// le piton de l'île au large
    const q=colline(x,z);if(q<0&&h>=0)h+=smoothI(clampI(-q*3))*(.22+fbmN(x*.14,z*.14,3)*.5);// bosses sous 0,8 : terrain en pente, à aplanir
    return h}
  // les forêts et bosquets du plan
  function bois(x,y,L){for(const[cx,cy,r]of L){const n=(fbmP(x*.08+cx,y*.08,3)-.5)*r*.9;if(Math.hypot(x-cx,y-cy)<r+n)return true}return false}
  const bosquets=(x,y,dens=.6,f=.09)=>fbmP(x*f,y*f,3)>dens&&hashP(Math.floor(x/3),Math.floor(y/3))>.08;
  const foret=(x,y)=>eIlot(x,y)<-.2?bosquets(x,y,.5,.15):bois(x,y,[[70,170,26],[460,120,22],[300,250,14]])||bosquets(x,y,.66)&&Math.hypot(x-DEPART[0],y-DEPART[1])>16;
  // les gisements : ceux du jeu (fer, charbon, cuivre, calcaire) et ceux des paliers suivants, dessinés au sol mais pas encore exploitables
  // 01/01 : les trois nappes de pétrole sont sur terre (deux étaient en mer, la troisième à cheval sur la plage et le bord de la carte)
  const DEP=[['fer',205,214,7],['charbon',178,240,6],['calcaire',236,248,5],['fer',300,170,8],['charbon',335,205,7],['cuivre',255,150,7],['calcaire',120,262,7],
    ['cuivre',430,180,9],['calcaire',452,214,5],['fer',470,236,9],['charbon',410,262,8],['charbon',95,120,8],['silice',40,215,10],['silice',92,268,8],['cuivre',350,118,8],
    ['uranium',150,72,3.5],['uranium',386,70,3.5],['cuivre',90,205,8],['fer',150,140,9],['terres',700,262,8],['petrole',514,227,14],['petrole',302,290,13],['petrole',23,176,12]];
  const JEU=['fer','charbon','cuivre','calcaire','silice'];// Orbital Corp, lot 2 : le sable siliceux (palier 2) s'exploite
  const depots=DEP.filter(d=>JEU.includes(d[0])).map(([t,x,y,r])=>[t,x,y,r*1.7]);
  const FUT=DEP.filter(d=>!JEU.includes(d[0])).map(([t,x,y,r])=>[t,x,y,r*(t==='petrole'?1.2:1.7)]);
  const FUTN={silice:'Sable siliceux',uranium:'Uranium',terres:'Terres rares',petrole:'Pétrole'},FUTP={silice:2,uranium:5,terres:6,petrole:4};
  // gisement à venir sous (x, y) : [type, distance au bord] (bord bruité comme la maquette 19), ou null
  function futAt(x,y){let best=null;for(const[t,cx,cy,r]of FUT){const n=(fbmP(x*.12+cx,y*.12,2)-.5)*r*.8,d=Math.hypot(x-cx,y-cy)-(r+n);if(d<1.5&&(!best||d<best[1]))best=[t,d]}return best}
  // le vent (0 à 1) : vent d'ouest ; fort sur les côtes, les crêtes et le plateau ; faible dans les creux et à l'abri des forêts
  function vent(x,y){if(!terre(x,y))return 1;let v=.38;const e=eIle(x,y);
    if(e>-.14)v+=(1-Math.min(1,-e/.14))*.4;
    if(y<montY(x)&&colK(x)<.5&&e<.2){const h=fbmP(x*.05,y*.05,5);v=.25+h*.95}
    v+=Math.max(0,-sdEll(x,y,295,124,70,26))*.55;
    const c=fbmP(x*.02+7,y*.02+3,3);if(c<.42)v-=(.42-c)*1.4;
    for(let k=3;k<=15;k+=3)if(foret(x-k,y)){v-=.32*(1-k/18);break}
    if(eIlot(x,y)<.3)v+=.25;
    return clampI(v)}
  const ventX=v=>+(.4+1.6*v).toFixed(2);// rendement de l'éolienne : × 0,4 (abri) à × 2 (crête)
  return{W,H,X0,Z0,X1,Z1,QZ,QX0:CX[0],QX1:CX[1],PORT,rawH,landD:dAt,foret,depots,FUT,FUTN,FUTP,futAt,vent,ventX,colline,COLLINES,COLS,ILOT,RELAIS,DEPART,SITE,
    HANGAR:[DEPART[0]-4,DEPART[1]-4],CAM:[DEPART[0]+6,DEPART[1]+4],
    // débarquements : plages au sud du départ (tutoriel), puis au sud-est
    ATK1:DEPART[0]+40,ATK2:[DEPART[0]+40,460],
    DECHETS:[318,56],montY,colK,hashP,fbmP}})():null;
