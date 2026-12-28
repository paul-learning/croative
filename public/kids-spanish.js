// Spanisch für Kinder, mit und ohne Lesen. Ergänzt KIDS aus kids-course.js, die Spiele sind dieselben.
// Spanische Texte tragen überall „es:“ davor, das ergänzt der Code ganz unten (siehe kids-english.js).
//
// words: Spanisch → [Deutsch, Bild, Artikel]. Der Artikel steht in der Frage „¿Dónde está el perro?“
//   und darf beim Schreiben dabeistehen.
{
  const words = {
    perro: ['Hund', '🐶', 'el'],
    gato: ['Katze', '🐱', 'el'],
    vaca: ['Kuh', '🐮', 'la'],
    caballo: ['Pferd', '🐴', 'el'],
    pez: ['Fisch', '🐟', 'el'],
    rana: ['Frosch', '🐸', 'la'],
    conejo: ['Hase', '🐰', 'el'],
    pájaro: ['Vogel', '🐦', 'el'],
    rojo: ['rot', '#e0303f'],
    azul: ['blau', '#2673d9'],
    amarillo: ['gelb', '#ffd21f'],
    verde: ['grün', '#3aa648'],
    naranja: ['orange', '#ff8a1f'],
    morado: ['lila', '#8a4fc7'],
    rosa: ['rosa', '#ff9ccb'],
    negro: ['schwarz', '#16181a'],
    blanco: ['weiß', '#ffffff'],
    uno: ['eins', 1],
    dos: ['zwei', 2],
    tres: ['drei', 3],
    cuatro: ['vier', 4],
    cinco: ['fünf', 5],
    seis: ['sechs', 6],
    siete: ['sieben', 7],
    ocho: ['acht', 8],
    nueve: ['neun', 9],
    diez: ['zehn', 10],
    manzana: ['Apfel', '🍎', 'la'],
    plátano: ['Banane', '🍌', 'el'],
    pan: ['Brot', '🍞', 'el'],
    queso: ['Käse', '🧀', 'el'],
    leche: ['Milch', '🥛', 'la'],
    helado: ['Eis', '🍦', 'el'],
    fresa: ['Erdbeere', '🍓', 'la'],
    tarta: ['Torte', '🍰', 'la'],
    mamá: ['Mama', '👩'],
    papá: ['Papa', '👨'],
    abuela: ['Oma', '👵', 'la'],
    abuelo: ['Opa', '👴', 'el'],
    bebé: ['Baby', '👶', 'el'],
    hermana: ['Schwester', '👧', 'la'],
    hermano: ['Bruder', '👦', 'el']
  };
  const FOOD = ['manzana', 'plátano', 'pan', 'queso', 'leche', 'helado', 'fresa', 'tarta'];
  const COLOURS = ['rojo', 'azul', 'amarillo', 'verde', 'naranja', 'morado'];
  const NUMBERS = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  const ANIMALS = ['perro', 'gato', 'vaca', 'caballo', 'pez', 'rana', 'conejo', 'pájaro'];
  const FAMILY = ['mamá', 'papá', 'abuela', 'abuelo', 'bebé'];
  const ALL_COLOURS = [...COLOURS, 'rosa', 'negro', 'blanco'];
  const ALL_FAMILY = [...FAMILY, 'hermana', 'hermano'];

  const sets = [
    // ---------- Ohne Lesen ----------
    {
      id: 'ek1',
      liest: false,
      title: 'Tiere auf Spanisch',
      icon: ['🐱', '🐟'],
      w: ANIMALS.slice(0, 6),
      frage: true,
      spiele: [['cards'], ['ear', 3], ['doors'], ['ear', 2], ['memo']]
    },
    {
      id: 'ek2',
      liest: false,
      title: 'Farben auf Spanisch',
      icon: ['🖍️', '🌈'],
      w: COLOURS,
      spiele: [['cards'], ['ear', 3], ['paint', 2], ['memo']]
    },
    {
      id: 'ek3',
      liest: false,
      title: 'Zahlen auf Spanisch',
      icon: ['🖐️', '🦴'],
      w: NUMBERS.slice(0, 5),
      spiele: [['cards'], ['count', 3], ['ear', 4], ['count', 1]]
    },
    {
      id: 'ek4',
      liest: false,
      title: 'Essen auf Spanisch',
      icon: ['🍌', '🧀'],
      w: FOOD,
      spiele: [['cards'], ['ear', 3], ['basket', 2], ['memo'], ['basket', 1]]
    },
    {
      id: 'ek5',
      liest: false,
      title: 'Familie auf Spanisch',
      icon: ['👶', '👴'],
      w: FAMILY,
      frage: true,
      spiele: [['cards'], ['doors'], ['ear', 3], ['memo'], ['doors']]
    },
    // ---------- Mit Lesen ----------
    {
      id: 'eg1',
      liest: true,
      title: 'Tierrätsel',
      hr: '¿Quién soy?',
      icon: ['🐰', '🐸'],
      w: ANIMALS,
      riddles: [
        ['Vivo en el agua y no hablo.', 'Ich lebe im Wasser und spreche nicht.', 'pez'],
        ['Tengo orejas largas y me gustan las zanahorias.', 'Ich habe lange Ohren und mag Karotten.', 'conejo'],
        ['Doy leche y como hierba.', 'Ich gebe Milch und fresse Gras.', 'vaca'],
        ['Soy verde y salto mucho.', 'Ich bin grün und hüpfe viel.', 'rana'],
        ['Tengo alas y canto.', 'Ich habe Flügel und singe.', 'pájaro']
      ],
      spiele: [['cards'], ['read', 2], ['memo'], ['spell', 2], ['riddle', 3], ['write', 2]]
    },
    {
      id: 'eg2',
      liest: true,
      title: 'Farben',
      hr: 'Los colores',
      icon: ['🎨', '🌈'],
      w: ALL_COLOURS,
      spiele: [['cards'], ['read', 1], ['memo'], ['paint', 1], ['trans', 2], ['back', 2], ['spell', 1], ['write', 2]]
    },
    {
      id: 'eg3',
      liest: true,
      title: 'Zahlen bis 10',
      hr: 'Los números',
      icon: ['🦴', '🔟'],
      w: NUMBERS,
      spiele: [['cards'], ['count', 2], ['memo'], ['ear', 2], ['trans', 1], ['back', 2], ['spell', 1], ['write', 2]]
    },
    {
      id: 'eg4',
      liest: true,
      title: 'Einkaufen',
      hr: 'La compra',
      icon: ['🍓', '🍞'],
      w: FOOD,
      help: { basket: 'Einkaufszettel: Leg alles in den Korb.' },
      sentences: [
        ['Me gusta el queso.', 'Ich mag Käse.', 'queso'],
        ['Quiero un helado, por favor.', 'Ich möchte ein Eis, bitte.', 'helado'],
        ['La fresa es roja.', 'Die Erdbeere ist rot.', 'fresa'],
        ['¿Dónde está la leche?', 'Wo ist die Milch?', 'leche']
      ],
      spiele: [['cards'], ['basket', 2], ['memo'], ['back', 2], ['spell', 1], ['sentence', 3], ['write', 2]]
    },
    {
      id: 'eg5',
      liest: true,
      title: 'Meine Familie',
      hr: 'Mi familia',
      icon: ['👵', '👦'],
      w: ALL_FAMILY,
      sentences: [
        ['Esta es mi hermana.', 'Das ist meine Schwester.', 'hermana'],
        ['Mi abuelo tiene un perro.', 'Mein Opa hat einen Hund.', 'abuelo'],
        ['¡Gracias, abuela!', 'Danke, Oma!', 'abuela']
      ],
      spiele: [['cards'], ['ear', 2], ['memo'], ['trans', 2], ['spell', 1], ['sentence', 2], ['write', 2]]
    },
    {
      id: 'eg6',
      liest: true,
      title: 'Bunt gemischt',
      hr: 'Todo mezclado',
      icon: ['🔀', '⭐'],
      w: [...ANIMALS, ...ALL_COLOURS, ...NUMBERS, ...FOOD, ...ALL_FAMILY],
      mix: true,
      spiele: [['trans', 3], ['back', 4], ['memo'], ['ear', 3], ['write', 2]]
    }
  ];

  const HELP = { trans: 'Wie heißt das auf Spanisch?', write: 'Schreib es auf Spanisch.' };
  const es = t => 'es:' + t;
  for (const [w, [de, pic, article]] of Object.entries(words))
    KIDS.words[es(w)] = [de, pic, article ? [`${article} ${w}`] : []];
  const text = ([t, de, w]) => [es(t), de, es(w)];
  for (const s of sets)
    KIDS.sets.push({
      ...s,
      lang: 'es',
      w: s.w.map(es),
      help: { ...HELP, ...s.help },
      ...(s.sentences ? { sentences: s.sentences.map(text) } : {}),
      ...(s.riddles ? { riddles: s.riddles.map(text) } : {})
    });
  KIDS.spanish = {
    hello: es('¡Hola!'),
    praise: ['¡Muy bien!', '¡Genial!', '¡Bravo!'].map(es),
    question: w => es(`¿Dónde está ${KIDS.words[w][2][0] || w.slice(3)}?`)
  };
}
