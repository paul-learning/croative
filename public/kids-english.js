// Englisch für Kinder, mit und ohne Lesen. Ergänzt KIDS aus kids-course.js, die Spiele sind dieselben.
// Englische Texte tragen überall „en:“ davor. So stoßen sie nicht mit kroatischen zusammen (banana, pet, sir).
// Hier in den Listen steht es noch nicht, das ergänzt der Code ganz unten.
//
// words: Englisch → [Deutsch, Bild]. Bild wie in kids-course.js, Zahlen erscheinen mit Lesen als Ziffer.
//   [Name, Farbe] ist ein Kleidungsstück aus kids-art.js. Ein dritter Eintrag nennt, was beim Schreiben auch gilt.
// the: Diese Wörter bekommen in der Frage „Where is the dog?“ ein „the“, Mama, Papa, Oma und Opa nicht.
// wear: Kleidungsstück → Artikel davor. Mit den Farben ergibt das „a red skirt“ oder „red boots“.
{
  const words = {
    grey: ['grau', '#8d9499'],
    red: ['rot', '#e0303f'],
    brown: ['braun', '#8a5a33'],
    black: ['schwarz', '#16181a'],
    purple: ['lila', '#8a4fc7'],
    pink: ['rosa', '#ff9ccb'],
    blue: ['blau', '#2673d9'],
    yellow: ['gelb', '#ffd21f'],
    white: ['weiß', '#ffffff'],
    orange: ['orange', '#ff8a1f'],
    green: ['grün', '#3aa648'],
    skirt: ['Rock', ['skirt', '#e8628f']],
    trousers: ['Hose', ['trousers', '#a08a5b']],
    jacket: ['Jacke', ['jacket', '#3aa648']],
    pullover: ['Pulli', ['pullover', '#e0303f']],
    dress: ['Kleid', ['dress', '#8a4fc7']],
    'T-shirt': ['kurzärmliges Shirt', ['T-shirt', '#59b7e8']],
    boots: ['Stiefel', ['boots', '#8a5a33']],
    pyjama: ['Schlafanzug', ['pyjama', '#8fc4ee'], ['pyjamas']],
    'long-sleeved T-shirt': ['langärmliges Shirt', ['long-sleeved T-shirt', '#ff8a1f']],
    raincoat: ['Regenmantel', ['raincoat', '#ffd21f']],
    tights: ['Strumpfhose', ['tights', '#c06fae']],
    jeans: ['Jeans', ['jeans', '#3d6da8']],
    'a guitar': ['die Gitarre', '🎸'],
    'a poster': ['das Poster', '@poster'],
    'a skateboard': ['das Skateboard', '🛹'],
    'a football': ['der Fußball', '⚽'],
    'a book': ['das Buch', '📖'],
    'a basketball': ['der Basketball', '🏀'],
    'a comic': ['der Comic', '@comic'],
    one: ['eins', 1],
    two: ['zwei', 2],
    three: ['drei', 3],
    four: ['vier', 4],
    five: ['fünf', 5],
    six: ['sechs', 6],
    seven: ['sieben', 7],
    eight: ['acht', 8],
    nine: ['neun', 9],
    ten: ['zehn', 10],
    dog: ['Hund', '🐶'],
    cat: ['Katze', '🐱'],
    horse: ['Pferd', '🐴'],
    rabbit: ['Hase', '🐰'],
    bird: ['Vogel', '🐦'],
    fish: ['Fisch', '🐟'],
    mouse: ['Maus', '🐭'],
    frog: ['Frosch', '🐸'],
    apple: ['Apfel', '🍎'],
    banana: ['Banane', '🍌'],
    bread: ['Brot', '🍞'],
    cheese: ['Käse', '🧀'],
    milk: ['Milch', '🥛'],
    egg: ['Ei', '🥚'],
    cake: ['Kuchen', '🍰'],
    'ice cream': ['Eis', '🍦'],
    mummy: ['Mama', '👩'],
    daddy: ['Papa', '👨'],
    grandma: ['Oma', '👵'],
    grandpa: ['Opa', '👴'],
    baby: ['Baby', '👶']
  };
  const COLOURS = ['grey', 'red', 'brown', 'black', 'purple', 'pink', 'blue', 'yellow', 'white', 'orange', 'green'];
  const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const CLOTHES1 = ['skirt', 'trousers', 'jacket', 'pullover', 'dress', 'T-shirt'];
  const CLOTHES2 = ['boots', 'pyjama', 'long-sleeved T-shirt', 'raincoat', 'tights', 'jeans'];
  const ANIMALS = ['dog', 'cat', 'horse', 'rabbit', 'bird', 'fish', 'mouse', 'frog'];
  const FOOD = ['apple', 'banana', 'bread', 'cheese', 'milk', 'egg', 'cake', 'ice cream'];
  const THINGS = ['a guitar', 'a poster', 'a skateboard', 'a football', 'a book', 'a basketball', 'a comic'];

  const sets = [
    // ---------- Mit Lesen ----------
    {
      id: 'e1',
      title: 'Farben',
      hr: 'Colours',
      icon: ['🎨', '🌈'],
      w: COLOURS,
      spiele: [['cards'], ['read', 1], ['memo'], ['paint', 1], ['trans', 2], ['back', 2], ['spell', 2], ['write', 4]]
    },
    {
      id: 'e2',
      title: 'Kleiderschrank',
      hr: 'Clothes',
      icon: ['👗', '👕'],
      w: CLOTHES1,
      sentences: [
        ['I like my red dress.', 'Ich mag mein rotes Kleid.', 'dress'],
        ['This is my jacket.', 'Das ist meine Jacke.', 'jacket'],
        ['My skirt is pink.', 'Mein Rock ist rosa.', 'skirt']
      ],
      spiele: [['cards'], ['memo'], ['ear', 2], ['trans', 2], ['back', 2], ['spell', 2], ['write', 3], ['sentence', 1]]
    },
    {
      id: 'e3',
      title: 'Koffer packen',
      hr: 'More clothes',
      icon: ['🧳', '👖'],
      w: CLOTHES2,
      help: { basket: 'Packliste: Leg alles in den Korb.' },
      sentences: [
        ['Where are my boots?', 'Wo sind meine Stiefel?', 'boots'],
        ['My raincoat is yellow.', 'Mein Regenmantel ist gelb.', 'raincoat'],
        ['I like my new jeans.', 'Ich mag meine neue Jeans.', 'jeans']
      ],
      spiele: [
        ['cards'],
        ['memo'],
        ['basket', 1],
        ['trans', 2],
        ['back', 2],
        ['spell', 2],
        ['write', 3],
        ['sentence', 1]
      ]
    },
    {
      id: 'e4',
      title: 'Meine Sachen',
      hr: 'My things',
      icon: ['🎸', '🛹'],
      w: THINGS,
      sentences: [
        ['I have got a guitar.', 'Ich habe eine Gitarre.', 'a guitar'],
        ['This is my skateboard.', 'Das ist mein Skateboard.', 'a skateboard'],
        ['Where is my book?', 'Wo ist mein Buch?', 'a book']
      ],
      spiele: [['cards'], ['memo'], ['ear', 2], ['trans', 2], ['back', 2], ['spell', 1], ['write', 3], ['sentence', 1]]
    },
    {
      id: 'e5',
      title: 'Zahlen bis 10',
      hr: 'Numbers',
      icon: ['🦴', '🔟'],
      w: NUMBERS,
      spiele: [['cards'], ['count', 2], ['memo'], ['ear', 2], ['trans', 1], ['back', 2], ['spell', 2], ['write', 4]]
    },
    {
      id: 'e6',
      title: 'Kleider färben',
      hr: 'Colourful clothes',
      icon: ['🖌️', '👢'],
      w: ['red', 'blue', 'green', 'yellow', 'pink', 'purple'],
      spiele: [['look', 5], ['wardrobe']]
    },
    {
      id: 'e7',
      title: 'Heft-Check',
      hr: 'Mix it up',
      icon: ['📒', '🔀'],
      w: [...COLOURS, ...CLOTHES1, ...CLOTHES2, ...THINGS, ...NUMBERS],
      mix: true,
      spiele: [['trans', 3], ['back', 4], ['memo'], ['ear', 2], ['write', 6]]
    },
    {
      id: 'e8',
      title: 'Tiere',
      hr: 'Animals',
      icon: ['🐶', '🐭'],
      w: ANIMALS,
      sentences: [
        ['The cat is black.', 'Die Katze ist schwarz.', 'cat'],
        ['I have got a dog.', 'Ich habe einen Hund.', 'dog'],
        ['The frog is green.', 'Der Frosch ist grün.', 'frog']
      ],
      spiele: [['cards'], ['doors'], ['memo'], ['trans', 2], ['back', 2], ['spell', 2], ['write', 2], ['sentence', 1]]
    },
    {
      id: 'e9',
      title: 'Einkaufen',
      hr: 'Food',
      icon: ['🍎', '🍦'],
      w: FOOD,
      help: { basket: 'Einkaufszettel: Leg alles in den Korb.' },
      sentences: [
        ['I like cheese.', 'Ich mag Käse.', 'cheese'],
        ['Can I have an ice cream, please?', 'Kann ich bitte ein Eis haben?', 'ice cream'],
        ['The banana is yellow.', 'Die Banane ist gelb.', 'banana']
      ],
      spiele: [
        ['cards'],
        ['basket', 1],
        ['memo'],
        ['trans', 2],
        ['back', 2],
        ['spell', 2],
        ['write', 2],
        ['sentence', 2]
      ]
    },
    // ---------- Spielplatz ----------
    {
      id: 'e10',
      title: 'Bingo',
      hr: 'Listen!',
      icon: ['🎱', '👂'],
      spiele: [['bingo', 3]]
    },
    {
      id: 'e11',
      title: 'Suchsel',
      hr: 'Word search',
      icon: ['🔎', '🔤'],
      spiele: [['search', 2]]
    },
    {
      id: 'e17',
      title: 'Verbinden',
      hr: 'Match them!',
      icon: ['✍️', '🔗'],
      spiele: [['match', 3]]
    },
    {
      id: 'e12',
      title: 'Kreuzworträtsel',
      hr: 'Crossword',
      icon: ['✏️', '🧩'],
      spiele: [['cross', 2]]
    },
    {
      id: 'e13',
      title: 'Geheimwort',
      hr: 'Secret word',
      icon: ['🐲', '💤'],
      spiele: [['secret', 5]]
    },
    {
      id: 'e14',
      title: 'Aufräumen',
      hr: 'Tidy up!',
      icon: ['📦', '🧦'],
      unsure: ['en:orange', 'en:fish'], // passen auch zu Food
      clash: ['Clothes', 'My things'],
      spiele: [['sort', 2]]
    },
    {
      id: 'e15',
      title: 'Was fehlt?',
      hr: "What's missing?",
      icon: ['👀', '❓'],
      spiele: [['missing', 5]]
    },
    {
      id: 'e16',
      title: 'Schatzsuche',
      hr: 'Treasure hunt',
      icon: ['🎲', '💎'],
      spiele: [['trail']]
    },
    // ---------- Ohne Lesen ----------
    // Stehen hinten, weil „Heft-Check“ seine falschen Antworten aus dem ersten Set mit dem Wort nimmt
    {
      id: 'ak1',
      liest: false,
      title: 'Tiere auf Englisch',
      icon: ['🐶', '🐰'],
      w: ['dog', 'cat', 'horse', 'rabbit', 'fish', 'frog'],
      frage: true,
      spiele: [['cards'], ['ear', 3], ['doors'], ['ear', 2], ['memo']]
    },
    {
      id: 'ak2',
      liest: false,
      title: 'Farben auf Englisch',
      icon: ['🎨', '🖍️'],
      w: ['red', 'blue', 'yellow', 'green', 'orange', 'purple'],
      spiele: [['cards'], ['ear', 3], ['paint', 2], ['memo']]
    },
    {
      id: 'ak3',
      liest: false,
      title: 'Zahlen auf Englisch',
      icon: ['🖐️', '🦴'],
      w: NUMBERS.slice(0, 5),
      spiele: [['cards'], ['count', 3], ['ear', 4], ['count', 1]]
    },
    {
      id: 'ak4',
      liest: false,
      title: 'Essen auf Englisch',
      icon: ['🍎', '🍦'],
      w: FOOD,
      spiele: [['cards'], ['ear', 3], ['basket', 2], ['memo'], ['basket', 1]]
    },
    {
      id: 'ak5',
      liest: false,
      title: 'Familie auf Englisch',
      icon: ['👵', '👶'],
      w: ['mummy', 'daddy', 'grandma', 'grandpa', 'baby'],
      frage: true,
      spiele: [['cards'], ['doors'], ['ear', 3], ['memo'], ['doors']]
    },
    {
      id: 'ak6',
      liest: false,
      title: 'Kleidung auf Englisch',
      icon: ['👗', '👕'],
      w: ['trousers', 'jacket', 'dress', 'T-shirt', 'skirt', 'boots'],
      spiele: [['cards'], ['ear', 3], ['basket', 2], ['memo'], ['ear', 2]]
    }
  ];

  const en = t => 'en:' + t;
  // Der Spielplatz mischt alles, was in den Sets mit Lesen vorkommt
  const TOPICS = [
    ['Colours', '🎨', COLOURS],
    ['Clothes', '👗', [...CLOTHES1, ...CLOTHES2]],
    ['My things', '🎸', THINGS],
    ['Numbers', '🔟', NUMBERS],
    ['Animals', '🐾', ANIMALS],
    ['Food', '🍎', FOOD]
  ];
  for (const s of sets)
    if (!s.w)
      Object.assign(s, {
        extra: true,
        mix: true,
        w: TOPICS.flatMap(t => t[2]),
        topics: TOPICS.map(([name, pic, list]) => [name, pic, list.map(en)])
      });
  for (const [w, x] of Object.entries(words)) KIDS.words[en(w)] = x;
  for (const s of sets)
    KIDS.sets.push({
      liest: true,
      ...s,
      lang: 'en',
      w: s.w.map(en),
      ...(s.sentences ? { sentences: s.sentences.map(([t, de, w]) => [en(t), de, en(w)]) } : {})
    });
  const the = [...ANIMALS, 'baby'];
  KIDS.english = {
    hello: en('Hello!'),
    praise: ['Well done!', 'Great!', 'Super!'].map(en),
    question: w => en(`Where is ${the.includes(w.slice(3)) ? 'the ' : ''}${w.slice(3)}?`),
    wear: Object.fromEntries(
      Object.entries({
        skirt: 'a ',
        trousers: '',
        jacket: 'a ',
        dress: 'a ',
        'T-shirt': 'a ',
        boots: '',
        raincoat: 'a '
      }).map(([w, article]) => [en(w), article])
    ),
    phrase: (colour, w) => en(KIDS.english.wear[w] + colour.slice(3) + ' ' + w.slice(3))
  };
}
