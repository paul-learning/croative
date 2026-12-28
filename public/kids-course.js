// Inhalte für die Kinder. Spielweisen stehen in kids-games.js, der Ablauf in kids.js.
// Namen echter Kinder gehören nicht hierher: Die legt man in der App an, sie liegen nur im Lernstand.
//
// words: Kroatisch → [Deutsch, Bild]. Bild: Emoji, '#rrggbb' Farbklecks, Zahl für so viele Äpfel, '@name' aus kids-art.js
// sets: id nie ändern, daran hängt, was schon gespielt wurde.
//   liest: false nur Bilder und Ton (Kind liest noch nicht), true mit Lesen und Schreiben
//   extra: true gehört auf den Spielplatz (siehe kids-extra.js)
//   topics: [Name, Bild, Wörter] teilt w dort in Themen
//   w: Wörter, frage: „Gdje je …?“ statt nur das Wort, spiele: [Art, wie oft] in dieser Reihenfolge
const KIDS = {
  words: {
    pas: ['Hund', '🐶'],
    mačka: ['Katze', '🐱'],
    krava: ['Kuh', '🐮'],
    konj: ['Pferd', '🐴'],
    riba: ['Fisch', '🐟'],
    žaba: ['Frosch', '🐸'],
    zec: ['Hase', '🐰'],
    medvjed: ['Bär', '🐻'],
    ptica: ['Vogel', '🐦'],
    crvena: ['rot', '#e0303f'],
    plava: ['blau', '#2673d9'],
    žuta: ['gelb', '#ffd21f'],
    zelena: ['grün', '#3aa648'],
    narančasta: ['orange', '#ff8a1f'],
    ljubičasta: ['lila', '#8a4fc7'],
    jedan: ['eins', 1],
    dva: ['zwei', 2],
    tri: ['drei', 3],
    četiri: ['vier', 4],
    pet: ['fünf', 5],
    jabuka: ['Apfel', '🍎'],
    banana: ['Banane', '🍌'],
    kruh: ['Brot', '🍞'],
    sir: ['Käse', '🧀'],
    mlijeko: ['Milch', '🥛'],
    sladoled: ['Eis', '🍦'],
    jagoda: ['Erdbeere', '🍓'],
    torta: ['Torte', '🍰'],
    jaje: ['Ei', '🥚'],
    mrkva: ['Karotte', '🥕'],
    mama: ['Mama', '👩'],
    tata: ['Papa', '👨'],
    baka: ['Oma', '👵'],
    djed: ['Opa', '👴'],
    beba: ['Baby', '👶'],
    oko: ['Auge', '👁️'],
    uho: ['Ohr', '👂'],
    nos: ['Nase', '👃'],
    usta: ['Mund', '👄'],
    ruka: ['Arm, Hand', '✋'],
    noga: ['Bein, Fuß', '🦶'],
    zub: ['Zahn', '🦷'],
    jezik: ['Zunge', '👅'],
    stol: ['Tisch', '@stol'],
    krevet: ['Bett', '@krevet'],
    ormar: ['Schrank', '@ormar'],
    kutija: ['Kiste', '@kutija'],
    prozor: ['Fenster', '@prozor'],
    škola: ['Schule', '🏫'],
    knjiga: ['Buch', '📖'],
    olovka: ['Bleistift', '✏️'],
    torba: ['Tasche', '🎒'],
    škare: ['Schere', '✂️'],
    ravnalo: ['Lineal', '📏']
  },
  sets: [
    // ---------- Ohne Lesen ----------
    {
      id: 'k1',
      liest: false,
      title: 'Tiere',
      hr: 'Životinje',
      icon: ['🐶', '🐸'],
      w: ['pas', 'mačka', 'krava', 'konj', 'riba', 'žaba'],
      frage: true,
      spiele: [['cards'], ['ear', 3], ['doors'], ['ear', 2], ['memo']]
    },
    {
      id: 'k2',
      liest: false,
      title: 'Farben',
      hr: 'Boje',
      icon: ['🎨', '🌈'],
      w: ['crvena', 'plava', 'žuta', 'zelena', 'narančasta', 'ljubičasta'],
      spiele: [['cards'], ['ear', 3], ['paint', 2], ['memo']]
    },
    {
      id: 'k3',
      liest: false,
      title: 'Zahlen',
      hr: 'Brojevi',
      icon: ['🦴', '🖐️'],
      w: ['jedan', 'dva', 'tri', 'četiri', 'pet'],
      spiele: [['cards'], ['count', 3], ['ear', 4], ['count', 1]]
    },
    {
      id: 'k4',
      liest: false,
      title: 'Essen',
      hr: 'Hrana',
      icon: ['🍓', '🍦'],
      w: ['jabuka', 'banana', 'kruh', 'sir', 'mlijeko', 'sladoled', 'jagoda', 'torta'],
      spiele: [['cards'], ['ear', 3], ['basket', 2], ['memo'], ['basket', 1]]
    },
    {
      id: 'k5',
      liest: false,
      title: 'Familie',
      hr: 'Obitelj',
      icon: ['👵', '👶'],
      w: ['mama', 'tata', 'baka', 'djed', 'beba'],
      frage: true,
      spiele: [['cards'], ['doors'], ['ear', 3], ['memo'], ['doors']]
    },
    // ---------- Mit Lesen ----------
    {
      id: 'g1',
      liest: true,
      title: 'Tierrätsel',
      hr: 'Tko sam ja?',
      icon: ['🐰', '🐻'],
      w: ['zec', 'medvjed', 'konj', 'krava', 'riba', 'ptica', 'žaba', 'mačka'],
      riddles: [
        ['Imam duge uši i volim mrkvu.', 'Ich habe lange Ohren und mag Karotten.', 'zec'],
        ['Živim u vodi i ne govorim.', 'Ich lebe im Wasser und spreche nicht.', 'riba'],
        ['Dajem mlijeko i volim travu.', 'Ich gebe Milch und mag Gras.', 'krava'],
        ['Velik sam i volim med.', 'Ich bin groß und mag Honig.', 'medvjed'],
        ['Zelena sam i skačem.', 'Ich bin grün und hüpfe.', 'žaba'],
        ['Imam krila i pjevam.', 'Ich habe Flügel und singe.', 'ptica']
      ],
      spiele: [['cards'], ['read', 2], ['memo'], ['spell', 2], ['riddle', 4]]
    },
    {
      id: 'g2',
      liest: true,
      title: 'Monster-Werkstatt',
      hr: 'Čudovišta',
      icon: ['👾', '👁️'],
      w: ['oko', 'uho', 'nos', 'usta', 'ruka', 'noga', 'zub', 'jezik'],
      spiele: [['cards'], ['memo'], ['spell', 1], ['monster', 4], ['studio']]
    },
    {
      id: 'g3',
      liest: true,
      title: 'Wo steckt die Katze?',
      hr: 'Gdje je mačka?',
      icon: ['🔍', '🐱'],
      w: ['stol', 'krevet', 'ormar', 'kutija', 'prozor', 'mačka'],
      spiele: [['cards'], ['read', 2], ['tip'], ['cat', 4], ['truth', 3], ['cat', 1]]
    },
    {
      id: 'g4',
      liest: true,
      title: 'Schultasche packen',
      hr: 'Škola',
      icon: ['🎒', '✏️'],
      w: ['škola', 'knjiga', 'olovka', 'torba', 'škare', 'ravnalo'],
      bag: ['knjiga', 'olovka', 'škare', 'ravnalo'], // gehört hinein
      odd: ['krava', 'riba', 'torta', 'sladoled', 'žaba', 'krevet'],
      sentences: [
        ['Ovo je moja knjiga.', 'Das ist mein Buch.', 'knjiga'],
        ['Gdje je moja olovka?', 'Wo ist mein Bleistift?', 'olovka'],
        ['Moja torba je nova.', 'Meine Tasche ist neu.', 'torba'],
        ['Idem u školu.', 'Ich gehe in die Schule.', 'škola']
      ],
      spiele: [['cards'], ['memo'], ['odd', 3], ['spell', 2], ['sentence', 3]]
    },
    {
      id: 'g5',
      liest: true,
      title: 'Bei Oma in der Küche',
      hr: 'Kod bake',
      icon: ['👵', '🍰'],
      w: ['jaje', 'mlijeko', 'jabuka', 'jagoda', 'kruh', 'sir', 'mrkva', 'torta'],
      sentences: [
        ['Baka peče tortu.', 'Oma backt eine Torte.', 'torta'],
        ['Volim jagode.', 'Ich mag Erdbeeren.', 'jagoda'],
        ['Želim sladoled, molim.', 'Ich möchte ein Eis, bitte.', 'sladoled'],
        ['Hvala, bako!', 'Danke, Oma!', 'baka']
      ],
      spiele: [['cards'], ['basket', 2], ['memo'], ['spell', 1], ['sentence', 3], ['basket', 1]]
    }
  ],
  // Gesprochene Anleitungen für Kinder, die noch nicht lesen, und der Text für die anderen
  help: {
    cards: ['Tippe auf die Bilder und hör gut zu!', 'Tippe auf jede Karte und sprich nach.'],
    ear: ['Hör gut zu und tippe auf das richtige Bild!', 'Hör zu: Welches Bild passt?'],
    doors: ['Schau genau hin! Wer versteckt sich in welchem Haus?', 'Merk dir, wer in welchem Haus steckt.'],
    memo: ['Finde immer zwei gleiche Bilder!', 'Finde Bild und Wort, die zusammengehören.'],
    count: [
      'Der Hund hat Hunger. Gib ihm so viele Knochen, wie du hörst!',
      'Gib dem Hund so viele Knochen, wie du hörst.'
    ],
    paint: ['Male das Bild an! Nimm die Farbe, die du hörst.', 'Nimm die Farbe, die du hörst.'],
    basket: ['Leg alles in den Korb, was du hörst!', 'Omas Einkaufszettel: Leg alles in den Korb.'],
    read: [null, 'Welches Bild passt?'],
    trans: [null, 'Wie heißt das auf Englisch?'],
    back: [null, 'Was heißt das auf Deutsch?'],
    write: [null, 'Schreib es auf Englisch.'],
    look: [null, 'Welches Bild passt?'],
    wardrobe: [null, 'Jetzt bist du dran: Färbe deine Kleider.'],
    riddle: [null, 'Wer bin ich?'],
    odd: [null, 'Was gehört nicht in die Schultasche?'],
    spell: [null, 'Bau das Wort.'],
    bingo: [
      'Hör zu und tippe auf das richtige Bild! Drei in einer Reihe sind ein Bingo.',
      'Hör zu und tippe. Drei in einer Reihe sind ein Bingo!'
    ],
    search: [null, 'Such die Wörter: Tippe auf den ersten und den letzten Buchstaben oder zieh einen Strich.'],
    match: [
      'Tippe auf einen Lautsprecher und hör zu. Zieh dann eine Linie zum richtigen Bild!',
      'Was gehört zusammen? Zieh eine Linie oder tippe beides an.'
    ],
    cross: [null, 'Löse das Kreuzworträtsel.'],
    secret: [null, 'Finde das Geheimwort, ohne den Drachen zu wecken!'],
    shadow: ['Hör zu! Welcher Schatten passt?', 'Welcher Schatten passt?'],
    sort: ['Hör gut zu! In welche Kiste gehört das?', 'In welche Kiste gehört das?'],
    missing: ['Schau dir alle Bilder gut an und tippe auf den Pfeil. Dann fehlt eins. Welches?', 'Was fehlt?'],
    trail: ['Würfle dich zum Schatz! Tippe unterwegs auf das Bild, das du hörst.', 'Würfle dich zum Schatz!'],
    detective: [null, 'Finde die falschen Wörter.'],
    sentence: [null, 'Bau den Satz.'],
    monster: [null, 'Welches Monster ist es?'],
    studio: [null, 'Jetzt bist du dran: Bau dein eigenes Monster.'],
    tip: [null, 'Detektiv-Wissen'],
    cat: [null, 'Lies den Hinweis und tippe auf das Versteck.'],
    truth: [null, 'Stimmt das?']
  },
  praise: ['Bravo!', 'Super!', 'Odlično!'],
  // Farbe, Augen, Arme und Beine der Monster: [Satz, Deutsch, Wert für die Zeichnung]
  monster: {
    c: [
      ['Čudovište je zeleno.', 'Das Monster ist grün.', '#4cb85a'],
      ['Čudovište je plavo.', 'Das Monster ist blau.', '#3f8be8'],
      ['Čudovište je crveno.', 'Das Monster ist rot.', '#e5484d'],
      ['Čudovište je žuto.', 'Das Monster ist gelb.', '#f5c518']
    ],
    e: [
      ['Ima jedno oko.', 'Es hat ein Auge.', 1],
      ['Ima dva oka.', 'Es hat zwei Augen.', 2],
      ['Ima tri oka.', 'Es hat drei Augen.', 3]
    ],
    a: [
      ['Ima dvije ruke.', 'Es hat zwei Arme.', 2],
      ['Ima tri ruke.', 'Es hat drei Arme.', 3],
      ['Ima četiri ruke.', 'Es hat vier Arme.', 4]
    ],
    l: [
      ['Ima dvije noge.', 'Es hat zwei Beine.', 2],
      ['Ima tri noge.', 'Es hat drei Beine.', 3],
      ['Ima četiri noge.', 'Es hat vier Beine.', 4]
    ]
  },
  // Verstecke im Zimmer: [Satz, Deutsch, x und y der Katze in Prozent des Bildes aus kids-art.js]
  places: [
    ['Mačka je na stolu.', 'Die Katze ist auf dem Tisch.', 46, 50],
    ['Mačka je ispod stola.', 'Die Katze ist unter dem Tisch.', 46, 74],
    ['Mačka je na krevetu.', 'Die Katze ist auf dem Bett.', 80, 50],
    ['Mačka je ispod kreveta.', 'Die Katze ist unter dem Bett.', 80, 76],
    ['Mačka je na ormaru.', 'Die Katze ist auf dem Schrank.', 16, 13],
    ['Mačka je u ormaru.', 'Die Katze ist im Schrank.', 16, 44],
    ['Mačka je u kutiji.', 'Die Katze ist in der Kiste.', 17, 80],
    ['Mačka je na prozoru.', 'Die Katze ist am Fenster.', 52, 24]
  ],
  tips: [
    ['na stolu', 'auf dem Tisch'],
    ['ispod stola', 'unter dem Tisch'],
    ['u kutiji', 'in der Kiste']
  ],
  question: w => ({ es: KIDS.spanish, en: KIDS.english })[w.slice(0, w.indexOf(':'))]?.question(w) || `Gdje je ${w}?`,
  // Fächer in der Reihenfolge der Auswahl. noText: gibt es auch ohne Lesen.
  subjects: { hr: 'Kroatisch', es: 'Spanisch', en: 'Englisch', sk: 'Sachkunde' },
  noText: ['hr', 'es', 'en'],
  // Was dieses Kind auf seiner Startseite sieht. Ohne eigene Auswahl (kid.fach, siehe store.js) alles, was passt.
  chosen(kid) {
    const fits = Object.keys(KIDS.subjects).filter(x => kid.liest || KIDS.noText.includes(x));
    const mine = fits.filter(x => kid.fach?.w.includes(x));
    return mine.length ? mine : fits;
  },
  // Fächer, für die ein Erwachsener den Spielplatz freigeschaltet hat (kid.spiel, siehe store.js).
  // Kinder von vor der Freischaltung haben noch keine Angabe: Was sie schon hatten, bleibt offen.
  playground(kid) {
    return KIDS.chosen(kid).filter(x => (kid.spiel ? kid.spiel.w : kid.liest ? ['en', 'sk'] : []).includes(x));
  }
};
