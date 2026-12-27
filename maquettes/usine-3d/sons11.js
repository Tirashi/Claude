'use strict';
/* sons11.js : les sons du jeu, choisis par l'utilisateur au banc d'écoute (maquettes/usine-3d-sons.html, 27/12).
   Les enregistrements sont dans sons-donnees.js (window.SONS11, fabriqué par outils/usine-sons/fabriquer.py) ; le reste est fabriqué ici.
   Volontairement sans son : poser un plan, bâtiment terminé, démolir, première mise en route.
   Le jeu ne sait rien des sons : ce fichier enveloppe ses fonctions. Rien ne sonne avant le premier geste du joueur (règle des navigateurs). */
for(const [k,v] of [['vb',80],['vf',55],['vm',45]])if(typeof OPT[k]!='number')OPT[k]=v;   // bruitages, usine et île, musique
const SONS={joue(){},essai:null};
{
const D=window.SONS11||{},gain=v=>(v/100)**1.5*1.4,borne=v=>Math.max(0,Math.min(1,v));
let ac=null,bus={},fond=null,musique=null,BR=null;const tampons={},dernierSon={};
// ---------------------------------------------------------------- la table de mélange
function ouvreAudio(){if(ac){if(ac.state=='suspended'&&!document.hidden)ac.resume();return;}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A();}catch(e){return;}
  const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.connect(ac.destination);for(const k of ['vb','vf','vm']){bus[k]=ac.createGain();bus[k].gain.value=gain(OPT[k]);bus[k].connect(c);}
  // une petite salle, pour la musique seulement : sur les bruitages, elle s'entendait comme de l'écho
  const n=ac.sampleRate*1.8|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let p=0;for(let i=0;i<n;i++){p=p*.6+(Math.random()*2-1)*(1-i/n)**3*.4;d[i]=p;}}
  const s=ac.createConvolver(),e=ac.createGain();s.buffer=b;e.gain.value=.25;bus.vm.connect(e);e.connect(s);s.connect(c);
  for(const k in D)lit(k);demarreFond();regleMusique();}
function lit(n){return tampons[n]||(tampons[n]=ac.decodeAudioData(Uint8Array.from(atob(D[n]),c=>c.charCodeAt(0)).buffer).then(b=>{if(!n.startsWith('b_'))return b;
  // une boucle : sa fin est fondue dans son début, pour qu'on n'entende pas la couture
  const f=Math.min(.35,b.duration/4)*b.sampleRate|0,L=b.length-f,q=ac.createBuffer(1,L,b.sampleRate),x=b.getChannelData(0),y=q.getChannelData(0);for(let i=0;i<L;i++)y[i]=i<f?x[i]*Math.sqrt(i/f)+x[L+i]*Math.sqrt(1-i/f):x[i];return q;}).catch(()=>null));}
function fichier(n,retard,v,haut){const t=ac.currentTime+(retard||0);lit(n).then(b=>{if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=haut||1;g.gain.value=v||1;s.connect(g);g.connect(bus.vb);s.start(Math.max(ac.currentTime,t));});}
// ---------------------------------------------------------------- les sons fabriqués
function ton(o,t,f,d,v,p){p=p||{};const s=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();s.type=p.type||'sine';s.frequency.setValueAtTime(f,t);if(p.vers)s.frequency.exponentialRampToValueAtTime(p.vers,t+d);l.type='lowpass';l.frequency.value=p.filtre||6000;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(p.a||.01));if(p.tient)g.gain.setValueAtTime(v,t+d*p.tient);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(l);l.connect(g);g.connect(o);s.start(t);s.stop(t+d+.05);}
function bruitBlanc(){if(!BR){const n=ac.sampleRate*4;BR=ac.createBuffer(1,n,ac.sampleRate);const d=BR.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;}const s=ac.createBufferSource();s.buffer=BR;s.loop=true;return s;}
const FAITS_MAIN={
  courant(t){ton(bus.vb,t,190,.9,.22,{type:'sawtooth',vers:42,filtre:700,tient:.5});},
  navire(t){for(const [f,v] of [[98,.2],[147,.13],[196.7,.08]])ton(bus.vb,t,f,1.9,v,{type:'sawtooth',filtre:620,a:.16,tient:.75});},
  phase(t){const o=bus.vb,s=bruitBlanc(),l=ac.createBiquadFilter(),g=ac.createGain();l.type='bandpass';l.frequency.setValueAtTime(200,t);l.frequency.exponentialRampToValueAtTime(3500,t+1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.8);g.gain.exponentialRampToValueAtTime(.0004,t+1);s.connect(l);l.connect(g);g.connect(o);s.start(t);s.stop(t+1.05);
    for(const f of [130.8,196,261.6,329.6,392])ton(o,t+.85,f,2.6,.13,{type:'triangle',filtre:1800,a:.03});ton(o,t+.85,65.4,2.2,.35);},
  fusee(t){fichier('fusee_1',.4);ton(bus.vb,t+.4,42,3.5,.35,{vers:30,a:.1,tient:.4});}};
