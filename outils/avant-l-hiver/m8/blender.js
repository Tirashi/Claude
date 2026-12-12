/* ===== Comparatif : le hangar fait dans Blender (outils/avant-l-hiver/blender/hangar.py) contre le hangar écrit en code =====
   Seulement dans la variante « 14b ». HANGAR_GLB et HANGAR_TEX (base64) sont posés par fabriquer-14b.js.
   Touche M ou le bouton en bas à gauche : passer d'un modèle à l'autre, sur tous les hangars. */
const FZB={on:true,ready:false,glb:null,ao:null};
if(window.HANGAR_GLB){
  try{const bin=Uint8Array.from(atob(HANGAR_GLB),c=>c.charCodeAt(0)).buffer;
    FZB.ao=new THREE.TextureLoader().load('data:image/jpeg;base64,'+HANGAR_TEX);FZB.ao.flipY=false;FZB.ao.encoding=THREE.sRGBEncoding;FZB.ao.anisotropy=8;
    new THREE.GLTFLoader().parse(bin,'',g=>{const sc=g.scene;
      sc.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;
        // la texture cuite (couleur procédurale × occlusion) n'habille que le corps (les pièces animées gardent leurs couleurs)
        let corps=false;for(let p=o;p;p=p.parent)if(p.name==='Hangar')corps=true;
        if(corps&&o.geometry.attributes.uv){const m=o.material.clone();m.map=FZB.ao;m.color.set(0xffffff);m.needsUpdate=true;o.material=m}});
      FZB.glb=sc;FZB.ready=true},e=>console.error('hangar Blender',e))}catch(e){console.error('hangar Blender',e)}}
{const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{models(M,H){if(base.models)base.models(M,H);const T=H.T,orig=M.depot;
    M.depot=(g,b)=>{const cg=new T.Group();cg.userData.dyn=1;g.add(cg);const r=orig(cg,b)||{};const bg=new T.Group();bg.userData.dyn=1;g.add(bg);let P=null;
      const remplir=()=>{const s=FZB.glb.clone(true);bg.add(s);const q=n=>s.getObjectByName(n);P={par:q('Parabole'),feu:q('Feu'),man:q('Manche'),feux:[]};
        for(let i=1;i<=6;i++){const d=q('N'+i);if(d)d.visible=i===Math.min(6,b.hno||1)}
        // matériaux propres à ce hangar pour les feux qui clignotent
        const cl=o=>{let m=null;o&&o.traverse(x=>{if(x.isMesh){if(!m)m=x.material.clone();x.material=m}});return m};
        P.mFeu=cl(P.feu);for(let i=0;i<3;i++)P.feux.push(cl(q('Feux'+i)));
        s.traverse(x=>{if(x.isMesh)x.userData.dyn=1})};
      return{anim(dt,t){if(!P&&FZB.ready)remplir();const bl=(b.vue?b.vue==='blender':FZB.on)&&!!P;cg.visible=!bl;bg.visible=bl;if(r.anim)r.anim(dt,t);if(!bl)return;
        const away=S.cd?S.cd.filter(d=>d.h===b.id&&d.st!=='dock').length:0;
        P.feux.forEach((m,i)=>{if(m)m.emissiveIntensity=away?(.4+2.6*((t*2+i*.33)%1<.5)):1.6});
        if(P.par)P.par.rotation.y=t*.35;if(P.mFeu)P.mFeu.emissiveIntensity=(t%1.6)<.2?6:.2;
        const w=typeof windF==='function'?windF():.6;if(P.man){P.man.rotation.y=-.6+.25*Math.sin(t*.7);P.man.rotation.z=-.5+w*.42+.05*Math.sin(t*3.1)}}}}}})}
// le bouton et la touche M
{const bt=document.createElement('button');bt.id='fzB';document.body.appendChild(bt);
  const maj=()=>{bt.innerHTML='Hangar : <b>'+(FZB.on?'Blender':'code')+'</b> <span>M pour changer</span>'};maj();
  const bas=()=>{FZB.on=!FZB.on;maj();toast('Hangar '+(FZB.on?'fait dans Blender':'écrit en code'),'ok')};
  bt.onclick=bas;addEventListener('keydown',e=>{if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))bas()});
  const st=document.createElement('style');st.textContent='#fzB{position:fixed;left:12px;bottom:12px;z-index:6;padding:8px 12px;font:600 13px Outfit,Inter,sans-serif;border-radius:8px;border:1px solid #f2b431;background:rgba(24,27,31,.92);color:#fff;cursor:pointer}#fzB b{color:#f2b431}#fzB span{opacity:.6;font-weight:400;margin-left:6px}';
  document.head.appendChild(st)}
