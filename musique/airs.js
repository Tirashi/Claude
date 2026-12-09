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
    "fa4 fa4 fa4:1.5 fa4:0.5 fa4 mi4 mi4 mi4:0.5 mi4:0.5 mi4 ré4 ré4 mi4 ré4:2 sol4:2"]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de sol en do
  {id: "meunier", n: "Meunier, tu dors", cat: "Comptines", bpm: 112, mes: 3, anacrouse: 1, notes: [
    "mi4 mi4:2 sol4 do4:2 si3:0.5 do4:0.5 ré4:2 do4:0.5 ré4:0.5 mi4 do4",
    "mi4 mi4:2 sol4 do4:2 si3:0.5 do4:0.5 ré4:2 do4:0.5 ré4:0.5 do4:2 -"], paroles: [
    "Meu- nier, tu dors, ton mou- lin va trop vi- te,",
    "Meu- nier, tu dors, ton mou- lin va trop fort."]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de fa en do
  {id: "choux", n: "Savez-vous planter les choux", cat: "Comptines", bpm: 120, mes: 3, anacrouse: 1.5, notes: [
    "do4 mi4:0.5 sol4 do5:0.5 sol4 mi4:0.5 do4:1.5",
    "si3 do4:0.5 ré4 ré4:0.5 do4 ré4:0.5 mi4 do4:0.5",
    "do4 mi4:0.5 sol4 do5:0.5 sol4 mi4:0.5 do4:1.5",
    "si3 do4:0.5 ré4 fa4:0.5 mi4 ré4:0.5 do4 -:0.5"], paroles: [
    "Sa- vez- vous plan- ter les choux,",
    "À la mo- de, à la mo- de,",
    "Sa- vez- vous plan- ter les choux,",
    "À la mo- de de chez nous?"]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de sol en do ; refrain, couplet, refrain (D.C.)
  {id: "avignon", n: "Sur le pont d'Avignon", cat: "Comptines", bpm: 92, mes: 2, notes: [
    "do4:0.5 do4:0.5 do4 ré4:0.5 ré4:0.5 ré4 mi4:0.75 fa4:0.25 sol4:0.5 do4:0.5 si3:0.75 do4:0.25 ré4:0.5 sol3:0.5",
    "do4:0.5 do4:0.5 do4 ré4:0.5 ré4:0.5 ré4 mi4:0.75 fa4:0.25 sol4:0.5 do4:0.5 ré4:0.5 si3:0.5 do4:0.5 -:0.5",
    "do4:0.75 do4:0.25 do4:0.5 do4:0.5 ré4 do4:0.5 -:0.5",
    "do4:0.75 do4:0.25 do4:0.5 do4:0.5 ré4 do4:0.5 -:0.5",
    "do4:0.5 do4:0.5 do4 ré4:0.5 ré4:0.5 ré4 mi4:0.75 fa4:0.25 sol4:0.5 do4:0.5 si3:0.75 do4:0.25 ré4:0.5 sol3:0.5",
    "do4:0.5 do4:0.5 do4 ré4:0.5 ré4:0.5 ré4 mi4:0.75 fa4:0.25 sol4:0.5 do4:0.5 ré4:0.5 si3:0.5 do4:0.5 -:0.5"], paroles: [
    "Sur le pont d'A- vi- gnon, l'on y pas- se, l'on y dan- se,",
    "Sur le pont d'A- vi- gnon, l'on y dan- se tout en rond.",
    "Les mes- sieurs font comm' ça,",
    "Les da- mes font comm' ça.",
    "Sur le pont d'A- vi- gnon, l'on y pas- se, l'on y dan- se,",
    "Sur le pont d'A- vi- gnon, l'on y dan- se tout en rond."]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de si bémol en do
  {id: "cadet", n: "Cadet Rousselle", cat: "Comptines", bpm: 116, mes: 3, anacrouse: 1.5, notes: [
    "sol3:0.5 la3:0.5 si3:0.5 do4 do4:0.5 do4 mi4:0.5 do4:1.5",
    "ré4:0.5 ré4:0.5 ré4:0.5 ré4 do4:0.5 si3 la3:0.5 sol3:1.5",
    "sol3:0.5 la3:0.5 si3:0.5 do4 do4:0.5 do4 mi4:0.5 do4:1.5",
    "ré4:0.5 ré4:0.5 ré4:0.5 ré4 do4:0.5 si3 la3:0.5 sol3 -:0.5",
    "ré4:0.5 ré4:0.5 ré4:0.5 ré4 mi4:0.5 fa4 mi4:0.5 mi4 ré4:0.5",
    "ré4:0.5 ré4:0.5 ré4:0.5 ré4 mi4:0.5 fa4 mi4:0.5 mi4 ré4:0.5",
    "do4:1.5 do4:1.5 do4:0.5 si3:0.5 la3:0.5 sol3:1.5",
    "do4:0.5 si3:0.5 do4:0.5 ré4 ré4:0.5 do4 si3:0.5 do4 -:0.5"], paroles: [
    "Ca- det Rous- selle a trois mai- sons,",
    "Ca- det Rous- selle a trois mai- sons,",
    "Qui n'ont ni pou- tres, ni che- vrons,",
    "Qui n'ont ni pou- tres, ni che- vrons:",
    "C'est pour lo- ger les hi- ron- del- les;",
    "Que di- rez- vous d'Ca- det Rous- sel- le?",
    "Ah! Ah! Ah! mais, vrai- ment,",
    "Ca- det Rous- selle est bon en- fant!"]},
  // source : partition de l'article « Il était un petit navire » de Wikipédia (fr), transposé de sol en do
  {id: "navire", n: "Il était un petit navire", cat: "Comptines", bpm: 96, mes: 3, anacrouse: 1.5, notes: [
    "mi4:0.5 mi4:0.5 mi4:0.5 sol3 mi4 fa4:0.5 mi4:0.5 mi4 ré4:0.5",
    "ré4:0.5 ré4:0.5 ré4:0.5 sol3 ré4 mi4:0.5 ré4:0.5 ré4 do4:0.5",
    "mi4:0.5 mi4:0.5 mi4:0.5 mi4 mi4 mi4:0.5 sol4:0.5 fa4:0.5 mi4:0.5 ré4:0.5",
    "ré4:0.5 ré4:0.5 ré4:0.5 ré4 ré4 ré4:0.5 fa4:0.5 mi4:0.5 ré4:0.5 do4:0.5",
    "sol3:0.5 do4:0.5 mi4:0.5 sol4:2 mi4 sol4 mi4 sol4",
    "fa4:0.75 mi4:0.25 ré4:2 ré4:0.5 mi4:0.5 fa4:0.5 sol4:0.5 la4 sol4 la4 sol4 mi4:3",
    "mi4 sol4 mi4 sol4 fa4:0.75 mi4:0.25 ré4:2 ré4:0.5 mi4:0.5 fa4:0.5 sol4:0.5 la4 sol4 la4 sol4 do4:2"], paroles: [
    "Il é- tait un pe- tit na- vi- re,",
    "Il é- tait un pe- tit na- vi- re,",
    "Qui n'a- vait ja- ja- ja- mais na- vi- gué,",
    "Qui n'a- vait ja- ja- ja- mais na- vi- gué.",
    "O- hé, o- hé! O- hé, o- hé,",
    "ma- te- lot, ma- te- lot na- vi- gue sur les flots.",
    "O- hé, o- hé, ma- te- lot, ma- te- lot na- vi- gue sur les flots."]},
  // source : partition de l'article « Une souris verte (chanson) » de Wikipédia (fr), transposé de sol en do
  {id: "souris", n: "Une souris verte", cat: "Comptines", bpm: 96, mes: 2, notes: [
    "do4:0.5 do4:0.5 do4:0.5 ré4:0.5 do4 sol3 do4:0.5 do4:0.5 do4:0.5 ré4:0.5 do4 sol3",
    "fa4:0.5 mi4:0.5 ré4:0.5 mi4:0.5 fa4:0.5 mi4:0.5 ré4 fa4:0.5 mi4:0.5 ré4:0.5 mi4:0.5 fa4:0.5 mi4:0.5 ré4",
    "do4:0.5 do4:0.5 do4:0.5 ré4:0.5 do4 sol3 do4:0.5 do4:0.5 do4:0.5 ré4:0.5 do4 sol3",
    "do4:0.5 do4:0.5 do4:0.5 do4:0.5 ré4 do4:0.5 do4:0.5 ré4:0.5 do4:0.5 ré4:0.5 sol4:0.5 do4 sol4 do4",
    "do4:0.5 do4:0.5 do4:0.5 do4:0.5 do4:0.5 do4:0.5 ré4 do4:0.5 do4:0.5 do4:0.5 do4:0.5 do4:0.5 do4:0.5 ré4",
    "do4:0.5 do4:0.5 do4:0.5 do4:0.5 do4:0.5 do4:0.5 ré4 do4:0.5 do4:0.5 do4:0.5 do4:0.5 ré4:0.5 sol4:0.5 do4 -"], paroles: [
    "U- ne sou- ris ver- te qui cou- rait dans l'her- be,",
    "Je l'at- tra- pe par la queue, je la montre à ces mes- sieurs.",
    "Ces mes- sieurs me di- sent: trem- pez- la dans l'hui- le,",
    "Trem- pez- la dans l'eau, ça fe- ra un es- car- got tout chaud.",
    "Je la mets dans un ti- roir, elle me dit qu'il fait trop noir,",
    "Je la mets dans mon cha- peau, elle me dit qu'il fait trop chaud."]},
  // source : partition de l'article « Alouette (song) » de Wikipédia (en), transposé de sol en do ; refrain, couplet, refrain (D.C.)
  {id: "alouette", n: "Alouette", cat: "Comptines", bpm: 112, notes: [
    "do4:1.5 ré4:0.5 mi4 mi4 ré4:0.5 do4:0.5 ré4:0.5 mi4:0.5 do4 sol3",
    "do4:1.5 ré4:0.5 mi4 mi4 ré4:0.5 do4:0.5 ré4:0.5 mi4:0.5 do4:2",
    "do4:0.5 do4:0.5 do4:0.5 do4:0.5 do4:0.5 mi4:0.5 sol4 sol4:0.5 la4:0.5 sol4:0.5 fa4:0.5 mi4:0.5 ré4:0.5 do4",
    "sol4:0.5 sol4:0.5 sol4 sol3:0.5 sol3:0.5 sol3 sol4:0.5 sol4:0.5 sol4 sol3:0.5 sol3:0.5 sol3 sol4 fa4 mi4 ré4",
    "do4:1.5 ré4:0.5 mi4 mi4 ré4:0.5 do4:0.5 ré4:0.5 mi4:0.5 do4 sol3",
    "do4:1.5 ré4:0.5 mi4 mi4 ré4:0.5 do4:0.5 ré4:0.5 mi4:0.5 do4:2"], paroles: [
    "A- lou- et- te, gen- tille a- lou- et- te,",
    "A- lou- et- te, je te plu- me- rai.",
    "Je te plu- me- rai la tête, je te plu- me- rai la tête,",
    "Et la tête, et la tête, A- lou- ette, a- lou- ette, Ah! ah! ah! ah!",
    "A- lou- et- te, gen- tille a- lou- et- te,",
    "A- lou- et- te, je te plu- me- rai."]},
  // source : partition de l'article « Row, Row, Row Your Boat » de Wikipédia (en)
  {id: "row", n: "Row, row, row your boat", cat: "Comptines", bpm: 120, mes: 3, notes: [
    "do4:1.5 do4:1.5 do4 ré4:0.5 mi4:1.5",
    "mi4 ré4:0.5 mi4 fa4:0.5 sol4:3",
    "do5:0.5 do5:0.5 do5:0.5 sol4:0.5 sol4:0.5 sol4:0.5 mi4:0.5 mi4:0.5 mi4:0.5 do4:0.5 do4:0.5 do4:0.5",
    "sol4 fa4:0.5 mi4 ré4:0.5 do4:3"], paroles: [
    "Row, row, row your boat",
    "gent- ly down the stream;",
    "mer- ri- ly, mer- ri- ly, mer- ri- ly, mer- ri- ly,",
    "life is but a dream!"]},
  // source : partition de l'article « London Bridge Is Falling Down » de Wikipédia (en), transposé de fa en do, reprise dépliée
  {id: "london", n: "London Bridge", cat: "Chansons du monde", bpm: 102, mes: 2, notes: [
    "sol4:0.75 la4:0.25 sol4:0.5 fa4:0.5 mi4:0.5 fa4:0.5 sol4",
    "ré4:0.5 mi4:0.5 fa4 mi4:0.5 fa4:0.5 sol4",
    "sol4:0.75 la4:0.25 sol4:0.5 fa4:0.5 mi4:0.5 fa4:0.5 sol4",
    "ré4 sol4 mi4:0.5 do4:1.5"], paroles: [
    "Lon- don Bridge is fall- ing down,",
    "fall- ing down, fall- ing down,",
    "Lon- don Bridge is fall- ing down,",
    "my fair la- dy."]},
  // source : partition de l'article « Auld Lang Syne » de Wikipédia (en), transposé de fa en do ; « ~ » = note liée sur la même syllabe
  {id: "auld", n: "Auld Lang Syne", cat: "Chansons du monde", bpm: 92, anacrouse: 1, notes: [
    "sol3 do4:1.5 do4:0.5 do4 mi4 ré4:1.5 do4:0.5 ré4 mi4 do4:1.5 do4:0.5 mi4 sol4 la4:3",
    "la4 sol4:1.5 mi4:0.5 mi4 do4 ré4:1.5 do4:0.5 ré4 mi4 do4:1.5 la3:0.5 la3 sol3 do4:3",
    "la4 sol4:1.5 mi4:0.5 mi4 do4 ré4:1.5 do4:0.5 ré4 la4 sol4:1.5 mi4:0.5 mi4 sol4 la4:3",
    "la4 sol4:1.5 mi4:0.5 mi4 do4 ré4:1.5 do4:0.5 ré4 mi4 do4:1.5 la3:0.5 la3 sol3 do4:3"], paroles: [
    "Should auld ac- quain- tance be for- got, and ne- ver brought to mind?",
    "Should auld ac- quain- tance be for- got, and auld ~ lang ~ syne?",
    "For auld ~ lang ~ syne, my jo, for auld ~ lang ~ syne,",
    "we'll tak' a cup o' kind- ness yet, for auld ~ lang ~ syne."]},
  // source : partition (ABC) de l'article « When the Saints Go Marching In » de Wikipédia (fr)
  {id: "saints", n: "When the saints go marching in", cat: "Chansons du monde", bpm: 120, mes: 2, anacrouse: 1.5, notes: [
    "do4:0.5 mi4:0.5 fa4:0.5 sol4:2 -:0.5 do4:0.5 mi4:0.5 fa4:0.5 sol4:2 -:0.5",
    "do4:0.5 mi4:0.5 fa4:0.5 sol4 mi4 do4 mi4 ré4:2 -:0.5",
    "mi4:0.5 mi4:0.5 ré4:0.5 do4:2 mi4 sol4 sol4 fa4:1.5 -:1",
    "mi4:0.5 fa4:0.5 sol4 mi4 do4 ré4 do4:2"], paroles: [
    "Oh when the saints go march- ing in,",
    "oh when the saints go march- ing in,",
    "I want to be in that num- ber,",
    "when the saints go march- ing in."]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de sol en do ; « ~ » = note liée sur la même syllabe
  {id: "tabac", n: "J'ai du bon tabac", cat: "Comptines", bpm: 110, anacrouse: 2, notes: [
    "do4:0.5 ré4:0.5 mi4:0.5 do4:0.5 ré4 ré4:0.5 mi4:0.5 fa4 fa4 mi4 mi4",
    "do4:0.5 ré4:0.5 mi4:0.5 do4:0.5 ré4 ré4:0.5 mi4:0.5 fa4 sol4 do4:2",
    "sol4 sol4:0.5 fa4:0.5 mi4 ré4:0.5 mi4:0.5 fa4 sol4 ré4:2",
    "sol4 sol4:0.5 fa4:0.5 mi4 ré4:0.5 mi4:0.5 fa4 sol4 ré4:2",
    "do4:0.5 ré4:0.5 mi4:0.5 do4:0.5 ré4 ré4:0.5 mi4:0.5 fa4 fa4 mi4 mi4",
    "do4:0.5 ré4:0.5 mi4:0.5 do4:0.5 ré4 ré4:0.5 mi4:0.5 fa4 sol4 do4:2"], paroles: [
    "J'ai du bon ta- bac dans ma ta- ba- tiè- re,",
    "J'ai du bon ta- bac, tu n'en au- ras pas.",
    "J'en ai du fin et ~ du ra- pé,",
    "Ce n'est pas pour ton ~ vi- lain nez.",
    "J'ai du bon ta- bac dans ma ta- ba- tiè- re,",
    "J'ai du bon ta- bac, tu n'en au- ras pas."]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de la en do
  {id: "bergere", n: "Il était une bergère", cat: "Comptines", bpm: 110, mes: 3, anacrouse: 0.5, notes: [
    "sol3:0.5 do4 ré4:0.5 mi4 ré4:0.5 do4:1.5 do4 sol3:0.5 la3 la3:0.5 sol3:0.5 sol3:0.5 sol3:0.5 la3 la3:0.5 sol3",
    "sol3:0.5 do4 ré4:0.5 mi4 ré4:0.5 do4:1.5 do4 sol4:0.5 mi4 do4:0.5 ré4 sol3:0.5 do4 do4:0.5 do4",
    "sol4:0.5 mi4 do4:0.5 ré4 sol3:0.5 do4:2 -:0.5"], paroles: [
    "Il é- tait un' ber- gè- re, et ron ron ron, pe- tit pa- ta- pon,",
    "Il é- tait un' ber- gè- re qui gar- dait ses mou- tons, ron ron,",
    "Qui gar- dait ses mou- tons."]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de si bémol en do
  {id: "furet", n: "Il court, il court, le furet", cat: "Comptines", bpm: 116, mes: 2, anacrouse: 1.5, notes: [
    "sol3:0.5 do4:0.5 ré4:0.5 mi4 ré4:0.5 ré4:0.5 la3 do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4:0.5",
    "sol3:0.5 do4:0.5 ré4:0.5 mi4 ré4:0.5 ré4:0.5 la3 do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4",
    "do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4 do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4:0.5 do4:0.5",
    "do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4 do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4:0.5",
    "sol3:0.5 do4:0.5 ré4:0.5 mi4 ré4:0.5 ré4:0.5 la3 do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4:0.5",
    "sol3:0.5 do4:0.5 ré4:0.5 mi4 ré4:0.5 ré4:0.5 la3 do4:0.5 si3:0.5 la3:0.5 sol3:0.5 la3:0.5 si3:0.5 do4 -"], paroles: [
    "Il court, il court, le fu- ret, le fu- ret du bois, mes dam's,",
    "Il court, il court, le fu- ret, le fu- ret du bois jo- li.",
    "Il a pas- sé par i- ci, le fu- ret du bois, mes da- mes,",
    "Il a pas- sé par i- ci, le fu- ret du bois jo- li!",
    "Il court, il court, le fu- ret, le fu- ret du bois, mes dam's,",
    "Il court, il court, le fu- ret, le fu- ret du bois jo- li."]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource), transposé de sol en do
  {id: "ainsi", n: "Ainsi font, font, font", cat: "Comptines", bpm: 104, mes: 2, anacrouse: 1, notes: [
    "do4:0.5 mi4:0.5 sol4 la4 sol4 do4:0.5 do4:0.5 ré4:0.5 fa4:0.5 mi4:0.5 ré4:0.5 mi4:0.5 do4:0.5",
    "do4:0.5 mi4:0.5 sol4 la4 sol4 do4:0.5 do4:0.5 ré4:0.5 fa4:0.5 mi4:0.5 ré4:0.5 do4 -"], paroles: [
    "Ain- si font, font, font les pe- ti- tes ma- rion- net- tes,",
    "Ain- si font, font, font, trois p'tits tours et puis s'en vont."]},
  // source : J.-B. Weckerlin, Chansons et rondes enfantines, 1870 (Wikisource) (la mesure change en cours d'air) ; « ~ » = note liée sur la même syllabe
  {id: "poule", n: "Une poule sur un mur", cat: "Comptines", bpm: 104, mes: 2, anacrouse: 1, notes: [
    "do4:0.5 do4:0.5 do4 sol3 la3:0.5 la3:0.5 sol3",
    "do4:0.5 do4:0.5 do4 sol3 la3:0.5 la3:0.5 sol3",
    "do4:0.5 ré4:0.5 mi4 ré4:0.5 ré4:0.5 sol3",
    "do4:0.5 si3:0.25 do4:0.25 la3:0.5 ré4:0.5 do4:0.5 si3:0.5 do4"], paroles: [
    "U- ne pou- le sur un mur",
    "qui pi- co- tait du pain dur,",
    "Pi- co- ti, pi- co- ta,",
    "Lèv' la ~ queue et puis s'en va."]}
];