// n : le nom ; le même son ne se répète pas avant son écart (en secondes)
const FICHIERS={clic:'click_002',tapis:'click_004',refus:'error_006',recherche:'question_003',objectif:'confirmation_002'},ECART={clic:.04,tapis:.045,refus:.25,recherche:.5,objectif:1.5,phase:4,navire:5,courant:1,fusee:1.5};
SONS.joue=(n,v,haut)=>{if(!ac||ac.state!='running'||!OPT.vb)return;const t=ac.currentTime;if(t-(dernierSon[n]==null?-99:dernierSon[n])<ECART[n])return;
  if(n=='objectif'&&['recherche','phase'].some(k=>dernierSon[k]!=null&&t-dernierSon[k]<2))return;   // la même bonne nouvelle ne sonne pas deux fois
  dernierSon[n]=t;SONS.nb[n]=(SONS.nb[n]||0)+1;if(FICHIERS[n])fichier(FICHIERS[n],0,v,haut);else FAITS_MAIN[n](t+.01);};SONS.nb={};
// ---------------------------------------------------------------- ce qu'on entend tout le temps : l'usine de près, la mer de loin
function demarreFond(){const u=ac.createGain(),m=ac.createGain();u.gain.value=m.gain.value=0;u.connect(bus.vf);m.connect(bus.vf);fond={u,m};
  lit('b_machine11').then(b=>{if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(u);s.start();});
  for(const [f,v,per] of [[520,.16,8],[1500,.028,11]]){const s=bruitBlanc(),l=ac.createBiquadFilter(),q=ac.createGain(),h=ac.createOscillator(),p=ac.createGain();l.type='lowpass';l.frequency.value=f;q.gain.value=v;h.frequency.value=1/per;p.gain.value=v*.75;h.connect(p);p.connect(q.gain);s.connect(l);l.connect(q);q.connect(m);s.start(0,Math.random()*3);h.start();}}
function majFond(){if(!fond)return;const d=vue.dist,r=Math.max(16,d*.7);let n=0;if(vit11)for(const b of bats)if(b.actif&&KW[b.t]&&Math.hypot(b.x+b.w/2-vue.x,b.z+b.h/2-vue.z)<r)n++;
  SONS.usine=Math.sqrt(Math.min(1,n/10))*borne((150-d)/110)**1.3;SONS.mer=.3+.7*borne((d-30)/120);const t=ac.currentTime;fond.u.gain.setTargetAtTime(SONS.usine,t,.5);fond.m.gain.setTargetAtTime(SONS.mer,t,.5);}
