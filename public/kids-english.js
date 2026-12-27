// Englisch für Kinder, die schon lesen. Ergänzt KIDS aus kids-course.js, die Spiele sind dieselben.
// Englische Texte tragen überall „en:“ davor. So stoßen sie nicht mit kroatischen zusammen (banana, pet, sir).
// Hier in den Listen steht es noch nicht, das ergänzt der Code ganz unten.
//
// words: Englisch → [Deutsch, Bild]. Bild wie in kids-course.js, Zahlen erscheinen als Ziffer.
//   [Name, Farbe] ist ein Kleidungsstück aus kids-art.js. Ein dritter Eintrag nennt, was beim Schreiben auch gilt.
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
    'ice cream': ['Eis', '🍦']
  };
  const COLOURS = ['grey', 'red', 'brown', 'black', 'purple', 'pink', 'blue', 'yellow', 'white', 'orange', 'green'];
  const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const CLOTHES1 = ['skirt', 'trousers', 'jacket', 'pullover', 'dress', 'T-shirt'];
  const CLOTHES2 = ['boots', 'pyjama', 'long-sleeved T-shirt', 'raincoat', 'tights', 'jeans'];
  const THINGS = ['a guitar', 'a poster', 'a skateboard', 'a football', 'a book', 'a basketball', 'a comic'];

  const sets = [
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
      w: ['dog', 'cat', 'horse', 'rabbit', 'bird', 'fish', 'mouse', 'frog'],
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
      w: ['apple', 'banana', 'bread', 'cheese', 'milk', 'egg', 'cake', 'ice cream'],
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
    }
  ];

  const en = t => 'en:' + t;
  for (const [w, x] of Object.entries(words)) KIDS.words[en(w)] = x;
  for (const s of sets)
    KIDS.sets.push({
      ...s,
      liest: true,
      lang: 'en',
      w: s.w.map(en),
      ...(s.sentences ? { sentences: s.sentences.map(([t, de, w]) => [en(t), de, en(w)]) } : {})
    });
  KIDS.english = {
    hello: en('Hello!'),
    praise: ['Well done!', 'Great!', 'Super!'].map(en),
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
