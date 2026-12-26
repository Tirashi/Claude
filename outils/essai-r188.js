// Essai jetable du 26/12 : la copie d'Orbital Corp (outils/orbital-artefact.js) avec Three.js r188 à la place de la r128, sans toucher au jeu.
// Usage : node outils/essai-r188.js <dossier d'orbital-artefact> <dossier « package » de three@0.188.0 (npm pack)> <esbuild> <index.html de sortie>
// Trois sortes d'écarts sont rattrapées ici (la liste de ce qu'une vraie migration devrait changer dans le jeu) :
//  1. noms : encoding -> colorSpace, outputEncoding, updateRange, InstancedMesh (frustumCulled et sphère englobante des instances) ;
//  2. couleurs : ColorManagement coupé (le jeu convertit lui-même) ;
//  3. lumières : × π depuis la r155, atténuation des lampes ponctuelles d'avant.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const[src,three,esb,dst]=process.argv.slice(2);if(!dst)throw new Error('arguments ?');
const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'r188-'));for(const f of['three.core.js','three.module.js'])fs.copyFileSync(path.join(three,'build',f),path.join(tmp,f));
fs.mkdirSync(path.join(tmp,'jsm'));fs.cpSync(path.join(three,'examples/jsm/loaders'),path.join(tmp,'jsm/loaders'),{recursive:true});fs.cpSync(path.join(three,'examples/jsm/utils'),path.join(tmp,'jsm/utils'),{recursive:true});
let m=fs.readFileSync(path.join(tmp,'three.module.js'),'utf8');const av=m;m=m.replace(/(?<![\w.])light\.intensity/g,'( light.intensity * Math.PI )');if(m===av)throw new Error('lumières introuvables');
m=m.replace(/float getDistanceAttenuation\( const in float lightDistance, const in float cutoffDistance, const in float decayExponent \) \{/,s=>s+'\\n\\tif ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );');
if(!/saturate\( - lightDistance/.test(m))throw new Error('atténuation introuvable');fs.writeFileSync(path.join(tmp,'three.module.js'),m);
fs.writeFileSync(path.join(tmp,'e.js'),`import * as N from './three.module.js';import{GLTFLoader}from './jsm/loaders/GLTFLoader.js';
N.ColorManagement.enabled=false;const T=Object.assign({},N,{GLTFLoader,sRGBEncoding:N.SRGBColorSpace,LinearEncoding:N.NoColorSpace});
Object.defineProperty(N.Texture.prototype,'encoding',{get(){return this.colorSpace},set(v){this.colorSpace=v}});
Object.defineProperty(N.WebGLRenderer.prototype,'outputEncoding',{get(){return this.outputColorSpace},set(v){this.outputColorSpace=v}});
Object.defineProperty(N.BufferAttribute.prototype,'updateRange',{get(){const a=this;return{offset:0,set count(n){a.clearUpdateRanges();if(n>=0)a.addUpdateRange(0,n)},get count(){return-1}}}});
const TOUT=new N.Sphere(new N.Vector3(),1e9);// r128 : pas de sphère des instances, ni à l'écran ni sous la souris
T.InstancedMesh=class InstancedMesh extends N.InstancedMesh{constructor(...a){super(...a);this.frustumCulled=false;this.boundingSphere=undefined}raycast(r,i){this.boundingSphere=TOUT;try{super.raycast(r,i)}finally{this.boundingSphere=undefined}}copy(s,r){N.Mesh.prototype.copy.call(this,s,r);this.instanceMatrix.copy(s.instanceMatrix);if(s.instanceColor)this.instanceColor=s.instanceColor.clone();this.count=s.count;return this}};
// la r188 lit les « data: » avec fetch, interdit par la page des artefacts (la r128 les décodait elle-même) : on les décode ici
const f0=window.fetch.bind(window);window.fetch=(q,o)=>{const u=typeof q==='string'?q:q.url||'',i=u.startsWith('data:')?u.indexOf(';base64,'):-1;if(i<0)return f0(q,o);const b=atob(u.slice(i+8)),a=new Uint8Array(b.length);for(let k=0;k<b.length;k++)a[k]=b.charCodeAt(k);return Promise.resolve(new Response(a))};
window.THREE=T;`);
cp.execFileSync(esb,[path.join(tmp,'e.js'),'--bundle','--minify','--format=iife','--alias:three='+path.join(tmp,'three.module.js'),'--outfile='+path.join(tmp,'o.js')],{stdio:'inherit'});
const lib=fs.readFileSync(path.join(tmp,'o.js'),'utf8').replace(/<\/script/gi,'<\\/script');
let p=fs.readFileSync(path.join(src,'index.html'),'utf8');const cdn='<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',i=p.indexOf(cdn),j=p.indexOf('<script>',i+cdn.length),k=p.indexOf('</script>',j)+9;if(i<0||j<0)throw new Error('page changée');
p=p.slice(0,i)+'<script>'+lib+'</script>'+p.slice(k);// le GLTFLoader de la r128, juste après, part aussi
p=p.replace(/orbital\.partie/g,'essai188.partie').replace(/<title>[^<]*/,'<title>Orbital Corp, essai Three.js r188');
p=p.replace('</body>','<div style="position:fixed;left:50%;top:52px;transform:translateX(-50%);z-index:60;pointer-events:none;background:#b8442ecc;color:#fff;font:600 11px Outfit,Inter,sans-serif;padding:2px 9px;border-radius:8px">Essai Three.js r188</div></body>');if(!p.includes('Essai Three.js r188</div>'))throw new Error('</body> ?');
// modèles et textures en quelques paquets JSON à côté de la page (au lieu de 254 fichiers à publier)
const mo=path.join(src,'modeles'),R=path.join(__dirname,'..','orbital'),M=eval('(()=>{'+fs.readFileSync(path.join(R,'charge.js'),'utf8').match(/const MODELES=\[[\s\S]*?\];/)[0]+';return MODELES})()'),PQ=[{}];let t=0;
for(const n of M)for(const x of['.json','.jpg','-n.jpg','-r.jpg']){const f=path.join(mo,n+x);if(!fs.existsSync(f)||(x!=='.json'&&!fs.existsSync(path.join(R,'modeles',n+x))))continue;const v=x==='.json'?fs.readFileSync(f,'utf8'):'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64');if(t+v.length>14e6){PQ.push({});t=0}t+=v.length;PQ[PQ.length-1]['modeles/'+n+x]=v}
PQ.forEach((q,i)=>fs.writeFileSync(path.join(path.dirname(dst),'paquet'+i+'.json'),JSON.stringify(q)));
const rem=(a,b)=>{if(!p.includes(a))throw new Error('charge.js a changé : '+a);p=p.replace(a,()=>b)};
const t2=PQ.reduce((n,q,i)=>n+fs.statSync(path.join(path.dirname(dst),'paquet'+i+'.json')).size,0);
rem('ld=new THREE.GLTFLoader();','ld={load:(f,ok,_,ko)=>new THREE.GLTFLoader().parse(PK[f],"",ok,ko)},PK={},PRET=Promise.all(['+PQ.map(()=>0)+'].map((_,i)=>fetch("paquet"+i+".json").then(async r=>{if(!r.ok)throw new Error("paquet "+i+" : "+r.status);const L=r.body.getReader(),M=[];for(;;){const{done,value}=await L.read();if(done)break;M.push(value);RECU+=value.length;el.textContent="Téléchargement… "+Math.round(RECU/1e6)+" / '+Math.round(t2/1e6)+' Mo"}return JSON.parse(await new Blob(M).text())}).then(q=>Object.assign(PK,q))));');
rem('let n=0;const maj','let n=0,RECU=0;const maj');rem('tl.load(f)','tl.load(PK[f])');rem('Promise.all(MODELES.map(unModele))','PRET.then(()=>Promise.all(MODELES.map(unModele)))');
fs.writeFileSync(dst,p);fs.rmSync(tmp,{recursive:true});console.log(dst,(p.length/1024|0)+' Ko');