// la musique : quatre accords, des notes feutrées tirées au hasard dans l'accord. Rien ne se calcule quand son volume est à zéro
const ACCORDS=[[146.8,220,293.7,370],[123.5,185,246.9,293.7],[98,196,246.9,293.7],[110,220,277.2,329.6]];
function regleMusique(){if(!ac)return;if(!OPT.vm){if(musique){clearInterval(musique);musique=null;}return;}if(musique)return;let i=0,t=ac.currentTime+.8;const d=6.4;
  const suite=()=>{if(t<ac.currentTime)t=ac.currentTime+.1;while(t<ac.currentTime+3){const F=ACCORDS[i++%4],o=bus.vm;ton(o,t,F[0]/2,d,.16,{a:.02});for(let k=0;k<8;k++)if(k<4||Math.random()<.65)ton(o,t+k*d/8+Math.random()*.03,F[(k*3+i)%4]*(k%3==1?2:1),2.6,.1*(.7+Math.random()*.3),{type:'triangle',filtre:1300});t+=d;}};suite();musique=setInterval(suite,500);}
// ---------------------------------------------------------------- les volumes, dans le menu Paramètres
fenEl.addEventListener('input',e=>{const k=e.target.dataset.vol;if(!k)return;OPT[k]=+e.target.value;garde('usine11.opt',OPT);ouvreAudio();if(ac)bus[k].gain.setTargetAtTime(gain(OPT[k]),ac.currentTime,.05);regleMusique();});
fenEl.addEventListener('change',e=>{if(e.target.dataset.vol){e.target.blur();SONS.joue('clic');}});
const df=dessineFen;dessineFen=function(){df();for(const r of fenEl.querySelectorAll('[data-vol]'))if(r!=document.activeElement)r.value=OPT[r.dataset.vol];};
// ---------------------------------------------------------------- ce qui déclenche les sons
for(const ev of ['pointerdown','keydown'])addEventListener(ev,e=>{if(e.isTrusted||navigator.webdriver)ouvreAudio();},true);
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled)SONS.joue('clic');},true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();});
{let caseT='';const m0=majTrace;majTrace=function(){m0();if(outil!='tapis'||!trace||trace.rang)return;const c=trace.x0+','+trace.z0+','+trace.x1+','+trace.z1;if(c!=caseT){caseT=c;SONS.joue('tapis',.6,.96+Math.random()*.08);}};}
const REFUS=/place (est prise|ici)|occupée|se pose (sur|au bord)|^Pas encore|d'abord|^Ne peut pas|reste où|plus de gisement|s'obtiennent|au plus|^Rien à|déjà là|entre-temps/;
// un tracé qui échoue dit pourquoi : tout message pendant sa pose est un refus, sauf ceux d'une pose réussie
let enPose=false;{const f0=finTrace;finTrace=function(){enPose=true;try{f0();}finally{enPose=false;}};}
{const m0=message;message=function(t){m0(t);if(!CHARGE&&(REFUS.test(t)||enPose&&!/^(Attention|Un séparateur|Choisis|Ce bras|Clique)|à construire/.test(t)))SONS.joue('refus');};}
{const f0=fete;fete=function(t){f0(t);if(t.startsWith('Recherche terminée'))SONS.joue('recherche');else if(t.startsWith('Objectif atteint'))SONS.joue('objectif');};}
{const l0=lance;lance=function(b,t){l0(b,t);SONS.joue('fusee');};}
{const p0=phaseLivree;phaseLivree=function(){SONS.joue('phase');p0();};}
// le courant : une alerte quand il manque plus de 5 % à un réseau qui a des sources, depuis 3 s, puis plus rien tant que tout n'est pas resté bon 30 s
let manqueS=0,bonS=0,alerte=true,voyage=0,avantS=performance.now();
setInterval(()=>{if(!P||!ac||ac.state!='running')return;const n=performance.now(),dt=Math.min(1,(n-avantS)/1000);avantS=n;majFond();
  if(vit11){if(RESEAUX.some(r=>r.src&&r.demande*.95>r.offre)){manqueS+=dt;bonS=0;if(!alerte&&manqueS>3){alerte=true;SONS.joue('courant');}}else{manqueS=0;bonS+=dt;if(bonS>(SONS.vu?30:2)){alerte=false;SONS.vu=1;}}}
  const v=NAVIRE?NAVIRE.voyage||0:0;if(voyage>2.5&&v<=2.5&&nb('port'))SONS.joue('navire');voyage=v;},250);
}
