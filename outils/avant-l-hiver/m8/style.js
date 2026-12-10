/* Style de la 3D (direction A « la côte polie », choisie le 09/12) : couleurs ternies, salissure et ombre au pied des murs,
   socles de béton sali, trappes réduites, lumière d'automne. Passe par les crochets window.R3HOOK de r3d.js.
   styleHook('B') garde la lune glacée de la maquette 9 ; 'av' = sans style. */
const SLIN=c=>new THREE.Color(c).convertSRGBToLinear();
const NOISE=`float hkh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float hkn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hkh(i),hkh(i+vec2(1.0,0.0)),f.x),mix(hkh(i+vec2(0.0,1.0)),hkh(i+vec2(1.0,1.0)),f.x),f.y);}
`;
const f3=a=>'vec3('+a.map(v=>v.toFixed(3)).join(',')+')';
function styleHook(s){
  if(s==='av')return null;
  const P=s==='A'?{desat:.25,tint:[1.01,1,.97],ao:.5,dirt:[.62,.52,.42],dirtK:.8,frost:0,frostC:[.9,.92,.95]}
                 :{desat:.45,tint:[.9,.97,1.08],ao:.42,dirt:[.55,.58,.66],dirtK:.5,frost:.9,frostC:[.82,.88,.96]};
  const frag=`{float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum),${P.desat.toFixed(2)})*${f3(P.tint)};
    float y=vWP.y,vert=1.0-abs(vWN.y);
    float n=hkn(vWP.xz*1.3+vec2(vWP.y*.4))*.6+hkn(vWP.xz*5.0+vec2(vWP.y*2.0))*.4;
    float st=hkn(vec2((vWP.x+vWP.z)*7.0,vWP.y*.6));
    float dirt=(1.0-smoothstep(0.1,1.6,y))*.75*vert+smoothstep(.6,1.0,st)*.45*vert+(n-.5)*.4;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*${f3(P.dirt)},clamp(dirt*${P.dirtK.toFixed(2)},0.0,1.0));
    diffuseColor.rgb*=mix(1.0,mix(${P.ao.toFixed(2)},1.0,smoothstep(0.05,1.4,y)),vert*.9);
    float fr=smoothstep(.55,.9,vWN.y)*${P.frost.toFixed(2)}*smoothstep(.3,.65,n+.15);
    diffuseColor.rgb=mix(diffuseColor.rgb,${f3(P.frostC)},fr);}`;
  const patch=m=>{if(Array.isArray(m)){m.forEach(patch);return}
    if(!m||!m.isMeshStandardMaterial||m.userData.hk)return;m.userData.hk=1;
    m.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 vWP;varying vec3 vWN;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        vec4 hkp=vec4(transformed,1.0);
        #ifdef USE_INSTANCING
        hkp=instanceMatrix*hkp;
        #endif
        vWP=(modelMatrix*hkp).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);`);
      sh.fragmentShader='varying vec3 vWP;varying vec3 vWN;\n'+NOISE+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+frag)};
    m.customProgramCacheKey=()=>'hk'+s;m.needsUpdate=true};
  return{
    mats(M,{C}){
      // le jaune de sécurité ne reste vif que sur les rambardes ; trappes moins lumineuses
      M.yellow.color.copy(C(s==='A'?'#c8992f':'#c9a03a'));M.pipeY.color.copy(C('#b98f34'));
      M.trapI.emissiveIntensity=M.trapO.emissiveIntensity=.12;M.trapI.color.copy(C('#3b8f7f'));M.trapO.color.copy(C('#b8642e'));
      M.white.color.copy(C('#d9d6cc'));M.tank.color.copy(C('#d6d3ca'));
      if(s==='A'){M.glass.color.copy(C('#5d7280'));M.glass.roughness=.18;M.glass.metalness=.45}
      if(s==='B'){M.glass.emissive=C('#ffc879');M.glass.emissiveIntensity=.55}
      Object.values(M).forEach(patch)},
    mesh(o){patch(o.material)},
    world(w){w.traverse(o=>{if(o.isMesh)patch(o.material)})},
    slab(m,M,mat){return s==='A'?mat('#8e8b83',{roughness:.95,map:M.conc.map}):mat('#4e535c',{roughness:.65,metalness:.35,map:M.conc.map})},
    trap(t){t.scale.setScalar(.72)},
    init({ren}){ren.toneMappingExposure=s==='A'?1.02:1.08},
    frame({hemi,sun,scene,C,cam}){
      if(s==='A'){const w=S.snow||0;// plein jour : soleil haut et presque blanc (un soleil bas et orangé donnait une impression de soir)
        hemi.color.copy(C('#d4e4f6'));hemi.groundColor.copy(C('#75684f')).lerp(C('#c9d0d8'),w);hemi.intensity=.9-w*.05;sun.color.copy(C('#fff4e4')).lerp(C('#e6eeff'),w);sun.intensity=2.75-w*.25;
        sun.position.set(cam.tx+115,165,cam.tz+75);scene.fog.color.copy(C('#cfdbe4')).lerp(C('#dfe5ea'),w);scene.fog.near=150;scene.fog.far=430}
      else{hemi.color.copy(C('#93a8d6'));hemi.groundColor.copy(C('#262b36'));hemi.intensity=.5;sun.color.copy(C('#eef3ff'));sun.intensity=3.3;
        sun.position.set(cam.tx-90,75,cam.tz+160);
        if(PLAN){const cp=Math.cos(cam.pitch),ex=cam.tx+Math.sin(cam.yaw)*cp*cam.dist,ey=(cam.ty||0)+Math.sin(cam.pitch)*cam.dist,ez=cam.tz+Math.cos(cam.yaw)*cp*cam.dist,a=cam.yaw+.04,D=1150;
          PLAN.position.set(ex-Math.sin(a)*D,Math.tan(.13)*D,ez-Math.cos(a)*D)}scene.fog.color.copy(C('#232c40'));scene.fog.near=120;scene.fog.far=380}},
    models(MODEL,H){if(s!=='B')return;
      // module habitable pressurisé : deux (ou trois) cylindres sur berceaux, hublots allumés, sas, radiateurs et antenne
      MODEL.house=function(g,b){const{T,M,mat,box,cyl,add,slab,glow}=H,B=.16;slab(g,6,5);
        const hull=mat('#d4d8de',{roughness:.45,metalness:.3}),band=mat('#59626d',{roughness:.55,metalness:.45}),
          win=new T.MeshStandardMaterial({color:SLIN('#2a2620'),emissive:SLIN('#ffcf85'),emissiveIntensity:2.4});
        const mod=(z,y,L)=>{const c=add(new T.CylinderGeometry(1.02,1.02,L,22),hull,0,y,z,g);c.rotation.z=Math.PI/2;
          [-1,1].forEach(sg=>{const e=add(new T.SphereGeometry(1.02,22,10,0,Math.PI*2,0,Math.PI/2),hull,sg*L/2,y,z,g);e.rotation.z=-sg*Math.PI/2});
          for(const x of [-L/3,0,L/3]){const r=add(new T.CylinderGeometry(1.06,1.06,.12,22),band,x,y,z,g);r.rotation.z=Math.PI/2}
          for(let x=-L/2+.6;x<=L/2-.5;x+=.62)if(Math.abs(x)>.2)[-1,1].forEach(sg=>box(.36,.3,.08,x,y+.05,z+sg*.99,win,g))};
        const L=4.4,two=b.id%2;
        [-1.25,1.25].forEach(z=>{mod(z,B+1.2,L);[-1.4,1.4].forEach(x=>box(.3,.7,1.5,x,B,z,band,g))});
        if(two){mod(0,B+3.15,L-1.4);[-1,1].forEach(x=>box(.3,.5,1.1,x,B+2.05,0,band,g))}
        const lk=add(new T.CylinderGeometry(.42,.42,.5,16),hull,2.0,B+.95,2.3,g);lk.rotation.x=Math.PI/2;box(.5,.7,.06,2.0,B+.6,2.56,mat('#3a4048',{roughness:.5}),g);
        const top=two?B+4.2:B+2.25;[-1.3,1.3].forEach(x=>box(.9,.04,1.6,x,top+.35,0,mat('#33465e',{roughness:.3,metalness:.6}),g));
        cyl(.04,.9,0,top,-.2,band,g,6);const d=add(new T.ConeGeometry(.45,.25,16,1,true),hull,0,top+1.0,-.2,g);d.rotation.x=Math.PI;
        glow(g,2.0,B+1.55,2.5,.9,0xffd08a);glow(g,-2.6,B+.5,2.45,.6,0x8fd0ff);
        return{}}}}}

window.R3HOOK=styleHook('A');
