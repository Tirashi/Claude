/* Airs de Piano Hero (domaine public ou traditionnels), à part du jeu pour pouvoir en ajouter beaucoup.
   Chaque air : id, n (titre), cat (Comptines, Chansons du monde, Noël, Classiques), bpm, notes = liste de phrases.
   Une note s'écrit « nom+octave:durée » (durée en temps, 1 si absente) : do4 = do du milieu du piano ;
   dièse « fa#4 », bémol « sib4 » ; « - » = silence (« -:2 »). Vérifiés par outils/verifications.js.
   La difficulté (Facile 1 à Expert 4) est calculée par hero.js ; « niv: 3 » la force si le calcul se trompe. */
window.MusiqueAirs = [
  {id: "clair", n: "Au clair de la lune", cat: "Comptines", bpm: 100, notes: [
    "do4 do4 do4 ré4 mi4:2 ré4:2 do4 mi4 ré4 ré4 do4:4",
    "do4 do4 do4 ré4 mi4:2 ré4:2 do4 mi4 ré4 ré4 do4:4",
    "ré4 ré4 ré4 ré4 la3:2 la3:2 ré4 do4 si3 la3 sol3:4",
    "do4 do4 do4 ré4 mi4:2 ré4:2 do4 mi4 ré4 ré4 do4:4"]},
  {id: "frere", n: "Frère Jacques", cat: "Comptines", bpm: 112, notes: [
    "do4 ré4 mi4 do4 do4 ré4 mi4 do4",
    "mi4 fa4 sol4:2 mi4 fa4 sol4:2",
    "sol4:0.5 la4:0.5 sol4:0.5 fa4:0.5 mi4 do4 sol4:0.5 la4:0.5 sol4:0.5 fa4:0.5 mi4 do4",
    "do4 sol4 do4:2 do4 sol4 do4:2"]},
  {id: "ode", n: "Ode à la joie", cat: "Classiques", bpm: 108, notes: [
    "mi4 mi4 fa4 sol4 sol4 fa4 mi4 ré4 do4 do4 ré4 mi4 mi4:1.5 ré4:0.5 ré4:2",
    "mi4 mi4 fa4 sol4 sol4 fa4 mi4 ré4 do4 do4 ré4 mi4 ré4:1.5 do4:0.5 do4:2",
    "ré4 ré4 mi4 do4 ré4 mi4:0.5 fa4:0.5 mi4 do4 ré4 mi4:0.5 fa4:0.5 mi4 ré4 do4 ré4 sol3:2",
    "mi4 mi4 fa4 sol4 sol4 fa4 mi4 ré4 do4 do4 ré4 mi4 mi4:1.5 ré4:0.5 ré4:2",
    "mi4 mi4 fa4 sol4 sol4 fa4 mi4 ré4 do4 do4 ré4 mi4 ré4:1.5 do4:0.5 do4:2"]},
  {id: "maman", n: "Ah ! vous dirai-je maman", cat: "Comptines", bpm: 104, notes: [
    "do4 do4 sol4 sol4 la4 la4 sol4:2 fa4 fa4 mi4 mi4 ré4 ré4 do4:2",
    "sol4 sol4 fa4 fa4 mi4 mi4 ré4:2 sol4 sol4 fa4 fa4 mi4 mi4 ré4:2",
    "do4 do4 sol4 sol4 la4 la4 sol4:2 fa4 fa4 mi4 mi4 ré4 ré4 do4:2"]},
  {id: "elise", n: "La Lettre à Élise", cat: "Classiques", bpm: 100, notes: [
    "mi5:0.5 ré#5:0.5 mi5:0.5 ré#5:0.5 mi5:0.5 si4:0.5 ré5:0.5 do5:0.5",
    "la4 -:0.5 do4:0.5 mi4:0.5 la4:0.5 si4 -:0.5 mi4:0.5 sol#4:0.5 si4:0.5",
    "do5 -:0.5 mi4:0.5 mi5:0.5 ré#5:0.5 mi5:0.5 ré#5:0.5 mi5:0.5 si4:0.5 ré5:0.5 do5:0.5",
    "la4 -:0.5 do4:0.5 mi4:0.5 la4:0.5 si4 -:0.5 mi4:0.5 do5:0.5 si4:0.5 la4:2"]},
  {id: "vent", n: "Vive le vent", cat: "Noël", bpm: 116, notes: [
    "mi4 mi4 mi4:2 mi4 mi4 mi4:2 mi4 sol4 do4:1.5 ré4:0.5 mi4:4",
    "fa4 fa4 fa4 fa4 fa4 mi4 mi4 mi4:0.5 mi4:0.5 mi4 ré4 ré4 mi4 ré4:2 sol4:2"]}
];
