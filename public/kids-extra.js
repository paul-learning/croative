// Spielplatz: bekannte Wörter der Kinder in anderer Spielform. Wird nach allen anderen kids-Inhalten geladen.
// Hier stehen Kroatisch, Spanisch und Englisch, mit und ohne Lesen. Sachkunde hat eigene Texte in kids-science.js.
// Kinder sehen ihn erst, wenn ein Erwachsener ihn für das Fach freischaltet (KIDS.playground).
{
  // Spiel: [Titel, Bilder, Spielrunden]. Die Zahl ergibt mit dem Kürzel des Fachs die id. Beides nie ändern.
  const READ = {
    10: ['Bingo', ['🎱', '👂'], [['bingo', 3]]],
    11: ['Suchsel', ['🔎', '🔤'], [['search', 2]]],
    17: ['Verbinden', ['✍️', '🔗'], [['match', 3]]],
    12: ['Kreuzworträtsel', ['✏️', '🧩'], [['cross', 2]]],
    13: ['Geheimwort', ['🐲', '💤'], [['secret', 5]]],
    14: ['Aufräumen', ['📦', '🧦'], [['sort', 2]]],
    15: ['Was fehlt?', ['👀', '❓'], [['missing', 5]]],
    16: ['Schatzsuche', ['🎲', '💎'], [['trail']]]
  };
  const PICTURES = {
    10: ['Bingo', ['🎱', '👂'], [['bingo', 2]]],
    17: ['Verbinden', ['👂', '🔗'], [['match', 3]]],
    14: ['Aufräumen', ['📦', '🧦'], [['sort', 3]]],
    15: ['Was fehlt?', ['👀', '❓'], [['missing', 4]]],
    18: ['Schatten', ['👤', '🔦'], [['shadow', 6]]],
    16: ['Schatzsuche', ['🎲', '💎'], [['trail']]]
  };
  const READ_ORDER = [10, 11, 17, 12, 13, 14, 15, 16],
    PICTURE_ORDER = [10, 17, 14, 15, 18, 16];
  // hr: Titel in der Sprache in der Reihenfolge von READ_ORDER
  // topics: [Name, Bild, Sets mit den Wörtern]. Ein Wort gehört nur zum ersten Thema, in dem es vorkommt.
  const COURSES = [
    {
      id: 'g',
      liest: true,
      help: { trans: 'Wie heißt das auf Kroatisch?' },
      hr: [
        'Slušaj!',
        'Osmosmjerka',
        'Poveži!',
        'Križaljka',
        'Tajna riječ',
        'Pospremi!',
        'Što nedostaje?',
        'Potraga za blagom'
      ],
      topics: [
        ['Životinje', '🐾', ['g1']],
        ['Tijelo', '✋', ['g2']],
        ['Namještaj', '🛏️', ['g3']],
        ['Škola', '🎒', ['g4']],
        ['Hrana', '🍎', ['g5']]
      ]
    },
    {
      id: 'eg',
      lang: 'es',
      liest: true,
      help: { trans: 'Wie heißt das auf Spanisch?' },
      hr: [
        '¡Escucha!',
        'Sopa de letras',
        '¡Une!',
        'Crucigrama',
        'Palabra secreta',
        '¡A ordenar!',
        '¿Qué falta?',
        'La búsqueda del tesoro'
      ],
      topics: [
        ['Los animales', '🐾', ['eg1']],
        ['Los colores', '🎨', ['eg2']],
        ['Los números', '🔟', ['eg3']],
        ['La comida', '🍎', ['eg4']],
        ['La familia', '🏠', ['eg5']]
      ]
    },
    {
      id: 'e',
      lang: 'en',
      liest: true,
      hr: [
        'Listen!',
        'Word search',
        'Match them!',
        'Crossword',
        'Secret word',
        'Tidy up!',
        "What's missing?",
        'Treasure hunt'
      ],
      topics: [
        ['Colours', '🎨', ['e1']],
        ['Clothes', '👗', ['e2', 'e3']],
        ['My things', '🎸', ['e4']],
        ['Numbers', '🔟', ['e5']],
        ['Animals', '🐾', ['e8']],
        ['Food', '🍎', ['e9']],
        ['Family', '🏠', ['e20']]
      ]
    },
    // Ohne Lesen steht der Name nur für Vorlesehilfen da
    ...[
      ['k', undefined],
      ['ek', 'es'],
      ['ak', 'en']
    ].map(([id, lang]) => ({
      id,
      lang,
      liest: false,
      topics: [
        ['Tiere', '🐾', [id + 1]],
        ['Farben', '🎨', [id + 2]],
        ['Zahlen', '🖐️', [id + 3]],
        ['Essen', '🍽️', [id + 4]],
        ['Familie', '🏠', [id + 5]],
        ...(id === 'ak' ? [['Kleidung', '👕', ['ak6']]] : [])
      ]
    }))
  ];

  for (const { id, lang, liest, hr, help, topics } of COURSES) {
    const seen = new Set();
    const lists = topics.map(([name, pic, ids]) => {
      const words = ids.flatMap(x => KIDS.sets.find(s => s.id === x).w).filter(w => !seen.has(w));
      words.forEach(w => seen.add(w));
      return [name, pic, words];
    });
    (liest ? READ_ORDER : PICTURE_ORDER).forEach((nr, i) => {
      const [title, icon, spiele] = (liest ? READ : PICTURES)[nr];
      KIDS.sets.push({
        id: id + nr,
        extra: true,
        mix: true,
        liest,
        ...(lang ? { lang } : {}),
        title,
        ...(liest ? { hr: hr[i] } : {}),
        icon,
        spiele,
        ...(help ? { help } : {}),
        w: [...seen],
        topics: lists,
        // Für Schatten: Themen mit klaren Formen. Käse sähe aus wie Torte.
        shapes: ['Tiere', 'Essen'],
        shapeless: ['sir', 'es:queso', 'en:cheese'],
        // Für Bingo und „Was fehlt?“: Auf dem Bild allein nicht von Mutter, Vater oder Bruder zu unterscheiden
        vague: ['en:aunt', 'en:uncle', 'en:cousin'],
        // Für Aufräumen: Wörter, die auch zum Essen passen, und Kisten, in die dasselbe gehören könnte
        unsure: ['en:orange', 'en:fish', 'es:naranja', 'es:pez', 'narančasta', 'riba'],
        clash: [
          ['Clothes', 'My things'],
          ['Namještaj', 'Škola'],
          ['Zahlen', 'Essen'] // Zahlen sind ohne Lesen so viele Äpfel
        ]
      });
    });
  }
}
