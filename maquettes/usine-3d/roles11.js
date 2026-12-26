// Qui fait quoi : une phrase par bâtiment, les pièces qu'il sait faire, et vers quel autre se tourner pour le reste.
const ROLE={foreuse:'Sort le minerai du sol',fonderie:'Fond une matière brute',cim:'Change le calcaire en béton',asm1:'Part d\'une seule sorte de pièce',asm2:'Réunit deux pièces différentes',acierie:'Durcit le fer avec du charbon',fourarc:'Tire le silicium du sable',
  lab:'Étudie les fioles pour la recherche',depot:'Garde les pièces, abrite les drones',stock:'Met une ligne en réserve',tour:'Échange des pièces par les airs',eol:'Fait du courant avec le vent',solaire:'Fait du courant avec le soleil',vapeur:'Fait du courant avec charbon et eau',
  pompe:'Donne l\'eau de la centrale',poteau:'Porte le courant à 12 cases',pylone:'Porte le courant à 30 cases',conduite:'Amène l\'eau',port:'Livre les commandes des îles',tir:'Envoie les satellites'};
const faitQuoi=k=>[...new Set((TYPES[k]&&TYPES[k].choix||[]).map(r=>REC1[r].sortie))];
const FABRIQUES=['fonderie','cim','asm1','asm2','acierie','fourarc'];
// ce que l'autre assembleuse fait et pas celle-ci ; tant que la II n'est pas trouvée, on dit seulement qu'elle viendra
function pasIci(k){const a={asm1:'asm2',asm2:'asm1'}[k];if(!a)return '';if(!ouvert(a))return `<div class="ailleurs">Pour réunir deux pièces différentes, il faudra l'assembleuse II (palier 2).</div>`;
  return `<div class="ailleurs">Pas ici, mais dans l'<b>${TYPES[a].nom.toLowerCase().replace(/ii?$/,s=>s.toUpperCase())}</b> :<div>${faitQuoi(a).map(t=>`<span>${ico(t)}${nomItem(t)}</span>`).join('')}</div></div>`;}
