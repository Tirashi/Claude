/* La Dernière Lanterne — événements et dialogues du début du prologue (Clairfond et la route de l'abbaye).
   Langage des commandes : moteur-rpg/evenements.js. {HEROS} : le nom choisi par le joueur. */
window.LANTERNE = window.LANTERNE || {};

/* Une boutique : un choix par article (un achat par visite), puis la réplique du marchand.
   articles : [[objet, prix], …] ; merci : ce que dit le marchand après un achat. */
// les douze pages du journal d'Aubrin (la scène bonus les demande toutes)
const TOUTES_LES_PAGES = ['page_sceau'].concat(Array.from({ length: 11 }, (_, i) => 'page_j' + (i + 1)));
const boutique = (qui, articles, merci) => [
  { choix: 'Que veux-tu acheter ? (Tu as {ECUS} écus.)', options: articles.map(([id, prix]) => `${LANTERNE.objets[id].nom} : ${prix} écus`).concat(['Rien, merci.']),
    suites: articles.map(([id, prix]) => [{ si: { ecus: prix },
      alors: [{ ecus: -prix }, { donner: id, n: 1 }, { dire: merci, qui }],
      sinon: [{ dire: 'Il te manque quelques écus, on dirait.', qui }] }]) }
];

LANTERNE.evenements = {
  // ---------- début de partie : la maison de Mère Ysolde ----------
  debut: [
    { attendre: .6 },
    { dire: ['Ah, te voilà debout, {HEROS}. J\'ai cru que la brume t\'avait avalé dans ton sommeil.',
      'La lanterne du village vacille depuis trois nuits. Trois nuits ! En quarante ans de veille, je ne l\'ai jamais vue faire ça.',
      'C\'est la Grande Lanterne de l\'abbaye qui faiblit. Toutes les lanternes de la vallée tirent leur feu de la sienne.'], qui: 'ysolde' },
    { choix: 'Tu iras voir le Prieur Vaast, à Saint-Cendre ?', options: ['J\'y vais.', 'Pourquoi moi ?'], suites: [
      [{ dire: 'Brave petit. Je n\'en attendais pas moins de mon apprenti.', qui: 'ysolde' }],
      [{ dire: ['Parce que mes genoux ont soixante-dix hivers, et les tiens seize.',
        'Et parce qu\'un veilleur ne laisse jamais une flamme mourir. Même un apprenti.'], qui: 'ysolde' }]
    ] },
    { dire: ['Tiens. Deux herbes de mon jardin, et quelques écus pour la route.',
      'Prends la route de la forêt, au nord du village. Et reste sur le chemin : la brume mord ceux qui s\'en écartent.'], qui: 'ysolde' },
    { donner: 'herbe', n: 2 }, { ecus: 30 },
    { drapeau: 'mission' }, { chapitre: 'Prologue' }, { sauver: 'auto' }
  ],
  ysolde: [
    { si: 'mission', alors: [
      { si: 'porte_abbaye',
        alors: [{ dire: ['Tu as vu l\'abbaye ? Alors tu as vu la Grande Lanterne. Pâle, hein ?', 'Va, maintenant. Le Prieur t\'attend.'], qui: 'ysolde' }],
        sinon: [{ dire: ['L\'abbaye est au nord, au bout de la route de la forêt.',
          'Si tu es fatigué, va te réchauffer à la lanterne de la place : sa flamme répare bien des choses.'], qui: 'ysolde' }] }
    ], sinon: [{ evenement: 'debut' }] }
  ],
  pupitre_ysolde: [
    { dire: ['Un vieux registre des Veilleurs. Les noms se suivent, siècle après siècle, d\'une écriture appliquée.',
      'Tout en bas, d\'une encre encore fraîche : « {HEROS}, apprenti. »'] }
  ],
  pas_encore: [{ dire: 'Mère Ysolde t\'attend à la maison avant que tu partes. Elle n\'aime pas qu\'on l\'oublie.' }],

  // ---------- les lanternes ----------
  lanterne: [
    { son: 'lanterne' }, { soigner: true },
    { dire: 'La chaleur de la flamme te réconforte. L\'équipe reprend des forces.' },
    { choix: 'Sauvegarder la partie ?', options: ['Oui', 'Non'], suites: [[{ sauver: 'main' }], []] },
    { si: 'jeu_fini', alors: [{ choix: 'Parler à un compagnon ?', options: ['Non', 'Eloi', 'Vérène', 'Maud'], suites: [[], [{ evenement: 'quete_eloi' }], [{ evenement: 'quete_verene' }], [{ evenement: 'quete_maud' }]] }] }
  ],
  lanterne_clairfond: [
    { si: 'ysolde_partie', alors: [{ dire: 'La lanterne du village est éteinte. Il reste un peu de cendre tiède, et une odeur de cire.' }, { stop: true }] },
    { dire: 'La lanterne du village. Sa flamme tremble, se tasse, puis repart, comme une respiration difficile.' },
    { evenement: 'lanterne' }
  ],
  lanterne_oubliee_route: [
    { si: 'oubliee:route',
      alors: [{ dire: 'La vieille lanterne brûle doucement. Ce coin de forêt semble moins sombre.' }],
      sinon: [
        { dire: 'Une vieille lanterne, éteinte depuis longtemps. La pierre est couverte de mousse.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:route' },
          { dire: ['La mèche prend. Un instant, toute la brume se met à briller…',
            '…et tu vois une scène qui n\'est pas d\'ici : des silhouettes de brume, lanterne à la main, qui dansent en riant autour d\'un feu.',
            'Puis tout s\'efface. Il ne reste que la petite flamme, et une étrange douceur.'] }
        ], []] }
      ] }
  ],

  // ---------- Clairfond ----------
  statue_aubrin: [
    { dire: ['« AUBRIN LE PORTE-FLAMME, QUI CHASSA LES TÉNÈBRES DE MORNE-VAL. »',
      'La statue brandit bien haut une lanterne. Enfin, c\'est ce qu\'on dit : le sculpteur l\'a faite un peu longue.', 'À ses pieds, quelqu\'un a déposé un bouquet de lys.'] }
  ],
  gaspard: [
    { si: 'gaspard_vu',
      alors: [{ dire: ['Gaspard est partout, mon ami : sur les routes, dans les marais, et même là où il vaudrait mieux ne pas être.',
        'La boutique ? Elle ouvre dès que j\'aurai déballé. C\'est-à-dire bientôt. C\'est-à-dire… plus tard.'], qui: 'gaspard' }],
      sinon: [
        { dire: ['Gaspard, colporteur, pour vous servir ! Et voici Biscotte, mon âne.',
          '… Oui, il a des cornes. Le marchand m\'a juré que c\'était un âne. Je n\'ai jamais osé le contredire.'], qui: 'gaspard' },
        { drapeau: 'gaspard_vu' }
      ] }
  ],
  biscotte: [{ dire: 'Biscotte te regarde longuement, mâchouille quelque chose, puis te tourne le dos.' }],
  enfant: [
    { dire: ['Tu la connais, la comptine ? « Lanterne, lanterne, garde-nous la nuit… »',
      '« … et quand tu t\'endors, la brume nous suit. » Maman dit que c\'est pas une comptine pour les petits.'], qui: 'enfant' }
  ],
  ancien: [
    { dire: ['Quand j\'étais gamin, mon grand-père disait que la brume n\'avait pas toujours été méchante.',
      'Qu\'autrefois, les soirs d\'été, elle chantait. Il perdait un peu la tête, sur la fin… je crois.'], qui: 'ancien' }
  ],
  paysanne: [
    { dire: ['Les poules ne pondent plus depuis que la lanterne vacille. Et le lait tourne.',
      'On dit que la brume est venue jusqu\'au vieux moulin, cette nuit. Fais attention sur la route, petit.'], qui: 'paysanne' }
  ],
  forgeron: [
    { si: 'acte2_fini', alors: [
      { dire: 'Le charbon repasse par les marais ! La forge ronfle de nouveau. Tiens, regarde-moi ça.', qui: 'forgeron' },
      ...boutique('forgeron', [['epee_acier', 160], ['cotte', 120], ['masse_fer', 90]], 'Prends-en soin. Une lame, ça s\'aime.'),
      { stop: true }
    ] },
    { dire: ['La forge est fermée : le charbon n\'arrive plus, les charrettes ne passent plus par les marais.',
      'Reviens me voir plus tard. Je te trouverai une lame digne d\'un veilleur.'], qui: 'forgeron' }
  ],
  // deux voyageurs qui rappellent quelqu'un (clins d'œil discrets à d'autres RPG)
  nuage: [
    { si: 'nuage_vu',
      alors: [{ dire: ['Quoi ? Non, je n\'ai jamais été soldat. Enfin… je crois pas.', 'Bref. Elle sera grande. Très grande.'], qui: 'nuage' }],
      sinon: [
        { dire: ['Bertin m\'a dit non. Encore.',
          'Je veux l\'épée la plus grande du monde. Si grande qu\'on la porte dans le dos, et qu\'elle fasse peur rien qu\'à la regarder.',
          'Il dit qu\'aucun bras ne pourrait la soulever. Il ne connaît pas mes bras.'], qui: 'nuage' },
        { drapeau: 'nuage_vu' }
      ] }
  ],
  garcon_vert: [
    { dire: 'Hyaa !', qui: 'garcon_vert' },
    { dire: 'Il tranche une touffe d\'herbe d\'un grand revers, fouille dedans, puis repart, l\'air déçu.' }
  ],
  garde: [
    { si: 'garde_vu',
      alors: [{ dire: 'Depuis, je garde la route. Ça ne demande pas beaucoup de genou.', qui: 'garde' }],
      sinon: [
        { dire: ['Halte ! … Ah, c\'est toi, l\'apprenti d\'Ysolde. Tu montes à l\'abbaye ?',
          'Moi aussi, j\'étais veilleur, comme toi. Et puis j\'ai pris une flèche dans le genou.'], qui: 'garde' },
        { drapeau: 'garde_vu' }
      ] }
  ],
  panneau_marais: [
    { si: 'mission_marais',
      alors: [{ dire: ['Au sud : la route des marais, puis Port-Gris.', 'Sous l\'écriteau, quelqu\'un a gratté le mot « FERMÉE ».'] }],
      sinon: [{ dire: ['Au sud : la route des marais.', 'Fermée tant que la brume est si épaisse. — Les Veilleurs'] }] }
  ],
  marais_ferme: [
    { dire: 'Une barrière de bois ferme la route des marais. Un écriteau : « FERMÉE. Ordre des Veilleurs. »' },
    { si: 'roi_vaincu', alors: [{ dire: 'Le Prieur peut faire lever la barrière. Allons d\'abord à l\'abbaye !', qui: 'eloi' }] }
  ],
  forge_fermee: [{ dire: 'La porte de la forge est fermée. Dehors, Bertin ronchonne contre le charbon.' }],
  pecheur: [
    { dire: ['Ça ne mord plus. Même les poissons ont peur de la brume.',
      'Mais hier soir, au bord de l\'étang, j\'ai vu une fille. Toute pâle. Elle regardait l\'eau comme si elle y cherchait quelqu\'un.',
      'Et pouf ! Plus personne.'], qui: 'pecheur' }
  ],
  aubergiste: [
    { dire: ['Bienvenue à l\'Auberge du Lys ! La soupe est chaude, les lits sont durs et les nouvelles sont mauvaises.',
      'Plus personne ne voyage. Sauf ce moine, là-bas, qui ne boit rien et ne dit pas grand-chose.'], qui: 'aubergiste' }
  ],
  voyageur: [
    { dire: ['Je descends de Saint-Cendre. Le Prieur Vaast prie nuit et jour pour la Grande Lanterne.',
      'Un homme admirable. Il n\'a pas changé depuis mon entrée au monastère, il y a quarante ans. Pas une ride.',
      'La sainteté conserve, dit-on.'], qui: 'moine' }
  ],

  // ---------- la route de l'abbaye ----------
  route_entree: [
    { si: 'route_vue', sinon: [
      { drapeau: 'route_vue' },
      { dire: ['La brume s\'épaissit dès les premiers arbres. Elle colle à la peau, froide comme un souvenir.',
        'Des lueurs bougent entre les troncs. Mieux vaut ne pas les laisser approcher… ou les surprendre par derrière.'] }
    ] }
  ],
  isee_rencontre: [
    { drapeau: 'isee_vue' },
    { pnj: 'isee', montrer: true }, { attendre: .7 },
    { dire: ['Tu portes la lumière…', 'Sais-tu ce qu\'elle mange ?'], qui: 'isee' },
    { choix: '…', options: ['Qui es-tu ?', 'Ce qu\'elle mange ?'], suites: [
      [{ dire: 'Quelqu\'un qui se souvient. Va. On t\'attend, là-haut.', qui: 'isee' }],
      [{ dire: 'Tu le sauras. Tout le monde finit par le savoir.', qui: 'isee' }]
    ] },
    { pnj: 'isee', cacher: true },
    { dire: 'La jeune fille recule dans la brume… et la brume se referme sur elle.' }
  ],
  isee_route: [{ dire: '…', qui: 'isee' }],
  // ---------- l'abbaye : le Prieur Vaast et Eloi ----------
  abbaye_entree: [
    { si: 'acte4_fini', alors: [
      { si: 'abbaye_final_vu', sinon: [
        { drapeau: 'abbaye_final_vu' }, { sauver: 'auto' },
        { dire: ['La grande salle de Saint-Cendre est vide : plus un moine, plus un Chevalier. Seule la Grande Lanterne brûle, plus blanche que jamais.',
          'Derrière elle, la tapisserie a glissé : une porte de fer, entrouverte sur un escalier qui descend.'] },
        { dire: 'Les cachots. C\'est là qu\'on met ceux qui disent la vérité au Prieur.', qui: 'maud' }
      ] },
      { stop: true }
    ] },
    { si: 'vaast_vu', sinon: [
      { attendre: .5 },
      { dire: 'Sous la voûte, la Grande Lanterne brûle d\'une lumière pâle. Un vieil homme en robe blanche se retourne.' },
      { dire: ['Ah… Mère Ysolde t\'envoie. Approche, enfant. N\'aie pas peur de la lumière.',
        'Tu la vois, la Grande Lanterne ? Elle faiblit. Un peu plus chaque nuit.',
        'Autrefois, quatre flammes la nourrissaient. La brume les a dispersées dans quatre sanctuaires de la vallée.',
        'Rapporte-les-moi, et Morne-Val sera sauve.',
        'La première, la Flamme rouge, dort dans la Crypte des racines, au cœur du Bois Murmurant, à l\'est de Clairfond.'], qui: 'vaast' },
      { choix: 'Tu rapporteras les flammes ?', options: ['Je les rapporterai.', 'Pourquoi la brume les a-t-elle prises ?'], suites: [
        [{ dire: 'Bien. Très bien.', qui: 'vaast' }],
        [{ dire: ['La brume prend tout ce qui brille, mon enfant. C\'est sa nature.', '… Du moins, c\'est ce qu\'on enseigne ici.'], qui: 'vaast' }]
      ] },
      { dire: ['Prends cette lanterne de veilleur. Elle est éteinte… mais elle reconnaîtra la flamme.'], qui: 'vaast' },
      { donner: 'lanterne_eteinte', n: 1 },
      { dire: 'Et tu ne partiras pas seul. Eloi !', qui: 'vaast' },
      { pnj: 'eloi', aller: [7, 4] },
      { dire: ['Oui, Père ! Je suis prêt !', '… Enfin, je crois.'], qui: 'eloi' },
      { dire: ['Eloi est jeune, mais sa prière est sincère. Il soignera vos blessures.', 'Et Eloi… tu m\'écriras. Souvent. Je veux tout savoir.'], qui: 'vaast' },
      { pnj: 'eloi', cacher: true }, { rejoindre: 'eloi' }, { drapeau: 'eloi_rejoint' },
      { dire: 'Eloi rejoint l\'équipe !' },
      { drapeau: 'vaast_vu' }, { drapeau: 'mission_flammes' }, { chapitre: 'Acte 1' }, { sauver: 'auto' }
    ] }
  ],
  vaast: [
    { si: 'acte4_fini', alors: [{ dire: 'Quatre flammes… Je les entends toutes. Donne-les-moi, mon enfant. Donne-les-moi.', qui: 'vaast' }, { dire: '(La suite — le final à l\'abbaye — arrive bientôt.)' }, { stop: true }] },
    { si: 'mission_cimetiere', alors: [{ dire: ['Le Cimetière des cloches s\'ouvre à l\'est de la route de la forêt. Le Clocher englouti est derrière l\'église.', 'Dépêche-toi. Ysolde est fatiguée, et je suis… impatient.'], qui: 'vaast' }, { stop: true }] },
    { si: 'lettre_lue', alors: [{ evenement: 'vaast_acte4' }, { stop: true }] },
    { si: 'acte3_fini', alors: [{ dire: ['Mes Chevaliers ne sont pas redescendus de la montagne.', 'Tu n\'aurais rien vu, par hasard ?'], qui: 'vaast' }, { dire: '…', qui: 'eloi' }, { stop: true }] },
    { si: 'mission_roches', alors: [{ dire: ['Les Mines de sel sont au-dessus du village des Hautes-Roches, par la route des cimes, à l\'ouest de Clairfond.', 'Mes Chevaliers veillent sur vous.'], qui: 'vaast' }, { stop: true }] },
    { si: 'isee_conseil', alors: [{ evenement: 'vaast_acte3' }, { stop: true }] },
    { si: 'dame_vaincue', alors: [{ dire: 'La Flamme bleue… Approche, mon enfant.', qui: 'vaast' },
      { dire: 'Eloi te retient par la manche.' }, { dire: 'Attends. Isée voulait nous montrer quelque chose, au Hameau caché, au sud du marais.', qui: 'eloi' }, { stop: true }] },
    { si: 'mission_marais', alors: [{ dire: ['Le Moulin noyé est au cœur du Marais des cloches, à l\'est de Port-Gris.', 'Garde bien les flammes. Elles sont… précieuses.'], qui: 'vaast' }, { stop: true }] },
    { si: 'roi_vaincu',
      alors: [{ evenement: 'vaast_acte2' }],
      sinon: [{ dire: ['La Crypte des racines est à l\'est de Clairfond, au cœur du Bois Murmurant.', 'Ne t\'attarde pas dans la brume. Elle ment.'], qui: 'vaast' }] }
  ],
  vaast_acte2: [
    { dire: ['La Flamme rouge… Je la sens d\'ici. Elle bat fort, n\'est-ce pas ?',
      'Non, garde-la dans ta lanterne. Elle y est plus à l\'abri que derrière mes murs. Quand les quatre seront réunies, je saurai les accueillir.'], qui: 'vaast' },
    { dire: 'Père… le Roi des aulnes a parlé. Il a dit « encore ». Comme si…', qui: 'eloi' },
    { dire: ['La brume ment, Eloi. Elle prend la voix de ceux qu\'elle a avalés. Ne l\'écoute pas.',
      'La deuxième flamme, la Flamme bleue, dort au Moulin noyé, au cœur du Marais des cloches.',
      'La route des marais part du sud de Clairfond. Je fais lever la barrière dès ce soir.',
      'À Port-Gris, trouve un guide. Personne ne traverse le marais sans quelqu\'un qui connaît les sentiers.'], qui: 'vaast' },
    { dire: '« La brume ment. » C\'est pratique, comme réponse.', qui: 'verene' },
    { drapeau: 'mission_marais' }, { chapitre: 'Acte 2' }, { sauver: 'auto' },
    { dire: '(Acte 2 : la Flamme bleue. La route des marais est ouverte, au sud de Clairfond.)' }
  ],
  eloi_abbaye: [{ dire: 'Le Prieur m\'a élevé ici. Je n\'ai jamais dépassé le bas de la route…', qui: 'eloi' }],
  grande_lanterne: [{ dire: ['La Grande Lanterne. Sa flamme est blanche, presque froide.', 'De près, on croit entendre un murmure, comme quatre voix très lointaines.'] }],

  // ---------- acte 1 : le Bois Murmurant et Vérène ----------
  bois_ferme: [{ dire: 'Le Bois Murmurant… Mère Ysolde t\'a toujours interdit d\'y aller. Pas sans une bonne raison, en tout cas.' }],
  bois_entree: [
    { si: 'bois_vu', sinon: [
      { drapeau: 'bois_vu' },
      { dire: 'Les arbres chuchotent quand le vent passe. On dirait des noms.' },
      { dire: 'Le Prieur dit que la brume est le mal… mais elle chante, ici. Vous l\'entendez ?', qui: 'eloi' }
    ] }
  ],
  verene_scene: [
    { drapeau: 'verene_vue' },
    { pnj: 'verene', montrer: true }, { pnj: 'loup_a', montrer: true }, { pnj: 'loup_b', montrer: true }, { attendre: .5 },
    { dire: ['Ne restez pas plantés là ! Ces bêtes n\'ont pas lu mes traités !', 'Battez-vous avec moi, je m\'occupe du feu !'], qui: 'verene' },
    { rejoindre: 'verene' }, { pnj: 'verene', cacher: true },
    { combat: ['loup', 'corbeau'], fuite: false },
    { pnj: 'loup_a', cacher: true }, { pnj: 'loup_b', cacher: true },
    { dire: ['Merci. Vérène, savante. Je vous serrerais bien la main, mais je tiens mon bâton.',
      'La brume n\'est pas un poison, vous savez. Elle est vivante. Personne ne me croit, à Port-Gris.'], qui: 'verene' },
    { dire: 'Le Prieur dit que la brume est le mal.', qui: 'eloi' },
    { dire: ['Le Prieur dit beaucoup de choses.', 'Vous allez à la Crypte des racines ? Je viens. Il paraît qu\'il y a des fresques. Et j\'ai envie de comprendre.'], qui: 'verene' },
    { dire: 'Vérène rejoint l\'équipe !' },
    { drapeau: 'verene_rejoint' }, { sauver: 'auto' }
  ],
  verene_bois: [{ dire: '…', qui: 'verene' }],
  lanterne_oubliee_bois: [
    { si: 'oubliee:bois',
      alors: [{ dire: 'La vieille lanterne brûle doucement entre les arbres.' }],
      sinon: [
        { dire: 'Une lanterne oubliée, à moitié avalée par le lierre.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:bois' },
          { dire: ['La brume s\'illumine. Un souvenir monte :',
            'une femme de brume berce un enfant de chair, au bord d\'un village. Les deux rient. Personne n\'a peur.',
            'Puis la vision se défait comme une buée sur une vitre.'] },
          // on peut rallumer cette lanterne avant d'avoir rencontré Vérène : Eloi parle à sa place
          { si: { equipe: 'verene' }, alors: [{ dire: 'Vous avez vu ? Elles vivaient AVEC eux !', qui: 'verene' }],
            sinon: [{ dire: ['Une femme de brume… et un enfant.', 'Ils n\'avaient pas peur l\'un de l\'autre.'], qui: 'eloi' }] }
        ], []] }
      ] }
  ],

  // l'entrée de la crypte attend Vérène (ses répliques dans la crypte supposent qu'elle est là)
  crypte_fermee: [
    { dire: 'Un escalier s\'enfonce sous les racines.' },
    { dire: ['Attendez… Vous entendez ? Quelqu\'un crie, vers le sud du bois !', 'La crypte attendra.'], qui: 'eloi' }
  ],

  // ---------- la Crypte des racines ----------
  crypte_arrivee: [
    { si: 'crypte_vue', sinon: [
      { drapeau: 'crypte_vue' },
      { dire: 'Des racines descendent du plafond comme des doigts. L\'air sent la terre et le lys.' },
      { dire: 'Une grille au fond… Il y a sûrement un mécanisme. Les anciens aimaient les mécanismes.', qui: 'verene' }
    ] }
  ],
  tresor_meche: [
    { si: 'coffre:tresor',
      alors: [{ dire: 'Le coffre est vide.' }],
      sinon: [
        { drapeau: 'coffre:tresor' }, { son: 'coffre' },
        { dire: ['Au fond du coffre, une vieille mèche de veilleur, encore imbibée d\'huile de lys.',
          'Tu l\'enfiles dans la lanterne du Prieur…', '… et une petite flamme pâle s\'allume toute seule !'] },
        { prendre: 'lanterne_eteinte' }, { donner: 'lanterne_veilleur' }, { drapeau: 'outil:lanterne' }, { son: 'lanterne' },
        { dire: 'Tu as la Lanterne du veilleur ! Face à une nappe de brume, appuie sur B pour la dissiper.' },
        { dire: 'Elle n\'éclaire pas comme une lanterne ordinaire. On dirait… qu\'elle écoute.', qui: 'verene' }
      ] }
  ],
  coeur_arrivee: [
    { si: 'roi_vaincu', sinon: [{ si: 'coeur_vu', sinon: [
      { drapeau: 'coeur_vu' },
      { dire: 'Au cœur de la crypte, une silhouette immense attend, couronnée de branches.' }
    ] }] }
  ],
  roi_parle: [{ dire: 'Approche, porteur de lumière. Je t\'attends depuis trois cents ans.', qui: 'roi' }],
  roi_combat: [
    { dire: ['Encore des porteurs de lumière…', 'Vous venez pour la flamme. Vous venez toujours pour la flamme.'], qui: 'roi' },
    { dire: 'Il… parle ?', qui: 'verene' },
    { dire: 'Que la Lumière nous garde !', qui: 'eloi' },
    { combat: ['roi_aulnes'], boss: true },
    { drapeau: 'roi_vaincu' },
    { dire: 'Encore… tu nous enfermes… encore…', qui: 'roi' },
    { pnj: 'roi', cacher: true },
    { dire: ['Le Roi des aulnes s\'effondre en un tas de racines.', 'Au milieu, une petite flamme rouge bat comme un cœur.'] },
    { son: 'lanterne' }, { donner: 'flamme_rouge' }, { drapeau: 'flamme_rouge' },
    { dire: 'La Flamme rouge se loge dans la lanterne. Elle tremble, puis se calme.' },
    { dire: '« Encore », il a dit. Comme si on l\'avait déjà fait.', qui: 'verene' },
    { sauver: 'auto' }
  ],
  fresque_racines: [
    { dire: 'Une fresque couvre le mur, à demi cachée par les racines.' },
    { si: 'verene_rejoint', alors: [
      { dire: ['Regardez… des silhouettes de brume, une lanterne à la main.',
        'Elles ne fuient pas la lumière. Elles la portent.'], qui: 'verene' },
      { dire: 'Ce ne sont que des images.', qui: 'eloi' },
      { dire: 'Les images, c\'est ce qui reste quand on a fait taire les gens.', qui: 'verene' },
      { si: 'roi_vaincu', alors: [{ evenement: 'fin_acte1' }] }
    ] }
  ],
  fin_acte1: [
    { si: 'acte1_fini', sinon: [
      { drapeau: 'acte1_fini' }, { chapitre: 'Acte 1 — la Flamme rouge' },
      { teleporter: 'bois_murmurant', x: 26, y: 4, dir: 'bas' },
      { pnj: 'verene', montrer: true }, { attendre: .3 }, { pnj: 'verene', cacher: true },
      { dire: 'Dehors, la brume s\'est écartée autour de la ruine. Une silhouette pâle attend sur le chemin.' },
      { dire: ['Une flamme de moins dans la brume.', 'Elle pleurait, tu sais. Tu l\'as entendue ?'], qui: 'isee' },
      { dire: 'Quand on lève les yeux, la jeune fille n\'est déjà plus là.' },
      { dire: 'Il faut prévenir le Prieur. Il saura quoi faire de cette flamme.', qui: 'eloi' },
      { dire: '(Fin de l\'acte 1. Retourne à l\'abbaye de Saint-Cendre, au nord de Clairfond.)' },
      { sauver: 'auto' }
    ] }
  ],
  // ---------- acte 2 : la route des marais ----------
  marais_entree: [
    { si: 'route_marais_vue', sinon: [
      { drapeau: 'route_marais_vue' },
      { dire: 'La route s\'enfonce dans les roseaux. L\'eau est partout, immobile, couleur de thé froid.' },
      { dire: 'J\'ai grandi par ici. La vase garde tout : les bottes, les pièces, les secrets.', qui: 'verene' }
    ] }
  ],
  marchand: [
    { dire: ['Bienvenue, bienvenue ! On ne croise pas grand monde, par ici. Juste des sangsues. Elles n\'achètent rien.',
      'J\'ai de quoi tenir jusqu\'à Port-Gris.'], qui: 'marchand' },
    ...boutique('marchand', [['herbe', 14], ['fiole', 28], ['antidote', 10]], 'Merci de votre visite !'),
    { dire: 'Merci de votre visite !', qui: 'marchand' }
  ],
  lanterne_oubliee_marais: [
    { si: 'oubliee:marais_route',
      alors: [{ dire: 'La vieille lanterne brûle au-dessus de l\'eau. Les grenouilles se sont tues pour la regarder.' }],
      sinon: [
        { dire: 'Une lanterne oubliée, penchée au bord de l\'eau. Des escargots ont fait leur maison dedans.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:marais_route' },
          { dire: ['La flamme prend. Sur l\'eau, un souvenir se dessine :',
            'un moulin qui tourne au clair de lune. Des silhouettes de brume y portent des sacs de grain, et les déposent devant les portes des maisons endormies.',
            'Au matin, les villageois trouvent la farine et remercient le ciel.'] },
          { dire: 'Ils les nourrissaient. Les gens de la brume nourrissaient les villages.', qui: 'verene' }
        ], []] }
      ] }
  ],

  // ---------- Port-Gris ----------
  port_entree: [
    { si: 'port_vu', sinon: [
      { drapeau: 'port_vu' }, { sauver: 'auto' },
      { dire: 'Port-Gris : des maisons serrées sur une butte, un quai de planches, des barques retournées. Et partout, l\'odeur du poisson et de la vase.' },
      { dire: ['Mon village. Ici, on m\'appelle « la folle à la craie ».', 'Pour le guide, allez voir à la Cloche fêlée, la taverne. Ceux qui connaissent les sentiers y boivent leurs dettes.'], qui: 'verene' }
    ] }
  ],
  lanterne_port: [
    { dire: 'La lanterne de Port-Gris. On a accroché des coquillages tout autour, pour qu\'elle se sente moins seule.' },
    { evenement: 'lanterne' }
  ],
  statue_port: [
    { dire: ['« AUBRIN LE PORTE-FLAMME ». La même statue qu\'à Clairfond, mais couverte d\'algues séchées.',
      'Quelqu\'un a noué un ruban bleu autour de sa lanterne. Dessous, gravé petit : « RENDS-LES-NOUS ».'] },
    { dire: 'Rends… quoi ?', qui: 'eloi' }
  ],
  maitre_port: [
    { si: 'acte2_fini',
      alors: [{ dire: 'Les cloches se sont tues, cette nuit. Toutes. C\'est la première fois en quarante ans que je dors d\'un trait.', qui: 'maitre_port' }],
      sinon: [{ dire: ['Odon, maître du port. Du port qui reste, en tout cas.',
        'La nuit, les cloches du marais sonnent toutes seules. Il y en a des dizaines, englouties là-bas, depuis le temps des noces.',
        'Le moulin de la Bief tournait encore sans meunier il y a dix ans. Maintenant il est noyé. Et quelqu\'un y chante.'], qui: 'maitre_port' }] }
  ],
  pecheuse: [
    { dire: ['Annick, pêcheuse. Enfin, pêcheuse… je remonte surtout des bottes.',
      'Tu vois l\'îlot, là-bas ? Il y a un coffre dessus depuis toujours. Personne n\'a jamais pu l\'atteindre : trop de vase, trop de sangsues.',
      'Il faudrait voler, ou alors s\'accrocher à ce vieux pieu.'], qui: 'pecheuse' }
  ],
  dresseur: [
    { si: 'dresseur_vu',
      alors: [{ dire: ['Mon rêve ? Être le meilleur dresseur de feux follets de toute la vallée !', 'Mamie dit que c\'est pas un vrai métier.'], qui: 'dresseur' }],
      sinon: [
        { dire: ['Regarde ! Dans mon bocal ! J\'en ai attrapé un !', 'Un feu follet. Il s\'appelle Pompon. Je vais tous les attraper, tu verras. Tous !'], qui: 'dresseur' },
        { dire: 'Il est… triste, ton Pompon. Il tourne en rond.', qui: 'verene' },
        { dire: ['Mais non, il est content ! Il fait des tours ! …', '… Bon. Peut-être que je le relâcherai ce soir.'], qui: 'dresseur' },
        { drapeau: 'dresseur_vu' }
      ] }
  ],
  conteuse: [
    { dire: ['Assieds-toi, petit. Mamie Rose connaît toutes les comptines du marais.',
      '« Quatre veilleurs de brume, au bord du val,',
      '« Un sous la terre, un sous le moulin, un sous le sel, un sous les cloches.',
      '« Tant qu\'ils veillent, dors, mon enfant ; la brume te borde… »',
      'C\'est ma grand-mère qui la chantait. Bizarre, hein ? Comme si la brume était gentille.'], qui: 'conteuse' },
    { dire: 'Un sous la terre… et un sous le moulin.', qui: 'verene' }
  ],
  gaspard_port: [
    { si: 'gaspard_port_vu', sinon: [
      { dire: ['Ha ! Je vous l\'avais dit, Gaspard est partout ! Biscotte a fait la route sous la pluie, il boude.',
        'Et la boutique est ouverte ! Pour de vrai, cette fois.'], qui: 'gaspard' },
      { drapeau: 'gaspard_port_vu' }
    ] },
    ...boutique('gaspard', [['herbe', 12], ['fiole', 25], ['antidote', 9], ['plume', 80], ['bottes', 70]], 'Excellent choix ! Biscotte approuve. Enfin, je crois.')
  ],
  aubergiste_port: [
    { dire: ['Paulin, patron de la Cloche fêlée. On l\'appelle comme ça parce que la cloche de la porte est fêlée. Pas plus compliqué.',
      'Un guide pour le marais ? Personne n\'y va plus. À part elle, là-bas, au fond. Mais elle ne fait rien pour rien.'], qui: 'aubergiste_port' }
  ],
  maud_taverne: [
    { dire: ['Maud. Contrebandière, quand il y a quelque chose à passer. Guide, quand il y a quelqu\'un à perdre.',
      'Vous voulez aller au Moulin noyé ? Personne ne va au Moulin noyé.'], qui: 'maud' },
    { choix: 'Que lui répondre ?', options: ['Nous y allons quand même.', 'Le Prieur nous envoie.'], suites: [
      [{ dire: 'J\'aime bien les gens têtus. Ils paient en retard, mais ils paient.', qui: 'maud' }],
      [{ dire: 'Le Prieur. Évidemment. Le Prieur n\'a jamais mis les pieds dans la vase, lui.', qui: 'maud' }]
    ] },
    { dire: 'Maud, attends… Tu connais les sentiers de la brume ? Les vrais ?', qui: 'verene' },
    { dire: ['Vérène la folle à la craie. Toujours à parler à la brume ?',
      '… Mon petit frère, Tiennot, s\'est perdu dedans. Il y a sept ans. Il courait derrière un feu follet.',
      'Depuis, j\'y vais. Tous les soirs. Je connais chaque pieu, chaque trou d\'eau. Je ne l\'ai jamais retrouvé.'], qui: 'maud' },
    { dire: 'On cherche les flammes de la Grande Lanterne. Si la brume recule, peut-être que…', qui: 'eloi' },
    { dire: ['Peut-être. C\'est un mot que j\'aime bien.', 'D\'accord. Je vous guide. Vous payez la soupe, et vous ne touchez pas à mon arc.'], qui: 'maud' },
    { pnj: 'maud', cacher: true }, { rejoindre: 'maud' }, { drapeau: 'maud_rejoint' },
    { dire: 'Maud rejoint l\'équipe ! L\'équipe est au complet.' },
    { dire: 'Le marais, c\'est à l\'est du village, par le quai. Suivez-moi et marchez où je marche.', qui: 'maud' },
    { sauver: 'auto' }
  ],
  sans_guide: [
    { dire: 'Le quai s\'arrête sur l\'eau noire. Au-delà, la brume avale les pieux un par un.' },
    { dire: 'Sans guide, on ne ressortira jamais de là. Allons voir à la taverne.', qui: 'verene' }
  ],

  // ---------- le Marais des cloches ----------
  cloches_entree: [
    { si: 'cloches_vu', sinon: [
      { drapeau: 'cloches_vu' },
      { dire: 'Une cloche dépasse de l\'eau, verte de mousse. Puis une autre. Puis dix. Le vent passe dessus et elles bourdonnent toutes ensemble.' },
      { dire: ['Le Marais des cloches. Le moulin est au nord-est, au bout du chemin.', 'Restez sur la vase. L\'eau, ici, a des dents.'], qui: 'maud' }
    ] }
  ],
  isee_cloches: [
    { drapeau: 'isee_cloches' },
    { pnj: 'isee', montrer: true }, { attendre: .6 },
    { dire: ['Avant, elles sonnaient pour les noces. Les gens de la brume et ceux de la terre se mariaient ici, sur l\'eau.',
      'Maintenant, elles sonnent pour rien. Pour personne.'], qui: 'isee' },
    { dire: 'Qui es-tu, toi ? Je ne t\'ai jamais vue au village.', qui: 'maud' },
    { dire: 'Toi, je t\'ai vue. Tous les soirs. Tu appelles un nom dans la brume.', qui: 'isee' },
    { pnj: 'isee', cacher: true },
    { dire: 'La brume se referme. Maud reste immobile un long moment.' },
    { dire: '… Avançons.', qui: 'maud' }
  ],
  lanterne_oubliee_cloches: [
    { si: 'oubliee:cloches',
      alors: [{ dire: 'La lanterne brûle au milieu des roseaux. Les cloches les plus proches se sont tues.' }],
      sinon: [
        { dire: 'Une lanterne oubliée, à moitié enfoncée dans la vase.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:cloches' },
          { dire: ['La mèche s\'allume, et le marais tout entier se met à chanter.',
            'Une grande dame de brume se tient près de la roue du moulin. Elle fredonne, et tous les enfants du village dorment à poings fermés.',
            'La vision se défait. Il reste un air de berceuse, très loin.'] },
          { dire: 'Je la connais, cette berceuse. Ma mère me la chantait.', qui: 'maud' }
        ], []] }
      ] }
  ],
  crapaud_roi: [
    { dire: ['Un gros crapaud porte une petite couronne d\'or. Il te fixe avec un immense espoir.', 'Il avance les lèvres.'] },
    { choix: '…', options: ['L\'embrasser', 'Surtout pas'], suites: [
      [{ dire: 'Tu te penches… Le crapaud ferme les yeux… et se fait engloutir par une bulle de vase. Il ressort, dignement, un peu plus loin.' },
        { dire: 'Je n\'ai rien vu. Personne n\'a rien vu.', qui: 'maud' }],
      [{ dire: 'Croa. (Il a l\'air déçu, mais habitué.)', qui: 'crapaud_roi' }]
    ] }
  ],

  // ---------- le Moulin noyé ----------
  moulin_arrivee: [
    { si: 'moulin_vu', sinon: [
      { drapeau: 'moulin_vu' },
      { dire: 'L\'eau a envahi le moulin jusqu\'aux genoux des murs. Quelque part, une grande roue tourne lentement, sans bruit.' },
      { dire: 'Écoutez… Quelqu\'un chante.', qui: 'eloi' },
      { dire: 'Personne ne chante. C\'est la roue. … C\'est la roue, d\'accord ?', qui: 'maud' }
    ] }
  ],
  tresor_grappin: [
    { si: 'coffre:grappin',
      alors: [{ dire: 'Le coffre est vide.' }],
      sinon: [
        { drapeau: 'coffre:grappin' }, { son: 'coffre' },
        { dire: ['Dans le coffre, un crochet de fer à trois dents, au bout d\'une longue corde enroulée.', 'Le meunier s\'en servait pour attraper les sacs sur les barques.'] },
        { donner: 'grappin' }, { drapeau: 'outil:grappin' },
        { dire: 'Tu as le Grappin ! Face à l\'eau, appuie sur B : il file jusqu\'au pieu d\'en face et tire toute l\'équipe sur l\'autre rive.' },
        { dire: ['Un grappin ! J\'ai toujours voulu un grappin.', 'Les pieux cerclés de fer, dans le moulin : c\'est pour ça qu\'ils sont là.'], qui: 'maud' }
      ] }
  ],
  moulin_coeur_arrivee: [
    { si: 'dame_vaincue', sinon: [{ si: 'moulin_coeur_vu', sinon: [
      { drapeau: 'moulin_coeur_vu' },
      { dire: 'Au cœur du moulin, deux roues tournent à l\'envers. Entre elles, une grande dame pâle peigne ses cheveux mouillés.' }
    ] }] }
  ],
  dame_parle: [{ dire: 'Chut… Les enfants dorment. Ils dorment depuis si longtemps.', qui: 'dame' }],
  dame_combat: [
    { dire: ['Encore une lumière… Vous allez réveiller les enfants.', 'On m\'a pris ma voix, une fois. On m\'a enfermée dans le bruit de la roue. Vous ne me prendrez pas le reste.'], qui: 'dame' },
    { dire: 'Elle… elle a peur de nous ?', qui: 'eloi' },
    { dire: 'Attention ! Quand l\'eau monte autour d\'elle, mettez-vous en garde !', qui: 'maud' },
    { combat: ['dame_moulin'], boss: true },
    { drapeau: 'dame_vaincue' },
    { dire: 'Ma berceuse… vous l\'emportez aussi…', qui: 'dame' },
    { pnj: 'dame', cacher: true },
    { dire: ['La Dame du moulin s\'effondre en une flaque d\'eau claire. Les deux roues s\'arrêtent.', 'Au milieu de la flaque, une petite flamme bleue tremble comme un reflet.'] },
    { son: 'lanterne' }, { donner: 'flamme_bleue' }, { drapeau: 'flamme_bleue' },
    { dire: 'La Flamme bleue rejoint la rouge dans la lanterne. Elles se tournent autour, comme deux poissons dans un bocal.' },
    { dire: 'Elle n\'attaquait pas. Elle protégeait quelque chose. Comme le Roi.', qui: 'maud' },
    { sauver: 'auto' }
  ],
  fresque_moulin: [
    { dire: 'Une fresque couvre le mur du fond, lavée par l\'eau, mais encore lisible.' },
    { dire: ['Quatre grandes silhouettes de brume, aux quatre coins de la vallée. Une sous les racines, une sous un moulin…',
      'Et au-dessus des villages, la brume ne forme pas un mur. Elle forme un toit. Un abri.'], qui: 'verene' },
    { dire: 'La comptine de Mamie Rose. « Quatre veilleurs de brume… »', qui: 'maud' },
    { dire: ['Ce ne sont pas des monstres. Ce sont des gardiens.', 'Et nous… nous leur prenons leurs flammes.'], qui: 'verene' },
    { dire: 'Le Prieur dit que la brume ment.', qui: 'eloi' },
    { dire: 'Une fresque ne ment pas, Eloi. Elle n\'a pas de voix pour ça.', qui: 'verene' },
    { si: 'dame_vaincue', alors: [{ evenement: 'fin_acte2' }] }
  ],
  fin_acte2: [
    { si: 'acte2_fini', sinon: [
      { drapeau: 'acte2_fini' }, { chapitre: 'Acte 2 — la Flamme bleue' },
      { teleporter: 'marais_cloches', x: 23, y: 6, dir: 'bas' },
      { dire: 'Dehors, les cloches du marais se sont tues. Toutes à la fois. Le silence est si grand qu\'on entend la brume glisser sur l\'eau.' },
      { dire: ['Deux flammes. Plus que deux.', 'Je ne sais pas si je dois être fière ou avoir honte.'], qui: 'verene' },
      { dire: 'On continue. Si la réponse est quelque part, c\'est au bout. Et Tiennot aussi, peut-être.', qui: 'maud' },
      { sauver: 'auto' },
      { evenement: 'isee_blessee' }
    ] }
  ],

  // ---------- rebondissement 2 : Isée attaquée, puis le Hameau caché ----------
  // aussi relancé par un déclencheur devant le moulin, si on a repris la partie à la sauvegarde faite juste avant
  isee_blessee: [
    { si: 'isee_avouee', alors: [{ stop: true }] },
    { pnj: 'isee_blessee', montrer: true }, { pnj: 'assaillant_a', montrer: true }, { pnj: 'assaillant_b', montrer: true }, { pnj: 'assaillant_c', montrer: true },
    { attendre: .6 },
    { dire: 'Un cri, sur le chemin. Isée recule, cernée par des créatures de la brume. Elles ne l\'attaquent pas comme des bêtes : on dirait qu\'elles l\'appellent.' },
    { dire: 'Elles vont la mettre en pièces ! Vite !', qui: 'maud' },
    { combat: ['lavandiere', 'feu_bleu', 'phalene'], boss: true },
    { pnj: 'assaillant_a', cacher: true }, { pnj: 'assaillant_b', cacher: true }, { pnj: 'assaillant_c', cacher: true },
    { dire: ['Les créatures se dispersent. Isée vacille, touchée à l\'épaule…',
      '… et sous vos yeux, son corps se défait en brume. Il ne reste qu\'un nuage pâle, qui tremble au ras de l\'eau.',
      'Puis la brume se rassemble, se serre, et Isée est de nouveau là. Plus pâle qu\'avant.'] },
    { dire: 'Que la Lumière nous garde… Tu… tu es…', qui: 'eloi' },
    { dire: ['Faite de brume. Oui.', 'Je suis une Brumienne. La dernière d\'entre nous qui soit encore éveillée.'], qui: 'isee' },
    { dire: 'Les gens de la brume. Ceux des fresques. Je le savais…', qui: 'verene' },
    { dire: 'Tu as dit que tu me voyais, tous les soirs. Alors tu sais où est Tiennot ?', qui: 'maud' },
    { dire: ['Venez. Je vais vous montrer où dorment les miens.', 'Ce que vous y verrez, le Prieur ne vous l\'a pas dit.'], qui: 'isee' },
    { pnj: 'isee_blessee', cacher: true },
    { drapeau: 'isee_avouee' }, { chapitre: 'Le Hameau caché' },
    { teleporter: 'hameau_cache', x: 9, y: 13, dir: 'haut' },
    { sauver: 'auto' }
  ],
  sentier_brume: [
    { dire: 'Un sentier s\'enfonce dans les roseaux, vers le sud. La brume y est si épaisse qu\'on ne voit plus ses propres pieds.' },
    { dire: 'Pas par là. Même moi, je m\'y perdrais.', qui: 'maud' }
  ],
  hameau_entree: [
    { si: 'hameau_vu', sinon: [
      { drapeau: 'hameau_vu' },
      { dire: ['La brume s\'ouvre sur une clairière. Partout, des silhouettes immobiles : des femmes, des enfants, des vieillards, faits de brume figée.',
        'Ils ne bougent pas. Ils ne respirent pas. On dirait qu\'ils écoutent.'] },
      { dire: 'Ce sont… des statues ?', qui: 'eloi' },
      { dire: 'Non. Ils dorment.', qui: 'isee' }
    ] },
    { si: 'isee_conseil', sinon: [{ dire: '(Isée t\'attend un peu plus haut, sur le chemin : parle-lui avec A. Le sentier du marais, pour repartir, est tout en bas du hameau.)' }] }
  ],
  isee_hameau: [
    { si: 'isee_conseil',
      alors: [{ dire: ['Les miens rêvent. Parfois, quand tu passes, l\'un d\'eux sourit.', 'Va, maintenant. Et souviens-toi : à personne.'], qui: 'isee' }],
      sinon: [
        { dire: ['Voici les Brumiens. Mon peuple. Ils dorment depuis trois cents ans.',
          'Avant, la brume était notre souffle. Elle se levait le matin et revenait le soir. Elle gardait la mémoire de vos morts, et vos villages dormaient dessous comme sous un toit.',
          'Puis nos quatre gardiens ont été pris. Sans eux, mon peuple s\'est endormi, et la brume est devenue folle.'], qui: 'isee' },
        { dire: 'Quatre gardiens… Le Roi des aulnes. La Dame du moulin.', qui: 'verene' },
        { dire: 'Et vous portez leurs flammes.', qui: 'isee' },
        { dire: 'Le Prieur dit que ces flammes appartiennent à la Grande Lanterne.', qui: 'eloi' },
        { dire: ['Le Prieur dit vrai : c\'est là qu\'on les a mises.', 'Je ne te demande pas d\'arrêter, {HEROS}. Rapporte les flammes.',
          'Mais ne les donne à personne avant d\'avoir lu la fin de l\'histoire.'], qui: 'isee' },
        { dire: 'Et la fin de l\'histoire, elle est où ?', qui: 'maud' },
        { dire: 'Sur les murs. Il reste deux fresques.', qui: 'isee' },
        { drapeau: 'isee_conseil' }, { sauver: 'auto' },
        { dire: '(Retourne à l\'abbaye de Saint-Cendre avec la Flamme bleue. Pour sortir du hameau, redescends le chemin jusqu\'au sentier du marais, en bas de l\'écran, puis traverse le marais, Port-Gris et la route des marais jusqu\'à Clairfond.)' }
      ] }
  ],
  statue_tiennot: [
    { si: 'echarpe_trouvee',
      alors: [{ dire: 'La petite statue tend toujours la main vers une lueur qui n\'est plus là.' }],
      sinon: [
        { dire: ['Une statue plus petite que les autres : un garçon qui court, la main tendue vers une lueur.',
          'Autour de son cou, une écharpe verte. De la vraie laine, tricotée bien trop longue.'] },
        { dire: ['… C\'est la mienne. Je la lui avais tricotée. Elle était trop longue, il marchait dessus.', 'Tiennot…'], qui: 'maud' },
        { dire: ['Il ne souffre pas. Il dort, comme les autres.', 'Quand la brume redeviendra douce, elle rendra ce qu\'elle a gardé.'], qui: 'isee' },
        { dire: 'Alors on va la rendre douce. Promis, Tiennot.', qui: 'maud' },
        { donner: 'echarpe' }, { drapeau: 'echarpe_trouvee' },
        { dire: 'Maud dénoue l\'écharpe avec précaution et la serre contre elle.' }
      ] }
  ],
  dormeur: [
    { dire: 'Un jeune homme aux cheveux rouges dort debout, un sabre à la main, au milieu des statues de brume. Lui n\'est pas fait de brume.' },
    { choix: 'Le réveiller ?', options: ['Le secouer', 'Le laisser dormir'], suites: [
      [{ dire: ['Mmh… C\'est… c\'est mon tour ?', '… Non ? Alors réveillez-moi quand ma jauge sera pleine.', 'Zzz…'], qui: 'dormeur' },
        { dire: 'Sa jauge ? Quelle jauge ?', qui: 'eloi' }],
      [{ dire: 'Il sourit dans son sommeil. Ça fait peut-être mille ans qu\'il attend son tour.' },
        { dire: 'Il y en a qui ont de la patience.', qui: 'maud' }]
    ] }
  ],
  lanterne_oubliee_hameau: [
    { si: 'oubliee:hameau',
      alors: [{ dire: 'La lanterne brûle au milieu des dormeurs. Leurs visages de brume ont l\'air apaisés.' }],
      sinon: [
        { dire: 'Une lanterne oubliée, couchée dans l\'herbe, comme lâchée par quelqu\'un qui s\'est endormi.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:hameau' },
          { dire: ['La flamme prend, et le hameau se souvient :',
            'un village de brume et un village de pierre, côte à côte. Le soir, les Brumiens allument les lanternes des humains.',
            'Le matin, les humains laissent du pain sur les seuils de brume.'] },
          { dire: 'Ils… s\'aidaient. Tout simplement.', qui: 'eloi' }
        ], []] }
      ] }
  ],

  // ---------- acte 3 : l'abbaye, puis la route des cimes ----------
  vaast_acte3: [
    { dire: ['La Flamme bleue. Je l\'entends chanter d\'ici.',
      'Garde-la avec la rouge, dans ta lanterne. Plus que deux, et la Grande Lanterne brillera pour trois siècles encore.'], qui: 'vaast' },
    { dire: 'Eloi. Tu ne m\'as pas écrit. Pas une seule lettre.', qui: 'vaast' },
    { dire: 'Pardon, Père. Il… s\'est passé beaucoup de choses.', qui: 'eloi' },
    { dire: ['Bien sûr. Bien sûr.',
      'La troisième flamme, la Flamme d\'or, dort dans les Mines de sel, au-dessus du village des Hautes-Roches.',
      'La route des cimes part de l\'ouest de Clairfond. Je fais lever la barrière.',
      'Et je m\'inquiète pour vous. Mes Chevaliers de cendre vous attendront là-haut. Ils veilleront sur vous… et sur les flammes.'], qui: 'vaast' },
    { dire: 'Des chevaliers. Pour veiller sur nous… ou sur les flammes ?', qui: 'verene' },
    { dire: 'Il ne cligne jamais des yeux, ton Prieur. Tu avais remarqué ?', qui: 'maud' },
    { drapeau: 'mission_roches' }, { chapitre: 'Acte 3' }, { sauver: 'auto' },
    { dire: '(Acte 3 : la Flamme d\'or. La route des cimes est ouverte, à l\'ouest de Clairfond.)' }
  ],
  roches_ferme: [
    { dire: 'Une barrière de bois ferme la route des cimes. Un écriteau : « FERMÉE. Ordre des Veilleurs. »' },
    { si: 'isee_conseil', alors: [{ dire: 'Le Prieur peut la faire lever. Allons d\'abord à l\'abbaye.', qui: 'eloi' }] }
  ],
  panneau_roches: [
    { si: 'mission_roches',
      alors: [{ dire: ['À l\'ouest : la route des cimes, puis le village des Hautes-Roches.', 'Quelqu\'un a ajouté : « Bon courage pour les mollets. »'] }],
      sinon: [{ dire: ['À l\'ouest : la route des cimes.', 'Fermée depuis l\'affaire des mines. — Les Veilleurs'] }] }
  ],
  col_entree: [
    { si: 'col_vu', sinon: [
      { drapeau: 'col_vu' },
      { dire: 'La route grimpe entre les rochers. L\'air devient froid, et il a un goût de sel.' },
      { dire: 'Du sel, à cette hauteur ? Le vent descend des mines, on dirait.', qui: 'verene' }
    ] }
  ],
  berger: [
    { dire: ['Colin, berger. Berger de rien, en ce moment.',
      'Mes yacks ont filé dans la brume. Quand ils reviennent, ils ont de la brume à la place de la laine, et ils ne me reconnaissent plus.',
      'Si vous en croisez, ne leur faites pas trop mal. Il y a Bouboule, Caramel et Pâquerette.'], qui: 'berger' },
    { dire: 'On fera… attention.', qui: 'eloi' }
  ],
  lanterne_oubliee_cimes: [
    { si: 'oubliee:cimes',
      alors: [{ dire: 'La vieille lanterne brille au bord de la falaise. On la voit sûrement depuis Clairfond.' }],
      sinon: [
        { dire: 'Une lanterne oubliée, coincée entre deux rochers, pleine de neige.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:cimes' },
          { dire: ['La flamme prend, et la montagne se souvient :',
            'un géant de sel, immense et doux, porte sur ses épaules des enfants de brume et des enfants de chair, pour leur montrer toute la vallée.'] },
          { dire: 'Le gardien du sel. Il les portait sur ses épaules…', qui: 'verene' }
        ], []] }
      ] }
  ],

  // ---------- le village des Hautes-Roches ----------
  roches_entree: [
    { si: 'roches_vues', sinon: [
      { drapeau: 'roches_vues' }, { sauver: 'auto' },
      { dire: ['Le village des Hautes-Roches s\'accroche à la montagne. Les toits sont blancs de sel, comme s\'il avait neigé dessus.',
        'Devant la bouche de la mine, deux chevaliers en armure grise attendent, immobiles.'] },
      { dire: 'Les Chevaliers du Prieur ! Ils sont venus jusqu\'ici pour nous.', qui: 'eloi' },
      { dire: 'Regarde leurs casques. Pas de buée. Il fait froid à geler, et ils ne respirent pas.', qui: 'maud' }
    ] }
  ],
  chevalier_garde: [
    { dire: 'Le chevalier ne bouge pas. Une voix sort du casque, creuse comme un puits : « Le Prieur veille. Allez. »', qui: 'chevalier' },
    { dire: 'Par la fente du heaume, on ne voit rien. Pas d\'yeux. Juste du noir… et un peu de cendre.' }
  ],
  garance: [
    { si: 'geant_vaincu',
      alors: [{ dire: ['Le grondement s\'est arrêté. Pour la première fois depuis dix ans, la montagne se tait.', 'Les gars qui sont restés en bas… ils vont peut-être pouvoir se reposer, maintenant.'], qui: 'garance' }],
      sinon: [{ dire: ['Garance, cheffe des mineurs. Enfin, cheffe de rien : plus personne ne descend.',
        'Il y a dix ans, quelque chose s\'est réveillé tout au fond. Un géant de sel. Les gars qui étaient en bas… ils sont devenus du sel, eux aussi. Ils creusent encore.',
        'Si vous descendez, prenez la vieille masse du contremaître, dans la salle des outils, à gauche de la grande galerie. Elle casse tout.'], qui: 'garance' }] }
  ],
  mineur: [
    { dire: ['Quand j\'étais gamin, on laissait une pincée de sel devant la mine, chaque soir. « Pour celui d\'en dessous », disait mon grand-père.',
      'On a arrêté quand l\'abbaye l\'a interdit. « Superstition », qu\'ils disaient.'], qui: 'mineur' },
    { dire: 'L\'abbaye interdit beaucoup de choses, pour quelqu\'un qui veut notre bien.', qui: 'maud' }
  ],
  gaspard_roches: [
    { si: 'gaspard_roches_vu', sinon: [
      { dire: ['Gaspard est partout ! Même à la montagne !', 'Biscotte a le vertige. Il fait semblant de rien, mais il regarde ses sabots.'], qui: 'gaspard' },
      { drapeau: 'gaspard_roches_vu' }
    ] },
    ...boutique('gaspard', [['herbe', 12], ['fiole', 25], ['antidote', 9], ['plume', 80], ['plastron', 160], ['manteau', 120]], 'Excellent choix ! Ça tient chaud et ça arrête les cailloux.')
  ],
  statue_roches: [
    { dire: ['« AUBRIN LE PORTE-FLAMME ». La même statue que dans les autres villages, toute blanche de sel.',
      'Le vent lui a rongé le visage. On dirait qu\'il n\'en a jamais eu.'] },
    { dire: '…', qui: 'eloi' }
  ],

  // ---------- les Mines de sel ----------
  mines_arrivee: [
    { si: 'mines_vues', sinon: [
      { drapeau: 'mines_vues' },
      { dire: ['Les galeries scintillent : le sel couvre tout, comme du givre.', 'Quelque part, tout au fond, quelqu\'un frappe la pierre. Lentement. Sans jamais s\'arrêter.'] },
      { dire: 'Les mineurs de sel. Ils creusent encore…', qui: 'verene' }
    ] }
  ],
  tresor_masse: [
    { si: 'coffre:masse',
      alors: [{ dire: 'Le coffre est vide.' }],
      sinon: [
        { drapeau: 'coffre:masse' }, { son: 'coffre' },
        { dire: ['Dans le coffre, une masse de mineur. La tête de fer est usée par mille coups.', 'Sur le manche, quelqu\'un a gravé au couteau : « POUR CELUI D\'EN DESSOUS ».'] },
        { donner: 'masse_mineur' }, { drapeau: 'outil:masse' },
        { dire: 'Tu as la Masse de mineur ! Face à un rocher fendu ou à un mur fissuré, appuie sur B pour le briser.' },
        { dire: 'Il y avait un rocher fendu sur la route des cimes, avec quelque chose qui brillait derrière. Je dis ça, je dis rien.', qui: 'maud' }
      ] }
  ],
  page_sceau: [
    { si: 'coffre:page',
      alors: [{ dire: 'Le coffre est vide.' }],
      sinon: [
        { drapeau: 'coffre:page' }, { son: 'coffre' },
        { dire: ['Au fond du coffre, sous un vieux registre de paie, une page de journal jaunie. L\'écriture est fine, penchée, très soignée :',
          '« … Le troisième s\'est laissé approcher. Il m\'a porté sur ses épaules, il m\'a appelé ami. Je n\'ai pas tremblé.',
          '« Il faut que je vive. Il faut que je vive. Il faut que je vive. »',
          'En bas, un sceau de cire rouge : une lanterne dans une couronne de cendre. Le sceau de Saint-Cendre.'] },
        { donner: 'page_sceau' }, { drapeau: 'page_sceau' },
        { dire: ['Cette écriture… c\'est celle du Père Vaast.', 'Je la reconnaîtrais entre mille. C\'est lui qui m\'a appris à écrire.'], qui: 'eloi' },
        { dire: 'Eloi. Ce papier a trois cents ans. Au moins.', qui: 'verene' },
        { dire: '… Alors c\'est impossible. C\'est impossible.', qui: 'eloi' }
      ] }
  ],
  mines_coeur_arrivee: [
    { si: 'geant_vaincu', sinon: [{ si: 'mines_coeur_vu', sinon: [
      { drapeau: 'mines_coeur_vu' },
      { dire: 'Au cœur de la montagne, une immense salle de cristaux. Au milieu, une silhouette de sel, assise, la tête entre les mains.' }
    ] }] }
  ],
  geant_parle: [{ dire: 'Chut… Ils dorment sous le sel. Je garde leur sommeil.', qui: 'geant' }],
  geant_combat: [
    { dire: ['Une lanterne… encore une lanterne…', 'La dernière fois, j\'ai porté l\'homme à la lanterne sur mes épaules. Et il m\'a pris ma flamme.'], qui: 'geant' },
    { dire: 'L\'homme à la lanterne… ?', qui: 'eloi' },
    { dire: 'Attention ! Quand il frappe la voûte, ça va tomber : en garde !', qui: 'maud' },
    { combat: ['geant_sel'], boss: true },
    { drapeau: 'geant_vaincu' },
    { dire: 'Qui gardera… leur sommeil… maintenant…', qui: 'geant' },
    { pnj: 'geant', cacher: true },
    { dire: ['Le Géant de sel s\'effondre en un tas de cristaux qui tintent longtemps.', 'Au milieu, une petite flamme dorée crépite, comme du sel jeté au feu.'] },
    { son: 'lanterne' }, { donner: 'flamme_or' }, { drapeau: 'flamme_or' },
    { dire: 'La Flamme d\'or rejoint les deux autres dans la lanterne. Elles ne tournent plus : elles se serrent l\'une contre l\'autre.' },
    { dire: 'Il ne nous attaquait pas, lui non plus. Il avait peur qu\'on recommence.', qui: 'verene' },
    { sauver: 'auto' }
  ],
  fresque_mines: [
    { dire: 'Une fresque couvre le mur du fond, à demi recouverte de cristaux de sel.' },
    { dire: ['Un homme arrive dans la vallée, une lanterne à la main. Il est malade. Il a peur.',
      'Les quatre gardiens l\'accueillent. Le géant le porte sur ses épaules, la dame le berce, le roi lui donne à manger…',
      'Ils l\'ont consolé. Ils l\'ont consolé, et…'], qui: 'verene' },
    { dire: 'Et ?', qui: 'maud' },
    { dire: 'Et le reste est effacé. Il manque la fin. Il reste une fresque.', qui: 'verene' },
    { dire: 'Un homme à la lanterne. Comme les statues d\'Aubrin.', qui: 'eloi' },
    { si: 'geant_vaincu', alors: [{ evenement: 'fin_acte3' }] }
  ],
  // aussi relancé par un déclencheur devant la mine, si on a repris la partie à la sauvegarde faite juste avant
  fin_acte3: [
    { si: 'chevaliers_vaincus', sinon: [
      { teleporter: 'hautes_roches', x: 9, y: 3, dir: 'haut' },
      { soigner: true }, { sauver: 'auto' },
      { dire: 'Dehors, le soleil se couche sur la neige. Les deux Chevaliers de cendre ont quitté leur poste : ils barrent le chemin.' },
      { dire: ['La flamme. Donnez-la.', 'Le Prieur s\'inquiète. Nous la porterons jusqu\'à lui.'], qui: 'chevalier' },
      { dire: 'Mais… le Père a dit qu\'elles étaient plus à l\'abri dans la lanterne.', qui: 'eloi' },
      { dire: 'Le Prieur a changé d\'avis.', qui: 'chevalier' },
      { dire: '« Ne les donne à personne avant d\'avoir lu la fin de l\'histoire. »', qui: 'verene' },
      { choix: 'Que réponds-tu ?', options: ['Jamais.', 'Elles restent avec nous.'], suites: [
        [{ dire: 'Jamais, il dit. Tu as entendu, la casserole ?', qui: 'maud' }],
        [{ dire: 'Vous avez entendu. Elles restent avec nous.', qui: 'maud' }]
      ] },
      { dire: 'Alors nous la prendrons.', qui: 'chevalier' },
      { combat: ['chevalier', 'chevalier'], boss: true },
      { pnj: 'chevalier_a', cacher: true }, { pnj: 'chevalier_b', cacher: true }, { drapeau: 'chevaliers_vaincus' },
      { dire: ['Les armures s\'effondrent avec un bruit de vieilles casseroles.', 'Dedans, il n\'y a rien. Juste un peu de cendre, que le vent emporte vers la vallée.'] },
      { dire: 'Pourquoi… Pourquoi le Père aurait-il envoyé… ça ?', qui: 'eloi' },
      { dire: ['Rentrons à Clairfond. Ta Mère Ysolde, elle saura quoi en penser.', 'Elle en sait toujours plus qu\'elle n\'en dit, non ?'], qui: 'maud' },
      { drapeau: 'acte3_fini' }, { chapitre: 'Acte 3 — la Flamme d\'or' },
      { dire: '(Fin de l\'acte 3. La suite — le retour à Clairfond — arrive bientôt.)' },
      { sauver: 'auto' }
    ] }
  ],

  // ---------- rebondissement 3 : Clairfond éteinte, Mère Ysolde partie ----------
  clairfond_retour: [
    { si: 'jeu_fini', alors: [{ si: 'bonus_vu', sinon: [{ si: { tous: TOUTES_LES_PAGES }, alors: [
      { drapeau: 'bonus_vu' },
      { dire: 'Quelques mois plus tard. Le printemps est arrivé à Clairfond : les lanternes de la place restent éteintes la journée, et personne ne s\'en inquiète.' },
      { pnj: 'isee_aube', montrer: true }, { attendre: .7 },
      { dire: ['Une jeune fille aux yeux gris passe la porte du village. Elle s\'arrête devant la lanterne et pose la main sur la pierre tiède.', 'Mère Ysolde, sur le pas de sa porte, sourit sans rien dire.'] },
      { dire: 'Tu es en retard, petite. J\'ai gardé du thé.', qui: 'ysolde' },
      { dire: 'Je… je ne sais pas pourquoi je suis venue. J\'ai rêvé d\'un village avec une lanterne.', qui: 'isee' },
      { dire: ['Entre. On va t\'expliquer. C\'est une longue histoire.', 'Heureusement, quelqu\'un en a rassemblé les douze pages.'], qui: 'ysolde' },
      { pnj: 'isee_aube', cacher: true },
      { dire: ['Quelque part, dans une autre vallée, une autre lanterne commence à vaciller…', '(Scène bonus. Un prochain jeu du moteur RPG de la Ludothèque racontera peut-être la suite.)'] },
      { chapitre: 'Scène bonus' }, { sauver: 'auto' }
    ] }] }] },
    { si: { tous: ['acte3_fini', { non: 'acte4_fini' }] }, alors: [{ si: 'ysolde_partie', sinon: [
      { drapeau: 'ysolde_partie' },
      { attendre: .5 },
      { dire: ['La nuit tombe sur Clairfond. Sur la place, la lanterne du village est éteinte : plus un point rouge, plus une braise.',
        'Les volets sont fermés. Les villageois parlent à voix basse sur le pas des portes.'] },
      { dire: 'Éteinte… Elle a toujours tremblé, mais elle ne s\'était jamais éteinte.', qui: 'eloi' },
      { dire: 'Maman Ysolde ! Elle saura !', qui: 'maud' },
      { sauver: 'auto' }
    ] }] }
  ],
  lettre_ysolde: [
    { si: 'ysolde_partie', sinon: [{ dire: 'La table de la veilleuse : un napperon, une tasse de tisane et la liste des courses de Mère Ysolde.' }, { stop: true }] },
    { si: 'lettre_lue',
      alors: [{ dire: 'La lettre de Mère Ysolde, pliée en quatre. « Va voir le Prieur comme si de rien n\'était. »' }],
      sinon: [
        { dire: 'La maison est vide. Le feu est froid. Sur la table, une lettre pliée, à ton nom, d\'une écriture appliquée, un peu tremblée.' },
        { dire: ['« Mon petit,',
          'Si tu lis ceci, c\'est que la lanterne du village s\'est éteinte pendant ton absence. Ne t\'en veux pas : elle s\'éteint quand on a menti trop longtemps autour d\'elle.',
          'Je suis veilleuse depuis cinquante ans. Le Prieur Vaast était déjà Prieur quand j\'étais petite fille, et il avait déjà cet air de ne pas vieillir. Je me suis tue : je n\'avais aucune preuve.'] },
        { dire: ['Je pars à l\'abbaye. Si je me trompe, je n\'aurai fait que déranger un vieil homme. Si je ne me trompe pas, il vaut mieux que quelqu\'un qui l\'aime le lui dise en face.',
          'Toi, va d\'abord au bout de ta quête. Retourne le voir comme si de rien n\'était : il ne doit pas savoir que tu sais. Et lis la fin de l\'histoire, comme dit la petite.',
          'Je t\'embrasse. Mange. — Ysolde »'] },
        { dire: 'Elle se doutait depuis des années… et elle est partie toute seule.', qui: 'eloi' },
        { dire: 'Alors on y va. On sourit, on dit « oui, Père », et on garde nos yeux grands ouverts.', qui: 'maud' },
        { dire: 'Il reste un sanctuaire, une flamme, une fresque. Une seule page à lire avant la dernière.', qui: 'verene' },
        { drapeau: 'lettre_lue' }, { sauver: 'auto' },
        { dire: '(Retourner à l\'abbaye de Saint-Cendre, au nord de Clairfond.)' }
      ] }
  ],
  vaast_acte4: [
    { dire: ['Vous voilà. Trois flammes… Je les entends chanter d\'ici.', 'Mes Chevaliers ne sont pas redescendus de la montagne. Tu n\'aurais rien vu, par hasard ?'], qui: 'vaast' },
    { choix: 'Que réponds-tu ?', options: ['Rien du tout.', 'Ils sont tombés en route.'], suites: [
      [{ dire: 'Rien du tout, Père. Il faisait tempête.', qui: 'maud' }],
      [{ dire: 'Une avalanche, peut-être. On n\'a pas bien vu.', qui: 'verene' }]
    ] },
    { dire: 'Dommage. Ils étaient… dévoués.', qui: 'vaast' },
    { dire: 'Père… Mère Ysolde est-elle venue ?', qui: 'eloi' },
    { dire: ['Ysolde ? Oui, oui. Elle s\'est reposée à l\'infirmerie, les escaliers, à son âge. Elle ne veut voir personne.',
      'Rapportez-moi la dernière flamme, et vous la verrez. Je vous le promets.'], qui: 'vaast' },
    { dire: '« Vous la verrez. » Il n\'a pas dit « elle vous verra ».', qui: 'verene' },
    { dire: ['La quatrième flamme, la Flamme blanche, dort dans le Clocher englouti, derrière l\'église du Cimetière des cloches.',
      'Un portail de fer s\'ouvre à l\'est de la route de la forêt. Je le fais déverrouiller.'], qui: 'vaast' },
    { drapeau: 'mission_cimetiere' }, { chapitre: 'Acte 4' }, { sauver: 'auto' },
    { dire: '(Acte 4 : la Flamme blanche. Un portail s\'ouvre à l\'est de la route de la forêt, entre Clairfond et l\'abbaye.)' }
  ],
  cimetiere_ferme: [
    { dire: 'Un haut portail de fer, noyé dans la brume, ferme un chemin qui part vers l\'est. Un cadenas gros comme un poing.' },
    { si: 'lettre_lue', alors: [{ dire: 'Voyons d\'abord le Prieur : il saura nous l\'ouvrir.', qui: 'maud' }] }
  ],

  // ---------- acte 4 : le Cimetière des cloches ----------
  cimetiere_arrivee: [
    { si: 'cimetiere_vu', sinon: [
      { drapeau: 'cimetiere_vu' }, { sauver: 'auto' },
      { dire: ['Derrière le portail, des centaines de tombes en rangs serrés, et entre elles des cloches de bronze posées sur la terre grise.',
        'Tout au bout, une église à moitié effondrée. Au-dessus du toit, une tour penche, noire sous la brume.'] },
      { dire: 'Une cloche par tombe. Chaque veilleur qui s\'éteint, une cloche qui sonne.', qui: 'verene' },
      { dire: 'Et si une cloche sonne toute seule, c\'est qu\'il reste quelqu\'un ?', qui: 'eloi' }
    ] }
  ],
  isee_cimetiere: [
    { drapeau: 'isee_cimetiere' },
    { pnj: 'isee_cimetiere', montrer: true }, { attendre: .7 },
    { dire: ['Tu es presque au bout.', 'Là-haut, le plus ancien des Gardiens t\'attend. Il sonnait avant la brume, avant l\'abbaye, avant tout.'], qui: 'isee' },
    { dire: 'Il va nous attaquer, comme les autres ?', qui: 'maud' },
    { dire: ['Il te cherche, depuis longtemps. Ne le hais pas : on lui a fait avaler un secret trop lourd.',
      'Moi, je suis fatiguée. La brume me tient moins bien… Je la sens se défaire.'], qui: 'isee' },
    { pnj: 'isee_cimetiere', cacher: true },
    { dire: 'Isée s\'éloigne entre les tombes. La brume se referme sur elle, plus lentement que d\'habitude.' }
  ],
  fossoyeur: [
    { si: 'fossoyeur_vu',
      alors: [{ dire: ['Je creuse. Il n\'y a plus beaucoup de veilleurs, alors je creuse des trous pour rien. Au cas où.', 'Le Sonneur, là-haut, sonne le glas tous les soirs. Personne n\'est mort. Alors je creuse.'], qui: 'fossoyeur' }],
      sinon: [
        { drapeau: 'fossoyeur_vu' },
        { dire: ['Anselme, fossoyeur. Cinquante ans de métier et pas un client à me plaindre.',
          'Ne marchez pas sur les cloches. Ça les vexe. Et ne faites pas de bruit : elles dorment mal.'], qui: 'fossoyeur' },
        { dire: 'Vous n\'avez pas peur, ici ?', qui: 'eloi' },
        { dire: 'Les morts ne sont pas le problème. Ce sont les vivants qui sonnent le glas pour eux.', qui: 'fossoyeur' }
      ] }
  ],
  lanterne_oubliee_cimetiere: [
    { si: 'oubliee:cimetiere',
      alors: [{ dire: 'La lanterne brûle au fond du cimetière. Les cloches, autour, ont cessé de s\'agiter.' }],
      sinon: [
        { dire: 'Une lanterne oubliée, entre deux tombes, couverte de cendre.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:cimetiere' },
          { dire: ['La flamme prend, et le cimetière se souvient :',
            'au temps d\'avant la brume, les veilleurs ne sonnaient pas pour les morts, mais pour les vivants perdus dans le noir, afin qu\'ils retrouvent le village à l\'oreille.'] },
          { dire: 'Les cloches guidaient. Elles ne pleuraient pas.', qui: 'eloi' }
        ], []] }
      ] }
  ],

  // ---------- le Clocher englouti (quatrième sanctuaire) ----------
  clocher_arrivee: [
    { si: 'clocher_vu', sinon: [
      { drapeau: 'clocher_vu' }, { sauver: 'auto' },
      { dire: ['L\'église est à moitié sous l\'eau. Des bancs flottent entre les colonnes ; des cloches fendues dorment au fond, vertes de vert-de-gris.',
        'Quelque part, tout en haut, une cloche sonne. Lentement. Toujours la même note.'] },
      { dire: 'Il sonne depuis combien de temps, celui-là ?', qui: 'maud' }
    ] }
  ],
  lanterne_oubliee_clocher: [
    { si: 'oubliee:clocher',
      alors: [{ dire: 'La lanterne éclaire les sarcophages, qui n\'ont plus l\'air si lourds.' }],
      sinon: [
        { dire: 'Une lanterne oubliée, cachée entre deux sarcophages.' },
        { choix: 'La rallumer ?', options: ['Oui', 'Non'], suites: [[
          { son: 'lanterne' }, { drapeau: 'oubliee:clocher' },
          { dire: ['La flamme prend, et la crypte se souvient :',
            'un sonneur patient monte chaque soir en haut de la tour et tire sur sa corde, pour que les voyageurs égarés dans la brume retrouvent le village. Enfants de brume et enfants de chair, il les compte à l\'oreille, un par un, jusqu\'à ce que tous soient rentrés.'] },
          { dire: 'Il sonnait pour les ramener. Pas pour les effrayer.', qui: 'maud' }
        ], []] }
      ] }
  ],
  clocher_haut_arrivee: [
    { si: 'sonneur_vaincu', sinon: [{ si: 'clocher_haut_vu', sinon: [
      { drapeau: 'clocher_haut_vu' },
      { dire: 'Tout en haut de la tour, sous un toit éventré, une cloche immense. Devant elle, une haute silhouette ancienne, la corde à la main.' }
    ] }] }
  ],
  sonneur_parle: [{ dire: 'Chut… Écoute la cloche. Elle compte ceux qui rentrent.', qui: 'sonneur' }],
  sonneur_combat: [
    { dire: ['Une lanterne… Encore une lanterne.', 'Ils sont tous venus avec une lanterne. Aucun n\'est reparti. Je sonne, je sonne, et personne ne revient.'], qui: 'sonneur' },
    { dire: 'Nous ne voulons pas vous faire de mal.', qui: 'eloi' },
    { dire: 'La dernière fois qu\'on m\'a dit ça, on m\'a pris ma flamme.', qui: 'sonneur' },
    { dire: 'Attention ! Quand il saisit la corde, toute la tour tremble : en garde !', qui: 'maud' },
    { combat: ['sonneur'], boss: true },
    { drapeau: 'sonneur_vaincu' },
    { dire: 'La cloche… s\'est tue. Le silence… est lourd.', qui: 'sonneur' },
    { dire: ['Mais toi… Je te reconnais. Tu ne portes pas la lumière comme eux : tu la portes comme quelqu\'un qui rentre.',
      'Tu es celui qui ouvrira. Il l\'avait dit, avant de nous enfermer : « Un jour, quelqu\'un ouvrira ce que j\'ai fermé. »'], qui: 'sonneur' },
    { dire: 'Moi ? Ouvrir quoi ?', qui: 'heros' },
    { dire: 'La cloche t\'a reconnu avant moi. Prends la flamme. Lis la fresque. Le reste… tu le sais déjà.', qui: 'sonneur' },
    { pnj: 'sonneur', cacher: true },
    { dire: ['Le Sonneur s\'incline, puis se défait en une poussière de bronze qui tinte longtemps.', 'Au pied de la grande cloche, une flamme blanche brûle sans chaleur, sans trembler.'] },
    { son: 'lanterne' }, { donner: 'flamme_blanche' }, { drapeau: 'flamme_blanche' },
    { dire: 'La Flamme blanche rejoint les trois autres. La lanterne ne se contente plus de briller : elle chante, très bas, à quatre voix.' },
    { dire: 'Ils ne sont pas des monstres. Ils sont des gardiens qu\'on a trahis.', qui: 'verene' },
    { sauver: 'auto' }
  ],
  fresque_clocher: [
    { dire: 'Une fresque couvre le mur du fond, protégée de l\'eau par la voûte de la tour. Elle est intacte.' },
    { si: 'sonneur_vaincu', sinon: [{ dire: 'Il fait trop sombre pour la lire. Le Sonneur, devant, ne bouge pas.' }, { stop: true }] },
    { si: 'acte4_fini', alors: [{ dire: 'Quatre gardiens enchaînés par une flamme. Et, tout en haut, un homme qui sourit à sa lanterne.' }, { stop: true }] },
    { dire: ['Le premier panneau, c\'est la lettre de l\'histoire : un homme malade, les quatre gardiens autour de lui. Celui-là, on l\'avait déjà vu.',
      'Le deuxième : l\'homme, guéri, regarde les flammes des gardiens. Elles ne brûlent pas comme les autres. Elles ne s\'éteignent jamais.'], qui: 'verene' },
    { dire: 'Il leur demande de les lui donner. Ils refusent… Ce sont leurs cœurs.', qui: 'eloi' },
    { dire: ['Le troisième… Il les capture. Un à un. Le géant, la dame, le roi, le sonneur. Il les enferme chacun dans une pierre, un moulin, une crypte, une tour, avec leur propre flamme comme verrou.',
      'Et la brume, au-dessus, n\'est pas une menace. C\'est leur chagrin. Il l\'a laissée monter sur la vallée pour que personne ne vienne les chercher.'], qui: 'verene' },
    { dire: ['Et la Grande Lanterne… se nourrit des quatre flammes. Elle le garde en vie, lui, depuis trois cents ans. Quand elle faiblit, il envoie quelqu\'un chercher les flammes pour la rallumer.',
      'Les « Veilleurs », l\'abbaye, la quête… Il nous a envoyés. Nous. Il nous a dit de rapporter les flammes.'], qui: 'maud' },
    { dire: 'Un homme qui avait peur de mourir. Tout est clair, maintenant.', qui: 'verene' },
    { dire: ['Et Mère Ysolde est restée là-bas, toute seule, à lui dire en face qu\'elle savait.', 'Il ne la laissera pas sortir.'], qui: 'eloi' },
    { drapeau: 'fresque_finale' }, { drapeau: 'acte4_fini' }, { chapitre: 'Acte 4 — la Flamme blanche' },
    { dire: 'Quatre flammes dans la lanterne. Les quatre Gardiens à rendre à la vallée. Et une dame de Clairfond à tirer des mains d\'un Prieur.' },
    { dire: '(Fin de l\'acte 4. La suite — l\'abbaye de Saint-Cendre, le final — arrive bientôt.)' },
    { sauver: 'auto' }
  ],

  // ---------- le final : les cachots, le sommet, la fin ----------
  porte_scellee: [{ dire: 'Un passage, derrière la Grande Lanterne : une porte de fer, verrouillée. Le Prieur seul en a la clé.' }],
  sommet_ferme: [
    { dire: 'Une lourde porte, scellée par une serrure de cendre. Rien ne l\'ouvre de ce côté-ci.' },
    { dire: 'Mère Ysolde connaît sûrement le mot. Elle l\'a vu fermer cette porte cent fois.', qui: 'eloi' }
  ],
  cachots_arrivee: [
    { si: 'cachots_vus', sinon: [
      { drapeau: 'cachots_vus' }, { sauver: 'auto' },
      { dire: ['Un escalier humide, puis de longues salles voûtées. Des armures vides montent la garde, sans bruit, comme des poupées.',
        'Au fond, une cellule fermée par une grille. Une silhouette y attend, assise, la tête haute.'] },
      { dire: 'Maman Ysolde !', qui: 'eloi' },
      { dire: 'Un levier, quelque part. Il y en a toujours un.', qui: 'maud' }
    ] }
  ],
  ysolde_cachot: [
    { si: 'ysolde_libre',
      alors: [{ dire: ['Va, mon petit. Je t\'attends ici : ma tisane aura refroidi, mais ma patience tient.', 'Il est tout en haut. Dis-lui bien en face ce que tu sais.'], qui: 'ysolde' }],
      sinon: [
        { dire: 'Ah, te voilà. Tu en as mis, du temps. J\'avais presque fini ma tisane.', qui: 'ysolde' },
        { dire: 'Mère Ysolde ! Vous n\'êtes pas blessée ?', qui: 'eloi' },
        { dire: ['Seulement vexée. Vaast m\'a enfermée avec gentillesse, ce qui est pire.',
          'Il était mon ami d\'enfance… enfin, celui du début de ma vie, et il avait déjà soixante ans de plus que moi. J\'aurais dû comprendre.'], qui: 'ysolde' },
        { dire: 'Il reste quatre flammes à rendre. Quatre flammes et une lanterne qu\'il ne veut pas lâcher.', qui: 'verene' },
        { dire: ['Alors rendez-les. Il est tout en haut : la porte de fer, au bout des cachots. Elle s\'ouvre à qui connaît le mot des veilleurs.',
          'Le mot, c\'est « rentrez ». Pas « entrez » : « rentrez ». Il l\'a oublié depuis longtemps.'], qui: 'ysolde' },
        { soigner: true }, { drapeau: 'ysolde_libre' }, { sauver: 'auto' },
        { dire: 'Mère Ysolde touche la serrure de cendre du bout de sa lanterne. Quelque part, tout en haut, une porte de fer s\'ouvre.' }
      ] }
  ],
  grande_lanterne_sommet: [
    { si: 'aubrin_vaincu',
      alors: [{ dire: 'Les éclats de la Grande Lanterne scintillent au sol. Ils sont froids, maintenant. Normaux.' }],
      sinon: [{ dire: ['La Grande Lanterne brûle devant toi. Quatre voix très lointaines chantent à l\'intérieur, et une cinquième, plus faible, murmure :', '« Il faut que je vive. »'] }] }
  ],
  sommet_arrivee: [
    { si: 'aubrin_vaincu', sinon: [{ si: 'sommet_vu', sinon: [
      { drapeau: 'sommet_vu' },
      { dire: 'Tout en haut de l\'abbaye, une salle blanche et nue. Au fond, sous la voûte, la Grande Lanterne, et devant elle, le Prieur, de dos, la main sur la pierre.' }
    ] }] }
  ],
  aubrin_parle: [{ dire: 'Approche, mon enfant. Approche. J\'ai tellement froid.', qui: 'vaast' }],
  aubrin_combat: [
    { dire: ['Vous voilà. Quatre flammes, enfin. Je les entends, je les sens d\'ici.', 'Donne-les-moi, Eloi. Pose la lanterne, et tout redeviendra comme avant.'], qui: 'vaast' },
    { dire: 'Père… Aubrin. C\'est votre nom, n\'est-ce pas ? Nous avons lu la fresque.', qui: 'eloi' },
    { dire: ['Une fresque. Une image. J\'avais peur de mourir, Eloi : j\'avais la fièvre, j\'étais seul. Ils m\'ont guéri, puis ils ont refusé de me laisser vivre.',
      'Trois cents ans de prières, de petits veilleurs obéissants… Tu aurais fait autrement ?'], qui: 'aubrin' },
    { dire: 'Oui. Je refuse. Au nom de l\'équipe, et au nom de tous ceux qui ont sonné pour vous ramener.', qui: 'eloi' },
    { choix: 'Que dis-tu au Prieur ?', options: ['Ils rentrent chez eux.', 'Rentrez, vous aussi.'], suites: [
      [{ dire: 'Ils rentrent chez eux. Et vous avec eux, Aubrin.', qui: 'heros' }],
      [{ dire: 'Rentrez, vous aussi. Il est tard.', qui: 'heros' }]
    ] },
    { dire: 'Alors… je les prendrai.', qui: 'aubrin' },
    { combat: ['aubrin'], boss: true },
    { dire: ['Non… non, non. Je ne veux pas… Je ne veux pas m\'éteindre !', 'Je suis… la lanterne ! Je suis la lanterne !'], qui: 'aubrin' },
    { dire: 'Il se jette dans la Grande Lanterne… La pierre se fend, rougeoie, enfle.' },
    { soigner: true },
    { dire: 'La Flamme blanche vibre dans ta lanterne : elle te réchauffe, le temps d\'un souffle.', qui: 'verene' },
    { combat: ['grande_lanterne'], boss: true },
    { drapeau: 'aubrin_vaincu' },
    { dire: ['La Grande Lanterne vacille. Dedans, on distingue un homme tout petit, qui serre contre lui une flamme qui ne lui appartient pas.', '« J\'avais… tellement… peur. »'], qui: 'aubrin' },
    { dire: ['Je sais. Mais ce n\'est pas à toi de les garder.', 'Eloi, Vérène, Maud : ensemble.'], qui: 'heros' },
    { dire: 'Ensemble.', qui: 'eloi' },
    { evenement: 'fin_du_jeu' }
  ],
  fin_du_jeu: [
    { son: 'lanterne' },
    { dire: ['Le héros brise la Grande Lanterne. Les quatre flammes jaillissent, rouge, bleue, or, blanche, et filent par les fenêtres vers les quatre coins de la vallée.',
      'Aubrin ne crie pas. Il murmure « merci », et il n\'y a plus personne.'] },
    { dire: ['Dans la crypte, le Roi des aulnes ouvre les yeux. Au moulin, la Dame berce à nouveau la roue. Dans les mines, le Géant se lève. Au clocher, la cloche sonne une seule note, claire.',
      'La brume ne disparaît pas : elle se lève au matin, et revient le soir, douce.'] },
    { drapeau: 'ysolde_partie', valeur: false },
    { teleporter: 'clairfond', x: 11, y: 10, dir: 'bas' },
    { pnj: 'isee_aube', montrer: true }, { pnj: 'tiennot', montrer: true },
    { dire: 'Le jour se lève sur Clairfond. Mère Ysolde est arrivée la première : elle tient une allumette devant la lanterne du village, et ne se décide pas.' },
    { dire: 'Quelqu\'un sort de la brume, tout au bout de la place : un garçon en écharpe verte, trop longue, qui cherche quelqu\'un des yeux.' },
    { dire: 'Maud ?… Tu as… tellement grandi.', qui: 'tiennot' },
    { dire: 'Tiennot. Tiennot ! Sept ans… Sept ans que j\'appelle ton nom dans le noir, imbécile !', qui: 'maud' },
    { dire: 'Un peu plus loin, Isée regarde la scène. Le soleil traverse ses mains.' },
    { dire: ['Je ne tenais que par ma propre flamme, et elle est rendue. Ce n\'est pas triste. J\'ai vu la fin de l\'histoire.',
      'Ne pleure pas, Eloi. Je me lève au matin, et je reviens le soir. Comme la brume.'], qui: 'isee' },
    { pnj: 'isee_aube', cacher: true },
    { dire: 'Isée s\'efface avec l\'aube, en souriant, et la brume, douce, passe sur les toits comme une main sur un front.' },
    { dire: ['Ce soir-là, les villageois de Clairfond allument leurs lanternes, cette fois pour la nuit seulement.', 'Mère Ysolde frotte l\'allumette. La flamme prend du premier coup.'] },
    { drapeau: 'jeu_fini' }, { chapitre: 'Fin — la dernière lanterne' }, { sauver: 'auto' },
    { dire: ['FIN', '(La scène bonus et les à-côtés — les 12 pages du journal, les quêtes des compagnons — arriveront dans une prochaine mise à jour. Tu peux continuer à te promener.)'] }
  ],

  // ---------- après la fin : les quêtes des compagnons et les Catacombes ----------
  tiennot_place: [
    { dire: ['Je dors dans la maison d\'Ysolde, sur le canapé. Elle dit que « c\'est pour un soir ». Ça fait trois semaines.', 'Maud me reprend mes chaussettes. Je crois que ça s\'appelle être de la famille.'], qui: 'tiennot' }
  ],
  quete_eloi: [
    { si: 'quete_eloi_fin', alors: [{ dire: 'Eloi serre son chapelet de bronze. « J\'ai écrit à Père Vaast. Une lettre, comme je l\'aurais dû. Je ne sais pas si elle arrivera. »', qui: 'eloi' }, { stop: true }] },
    { si: { objet: 'fragment_cloche' }, alors: [
      { dire: ['C\'est… un éclat de la grande cloche. Merci. Vraiment.', 'Je voudrais en faire des grains. Un chapelet, pour prier pour ceux qu\'on n\'a pas pu sauver. Père Vaast m\'avait dit que prier ne servait à rien, si on n\'y croyait pas. Je crois, maintenant.'], qui: 'eloi' },
      { prendre: 'fragment_cloche' }, { donner: 'chapelet_cloche' }, { drapeau: 'quete_eloi_fin' }, { son: 'niveau' },
      { dire: 'Eloi te tend un chapelet de bronze. Il tinte doucement.' }
    ], sinon: [
      { si: 'quete_eloi_debut',
        alors: [{ dire: 'Un éclat de la cloche du clocher, tout en haut, près de l\'endroit où se tenait le Sonneur. Il doit en rester.', qui: 'eloi' }],
        sinon: [{ drapeau: 'quete_eloi_debut' },
          { dire: ['J\'ai pensé à quelque chose. Pour le Sonneur, et pour tous ceux dont la cloche a sonné et qu\'on n\'a pas pleurés.', 'Si on pouvait rapporter un éclat de la grande cloche, au Clocher englouti, je ferais un chapelet.'], qui: 'eloi' }] }
    ] }
  ],
  quete_verene: [
    { si: 'quete_verene_fin', alors: [{ dire: 'Vérène écrit sans lever la tête. « J\'ai trois cents pages à recopier. Aubrin avait raison sur un point : on peut avoir peur de manquer de temps. »', qui: 'verene' }, { stop: true }] },
    { si: { objet: 'carnet_verene' }, alors: [
      { dire: ['Mon carnet ! Tu l\'as trouvé ! Je… j\'avais trois mois de notes dedans. Les formules de la lanterne, les sorts de brume, et surtout mes remarques sur Maud.', 'Tiens. Un écritoire, pour mettre tout ça en ordre. Il est plus beau que moi, mais ça ne dure pas.'], qui: 'verene' },
      { prendre: 'carnet_verene' }, { donner: 'ecritoire' }, { drapeau: 'quete_verene_fin' }, { son: 'niveau' },
      { dire: 'Vérène te confie son écritoire. Il sent la craie et le thé.' }
    ], sinon: [
      { si: 'quete_verene_debut',
        alors: [{ dire: 'Il doit être dans la galerie des Mines de sel, sur le côté. Je l\'ai posé pour boire… et je suis partie sans lui.', qui: 'verene' }],
        sinon: [{ drapeau: 'quete_verene_debut' },
          { dire: ['Je… je n\'osais pas le dire. J\'ai perdu mon carnet dans les Mines de sel, avant le Géant.', 'Toutes mes notes sont dedans. Si tu retournes là-bas, regarde dans la grande galerie.'], qui: 'verene' }] }
    ] }
  ],
  quete_maud: [
    { si: 'quete_maud_fin', alors: [{ dire: 'Maud ajuste l\'écharpe verte autour de son cou. « Tiennot dit que je la porte mal. Je dis que c\'est lui qui l\'a tricotée trop longue. »', qui: 'maud' }, { stop: true }] },
    { si: { objet: 'sifflet_tiennot' }, alors: [
      { dire: ['Son sifflet ! Il l\'avait depuis qu\'il avait six ans. Je l\'entendais toujours avant de le voir.', 'Tiens. Tiennot me l\'a tricoté pendant l\'attente : c\'est l\'autre moitié de son écharpe. Garde-la, elle te portera chance.'], qui: 'maud' },
      { prendre: 'sifflet_tiennot' }, { donner: 'ruban_tiennot' }, { drapeau: 'quete_maud_fin' }, { son: 'niveau' },
      { dire: 'Maud te noue une écharpe verte autour du poignet.' }
    ], sinon: [
      { si: 'quete_maud_debut',
        alors: [{ dire: 'Il l\'a perdu quelque part du côté du moulin, la dernière fois qu\'il m\'a cherchée. Un sifflet de roseau, très usé.', qui: 'maud' }],
        sinon: [{ drapeau: 'quete_maud_debut' },
          { dire: ['Tiennot a perdu son sifflet de roseau. Celui qu\'il avait dans la brume. Il n\'ose pas le demander.', 'Il l\'a dû laisser tomber au Moulin noyé, quand je cherchais son nom. Si on repasse là-bas…'], qui: 'maud' }] }
    ] }
  ],
  catacombes_ferme: [
    { dire: 'Une dalle de pierre, gravée de lanternes, ferme un escalier dans le mur du cimetière. Elle ne bouge pas.' },
    { si: 'acte4_fini', alors: [{ dire: 'Le Prieur a scellé cet endroit. Il faudrait… que tout soit terminé, pour qu\'elle s\'ouvre.', qui: 'verene' }] }
  ],
  catacombes_arrivee: [
    { si: 'catacombes_vues', sinon: [
      { drapeau: 'catacombes_vues' }, { sauver: 'auto' },
      { dire: ['La dalle a glissé toute seule, avec un soupir. Dessous, un escalier descend dans des catacombes que l\'abbaye avait oubliées.',
        'Des sarcophages en rangs, des lanternes minuscules gravées dans la pierre, et pas un seul nom.'] },
      { dire: 'Les premiers veilleurs. Avant la brume, avant Aubrin. On dirait qu\'ils attendent encore quelqu\'un.', qui: 'eloi' }
    ] }
  ],
  catacombes_fond_arrivee: [
    { si: 'premier_vaincu', sinon: [{ si: 'premier_vu', sinon: [
      { drapeau: 'premier_vu' },
      { dire: 'Au fond, un sarcophage ouvert, et devant lui une haute silhouette de cendre qui tient une lanterne vide à bout de bras.' }
    ] }] }
  ],
  premier_parle: [{ dire: 'Quelqu\'un vient… Ils viennent toujours, et ils ne me relèvent jamais.', qui: 'premier' }],
  premier_combat: [
    { dire: ['J\'ai monté la garde avant la brume, avant les cloches, avant Aubrin. J\'ai gardé le village pendant des siècles.', 'Qui me dira que c\'est fini ?'], qui: 'premier' },
    { dire: 'C\'est fini. La brume est douce, les Gardiens sont rentrés. Vous pouvez dormir.', qui: 'eloi' },
    { dire: 'Je ne sais plus dormir. Prouvez-le-moi.', qui: 'premier' },
    { combat: ['premier_veilleur'], boss: true },
    { drapeau: 'premier_vaincu' },
    { dire: 'Alors… c\'est vrai. La lanterne peut s\'éteindre. Merci. Prenez-la : elle n\'éclairera plus que ceux qui rentrent.', qui: 'premier' },
    { pnj: 'premier', cacher: true },
    { donner: 'lanterne_premiers' },
    { dire: 'Le Premier Veilleur se couche dans son sarcophage, la lanterne dans les mains… puis il la tend vers toi, avant de fermer les yeux.' },
    { sauver: 'auto' }
  ],

  porte_abbaye: [
    { si: 'porte_abbaye',
      alors: [{ dire: 'Les grandes portes de Saint-Cendre restent closes. Derrière, une cloche sonne, très loin.' }],
      sinon: [
        { drapeau: 'porte_abbaye' }, { sauver: 'auto' },
        { dire: ['Les portes de l\'abbaye de Saint-Cendre se dressent devant toi, hautes comme trois maisons.',
          'Tout là-haut, la Grande Lanterne brille d\'une lumière pâle, fatiguée.',
          '(Ici s\'arrête cette première version. La suite du prologue, avec le Prieur Vaast et Eloi, arrive bientôt.)'] }
      ] }
  ]
};

