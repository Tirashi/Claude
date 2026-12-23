/* ---------- Avant l'hiver, maquette 13 : confort de construction (chargé après ui.js) ----------
   Fiche au survol d'un bouton du menu (ce qu'il fait, ce qu'il coûte, ce qui manque et d'où ça vient), pipette (I ou clic de la
   molette sans bouger sur un bâtiment : on reprend le même, même sens, même recette). Les trappes vertes et les causes d'arrêt
   sont dans sim.js (missOf, inOk, outOk, causeOf), r3d.js et ui.js. */
const DEBIT={drill:()=>K.drill.cad+' minerais / min (moins 40 % l\'hiver)',saw:()=>'jusqu\'à '+SAW.max+' bois / min, selon les arbres à 3 cases',
  smelter:()=>K.smelter.cad+' lingots / min',asm1:()=>'selon la recette : '+Object.values(R1).map(R=>R.cad+' '+R.nom.toLowerCase()).join(', ')+' / min',
  gen:()=>'20 kW stables (6 charbon / min à pleine charge)',wind:()=>'jusqu\'à '+(window.WIND?WIND.kw:8)+' kW selon le vent',
  pole:()=>'alimente à '+PW.pole.cov+' cases, se relie à '+PW.pole.link,hv:()=>'alimente à '+PW.hv.cov+' cases, se relie à '+PW.hv.link,
  belt:()=>Math.round(BELT*60)+' objets / min',canon:()=>'portée '+CANON.range+' cases, '+CANON.cap+' munitions en réserve',stock:()=>SCAP+' ressources d\'une seule sorte'};
const NOURRIT={drill:'la fonderie (fer), la cimenterie (calcaire), la centrale et le Refuge (charbon)',saw:'presque toutes les constructions',
  smelter:'les constructions et l\'assembleuse I (munitions, plaques)',cim:'les bâtiments solides : centrale, fonderies, canons',asm1:'les canons (munitions)',
  gen:'les machines à portée du réseau',wind:'les machines à portée',pole:'les machines à portée',hv:'les machines à portée',asm:'les livraisons au port (moteurs)'};
const OU={bois:'forestière (Extraction)',lingot:'fonderie (Usines)',beton:'cimenterie (Usines)',plaque:'assembleuse I sur les plaques (Usines)',fil:'assembleuse I sur le fil (Usines)',lcuivre:'fonderie sur du cuivre (Usines)'};
function ficheHTML(k){const Kk=K[k],h=[];
  h.push(`<h3>${Kk.nom}</h3><p>${Kk.desc||''}</p>`);
  const L=(a,b,c='')=>`<div class="l"><span>${a}</span><b class="${c}">${b}</b></div>`;
  h.push(L('Prix',`<span class="c">${costHTML(k)}</span>`));
  if(RECETTE[k]&&k!=='asm1')h.push(L('Recette',RECETTE[k]));
  if(DEBIT[k])h.push(L(k==='belt'?'Débit':'Production',DEBIT[k]()));else if(Kk.cad)h.push(L('Production',Kk.cad+' '+rn(Kk.outR||'')+' / min'));
  if(Kk.kw)h.push(L('Électricité',Kk.kw+' kW'));
  if(NOURRIT[k])h.push(L('Sert à',NOURRIT[k]));
  if(k!=='rm'&&locked(k))h.push(`<div class="st bad">Se débloque avec ${PACKOF[Kk.tech]||'la recherche'}</div>`);
  else{const m=missOf(k);if(m.length)h.push(`<div class="st bad">Il manque ${m.map(([r,n])=>`<b>${n} ${rn(r)}</b>`).join(' et ')}</div><div class="d">`+m.map(([r])=>`${RN[r]||rn(r)} : ${OU[r]||(SUPPLY[r]?SUPPLY[r][0]:'à produire')}`).join('<br>')+'</div>');
    else h.push('<div class="st ok">De quoi le construire</div>')}
  return h.join('')}
// la fiche suit le bouton survolé, à droite du menu
let ficheK=null,ficheH='';
function fiche(k,btn){let el=$('#fiche');if(!el){el=document.createElement('div');el.id='fiche';el.className='pn';document.body.appendChild(el)}
  if(!k){el.hidden=true;ficheK=null;return}ficheK=k;const h=ficheHTML(k);if(h!==ficheH){el.innerHTML=h;ficheH=h;fillIcons(el)}el.hidden=false;
  const t=$('#tools').getBoundingClientRect(),r=btn.getBoundingClientRect();el.style.left=(t.right+8)+'px';el.style.top=Math.max(8,Math.min(innerHeight-el.offsetHeight-8,r.top-6))+'px'}
addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest('#tools button[data-k]');if(b&&b.dataset.k!=='rm')fiche(b.dataset.k,b);else if(ficheK&&!(e.target.closest&&e.target.closest('#fiche')))fiche(null)});
setInterval(()=>{if(!ficheK)return;const b=document.querySelector(`#tools button[data-k="${ficheK}"]`);if(b&&b.matches(':hover'))fiche(ficheK,b);else fiche(null)},400);
// la pipette
function pipette(){const b=(S.view==='3d'&&R3&&R3.pickB(mouse.x,mouse.y))||(S.hover&&bAt(S.hover.x,S.hover.y));
  if(!b||!TOOLS.some(t=>t.k===b.k)){toast('Pipette : vise un bâtiment que l\'on peut construire.','warn');return}
  S.tool=null;pickTool(b.k);if(S.tool!==b.k)return;if(b.k!=='belt')S.rot=b.d;if(b.k==='asm1'&&b.rec)S.rec1=b.rec;
  toast('Pipette : '+(K[b.k].court||K[b.k].nom)+(b.k==='asm1'&&b.rec?' ('+R1[b.rec].nom.toLowerCase()+')':''),'ok');updTools()}
addEventListener('keydown',e=>{if(S.modal||e.ctrlKey||e.metaKey||e.target.closest&&e.target.closest('input,textarea'))return;if(e.key.toLowerCase()==='i')pipette()});
{let md=null;addEventListener('pointerdown',e=>{if(e.button===1&&e.target.tagName==='CANVAS')md=[e.clientX,e.clientY]});
  addEventListener('pointerup',e=>{if(e.button===1&&md&&Math.abs(e.clientX-md[0])+Math.abs(e.clientY-md[1])<6)pipette();md=null})}
{const st=document.createElement('style');st.textContent=`
#fiche{position:fixed;width:300px;padding:11px 14px;font-size:12.5px;z-index:20;pointer-events:none}
#fiche h3{margin:0 0 3px;font-size:15px}#fiche p{margin:0 0 6px;color:var(--mu)}
#fiche .l{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-top:1px solid var(--ln)}#fiche .l>span{color:var(--mu);flex:none}#fiche .l b{text-align:right;font-weight:600}
#fiche .c{display:inline-flex;flex-wrap:wrap;gap:2px 6px;justify-content:flex-end}#fiche .c i{display:inline-flex;align-items:center;gap:2px;padding:0 4px 0 1px;border-radius:3px;background:rgba(255,255,255,.06);font-style:normal}#fiche .c i canvas{width:18px;height:18px}#fiche .c i.no{color:#ff8a7a}#fiche .c .fp{display:none}
#fiche .st{margin-top:7px;font-weight:600}#fiche .st.bad{color:var(--bad)}#fiche .st.ok{color:var(--ok)}#fiche .d{margin-top:3px;color:var(--mu)}#fiche[hidden]{display:none}`;document.head.appendChild(st)}
