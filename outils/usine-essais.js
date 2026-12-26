// Fabrique les points de départ des parties d'essai de l'usine 3D (menu « Essais ») :
//   node outils/usine-essais.js            joue toute la partie automatique (demo11.js) et garde l'usine à chaque étape (9 min environ)
//   node outils/usine-essais.js palier3    rejoue seulement le palier 3, à partir du point « Début du palier 3 »
//   node outils/usine-essais.js tours      refait seulement le point « Tours logistiques », à partir du point « Palier 2 terminé »
// À relancer quand la partie automatique, les coûts ou les recettes changent. Écrit maquettes/usine-3d/points11.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.join(__dirname,'..'),SORTIE=path.join(RACINE,'maquettes/usine-3d/points11.js');
// chapitre de la partie automatique -> point de départ
const CHAPITRES={'usine':'base','port trouvé':'port','fin':'cuivre','fusée prête':'fusee','fioles II':'fioles','vapeur en marche':'vapeur','ascenseur 2':'ancrage','fin 2':'fin','premières poutres':'acier','fioles III':'silicium','fin 3':'tour'};
const TYPES={html:'text/html',js:'text/javascript',woff2:'font/woff2',png:'image/png'};
const serre=t=>zlib.deflateRawSync(Buffer.from(t),{level:9}).toString('base64'),ouvre=t=>zlib.inflateRawSync(Buffer.from(t,'base64')).toString();
const lit=()=>{const m=fs.existsSync(SORTIE)&&fs.readFileSync(SORTIE,'utf8').match(/=(\{[^]*\});/);return m?JSON.parse(m[1]):{};};
const ecrit=o=>fs.writeFileSync(SORTIE,"// Fabriqué par outils/usine-essais.js : des usines toutes faites, une par étape (sauvegardes compressées). Ne pas modifier à la main.\nconst POINTS_ESSAI="+JSON.stringify(o,null,1)+";\n");
(async()=>{
  const srv=http.createServer((q,r)=>{const f=path.join(RACINE,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(RACINE)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':TYPES[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0);
  await new Promise(r=>srv.on('listening',r));const URL_=`http://localhost:${srv.address().port}/maquettes/usine-3d-11.html`;
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),points=lit();let erreurs=0;
  const page=async()=>{const p=await b.newPage({viewport:{width:1366,height:768}});p.on('pageerror',e=>{erreurs++;console.log('ERREUR',e.message);});return p;};
  const P3=process.argv[2]=='palier3';if(process.argv[2]!='tours'){
    const p=await page();if(P3)await p.addInitScript(t=>{if(!sessionStorage.getItem('usine11.mode')){sessionStorage.setItem('usine11.mode','essai');localStorage.setItem('usine11.essai',t);}},ouvre(points.fin));
    // horloge factice : une image vaut toujours 50 ms, et rien n'est dessiné
    await p.addInitScript(P3=>{if(!P3)sessionStorage.setItem('usine11.demo','1');let gr=7;Math.random=()=>{gr=(gr*16807)%2147483647;return gr/2147483647;};let t=0,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>{q.push(f);return q.length;};
      const vST=window.setTimeout.bind(window),vCT=window.clearTimeout.bind(window),M=new Map();let id=1e6;window.setTimeout=(f,d,...a)=>{if(!window.__faux||typeof f!='function')return vST(f,d,...a);M.set(++id,[t+(d||0),f,a]);return id;};window.clearTimeout=i=>{if(!M.delete(i))vCT(i);};
      window.__pas=()=>{t+=50;for(const [i,[g,f,a]] of [...M])if(g<=t){M.delete(i);f(...a);}const l=q;q=[];l.forEach(f=>f(t));};},P3);
    await p.goto(URL_);await p.waitForFunction('window.__usine11',null,{polling:200,timeout:60000});
    await p.evaluate(C=>{R.render=()=>{};R.setPixelRatio(1);window.__faux=true;window.__points={};const vrai=JOURNAL_DEMO.push;JOURNAL_DEMO.push=function(t){const n=String(t).split(' : ')[0];if(C[n]&&!__points[C[n]])__points[C[n]]=photo();return vrai.call(this,t);};},CHAPITRES);if(P3)await p.evaluate(()=>{joueDemo(3);});
    for(let n=0,fini=false;!fini;n+=100){if(n>80000)throw Error('la partie automatique ne finit pas');
      fini=await p.evaluate(async()=>{for(let i=0;i<100;i++){__pas();await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0);});}return JOURNAL_DEMO.includes('FINI');});}
    const faits=await p.evaluate(()=>__points);for(const l of await p.evaluate(()=>JOURNAL_DEMO.filter(t=>/refusé|pas posé|absent|trop longue|rien à vider|ERREUR/.test(t))))console.log('À VOIR',l);for(const n in CHAPITRES){const id=CHAPITRES[n];if(!faits[id]&&P3&&points[id])continue;if(!faits[id])throw Error('étape absente : '+n);points[id]=serre(faits[id]);console.log(id,faits[id].length,'->',points[id].length);}
    ecrit(points);await p.close();}
  if(points.fin){const p=await page();await p.addInitScript(t=>{localStorage.setItem('usine11.partie',t);},ouvre(points.fin));await p.goto(URL_);await p.waitForFunction('window.__usine11',null,{polling:200,timeout:60000});
    // deux tours : la première contre un second hangar, l'autre à l'ouest de l'île, qui nourrit un pas de tir
    const t=await p.evaluate(()=>{vitesse11(0);window.effacee=true;const r=recherche('tours');P.rech.faites.tours=1;if(r.fait)r.fait();P.rech.file=[];P.rech.cours=null;
      const colle=(q,k)=>{const [w,h]=emprise(k,0);for(let d=-1;d<=q.w;d++)for(const [x,z] of [[q.x+d,q.z-h],[q.x+d,q.z+q.h],[q.x-w,q.z+d],[q.x+q.w,q.z+d]])if(libreEmprise(x,z,w,h)){const o=poseBat(k,x,z,0,true);if(o)return o;}return null;};
      // le hangar est entouré de tapis : un second, au plus près, sert la première tour. Il rend ce qui est « entré chez lui » : on l'y met d'avance
      let H=null,A=null,mieux=1e9;const [hw,hh]=emprise('depot',2);for(let z=20;z<150;z++)for(let x=20;x<150;x++){const e=Math.hypot(x-HANGAR.x,z-HANGAR.z);if(e<mieux&&libreEmprise(x-1,z-5,hw+8,hh+6)){mieux=e;H=[x,z];}}
      if(!H)return 'pas de place pour le second hangar';H=poseBat('depot',H[0],H[1],2,true);A=poseBat('tour',H.x+H.w+1,H.z+1,1,true);poseBras(H.x+H.w,H.z+3,1,false);H.ici={};for(const m of MAT)H.ici[m]=2000;
      let B=null,T=null;for(let z=90;z<150&&!B;z++)for(let x=30;x<80&&!B;x++)if(libreEmprise(x-1,z-7,17,16)){B=poseBat('tour',x,z,1,true);T=poseBat('tir',x+6,z,1,true);}
      if(!T)return 'pas de place pour la seconde tour';
      poseBras(B.x+5,B.z+1,1,false);poseBras(B.x+5,B.z+3,1,false);demandeTout(B,'fusee');
      const so=[colle(A,'solaire')||colle(A,'eol'),colle(B,'solaire'),colle(B,'eol')];majReseaux();
      if(!A.net||!B.net)return 'tour sans courant';for(let i=0;i<20;i++)pas(.05);
      Object.assign(vue,{x:B.x+7,z:B.z+3,dist:46});return {photo:photo(),dit:[A.x,A.z,B.x,B.z,A.k,B.k,so.map(o=>o&&o.t),B.navettes.map(n=>n.etat)]};});
    if(typeof t=='string')throw Error(t);points.tours=serre(t.photo);console.log('tours',JSON.stringify(t.dit),points.tours.length);await p.close();}
  await b.close();srv.close();if(erreurs)throw Error(erreurs+' erreurs dans la page');ecrit(points);console.log('écrit',fs.statSync(SORTIE).size,'octets');
})().catch(e=>{console.log('ECHEC',e.message.slice(0,600));process.exit(1);});
