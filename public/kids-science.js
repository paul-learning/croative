// Sachkunde für Kinder, die schon lesen. Ergänzt KIDS aus kids-course.js wie kids-english.js.
// Die Themen folgen dem Unterricht, die Texte sind selbst geschrieben. Keine Arbeitsblätter abschreiben oder abfotografieren.
// Deutsche Texte tragen „de:“ davor. Hier in den Listen steht es noch nicht, das ergänzt der Code ganz unten.
//
// words: Begriff mit Artikel → [Erklärung, Bild]. Die Erklärung muss den Begriff allein eindeutig machen.
// sets, zusätzlich zu kids-course.js:
//   quiz: [Frage, richtig, falsch, falsch, Erklärung danach]
//   loesung: Lösungswort, jede Quizfrage bringt einen Buchstaben. Es braucht genau so viele Fragen wie Buchstaben.
//   facts: [Satz, stimmt er?, Erklärung danach]
//   gaps: Text mit [Lücken]
//   order: [Frage, Schritte in der richtigen Reihenfolge]
//   fehler: Text aus gaps mit [richtig|falsch]
//   sort: [Frage, [Kiste, Bild, was hineingehört]]
{
  const words = {
    'das Herz': ['pumpt Blut durch den Körper', '@herz'],
    'die Lunge': ['holt Sauerstoff aus der Luft', '@lunge'],
    'der Magen': ['macht aus Essen einen Brei', '@magen'],
    'die Leber': ['liegt rechts im Bauch und holt Gift aus dem Blut', '@leber'],
    'die Nieren': ['filtern das Blut, dabei entsteht Urin', '@nieren'],
    'der Darm': ['ist 8 bis 9 Meter lang und verdaut das Essen', '@darm'],
    'das Gehirn': ['steuert den Körper und merkt sich alles', '@gehirn'],
    'die Blase': ['sammelt den Urin', '@blase'],
    'der Dünndarm': ['langer, dünner Schlauch nach dem Magen', '@duenndarm'],
    'der Dickdarm': ['dicker Schlauch, der letzte Teil des Darms', '@dickdarm'],
    'das Kugelgelenk': ['kreist in alle Richtungen', '@kugelgelenk'],
    'das Scharniergelenk': ['klappt auf und zu wie ein Buch', '@scharniergelenk'],
    'das Sattelgelenk': ['geht zur Seite und auf und ab', '@sattelgelenk'],
    'das Mitglied': ['Jemand, der zu einem Verein gehört', null],
    'die Spende': ['Geld, das man schenkt, um zu helfen', null],
    'die Sicherheit': ['Schutz vor Gefahr', null],
    'der Gewinn': ['Geld, das beim Verkaufen übrig bleibt', null],
    'die Rettung': ['Hilfe in großer Not', null]
  };
  const ORGANS = [
    'das Herz',
    'die Lunge',
    'der Magen',
    'die Leber',
    'die Nieren',
    'der Darm',
    'das Gehirn',
    'die Blase'
  ];
  const JOINTS = ['das Kugelgelenk', 'das Scharniergelenk', 'das Sattelgelenk'];
  const HEART = [
    ['Wie groß ist dein Herz ungefähr?', 'wie deine Faust', 'wie eine Erbse', 'wie dein Kopf', ''],
    ['Woraus besteht das Herz vor allem?', 'aus Muskeln', 'aus Knochen', 'aus Luft', ''],
    ['Wie viele Kammern hat das Herz?', 'vier', 'eine', 'zehn', 'Zwei pumpen das Blut hinaus, zwei saugen es an.'],
    ['Auf welcher Seite liegt das Herz eher?', 'links', 'rechts', 'im Bauch', ''],
    ['Woraus besteht die Lunge?', 'aus zwei Lungenflügeln', 'aus vier Kammern', 'aus einem Schlauch', ''],
    [
      'Wie kommt der Sauerstoff in das Blut?',
      'über kleine Adern in der Lunge',
      'über den Magen',
      'über die Blase',
      'In der Lunge sind sehr viele kleine Adern.'
    ]
  ];
  const BELLY = [
    ['Wie lang ist der Darm?', '8 bis 9 Meter', '3 bis 4 Meter', '1 Meter', 'Das ist länger als ein Auto!'],
    [
      'Du baust einen Magen aus einer Tüte mit Keksen und Wasser. Was ist das Wasser?',
      'die Magensäure',
      'das Blut',
      'der Urin',
      'Die Tüte ist der Magen und die Kekse sind das Essen.'
    ],
    ['Was passiert mit dem Essen im Magen?', 'Es wird zu Brei.', 'Es wird zu Blut.', 'Es wird zu Luft.', ''],
    ['Was holt die Leber aus dem Blut?', 'gefährliche Giftstoffe', 'Kekse', 'Knochen', '']
  ];
  const FILTER = [
    [
      'Welches Organ arbeitet wie ein Kaffeefilter?',
      'die Nieren',
      'das Gehirn',
      'das Herz',
      'Die Nieren filtern das Blut.'
    ],
    ['Was ist in der Blase?', 'Urin', 'Blut', 'Essen', 'Er kommt aus den Nieren.'],
    ['Womit erinnerst du dich an Sachen?', 'mit dem Gehirn', 'mit der Leber', 'mit der Lunge', ''],
    ['Wer steuert deinen Körper?', 'das Gehirn', 'der Magen', 'die Blase', '']
  ];
  const MOVES = [
    ['Welches Gelenk hat deine Schulter?', ...JOINTS.map(x => x.slice(4)), 'Du kannst den Arm kreisen lassen.'],
    [
      'Welches Gelenk hat deine Hüfte?',
      ...JOINTS.map(x => x.slice(4)),
      'Du kannst das Bein in alle Richtungen bewegen.'
    ],
    [
      'Welches Gelenk hat dein Knie?',
      'Scharniergelenk',
      'Kugelgelenk',
      'Sattelgelenk',
      'Das Knie klappt auf und zu wie ein Buch.'
    ],
    [
      'Welches Gelenk hat dein Daumen?',
      'Sattelgelenk',
      'Kugelgelenk',
      'Scharniergelenk',
      'Es sieht aus wie ein Reitsattel.'
    ],
    [
      'Wozu brauchen wir Gelenke?',
      'damit wir uns bewegen können',
      'damit wir atmen können',
      'damit wir wachsen',
      'Ohne Gelenke könntest du Arme und Beine nicht beugen.'
    ]
  ];

  const sets = [
    {
      id: 'sk1',
      title: 'Unsere Organe',
      hr: 'Was ist wo im Körper?',
      icon: ['@koerper'],
      w: ORGANS,
      spiele: [['cards'], ['memo'], ['name', 3], ['body'], ['job', 4]]
    },
    {
      id: 'sk2',
      title: 'Herz und Lunge',
      hr: 'Blut und Luft',
      icon: ['@herz', '@lunge'],
      w: ['das Herz', 'die Lunge'],
      gaps: [
        'Das Herz ist wie eine [Pumpe]. Es besteht aus [Muskeln]. Es versorgt den Körper mit [Blut]. Das Klopfen heißt [Herzschlag].',
        'Die Lunge hat zwei [Lungenflügel]. Sie holt [Sauerstoff] aus der Luft. Über kleine [Adern] kommt er ins Blut.'
      ],
      quiz: HEART,
      facts: [
        ['Auch viele Tiere haben ein Herz.', true, ''],
        ['Den Herzschlag kann man hören.', true, 'Leg dein Ohr auf die Brust von jemandem.'],
        ['Das Herz macht nachts Pause.', false, 'Es schlägt immer, auch wenn du schläfst.']
      ],
      spiele: [['pump'], ['gaps', 2], ['quiz', 4], ['fact', 2]]
    },
    {
      id: 'sk3',
      title: 'Magen, Darm, Leber',
      hr: 'Der Weg des Essens',
      icon: ['@magen', '@darm'],
      w: ['der Magen', 'die Leber', 'der Dünndarm', 'der Dickdarm'],
      quiz: BELLY,
      order: [['Welchen Weg nimmt das Essen?', ['Mund', 'Magen', 'Dünndarm', 'Dickdarm', 'Toilette']]],
      spiele: [['cards'], ['order'], ['name', 2], ['task', 2], ['quiz', 3], ['spell', 2], ['write', 2]]
    },
    {
      id: 'sk4',
      title: 'Nieren, Blase, Gehirn',
      hr: 'Filtern und denken',
      icon: ['@nieren', '@gehirn'],
      w: ['die Nieren', 'die Blase', 'das Gehirn', 'die Leber'],
      gaps: [
        'Die Nieren [filtern] das Blut. Sie ziehen Wasser heraus. Dabei entsteht [Urin]. Er sammelt sich in der [Blase].'
      ],
      quiz: FILTER,
      facts: [
        ['Die Blase ist niemals voll.', false, 'Wenn sie voll ist, musst du auf die Toilette.'],
        ['Der Urin kommt aus den Nieren.', true, ''],
        ['In der Blase ist Urin.', true, '']
      ],
      order: [['Welchen Weg nimmt der Urin?', ['Nieren', 'Blase', 'Toilette']]],
      spiele: [['cards'], ['gaps', 1], ['order'], ['quiz', 3], ['fact', 2], ['spell', 2], ['write', 2]]
    },
    {
      id: 'sk5',
      title: 'Gelenke',
      hr: 'So bewegst du dich',
      icon: ['@kugelgelenk', '@scharniergelenk'],
      w: JOINTS,
      quiz: MOVES,
      facts: [
        ['Ein Scharniergelenk geht in alle Richtungen.', false, 'Es geht nur in eine Richtung, wie eine Tür.'],
        ['Mit steifem Knie klappt keine Kniebeuge.', true, 'Probier es aus!'],
        ['Mit steifem Ellenbogen kannst du dich am Kopf kratzen.', false, 'Du kommst nicht hin. Probier es aus!']
      ],
      spiele: [['cards'], ['name', 2], ['quiz', 5], ['task', 2], ['fact', 2], ['spell', 1], ['write', 1]]
    },
    {
      id: 'sk6',
      title: 'Baderegeln',
      hr: 'Finde das Lösungswort',
      icon: ['🏊', '🌊'],
      w: [],
      loesung: 'SCHWIMMBAD',
      quiz: [
        [
          'Du fühlst dich krank. Warum gehst du nicht schwimmen?',
          'Der Körper braucht die Kraft zum Gesundwerden.',
          'Das Wasser wird davon kalt.',
          'Kranke dürfen nicht nass werden.',
          ''
        ],
        [
          'Warum gehst du nicht mit vollem Bauch ins Wasser?',
          'Der Körper hat mit dem Verdauen zu tun.',
          'Du gehst sofort unter.',
          'Das Essen wird nass.',
          'Auch mit ganz leerem Magen fehlt dir die Kraft.'
        ],
        [
          'Wie tief darf ins Wasser, wer nicht schwimmen kann?',
          'nur bis zum Bauch',
          'bis zum Hals',
          'bis zur Nase',
          'Und nur, wenn ein Erwachsener dabei ist.'
        ],
        [
          'Warum rufst du nie zum Spaß um Hilfe?',
          'Die Retter fehlen dann bei einem echten Notfall.',
          'Das ist zu laut.',
          'Das hört niemand.',
          'In echter Gefahr rufst du sofort und laut!'
        ],
        [
          'Warum schwimmst du nicht zu weit hinaus?',
          'Die Kraft könnte ausgehen.',
          'Dort ist das Wasser salzig.',
          'Dort ist es langweilig.',
          'Du musst auch noch zurückkommen.'
        ],
        [
          'Warum badest du nicht, wo Boote fahren?',
          'Sie könnten dich überfahren.',
          'Sie machen Wellen kaputt.',
          'Dort gibt es keine Fische.',
          'Vom Boot aus sieht man Schwimmer schlecht.'
        ],
        [
          'Es donnert. Was machst du?',
          'sofort raus aus dem Wasser',
          'untertauchen',
          'weiterschwimmen',
          'Wasser leitet den Strom vom Blitz weiter.'
        ],
        [
          'Warum gehört Müll nicht ins Wasser?',
          'Schmutziges Wasser macht krank.',
          'Müll kann nicht schwimmen.',
          'Der Müll wird nass.',
          ''
        ],
        [
          'Warum ist eine Luftmatratze nicht sicher?',
          'Die Luft kann herausgehen.',
          'Sie ist zu bunt.',
          'Sie ist zu schwer.',
          'Auch Schwimmtiere schützen dich nicht vor dem Ertrinken.'
        ],
        [
          'Wann darfst du ins Wasser springen?',
          'wenn es frei und tief genug ist',
          'wenn jemand unter dir schwimmt',
          'immer',
          'Sonst verletzt du dich oder andere.'
        ]
      ],
      facts: [
        ['Schwimmflügel machen dich ganz sicher.', false, 'Ein Erwachsener muss immer auf dich aufpassen.'],
        ['Bei Gewitter bleibst du im Wasser.', false, 'Raus aus dem Wasser, sobald es donnert!'],
        ['Abfall kommt in den Mülleimer.', true, '']
      ],
      gaps: [
        'Ich gehe nur ins Wasser, wenn ich mich [wohl] fühle. Bei [Gewitter] gehe ich sofort hinaus. Ich springe nur, wenn das Wasser [tief] genug ist.'
      ],
      spiele: [
        ['quiz', 10],
        ['gaps', 1],
        ['fact', 2]
      ]
    },
    {
      id: 'sk7',
      title: 'Die Wasserretter',
      hr: 'Das macht die DLRG',
      icon: ['🛟', '🚤'],
      w: ['das Mitglied', 'die Spende', 'die Sicherheit', 'der Gewinn', 'die Rettung'],
      loesung: 'RETTER',
      quiz: [
        ['Wofür steht das L in DLRG?', 'Leben', 'Luft', 'Lachen', 'Deutsche Lebens-Rettungs-Gesellschaft'],
        [
          'Was macht die DLRG?',
          'Sie rettet Menschen vor dem Ertrinken.',
          'Sie bringt Pakete.',
          'Sie löscht Feuer.',
          'Pakete bringt die DHL.'
        ],
        [
          'Warum wurde die DLRG 1913 gegründet?',
          'Kaum jemand konnte schwimmen.',
          'Es gab zu wenig Wasser.',
          'Es gab zu viele Boote.',
          ''
        ],
        ['Woher kommt das Geld der DLRG?', 'von Mitgliedern und Spenden', 'vom Verkauf von Eis', 'aus dem Meer', ''],
        [
          'Was bedeutet „ehrenamtlich“?',
          'Man hilft, ohne Geld zu bekommen.',
          'Man ist sehr alt.',
          'Man wohnt am Wasser.',
          ''
        ],
        ['Was kannst du bei der DLRG lernen?', 'Schwimmen und Retten', 'Autofahren', 'Kochen', '']
      ],
      gaps: [
        'Die DLRG rettet Menschen vor dem [Ertrinken]. Sie will keinen [Gewinn] machen. Viele [Mitglieder] helfen mit und sorgen für [Sicherheit] am Wasser.'
      ],
      spiele: [['cards'], ['gaps', 1], ['quiz', 6], ['spell', 1], ['write', 2]]
    },
    {
      id: 'sk8',
      title: 'Probe-Test',
      hr: 'Alles gemischt',
      icon: ['📝', '⭐'],
      w: [...ORGANS, 'der Dünndarm', 'der Dickdarm', ...JOINTS],
      mix: true,
      quiz: [...HEART, ...BELLY, ...FILTER, ...MOVES],
      spiele: [['name', 3], ['body'], ['job', 3], ['quiz', 6], ['write', 4]]
    }
  ];

  // ---------- Spielplatz ----------
  const ALL = [...ORGANS, 'der Dünndarm', 'der Dickdarm', ...JOINTS];
  const DLRG = ['das Mitglied', 'die Spende', 'die Sicherheit', 'der Gewinn', 'die Rettung'];
  const every = list => [...new Map(sets.flatMap(s => s[list] || []).map(x => [x[0], x])).values()];
  const extra = [
    {
      id: 'sk9',
      title: 'Suchsel',
      hr: 'Versteckte Wörter',
      icon: ['🔎', '🔤'],
      w: [...ALL, ...DLRG],
      spiele: [['search', 2]]
    },
    {
      id: 'sk16',
      title: 'Verbinden',
      hr: 'Was gehört zusammen?',
      icon: ['✍️', '🔗'],
      w: [...ALL, ...DLRG],
      spiele: [['match', 3]]
    },
    {
      id: 'sk10',
      title: 'Kreuzworträtsel',
      hr: 'Wer macht was?',
      icon: ['✏️', '🧩'],
      w: [...ALL, ...DLRG],
      spiele: [['cross', 2]]
    },
    {
      id: 'sk11',
      title: 'Fehlerdetektiv',
      hr: 'Da stimmt was nicht!',
      icon: ['🕵️', '❌'],
      w: [],
      fehler: [
        'Das Herz ist wie eine [Pumpe|Lampe]. Es besteht aus [Muskeln|Knochen]. Es versorgt den Körper mit [Blut|Saft]. Das Klopfen heißt Herzschlag.',
        'Die Lunge hat zwei [Lungenflügel|Nasenlöcher]. Sie holt [Sauerstoff|Zucker] aus der Luft. Über kleine [Adern|Straßen] kommt er ins Blut.',
        'Die Nieren [filtern|trinken] das Blut. Sie ziehen Wasser heraus. Dabei entsteht [Urin|Milch]. Er sammelt sich in der [Blase|Lunge].',
        'Ich gehe nur ins Wasser, wenn ich mich [wohl|krank] fühle. Bei [Gewitter|Sonnenschein] gehe ich sofort hinaus. Ich springe nur, wenn das Wasser [tief|schmutzig] genug ist.',
        'Die DLRG rettet Menschen vor dem [Ertrinken|Einschlafen]. Sie will keinen [Gewinn|Kuchen] machen. Viele [Mitglieder|Fische] helfen mit und sorgen für [Sicherheit|Lärm] am Wasser.'
      ],
      spiele: [['detective', 3]]
    },
    {
      id: 'sk12',
      title: 'Aufräumen',
      hr: 'Was gehört wohin?',
      icon: ['📦', '🫁'],
      w: [],
      sort: [
        [
          'Wobei hilft das im Körper?',
          [
            ['Essen verdauen', '🍎', ['der Magen', 'der Dünndarm', 'der Dickdarm']],
            ['Urin loswerden', '🚽', ['die Nieren', 'die Blase']],
            ['Luft holen', '🌬️', ['die Lunge', 'die Lungenflügel']]
          ]
        ],
        [
          'Welches Gelenk ist das?',
          [
            ['Kugelgelenk', '@kugelgelenk', ['die Schulter', 'die Hüfte', 'kreist in alle Richtungen']],
            ['Scharniergelenk', '@scharniergelenk', ['das Knie', 'der Ellenbogen', 'klappt auf und zu']],
            ['Sattelgelenk', '@sattelgelenk', ['der Daumen', 'sieht aus wie ein Reitsattel']]
          ]
        ],
        [
          'Baden: gute Idee oder gefährlich?',
          [
            [
              'Gute Idee',
              '👍',
              ['bei Donner sofort hinausgehen', 'erst schauen, dann springen', 'den Müll in den Mülleimer werfen']
            ],
            [
              'Gefährlich',
              '⚠️',
              [
                'mit vollem Bauch schwimmen',
                'allein weit hinausschwimmen',
                'baden, wo Boote fahren',
                'krank ins Wasser gehen'
              ]
            ]
          ]
        ]
      ],
      spiele: [['sort', 3]]
    },
    {
      id: 'sk13',
      title: 'Geheimwort',
      hr: 'Weck nicht den Drachen!',
      icon: ['🐲', '💤'],
      w: [...ALL, ...DLRG],
      spiele: [['secret', 5]]
    },
    {
      id: 'sk14',
      title: 'Was fehlt?',
      hr: 'Schau genau hin',
      icon: ['👀', '❓'],
      w: ORGANS,
      topics: [['Organe', '@koerper', ORGANS.map(w => 'de:' + w)]],
      spiele: [['missing', 4]]
    },
    {
      id: 'sk15',
      title: 'Schatzsuche',
      hr: 'Alle Fragen gemischt',
      icon: ['🎲', '💎'],
      w: [],
      quiz: every('quiz'),
      facts: every('facts'),
      spiele: [['trail']]
    }
  ];
  sets.push(...extra.map(s => ({ ...s, extra: true })));

  const HELP = { cards: 'Tippe auf jede Karte und lies sie durch.', write: 'Schreib das Wort.' };
  const de = t => 'de:' + t;
  for (const [w, x] of Object.entries(words)) KIDS.words[de(w)] = x;
  for (const s of sets) KIDS.sets.push({ ...s, liest: true, lang: 'sk', w: s.w.map(de), help: HELP });
  KIDS.science = { hello: de('Hallo!'), praise: ['Super gemacht!', 'Klasse!', 'Toll!'].map(de) };
  Object.assign(KIDS.help, {
    name: [null, 'Wie heißt das?'],
    job: [null, 'Wer macht das?'],
    task: [null, 'Was passt dazu?'],
    body: [null, 'Setz die Organe an ihren Platz.'],
    quiz: [null, 'Was stimmt?'],
    fact: [null, 'Stimmt das?'],
    gaps: [null, 'Welches Wort fehlt?'],
    order: [null, 'Bring es in die richtige Reihenfolge.'],
    pump: [null, 'Sei das Herz! Tippe und pumpe das Blut.']
  });
}
