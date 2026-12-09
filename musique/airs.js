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
    "Lèv' la ~ queue et puis s'en va."]},
  // source : partition de l'article « Il est né le divin enfant » de Wikipédia (fr), transposé de fa en do (1re note lue do grave, coquille de la source) ; refrain, couplet, refrain
  {id: "divin", n: "Il est né le divin enfant", cat: "Noël", bpm: 116, notes: [
    "sol3 do4 do4 mi4:0.5 do4:0.5 sol3 do4 do4:2",
    "do4 do4:0.5 ré4:0.5 mi4 fa4:0.5 mi4:0.5 ré4 do4 ré4 ré4",
    "sol3 do4 do4 mi4:0.5 do4:0.5 sol3 do4 do4:2",
    "do4 ré4 mi4 fa4:0.5 mi4:0.5 ré4 sol4 do4:2",
    "mi4 fa4 sol4 fa4:0.5 mi4:0.5 fa4 la4 sol4:2",
    "mi4 fa4 sol4 la4:0.5 sol4:0.5 fa4 mi4 mi4 ré4",
    "mi4 fa4 sol4 fa4:0.5 mi4:0.5 fa4 la4 sol4:2",
    "mi4 fa4 sol4 la4:0.5 sol4:0.5 fa4 mi4 ré4:2",
    "sol3 do4 do4 mi4:0.5 do4:0.5 sol3 do4 do4:2",
    "do4 do4:0.5 ré4:0.5 mi4 fa4:0.5 mi4:0.5 ré4 do4 ré4 ré4",
    "sol3 do4 do4 mi4:0.5 do4:0.5 sol3 do4 do4:2",
    "do4 ré4 mi4 fa4:0.5 mi4:0.5 ré4 sol4 do4:2"], paroles: [
    "Il est né le di- vin en- fant,",
    "Jou- ez haut- bois, ré- son- nez mu- set- tes!",
    "Il est né le di- vin en- fant,",
    "Chan- tons tous son a- vè- ne- ment!",
    "De- puis plus de qua- tre mille ans,",
    "Nous le pro- met- taient les pro- phè- tes,",
    "De- puis plus de qua- tre mille ans,",
    "Nous at- ten- dions cet heu- reux temps.",
    "Il est né le di- vin en- fant,",
    "Jou- ez haut- bois, ré- son- nez mu- set- tes!",
    "Il est né le di- vin en- fant,",
    "Chan- tons tous son a- vè- ne- ment!"]},
  // source : partition « Contemporary » de l'article « Silent Night » de Wikipédia (en), paroles anglaises de J. F. Young (1859) ; « ~ » = note liée sur la même syllabe
  {id: "silent", n: "Douce nuit (Silent Night)", cat: "Noël", bpm: 72, mes: 3, notes: [
    "sol4:0.75 la4:0.25 sol4:0.5 mi4:1.5 sol4:0.75 la4:0.25 sol4:0.5 mi4:1.5",
    "ré5 ré5:0.5 si4:1.5 do5 do5:0.5 sol4:1.5",
    "la4 la4:0.5 do5:0.75 si4:0.25 la4:0.5 sol4:0.75 la4:0.25 sol4:0.5 mi4:1.5",
    "la4 la4:0.5 do5:0.75 si4:0.25 la4:0.5 sol4:0.75 la4:0.25 sol4:0.5 mi4:1.5",
    "ré5 ré5:0.5 fa5:0.75 ré5:0.25 si4:0.5 do5:1.5 mi5 -:0.5",
    "do5:0.75 sol4:0.25 mi4:0.5 sol4:0.75 fa4:0.25 ré4:0.5 do4:2.5 -:0.5"], paroles: [
    "Si- ~ lent night, ho- ~ ly night,",
    "All is calm, all is bright,",
    "Round yon vir- gin mo- ther and child ~",
    "Ho- ly in- fant, so ten- der and mild,",
    "Sleep in hea- ven- ly peace ~",
    "Sleep ~ in hea- ven- ly peace!"]},
  // source : partition de l'article « O Tannenbaum » de Wikipédia (en), transposé de sol en do ; paroles françaises de L. Delcasso (1856), citées par l'article « Mon beau sapin » (fr)
  {id: "sapin", n: "Mon beau sapin", cat: "Noël", bpm: 96, mes: 3, anacrouse: 0.5, notes: [
    "sol3:0.5 do4:0.75 do4:0.25 do4 ré4 mi4:0.75 mi4:0.25 mi4:1.5",
    "mi4:0.5 ré4:0.5 mi4:0.5 fa4 si3 ré4 do4 -:0.5",
    "sol4:0.5 sol4:0.5 mi4:0.5 la4:1.5 sol4:0.5 sol4:0.5 fa4:0.5 fa4:1.5",
    "fa4:0.5 fa4:0.5 ré4:0.5 sol4:1.5 fa4:0.5 fa4:0.5 mi4:0.5 mi4 -:0.5",
    "sol3:0.5 do4:0.75 do4:0.25 do4 ré4 mi4:0.75 mi4:0.25 mi4:1.5",
    "mi4:0.5 ré4:0.5 mi4:0.5 fa4 si3 ré4 do4 -:0.5"], paroles: [
    "Mon beau sa- pin, roi des fo- rêts,",
    "Que j'ai- me ta ver- du- re!",
    "Quand par l'hi- ver, bois et gué- rets",
    "Sont dé- pouil- lés de leurs at- traits,",
    "Mon beau sa- pin, roi des fo- rêts,",
    "Tu gar- des ta pa- ru- re."]},
  // source : Mutopia Project, Notenbüchlein d'Anna Magdalena Bach, Menuet BWV Anh. 114 (Petzold), voix du haut, 1re partie, transposé de sol en do
  {id: "menuet", n: "Menuet en sol", cat: "Classiques", bpm: 100, mes: 3, notes: [
    "sol4 do4:0.5 ré4:0.5 mi4:0.5 fa4:0.5 sol4 do4 do4 la4 fa4:0.5 sol4:0.5 la4:0.5 si4:0.5 do5 do4 do4",
    "fa4 sol4:0.5 fa4:0.5 mi4:0.5 ré4:0.5 mi4 fa4:0.5 mi4:0.5 ré4:0.5 do4:0.5 si3 do4:0.5 ré4:0.5 mi4:0.5 do4:0.5 ré4:3",
    "sol4 do4:0.5 ré4:0.5 mi4:0.5 fa4:0.5 sol4 do4 do4 la4 fa4:0.5 sol4:0.5 la4:0.5 si4:0.5 do5 do4 do4",
    "fa4 sol4:0.5 fa4:0.5 mi4:0.5 ré4:0.5 mi4 fa4:0.5 mi4:0.5 ré4:0.5 do4:0.5 ré4 mi4:0.5 ré4:0.5 do4:0.5 si3:0.5 do4:3"]},
  // source : partition de l'article « Pachelbel's Canon » de Wikipédia (en), 1er violon (mesures 3 à 10), transposé de ré en do
  {id: "canon", n: "Canon de Pachelbel", cat: "Classiques", bpm: 72, notes: [
    "mi5 r\u00e95 do5 si4 la4 sol4 la4 si4",
    "do5 si4 la4 sol4 fa4 mi4 fa4 r\u00e94",
    "do4:0.5 mi4:0.5 sol4:0.5 fa4:0.5 mi4:0.5 do4:0.5 mi4:0.5 r\u00e94:0.5 do4:0.5 la3:0.5 do4:0.5 sol4:0.5 fa4:0.5 la4:0.5 sol4:0.5 fa4:0.5",
    "mi4:0.5 do4:0.5 r\u00e94:0.5 si4:0.5 do5:0.5 mi5:0.5 sol5:0.5 sol4:0.5 la4:0.5 fa4:0.5 sol4:0.5 mi4:0.5 do4:0.5 do5:0.5 do5:0.75 si4:0.25"]},
  // source : Mutopia Project, Mozart, sonate KV 331, Rondo alla turca, main droite (note du haut des accords), thème A et sa reprise ; une octave plus bas, le trille final noté en une note
  {id: "turque", n: "Marche turque", cat: "Classiques", bpm: 72, mes: 2, anacrouse: 1, ton: "la", mineur: true, notes: [
    "si3:0.25 la3:0.25 sol#3:0.25 la3:0.25 do4:0.5 -:0.5 r\u00e94:0.25 do4:0.25 si3:0.25 do4:0.25 mi4:0.5 -:0.5 fa4:0.25 mi4:0.25 r\u00e9#4:0.25 mi4:0.25 si4:0.25 la4:0.25 sol#4:0.25 la4:0.25 si4:0.25 la4:0.25 sol#4:0.25 la4:0.25",
    "do5 la4:0.5 do5:0.5 si4:0.5 la4:0.5 sol4:0.5 la4:0.5 si4:0.5 la4:0.5 sol4:0.5 la4:0.5 si4:0.5 la4:0.5 sol4:0.5 fa#4:0.5 mi4",
    "si3:0.25 la3:0.25 sol#3:0.25 la3:0.25 do4:0.5 -:0.5 r\u00e94:0.25 do4:0.25 si3:0.25 do4:0.25 mi4:0.5 -:0.5 fa4:0.25 mi4:0.25 r\u00e9#4:0.25 mi4:0.25 si4:0.25 la4:0.25 sol#4:0.25 la4:0.25 si4:0.25 la4:0.25 sol#4:0.25 la4:0.25",
    "do5:0.5 -:0.5 la4:0.5 si4:0.5 do5:0.5 si4:0.5 la4:0.5 sol#4:0.5 la4:0.5 mi4:0.5 fa4:0.5 r\u00e94:0.5 do4 si3 la3"]},
  // source : Mutopia Project, Rouget de Lisle, « La Marseillaise », version de 1792 (en do) : 1er couplet et refrain ; « ~ » = note liée sur la même syllabe
  {id: "marseillaise", n: "La Marseillaise", cat: "Classiques", bpm: 104, anacrouse: 1.25, notes: [
    "sol3:0.25 mi3:0.75 sol3:0.25 do4 do4 ré4 ré4 sol4:1.5 fa4:0.5 mi4:0.5 -:0.25 do4:0.25 mi4:0.75 do4:0.25 la3 fa4:2 ré4:0.75 si3:0.25 do4:2 -",
    "do4:0.75 ré4:0.25 mi4 mi4 mi4 fa4:0.75 mi4:0.25 mi4 ré4:0.5 -:0.5 - ré4:0.75 mi4:0.25 fa4 fa4 fa4 sol4:0.75 fa4:0.25 mi4:2 -",
    "sol4:0.75 sol4:0.25 sol4 mi4:0.75 do4:0.25 sol4 mi4:0.75 do4:0.25 sol3:2 -:0.5 -:0.25",
    "sol3:0.25 sol3:0.75 sol3:0.25 si3:1.5 ré4:0.5 fa4:1.5 ré4:0.5 ré4:0.5 do4:0.5 do4:0.5 -:0.5 - lab3 sol3 do4:0.75 do4:0.25 do4 si3:0.75 do4:0.25 ré4:2 -",
    "ré4 mib4:1.5 mib4:0.5 mib4:0.5 mib4:0.5 fa4:0.5 sol4:0.5 ré4:2 - mib4:0.5 ré4:0.5 do4 do4 mib4 ré4:0.75 do4:0.25 do4 si3:0.5 -:0.5 - -:0.5 -:0.25",
    "sol4:0.25 sol4:2.5 mi4:0.5 do4:0.75 do4:0.25 ré4:2 - -:0.5 -:0.25 sol4:0.25 sol4:2.5 mi4:0.5 do4:0.75 do4:0.25 ré4:2 -",
    "sol3 do4:2 - do4 mi4:2 -:2 fa4:2 sol4 la4 si3:2 - -:0.5 -:0.25 la4:0.25 sol4:2.5 mi4:0.5 fa4:0.5 ré4:0.5 do4:2"], paroles: [
    "Al- lons, en- fants de la pa- tri- ~ e! Le jour de gloire est ar- ri- vé.",
    "Con- tre nous de la ty- ran- ni- e l'é- ten- dard san- glant est le- vé,",
    "L'é- ten- dard ~ san- glant est le- vé.",
    "En- ten- dez- vous dans les cam- pa- ~ gnes mu- gir ces fé- ro- ces sol- dats?",
    "Ils vien- nent jus- que dans vos bras é- gor- ger vos fils, vos com- pa- gnes!",
    "Aux ar- mes, ci- to- yens! For- mez vos ba- tail- lons!",
    "Mar- chez, mar- chez! Qu'un sang im- pur a- breu- ve nos sil- lons!"]}
];
