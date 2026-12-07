/* Airs de Piano Hero (domaine public ou traditionnels), à part du jeu pour pouvoir en ajouter beaucoup.
   Chaque air : id, n (titre), cat (Comptines, Chansons du monde, Noël, Classiques), bpm, notes = liste de phrases.
   Une note s'écrit « nom+octave:durée » (durée en temps, 1 si absente) : do4 = do du milieu du piano ;
   dièse « fa#4 », bémol « sib4 » ; « - » = silence (« -:2 »). Vérifiés par outils/verifications.js.
   Facultatif : paroles (une ligne par phrase, une syllabe par note, séparées par des espaces) ;
   pour l'accompagnement : mes (temps par mesure, 4), anacrouse (temps avant la 1re mesure), ton (« la ») et mineur.
   La difficulté (Facile 1 à Expert 4) est calculée par hero.js ; « niv: 3 » la force si le calcul se trompe. */
window.MusiqueAirs = [
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de sol en do
  {id: "clair", n: "Au clair de la lune", cat: "Comptines", bpm: 100, notes: [
    "do4 do4 do4 ré4 mi4:2 ré4:2 do4 mi4 ré4 ré4 do4 -:3",
    "do4 do4 do4 ré4 mi4:2 ré4:2 do4 mi4 ré4 ré4 do4 -:3",
    "ré4 ré4 ré4 ré4 la3:2 la3:2 ré4 do4 si3 la3 sol3:2 -:2",
    "do4 do4 do4 ré4 mi4:2 ré4:2 do4 mi4 ré4 ré4 do4:2"], paroles: [
    "Au clair de la lu- ne, mon a- mi Pier- rot,",
    "Prê- te- moi ta plu- me pour é- crire un mot.",
    "Ma chan- delle est mor- te, je n'ai plus de feu.",
    "Ou- vre- moi ta por- te pour l'a- mour de Dieu."]},
  // source : partition de l'article « Frère Jacques » de Wikipédia (en), transposé de fa en do ; « ding, ding, dong » descend au sol grave
  {id: "frere", n: "Frère Jacques", cat: "Comptines", bpm: 112, notes: [
    "do4 ré4 mi4 do4 do4 ré4 mi4 do4",
    "mi4 fa4 sol4:2 mi4 fa4 sol4:2",
    "sol4:0.5 la4:0.5 sol4:0.5 fa4:0.5 mi4 do4 sol4:0.5 la4:0.5 sol4:0.5 fa4:0.5 mi4 do4",
    "do4 sol3 do4:2 do4 sol3 do4:2"], paroles: [
    "Frè- re Jac- ques, frè- re Jac- ques,",
    "Dor- mez- vous? Dor- mez- vous?",
    "Son- nez les ma- ti- nes, son- nez les ma- ti- nes,",
    "Ding, ding, dong! Ding, ding, dong!"]},
  // source : partition de l'article « Ode to Joy » de Wikipédia (en), transposé de sol en do : A A' B A', la reprise part en avance (mi lié)
  {id: "ode", n: "Ode à la joie", cat: "Classiques", bpm: 108, notes: [
    "mi4 mi4 fa4 sol4 sol4 fa4 mi4 ré4 do4 do4 ré4 mi4 mi4:1.5 ré4:0.5 ré4:2",
    "mi4 mi4 fa4 sol4 sol4 fa4 mi4 ré4 do4 do4 ré4 mi4 ré4:1.5 do4:0.5 do4:2",
    "ré4 ré4 mi4 do4 ré4 mi4:0.5 fa4:0.5 mi4 do4 ré4 mi4:0.5 fa4:0.5 mi4 ré4 do4 ré4 sol3 mi4:2",
    "mi4 fa4 sol4 sol4 fa4 mi4 ré4 do4 do4 ré4 mi4 ré4:1.5 do4:0.5 do4:2"]},
  // source : partition de l'article « Twinkle, Twinkle, Little Star » de Wikipédia (en), même air
  {id: "maman", n: "Ah ! vous dirai-je maman", cat: "Comptines", bpm: 104, notes: [
    "do4 do4 sol4 sol4 la4 la4 sol4:2 fa4 fa4 mi4 mi4 ré4 ré4 do4:2",
    "sol4 sol4 fa4 fa4 mi4 mi4 ré4:2 sol4 sol4 fa4 fa4 mi4 mi4 ré4:2",
    "do4 do4 sol4 sol4 la4 la4 sol4:2 fa4 fa4 mi4 mi4 ré4 ré4 do4:2"], paroles: [
    "Ah! vous di- rai- je, ma- man, ce qui cau- se mon tour- ment?",
    "Pa- pa veut que je rai- sonne comme u- ne gran- de per- sonne.",
    "Moi je dis que les bon- bons va- lent mieux que la rai- son."]},
  // source : Mutopia Project, Beethoven WoO 59 (domaine public), mesures 1 à 8, croche = 1 temps
  {id: "elise", n: "La Lettre à Élise", cat: "Classiques", bpm: 100, mes: 3, anacrouse: 1, ton: "la", mineur: true, notes: [
    "mi5:0.5 ré#5:0.5 mi5:0.5 ré#5:0.5 mi5:0.5 si4:0.5 ré5:0.5 do5:0.5",
    "la4 -:0.5 do4:0.5 mi4:0.5 la4:0.5 si4 -:0.5 mi4:0.5 sol#4:0.5 si4:0.5",
    "do5 -:0.5 mi4:0.5 mi5:0.5 ré#5:0.5 mi5:0.5 ré#5:0.5 mi5:0.5 si4:0.5 ré5:0.5 do5:0.5",
    "la4 -:0.5 do4:0.5 mi4:0.5 la4:0.5 si4 -:0.5 mi4:0.5 do5:0.5 si4:0.5 la4"]},
  // refrain de « Jingle Bells » (Pierpont, 1857), rythme d'après une notation ABC trouvée en ligne ; paroles françaises récentes, pas reprises
  {id: "vent", n: "Vive le vent", cat: "Noël", bpm: 116, notes: [
    "mi4 mi4 mi4:2 mi4 mi4 mi4:2 mi4 sol4 do4:1.5 ré4:0.5 mi4:4",
    "fa4 fa4 fa4:1.5 fa4:0.5 fa4 mi4 mi4 mi4:0.5 mi4:0.5 mi4 ré4 ré4 mi4 ré4:2 sol4:2"]}
];
