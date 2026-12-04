/* Temples : données du temple 1, la Crypte. Chaque salle : place sur la grille du temple (gx, gy), 6 lignes de 8 cases (colonnes 1 à 8, lignes 2 à 7 de l'écran),
   portes N / S / E / W, ennemis [type, colonne, ligne], coffre. Légende : . sol  ~ eau (fosse)  b pont (eau tant que le pont n'est pas baissé)  P statue  T torche  L levier  S pointes.
   Portes : open · shut (s'ouvre quand la salle est nettoyée) · lock (petite clé) · boss (grande clé) · exit (sortie du temple, s'ouvre à la mort du gardien). */
window.TEMPLES = window.TEMPLES || {};
window.TEMPLES.crypte = {
  nom: "La Crypte", depart: "A",
  salles: {
    A: {nom: "Vestibule", gx: 1, gy: 3,
      carte: ["P......P", "........", "........", "........", "........", "P......P"],
      portes: {S: "open", N: "shut"},
      ennemis: [["zombie", 3, 5], ["zombie", 7, 4.5]],
      coffre: {objet: "cle", c: 4, r: 3}},
    B: {nom: "Salle des gardes", gx: 1, gy: 2,
      carte: ["P......P", "........", ".P....P.", ".P....P.", "........", "P......P"],
      portes: {S: "open", N: "shut", W: "lock"},
      ennemis: [["squelette", 3, 4], ["squelette", 7, 4], ["zombie", 5, 6.5]]},
    D: {nom: "Salle du boomerang", gx: 0, gy: 2,
      carte: ["T......T", "........", "........", "........", "........", "P......P"],
      portes: {E: "open"},
      ennemis: [["zombie", 3, 5], ["zombie", 6, 6]],
      coffre: {objet: "boom", c: 4, r: 3}},
    C: {nom: "Le fossé", gx: 1, gy: 1,
      carte: ["P.....L.", "........", "........", "~~~bb~~~", "........", "P......P"],
      portes: {S: "open", N: "boss", W: "open"},
      ennemis: [["squelette", 3, 6], ["squelette", 6.5, 6.5]]},
    F: {nom: "Salle de la grande clé", gx: 0, gy: 1,
      carte: ["T......T", "........", ".SS..SS.", ".SS..SS.", "........", "P......P"],
      portes: {E: "open"},
      ennemis: [["zombie", 4, 5], ["squelette", 6, 6.3], ["zombie", 3, 6.5]],
      coffre: {objet: "grandecle", c: 4, r: 3}},
    E: {nom: "Salle du gardien", gx: 1, gy: 0,
      carte: ["T......T", "........", "........", "........", "........", "P......P"],
      portes: {S: "shut", N: "exit"},
      ennemis: [["orc", 5, 4, 1.35, 12]], boss: true}
  }
};
