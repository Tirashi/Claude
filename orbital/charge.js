/* Orbital Corp : chargement de la partie (sans build).
   1. Les modèles faits dans Blender (modeles/<nom>.glb + textures cuites .jpg, et -n / -r pour le relief) sont préchargés.
   2. Les scripts du jeu (js/) sont lus puis lancés ensemble, dans un seul bloc : ils partagent leurs constantes et
      s'emballent les uns les autres par réaffectation (ordre important, voir CLAUDE.md du dossier). */
(function(){
  const MODELES=['foreuse','forestiere','fonderie','cimenterie','assembleuse1','assembleuse','eolienne','centrale','poteau','pylone','hangar','hangar2','tourlog','cargo','port','navire','mineuranium','extracteurterres',
    'centralebois','pompe','vapeur','panneau','solcoffret','solmat','solrobot','batteries','stockage','ascenseur','acierie','fourarc','source','geothermie','puits','raffinerie','fabricateur','enrichisseur','fission','fusion','laboratoire','fusionneur','separateur','separateur-plateau','passage',
    'i-fer','i-cuivre','i-charbon','i-calcaire','i-silice','i-uranium','i-terres','drone','tapis','tapis-virage','tapis-pied','tapis-bout','tapis-moteur','tapis-rampe','tapis-haut','pin','pin2','sapin','bouleau','pin-lod','pin2-lod','sapin-lod','bouleau-lod',
    'buisson','souche','rochers','gisement-fer','gisement-cuivre','gisement-charbon','gisement-calcaire',
    ...['bois','fer','cuivre','charbon','calcaire','lingot','lcuivre','plaque','fil','moteur','beton','engrenage','silice','verre','circuit','aimant','batterie','acier','poutre','silicium','semi','plastique','resine','fibre','micro','uranium','combustible','cable','lineaire','grimpeur','terres','supra','processeur','module','coeur','paquet1','paquet2','paquet3','paquet4','paquet5','paquet6'].map(r=>'r-'+r)];
  const RELIEF=new Set(["source","fusionneur","separateur","separateur-plateau","tapis","tapis-virage","tapis-pied","tapis-bout","tapis-moteur","tapis-rampe","tapis-haut","passage","drone","foreuse","forestiere","fonderie","cimenterie","assembleuse1","assembleuse","eolienne","poteau","pylone","hangar","hangar2","tourlog","cargo","port","navire","mineuranium","batteries","stockage","extracteurterres","centralebois","pompe","vapeur","ascenseur","acierie","fourarc","geothermie","puits","raffinerie","fabricateur","enrichisseur","fission","fusion","laboratoire"]);// ceux qui ont -n.jpg et -r.jpg
  const SCRIPTS=['ile','sim','plan','groupes','r3d','style','refuge','beton','debut','fusee','modeles3d','ressenti','confort','gisements','recherche','deblocage','drones','energie','ascenseur','palier2','port','source','palier34','palier56',
    'ui','qol','menu','bandeau','raccourcis','sauvegarde','passage','essai'];
  window.ILE=true;window.CALE=[45,50];window.ECHELLE=2;window.REFUGE=true;window.BETON=true;window.DEBUT=true;window.FUSEE=true;window.RESSENTI=true;window.CONFORT=true;window.GIS_A=true;
  window.B3D={sc:{},on:true,ok:false};
  const el=document.createElement('div');el.id='b3dCharge';document.body.appendChild(el);
  const st=document.createElement('style');st.textContent='#b3dCharge{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:#c9d8e4;font:600 15px Outfit,Inter,sans-serif;color:#24303a}';document.head.appendChild(st);
  let n=0;const maj=()=>{el.textContent='Chargement des modèles 3D… '+n+' / '+MODELES.length};maj();
  const tl=new THREE.TextureLoader(),ld=new THREE.GLTFLoader();
  const tex=(f,coul,fin)=>{const t=tl.load(f,fin,undefined,fin);t.flipY=false;if(coul){t.encoding=THREE.sRGBEncoding;t.anisotropy=8}else t.anisotropy=4;return t};
  const unModele=nom=>new Promise(ok=>{
    ld.load('modeles/'+nom+'.glb',g=>{const sc=g.scene,mats=new Map(),res=/^[ri]-/.test(nom),tx=tex('modeles/'+nom+'.jpg',true,res?ok:undefined),rel=RELIEF.has(nom)?[tex('modeles/'+nom+'-n.jpg'),tex('modeles/'+nom+'-r.jpg')]:null;
      // la texture cuite (couleur procédurale × occlusion) habille le corps ; les pièces animées gardent leurs couleurs
      sc.traverse(o=>{if(!o.isMesh)return;let corps=false;for(let p=o;p;p=p.parent)if(p.name==='Corps')corps=true;
        if(corps&&o.geometry.attributes.uv){let m=mats.get(o.material);if(!m){m=o.material.clone();m.map=tx;m.color.set(0xffffff);if(rel){m.normalMap=rel[0];m.normalScale.set(1,-1);m.roughnessMap=rel[1]}mats.set(o.material,m)}o.material=m}});
      B3D.sc[nom]=sc;n++;maj();if(!res)ok()/* ressources : on attend leur texture, sinon leur photo (icône) sort noire (26/12) */},undefined,e=>{console.error('modèle',nom,e);n++;maj();ok()})});
  const lireJs=f=>fetch('js/'+f+'.js').then(r=>{if(!r.ok)throw new Error('js/'+f+'.js : '+r.status);return r.text()});
  Promise.all([Promise.all(MODELES.map(unModele)),Promise.all(SCRIPTS.map(lireJs))]).then(([,js])=>{
    const nb=Object.keys(B3D.sc).length;B3D.ok=nb>0;el.remove();
    // modèles manquants : le jeu prend les anciens modèles écrits en code, il faut le dire (26/12)
    if(nb<MODELES.length){const a=document.createElement('div');a.id='b3dManque';a.style.cssText='position:fixed;left:50%;top:80px;transform:translateX(-50%);z-index:60;background:#b8442e;color:#fff;font:600 14px Outfit,Inter,sans-serif;padding:10px 16px;border-radius:8px;cursor:pointer';
      a.textContent=(MODELES.length-nb)+' modèles 3D sur '+MODELES.length+' n\'ont pas pu être chargés : d\'anciens modèles les remplacent. Recharge la page.';a.onclick=()=>a.remove();document.body.appendChild(a)}
    const s=document.createElement('script');s.textContent='{\n'+js.join('\n')+'\n}\n//# sourceURL=orbital-jeu.js';document.body.appendChild(s)})
    .catch(e=>{el.textContent='Le jeu n\'a pas pu se charger : '+e.message;console.error(e)});
})();
