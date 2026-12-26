/* Sources chaudes : ce qui bouge (bulles, geyser, eau qui descend les vasques, vapeur). Lu par le jeu (palier34.js) et par la vitrine des modèles.
   Une seule maille par sorte de pièce pour toutes les sources (instances) : quatre appels de dessin en tout.
   SOURCE_ANIM(THREE, modèles posés, bouffee(position, forte)) -> {g, anim(dt, vu)} ; vu(i) : 0 cachée, 1 loin (geyser et vapeur seuls), 2 près. */
window.SOURCE_ANIM=function(T,objets,bouffee){
  const CY=9,NB=3,NO=7,NG=22,n=objets.length,g=new T.Group(),mat=(c,r)=>{const m=new T.MeshStandardMaterial({color:c,roughness:r});m.color.convertSRGBToLinear();return m};
  const inst=(geo,m,k)=>{const q=new T.InstancedMesh(geo,m,n*k);q.frustumCulled=false;q.castShadow=false;q.receiveShadow=false;g.add(q);return q};
  const eau=mat(0xc4ebe9,.2),ecume=mat(0xcdeeed,.3),ride=mat(0x86cfd6,.25),bleu=mat(0x3fa9c4,.15);
  // jet : étroit à la bouche, épanoui en haut
  const JET=inst(new T.LatheGeometry([[0,0],[.075,0],[.06,.5],[.06,1],[.085,1.3],[.12,1.45],[.09,1.56],[0,1.6]].map(p=>new T.Vector2(p[0],p[1])),10),eau,1),BUL=inst(new T.SphereGeometry(1,10,6),bleu,NB),ONDE=inst(new T.SphereGeometry(1,8,5),ride,NO),GOU=inst(new T.SphereGeometry(1,6,4),ecume,NG);
  const S=objets.map((o,i)=>{o.updateMatrixWorld(true);const inv=new T.Matrix4().copy(o.matrixWorld).invert(),pos=q=>q.getWorldPosition(new T.Vector3()).applyMatrix4(inv),F=[],s={o,m:o.matrix,t:i*2.3,ac:Math.random(),ag:0,g:[]};
    o.traverse(q=>{if(q.name==='Griffon')s.c=pos(q);if(q.name==='JetBas')s.j=pos(q);const m=/^Flot(\d+)$/.exec(q.name);if(m)F[+m[1]]=pos(q)});
    let L=0;s.F=F.map((p,k)=>{if(k)L+=p.distanceTo(F[k-1]);return{p,l:L}});s.L=L;for(let k=0;k<NG;k++)s.g.push({a:0});return s});
  const M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),Q0=new T.Quaternion(),E=new T.Vector3(),D=new T.Vector3(),X=new T.Vector3(1,0,0),W=new T.Vector3(),NUL=new T.Matrix4().makeScale(0,0,0);
  const pose=(q,i,s)=>q.setMatrixAt(i,M.compose(P,Q,E).premultiply(s.m));
  const haut=u=>u<5?0:u<6.2?.1+.07*Math.sin(u*19):u<6.6?.1+.9*(u-6.2)/.4:u<8.1?1-.07*Math.sin(u*23):u<8.8?Math.max(0,1-(u-8.1)/.7):0;// 5 s de repos, il crachote, jaillit, retombe
  const BU=[[.05,-.02,.075],[-.13,.1,.055],[0,.17,.045]];
  return{g,haut,anim(dt,vu){S.forEach((s,i)=>{const v=vu?vu(i):2;s.t+=dt;const h=haut(s.t%CY);
      if(!v||h<=.01)JET.setMatrixAt(i,NUL);else{P.copy(s.j);Q.copy(Q0);E.set(.7+.3*h,h,.7+.3*h);pose(JET,i,s)}
      if(v){s.ac+=dt*1.4;while(s.ac>1){s.ac--;bouffee(W.copy(s.c).applyMatrix4(s.o.matrixWorld),false)}s.ag+=dt*(h>.3?9:h>0?3:0);while(s.ag>1){s.ag--;W.copy(s.j);W.y+=.2+h*1.5*(.35+.65*Math.random());bouffee(W.applyMatrix4(s.o.matrixWorld),h>.3)}}
      if(v<2){if(s.v===2){for(let k=0;k<NB;k++)BUL.setMatrixAt(i*NB+k,NUL);for(let k=0;k<NO;k++)ONDE.setMatrixAt(i*NO+k,NUL);for(let k=0;k<NG;k++){GOU.setMatrixAt(i*NG+k,NUL);s.g[k].a=0}}s.v=v;return}s.v=v;
      // bulles : elles gonflent au-dessus du conduit, puis crèvent
      BU.forEach((b,k)=>{const u=(s.t*(.7+k*.13)+k*.37)%1,r=u<.8?b[2]*(.05+u*1.2):0;P.set(s.c.x+b[0],s.c.y,s.c.z+b[1]);Q.copy(Q0);E.set(r,r,r);pose(BUL,i*NB+k,s)});
      // rides : nées dans le bassin, elles passent les rebords et s'éteignent dans la dernière vasque
      for(let k=0;k<NO;k++){const u=(s.t*.085+k/NO)%1,l=u*s.L;let a=1;while(a<s.F.length-1&&s.F[a].l<l)a++;const A=s.F[a-1],B=s.F[a],f=(l-A.l)/(B.l-A.l);P.lerpVectors(A.p,B.p,f);D.subVectors(B.p,A.p).normalize();Q.setFromUnitVectors(X,D);
        const e=Math.min(1,u*9,(1-u)*7);E.set(.016*e,.008*e,.085*e);pose(ONDE,i*NO+k,s)}
      // gouttes : parties du haut du jet, elles s'évasent et retombent sur le cône
      s.g.forEach((q,k)=>{if(q.a<=0&&h>.3&&Math.random()<dt*6){const a=Math.random()*6.283,w=.25+Math.random()*.5;q.a=1.6;q.x=s.j.x;q.y=s.j.y+h*1.5;q.z=s.j.z;q.vx=w*Math.cos(a);q.vz=w*Math.sin(a);q.vy=.8+Math.random()*1.2;q.r=.02+Math.random()*.026}
        if(q.a>0){q.a-=dt;q.vy-=5*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.14)q.a=0}
        if(q.a>0){P.set(q.x,q.y,q.z);Q.copy(Q0);E.set(q.r,q.r*1.25,q.r);pose(GOU,i*NG+k,s)}else GOU.setMatrixAt(i*NG+k,NUL)})});
    JET.instanceMatrix.needsUpdate=BUL.instanceMatrix.needsUpdate=ONDE.instanceMatrix.needsUpdate=GOU.instanceMatrix.needsUpdate=true}}};