// les onze autres pages du journal d'Aubrin (la douzième est « page_sceau », aux Mines de sel)
const PAGES_JOURNAL = [
  "« Premier jour. La fièvre est tombée. Je ne sais pas qui m'a recueilli, mais ils ont des lanternes dans les mains et des voix douces. Je crois que je vais vivre. »",
  "« Ils m'ont appris leurs noms : le Roi des aulnes, la Dame, le Géant, le Sonneur. Ils m'ont appris que la brume est leur manteau, qu'on peut s'y reposer. J'ai pleuré de gratitude. »",
  "« La fièvre revient parfois, la nuit. Le Sonneur me veille à l'oreille : une note, toujours la même. Quand elle cesse, j'ai peur. »",
  "« Un médecin de la vallée m'a dit : « Vous avez deux ans, peut-être trois. » J'ai remercié. J'ai fait semblant d'être calme. »",
  "« Les flammes des Gardiens ne s'éteignent jamais. Je les regarde brûler, elles me regardent mourir. Ce n'est pas juste. »",
  "« Je leur ai demandé. Poliment. Une seule flamme, pour quelques années. Ils ont dit non : ce sont leurs cœurs. J'ai souri. J'ai dit que je comprenais. »",
  "« Ils auraient pu mourir avec moi, après tout. Je n'avais rien à leur reprocher. Ce n'est pas une raison pour me laisser. »",
  "« Une lanterne, un cercle de pierre, quatre flammes. J'ai appelé ça la Grande Lanterne. Ils n'ont pas compris tout de suite. Ils m'ont tendu la main, même à ce moment-là. »",
  "« La brume est montée dès la première nuit. Je n'ai pas voulu l'arrêter : elle cache bien ce que je fais. Qu'on la prenne pour un fléau, c'est tant mieux. »",
  "« J'ai fondé l'abbaye. Des veilleurs, des moines, des chevaliers. Chacun croit servir la lumière. Quand la lanterne faiblit, j'envoie quelqu'un chercher les flammes. Elles ne reviennent jamais jusqu'à moi. »",
  "« Il y aura bientôt trois siècles. Je ne me souviens plus de mon visage. Je me souviens de leurs voix, et de la façon dont elles se taisent quand j'entre. Si quelqu'un lit ceci : je regrette. Je ne sais pas encore comment. »"
];
PAGES_JOURNAL.forEach((texte, i) => {
  LANTERNE.evenements['page_j' + (i + 1)] = [
    { si: 'coffre:pj' + (i + 1), alors: [{ dire: 'Le coffre est vide.' }, { stop: true }] },
    { drapeau: 'coffre:pj' + (i + 1) }, { son: 'coffre' },
    { dire: ['Une page de journal, jaunie, glissée dans un coin. L\'écriture est fine et penchée.', texte] },
    { drapeau: 'page_j' + (i + 1) },
    { dire: 'Une page de plus. Le journal d\'Aubrin se reconstitue, feuille après feuille.', qui: 'verene' }
  ];
});
