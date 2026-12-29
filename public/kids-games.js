// Baut aus einem Set der Kinder die Spielrunde. Wie exercises.js ohne Bildschirm und Netz.
// Jede Aufgabe hat t (welches Spiel sie zeichnet, siehe kids.js) und k (Anleitung aus KIDS.help).
//   cards  Bilder antippen und hören        w
//   pick   das Richtige antippen            opts, a, say, text, show: 'pic', 'word' oder 'de'
//   doors  merken, wer in welchem Haus ist  w, ask: Reihenfolge der Fragen
//   memo   Paare finden                     cards: [Wort, 'pic' oder 'word']
//   count  Knochen füttern                  n, word
//   paint  Bild ausmalen                    pic, order: Farben in Hörreihenfolge
//   basket Einkaufskorb                     items, want, read: als Zettel zum Lesen
//   build  Wort oder Satz zusammensetzen    parts, tiles, say, de, pic, gap: Zwischenraum
//   monster, studio, tip, cat, truth        Monster und Katzenversteck
//   look   buntes Kleidungsstück finden     opts: [Farbe, Kleid], a, say, listen: erst nur hören
//   write  englisches Wort selbst schreiben word
//   wardrobe  Kleider selbst färben         m: { c: Farbe, w: Kleid }
//   quiz   Frage mit drei Antworten         q, opts, a, why, word: Lösungswort, at: Stelle darin
//   gaps   Lückentext                       parts: Text und Lücken im Wechsel, tiles
//   order  Reihenfolge finden               q, parts, tiles
//   body   Organe an ihren Platz setzen     order: Organe in der Reihenfolge der Fragen
//   pump   Herz schlagen lassen             beats: wie oft
// Spielplatz: bekannte Wörter und Fragen in anderer Spielform. skill sagt der Lernübersicht, was die Aufgabe übt.
//   bingo  drei in einer Reihe              w: neun Felder, order: Reihenfolge der Ansagen
//   search Suchsel                          grid: Zeilen aus Buchstaben, words: { w, cells: [Zeile, Spalte] }
//   match  mit Linien verbinden             left, right: dieselben Wörter, verschieden gemischt
//   cross  Kreuzworträtsel                  words: { w, cells }, rows, cols
//   secret Geheimwort Buchstabe für Buchstabe  word, keys: Taste je Buchstabe, abc: alle Tasten
//   sort   in Kisten sortieren              q, boxes: [Name, Bild], items: [Text, Kiste]
//   missing  Was fehlt?                     w: Bilder, left: ohne das gesuchte, a, opts
//   trail  Schatzsuche mit Würfel           fields, asks: { k, q, pic, say, opts, a, item, why, after }
//   detective  falsche Wörter finden        parts: Text und [richtig, falsch] im Wechsel, tiles
// Englische Texte beginnen mit „en:“ (siehe kids-english.js), spanische mit „es:“ (kids-spanish.js),
// deutsche mit „de:“ (kids-science.js), kroatische stehen ohne da.
// plain nimmt das für die Anzeige weg.
const createKidsGames = KIDS => {
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (a, n) => shuffle(a).slice(0, n);
  // Wie pick, aber Wörter oder Fragen, die zuletzt nicht geklappt haben, füllen zuerst die Hälfte der Plätze
  function favour(a, n, weak, key = x => x) {
    const first = pick(
      a.filter(x => weak.includes(key(x))),
      Math.ceil(n / 2)
    );
    const rest = pick(
      a.filter(x => !first.includes(x)),
      n - first.length
    );
    return shuffle([...first, ...rest]);
  }
  const others = (a, x, n) =>
    pick(
      a.filter(y => y !== x),
      n
    );
  // lj, nj und dž sind im Kroatischen je ein Buchstabe
  const english = t => t.startsWith('en:');
  const german = t => t.startsWith('de:');
  const spanish = t => t.startsWith('es:');
  const code = t => /^(en|es|de):/.exec(t)?.[1] || 'hr';
  const plain = t => (code(t) === 'hr' ? t : t.slice(3).trim());
  // Artikel vor dem Wort: „a guitar“, „die Lunge“
  const article = w => (german(w) ? /^(der|die|das) (?=.)/ : /^(an?) (?=.)/);
  const letters = w => (code(w) === 'hr' ? w.match(/lj|nj|dž|./gu) : [...plain(w).replace(article(w), '')]);
  const words = s => plain(s).split(' ');
  // Zu kurz oder mit Leerzeichen und Bindestrich eignet sich ein Wort nicht zum Buchstabieren
  const canSpell = w =>
    code(w) === 'hr' ? letters(w).length > 3 : /^[a-zäöüßáéíóúñ]{3,12}$/i.test(letters(w).join(''));
  // Woher die falschen Antworten kommen: beim Mischen aus demselben Thema, sonst wäre es zu leicht
  const pool = (s, w) =>
    s.mix ? KIDS.sets.find(x => !x.mix && x.liest === s.liest && x.lang === s.lang && x.w.includes(w)).w : s.w;

  const oneMonster = () =>
    Object.fromEntries(Object.entries(KIDS.monster).map(([k, list]) => [k, (Math.random() * list.length) | 0]));
  // Drei Monster. Die falschen unterscheiden sich nur in ein oder zwei Dingen, man muss also alles lesen.
  function monsters() {
    const right = oneMonster(),
      list = [right];
    const key = m => Object.values(m).join();
    while (list.length < 3) {
      const m = { ...right };
      for (const k of pick(Object.keys(m), list.length)) m[k] = oneMonster()[k];
      if (!list.some(x => key(x) === key(m))) list.push(m);
    }
    const opts = shuffle(list);
    return { opts, a: opts.indexOf(right) };
  }

  // Felder eines Worts ab Zeile r und Spalte c, waagerecht oder senkrecht
  const line = (chars, r, c, down) => chars.map((_, i) => (down ? [r + i, c] : [r, c + i]));
  const chars = w => letters(w).map(x => x.toLowerCase());
  const short = (w, min, max) => canSpell(w) && chars(w).length >= min && chars(w).length <= max;

  // Suchsel: Wörter waagerecht oder senkrecht, jedes kommt genau einmal vor
  const GRID = 8;
  function wordSearch(choose) {
    for (;;) {
      const at = new Map(),
        words = [];
      for (const w of choose()) {
        const cs = chars(w);
        for (let i = 0; i < 60; i++) {
          const down = Math.random() < 0.5,
            along = (Math.random() * (GRID - cs.length + 1)) | 0,
            across = (Math.random() * GRID) | 0;
          const cells = line(cs, down ? along : across, down ? across : along, down);
          if (!cells.every((p, j) => (at.get(p.join()) ?? cs[j]) === cs[j])) continue;
          cells.forEach((p, j) => at.set(p.join(), cs[j]));
          words.push({ w, cells });
          break;
        }
      }
      // Zum Auffüllen fast nur Mitlaute, damit keine anderen Wörter entstehen
      const fill = 'bcdfghjklmnprstvwzee';
      const grid = Array.from({ length: GRID }, (_, r) =>
        Array.from({ length: GRID }, (_, c) => at.get([r, c].join()) ?? fill[(Math.random() * fill.length) | 0])
      );
      const lines = [...grid.map(r => r.join('')), ...grid.map((_, c) => grid.map(r => r[c]).join(''))];
      const times = w => lines.reduce((n, l) => n + l.split(chars(w).join('')).length - 1, 0);
      if (words.length === choose.n && words.every(x => times(x.w) === 1)) return { grid, words };
    }
  }

  // Kreuzworträtsel: Jedes Wort kreuzt ein anderes, und nebeneinander liegende Buchstaben gehören immer zusammen
  const CROSS = 9;
  function layCross(list, n) {
    const at = new Map(), // 'Zeile,Spalte' → { c: Buchstabe, down: Richtungen, die dort schon liegen }
      words = [];
    const free = (r, c) => !at.has([r, c].join());
    const all = () => words.flatMap(x => x.cells);
    const span = (cells, i) => Math.max(...cells.map(p => p[i])) - Math.min(...cells.map(p => p[i])) + 1;
    const put = (w, cells, down) => {
      chars(w).forEach((c, i) => {
        const x = at.get(cells[i].join());
        at.set(cells[i].join(), { c, down: [...(x?.down || []), down] });
      });
      words.push({ w, cells });
    };
    function fits(cs, cells, down) {
      const [r, c] = cells[0],
        [r2, c2] = cells.at(-1);
      if (!free(r - down, c - !down) || !free(r2 + +down, c2 + +!down)) return false;
      let crossed = 0;
      for (const [i, [y, x]] of cells.entries()) {
        const old = at.get([y, x].join());
        if (old) {
          if (old.c !== cs[i] || old.down.includes(down)) return false;
          crossed++;
        } else if (down ? !free(y, x - 1) || !free(y, x + 1) : !free(y - 1, x) || !free(y + 1, x)) return false;
      }
      const both = [...all(), ...cells];
      return crossed && span(both, 0) <= CROSS && span(both, 1) <= CROSS;
    }
    for (const w of list) {
      if (words.length === n) break;
      const cs = chars(w);
      if (!words.length) {
        put(w, line(cs, 0, 0, false), false);
        continue;
      }
      const spots = [];
      for (const [y, x] of all())
        for (let i = 0; i < cs.length; i++)
          for (const down of [true, false]) {
            const cells = line(cs, down ? y - i : y, down ? x : x - i, down);
            if (fits(cs, cells, down)) spots.push([cells, down]);
          }
      if (spots.length) put(w, ...pick(spots, 1)[0]);
    }
    const [top, left] = [0, 1].map(i => Math.min(...all().map(p => p[i])));
    return {
      words: words.map(x => ({ ...x, cells: x.cells.map(([r, c]) => [r - top, c - left]) })),
      rows: span(all(), 0),
      cols: span(all(), 1)
    };
  }
  function crossword(choose, n) {
    let best;
    for (let i = 0; i < 100 && !(best?.words.length === n); i++) {
      const x = layCross(choose(), n);
      if (!best || x.words.length > best.words.length) best = x;
    }
    return best;
  }

  // Ohne Lesen sind Zahlen so viele Äpfel. Dann darf nicht auch noch der Apfel selbst dabei sein, sonst passen zwei Bilder.
  // list: Wörter, die auf jeden Fall vorkommen. Liefert die übrigen, die dazu passen.
  function noTwins(s, list = []) {
    if (s.liest) return s.w;
    const pic = w => KIDS.words[w][1],
      number = w => typeof pic(w) === 'number',
      apple = w => pic(w) === '🍎';
    const drop = list.some(number) ? apple : list.some(apple) || Math.random() < 0.5 ? number : apple;
    return s.w.filter(w => !drop(w));
  }

  // Nur Wörter, die man am Bild allein erkennt
  const clear = (s, list) => list.filter(w => !s.vague?.includes(w));

  // Jede Funktion liefert n Aufgaben. n fehlt, wenn es immer genau eine ist.
  // weak: Wörter und Fragen, die beim letzten Mal nicht auf Anhieb geklappt haben. Der Spielplatz nimmt sie bevorzugt.
  const MAKE = {
    cards: s => [{ t: 'cards', w: s.w }],
    ear: (s, n) =>
      pick(s.w, n).map((w, i) => ({
        t: 'pick',
        show: 'pic',
        say: s.frage ? KIDS.question(w) : w,
        opts: shuffle([w, ...others(pool(s, w), w, i ? 3 : 1)]),
        a: w
      })),
    trans: (s, n) =>
      pick(s.w, n).map(w => ({
        t: 'pick',
        show: 'word',
        pic: w,
        opts: shuffle([w, ...others(pool(s, w), w, 3)]),
        a: w
      })),
    // Umgekehrt: Englisch lesen und hören, Deutsch wählen
    back: (s, n) =>
      pick(s.w, n).map(w => ({
        t: 'pick',
        show: 'de',
        text: w,
        say: w,
        opts: shuffle([w, ...others(pool(s, w), w, 3)]),
        a: w
      })),
    write: (s, n) => pick(s.w, n).map(word => ({ t: 'write', word })),
    // Sachkunde: Bild → Name, Erklärung → Name, Name → Erklärung
    name: (s, n) => MAKE.trans(s, n).map(x => ({ ...x, bare: true })),
    job: (s, n) =>
      pick(s.w, n).map(w => ({
        t: 'pick',
        show: 'both',
        text: 'de:' + KIDS.words[w][0],
        opts: shuffle([w, ...others(pool(s, w), w, 3)]),
        a: w
      })),
    task: (s, n) => MAKE.back(s, n),
    quiz: (s, n) =>
      pick(s.quiz, n).map(([q, a, x, y, why], at) => ({
        t: 'quiz',
        q,
        opts: shuffle([a, x, y]),
        a,
        why,
        ...(s.loesung ? { word: s.loesung, at } : {})
      })),
    fact: (s, n) =>
      pick(s.facts, n).map(([q, yes, why]) => ({
        t: 'quiz',
        q,
        opts: ['Stimmt', 'Stimmt nicht'],
        a: yes ? 'Stimmt' : 'Stimmt nicht',
        why
      })),
    gaps: (s, n) =>
      pick(s.gaps, n).map(text => {
        const parts = text.split(/[[\]]/); // ungerade Stellen sind die Lücken
        return { t: 'gaps', parts, tiles: shuffle(parts.filter((_, i) => i % 2)) };
      }),
    order: (s, n) => pick(s.order, n).map(([q, parts]) => ({ t: 'order', q, parts, tiles: shuffle(parts) })),
    body: () => [{ t: 'body', order: shuffle(Object.keys(KidsArt.BODY)) }],
    pump: () => [{ t: 'pump', beats: 8 }],
    // Falsch sind: gleiches Kleid in anderer Farbe, anderes Kleid in gleicher Farbe, beides anders
    look: (s, n) =>
      Array.from({ length: n }, (_, i) => {
        const [c, c2] = pick(s.w, 2),
          [w, w2] = pick(Object.keys(KIDS.english.wear), 2);
        const right = [c, w],
          opts = shuffle([right, [c2, w], [c, w2], [c2, w2]]);
        return { t: 'look', opts, a: opts.indexOf(right), say: KIDS.english.phrase(c, w), listen: i % 2 === 1 };
      }),
    wardrobe: s => [{ t: 'wardrobe', colours: s.w, m: { c: s.w[0], w: Object.keys(KIDS.english.wear)[0] } }],
    read: (s, n) =>
      pick(s.w, n).map(w => ({ t: 'pick', show: 'pic', text: w, opts: shuffle([w, ...others(s.w, w, 3)]), a: w })),
    riddle: (s, n) =>
      pick(s.riddles, n).map(([text, de, w]) => ({
        t: 'pick',
        show: 'word',
        text,
        de,
        say: text,
        opts: shuffle([w, ...others(s.w, w, 3)]),
        a: w
      })),
    odd: (s, n) => pick(s.odd, n).map(w => ({ t: 'pick', show: 'word', opts: shuffle([w, ...pick(s.bag, 3)]), a: w })),
    doors: s => {
      const w = pick(s.w, 4);
      return [{ t: 'doors', w, ask: pick(w, 3), frage: !!s.frage }];
    },
    memo: s => {
      const w = pick(s.w, s.liest ? 6 : 4);
      return [
        {
          t: 'memo',
          cards: shuffle(
            w.flatMap(x => [
              [x, 'pic'],
              [x, s.liest ? 'word' : 'pic']
            ])
          )
        }
      ];
    },
    count: (s, n) => {
      const last = KIDS.words[s.w.at(-1)][1];
      return pick(
        s.w.filter(w => KIDS.words[w][1] > 1),
        n
      ).map(word => ({ t: 'count', word, n: KIDS.words[word][1], all: last + 2, w: s.w }));
    },
    paint: (s, n) =>
      pick(['haus', 'brod'], n).map(pic => ({
        t: 'paint',
        pic,
        // Weiß sähe auf dem leeren Bild aus wie nicht ausgemalt
        order: pick(
          s.w.filter(w => KIDS.words[w][1] !== '#ffffff'),
          6
        )
      })),
    basket: (s, n) =>
      Array.from({ length: n }, (_, i) => {
        const items = pick(s.w, 6);
        return { t: 'basket', items, want: pick(items, s.liest ? 4 : 2 + (i > 0)), read: s.liest };
      }),
    spell: (s, n) =>
      pick(s.w.filter(canSpell), n).map(w => {
        const parts = letters(w);
        const extra = pick(
          [...({ hr: 'aeioukmstčšž', es: 'aeioumstlr' }[code(w)] || 'aeioumsthy')].filter(x => !parts.includes(x)),
          2
        );
        return {
          t: 'build',
          parts,
          tiles: shuffle([...parts, ...extra]),
          say: w,
          de: KIDS.words[w][0],
          pic: w,
          gap: ''
        };
      }),
    sentence: (s, n) =>
      pick(s.sentences, n).map(([text, de, w]) => ({
        t: 'build',
        parts: words(text),
        tiles: shuffle(words(text)),
        say: text,
        de,
        pic: w,
        gap: ' '
      })),
    monster: (s, n) => Array.from({ length: n }, () => ({ t: 'monster', ...monsters() })),
    studio: () => [{ t: 'studio', m: { c: 0, e: 1, a: 0, l: 0 } }],
    tip: () => [{ t: 'tip' }],
    cat: (s, n) => pick([...KIDS.places.keys()], n).map(place => ({ t: 'cat', place })),
    // ---------- Spielplatz ----------
    bingo: (s, n, weak) =>
      pick(s.topics, n).map(([, , list]) => {
        // Kleine Themen mit anderen Wörtern auf neun Felder auffüllen
        const own = favour(clear(s, list), 9, weak);
        const more = pick(
          clear(s, noTwins(s, list)).filter(w => !list.includes(w)),
          9 - own.length
        );
        const w = shuffle([...own, ...more]);
        return { t: 'bingo', w, order: shuffle(w) };
      }),
    search: (s, n, weak) =>
      Array.from({ length: n }, () => {
        const choose = () =>
          favour(
            s.w.filter(w => short(w, 4, GRID)),
            choose.n,
            weak
          );
        choose.n = s.lang === 'sk' ? 4 : 5;
        return { t: 'search', skill: s.lang === 'sk' ? 'job' : 'trans', ...wordSearch(choose) };
      }),
    match: (s, n, weak) =>
      Array.from({ length: n }, () => {
        const left = favour(noTwins(s), s.liest ? 5 : 4, weak);
        return { t: 'match', skill: !s.liest ? 'ear' : s.lang === 'sk' ? 'job' : 'back', left, right: shuffle(left) };
      }),
    cross: (s, n, weak) =>
      Array.from({ length: n }, () => ({
        t: 'cross',
        ...crossword(
          () =>
            favour(
              s.w.filter(w => short(w, 3, CROSS)),
              10,
              weak
            ),
          5
        )
      })),
    secret: (s, n, weak) =>
      favour(
        s.w.filter(w => short(w, 4, 11)),
        n,
        weak
      ).map(word => ({
        t: 'secret',
        word,
        // Im Spanischen reicht der Buchstabe ohne Akzent, im Kroatischen gehören č, lj und nj zum Alphabet
        keys: spanish(word) ? chars(word).map(noAccents) : chars(word),
        abc:
          code(word) === 'hr'
            ? 'a b c č ć d dž đ e f g h i j k l lj m n nj o p r s š t u v z ž'.split(' ')
            : [...('abcdefghijklmnopqrstuvwxyz' + (german(word) ? 'äöü' : ''))]
      })),
    sort: (s, n, weak) =>
      s.sort
        ? pick(s.sort, n).map(([q, boxes]) => ({
            t: 'sort',
            skill: 'job',
            q,
            boxes: boxes.map(b => b.slice(0, 2)),
            items: shuffle(boxes.flatMap(([, , list], i) => list.map(x => [x, i])))
          }))
        : Array.from({ length: n }, (_, round) => {
            const many = s.liest || round ? 3 : 2; // ohne Lesen beginnt es mit zwei Kisten
            // Zwei Kisten, in die dasselbe passen könnte, stehen nie zusammen da
            let boxes;
            do boxes = pick(s.topics, many);
            while (s.clash.some(pair => pair.every(name => boxes.some(b => b[0] === name))));
            const fits = list => list.filter(w => !s.unsure.includes(w));
            return {
              t: 'sort',
              ...(s.liest ? {} : { skill: 'ear' }),
              boxes: boxes.map(b => b.slice(0, 2)),
              items: shuffle(
                boxes.flatMap(([, , list], i) =>
                  favour(fits(list), s.liest || many === 2 ? 3 : 2, weak).map(w => [w, i])
                )
              )
            };
          }),
    missing: (s, n, weak) =>
      Array.from({ length: n }, () => {
        const [list] = pick(
          s.topics.map(t => clear(s, t[2])).filter(l => l.length > 5),
          1
        );
        const w = favour(list, s.liest ? 6 : 4, weak),
          a = w.find(x => weak.includes(x)) || w[0];
        // Zur Wahl stehen auch Wörter, deren Bild noch da ist. Man muss sie also lesen.
        return {
          t: 'missing',
          skill: s.lang === 'sk' ? 'name' : 'trans',
          w: shuffle(w),
          left: shuffle(w.filter(x => x !== a)),
          a,
          // Ohne Lesen sind es Bilder. Da verriete ein schon sichtbares, dass es falsch ist.
          opts: shuffle([
            a,
            ...(s.liest
              ? others(w, a, 3)
              : pick(
                  list.filter(x => !w.includes(x)),
                  2
                ))
          ])
        };
      }),
    trail: (s, _, weak) => {
      const fields = 14; // Start, zwölf Felder, Schatz: höchstens zwölf Fragen
      const asks = s.quiz
        ? favour(
            [...s.quiz.map(x => ['quiz', x]), ...s.facts.map(x => ['fact', x])],
            fields - 2,
            weak,
            x => x[1][0]
          ).map(([k, x]) => {
            const { q, opts, a, why } = MAKE[k]({ quiz: [x], facts: [x] }, 1)[0];
            return { k, q, say: 'de:' + q, opts, a, item: q, why };
          })
        : favour(s.w, fields - 2, weak).map((w, i) => {
            const k = s.liest ? ['trans', 'back', 'ear'][i % 3] : 'ear',
              words = shuffle([w, ...others(pool(s, w), w, 2)]);
            // Ohne Lesen sind die Antworten Bilder, dann bleiben es die Wörter selbst
            const show = !s.liest ? x => x : k === 'trans' ? plain : x => KIDS.words[x][0];
            return {
              k,
              q: { trans: KIDS.words[w][0], back: plain(w), ear: '' }[k],
              pic: k === 'trans' ? w : null,
              say: k === 'trans' ? '' : w,
              pics: !s.liest,
              opts: words.map(show),
              a: show(w),
              item: w,
              after: w
            };
          });
      return [{ t: 'trail', fields, asks }];
    },
    // Schatten gibt es nur, wo die Form etwas verrät, also nicht bei Farben, Zahlen und Personen
    shadow: (s, n, weak) => {
      const w = s.topics
        .filter(t => s.shapes.includes(t[0]))
        .flatMap(t => t[2])
        .filter(x => !s.shapeless.includes(x));
      return favour(w, n, weak).map(a => ({
        t: 'pick',
        show: 'pic',
        shadow: true,
        say: a,
        opts: shuffle([a, ...others(w, a, 2)]),
        a
      }));
    },
    detective: (s, n) =>
      pick(s.fehler, n).map(text => {
        const parts = text.split(/[[\]]/).map((p, i) => (i % 2 ? p.split('|') : p));
        return { t: 'detective', parts, tiles: shuffle(parts.filter((_, i) => i % 2).map(p => p[0])) };
      }),
    truth: (s, n) => {
      const all = [...KIDS.places.keys()];
      const right = shuffle(Array.from({ length: n }, (_, i) => i % 2 === 0)); // nie alle gleich
      return pick(all, n).map((place, i) => ({ t: 'truth', place, says: right[i] ? place : others(all, place, 1)[0] }));
    }
  };
  // Selbst geschrieben: Groß und klein, Bindestrich und Apostroph sind egal, „a“ davor darf fehlen oder dazukommen,
  // „die“ darf fehlen, aber nicht falsch sein
  // Fehlende Akzente im Spanischen und Haken im Kroatischen gelten nicht als Fehler, deutsche Tastaturen haben sie nicht
  const bare = t => tidy(plain(t));
  const noAccents = t => t.normalize('NFD').replace(/\p{M}/gu, '');
  const tidy = t =>
    t
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  function written(w, typed) {
    const got = bare(typed);
    if (spanish(w) || code(w) === 'hr')
      return [plain(w), ...(KIDS.words[w][2] || [])].some(x => noAccents(tidy(x)) === noAccents(got));
    if (german(w)) return [bare(w), bare(w).replace(article(w), '')].includes(got);
    const ARTICLE = article(w),
      noun = got.replace(ARTICLE, '');
    // „an guitar“ und „a trousers“ sind falsch
    const a = ARTICLE.exec(got)?.[1];
    const fits = !a || (a === (/^[aeiou]/.test(noun) ? 'an' : 'a') && !/[^s]s$/.test(noun));
    return [w, ...(KIDS.words[w]?.[2] || [])].some(
      x => bare(x) === got || (fits && bare(x).replace(ARTICLE, '') === noun)
    );
  }
  // Nur der Artikel ist falsch: „die Herz“
  const wrongArticle = (w, typed) => german(w) && !written(w, typed) && written(w, bare(typed).replace(article(w), ''));
  // Hilfe nach einem Fehler: die Buchstaben, die vom Anfang an stimmen, und Striche für den Rest
  function hint(w, typed) {
    const same = spanish(w) || code(w) === 'hr' ? noAccents : t => t;
    const short = t => same(bare(t).replace(article(w), '').replaceAll(' ', ''));
    const right = short(w),
      got = short(typed);
    let n = 0,
      i = 0;
    while (n < right.length && right[n] === got[n]) n++;
    return [...plain(w).replace(article(w), '')].map(c => (/[\p{L}\p{N}]/u.test(c) && i++ >= n ? '_' : c));
  }
  const build = (set, weak = []) => set.spiele.flatMap(([k, n]) => MAKE[k](set, n || 1, weak).map(s => ({ ...s, k })));

  // Alles, was gesprochen wird: [Text, Sprache, w Wort oder s Satz]. Für die Aufnahmen und ihre Prüfung.
  function spoken() {
    const out = [];
    const hr = (t, k = 's') => out.push([t, code(t), k]);
    for (const w of Object.keys(KIDS.words)) hr(w, 'w');
    for (const s of KIDS.sets) {
      if (s.frage) for (const w of s.w) hr(KIDS.question(w));
      for (const x of [...(s.riddles || []), ...(s.sentences || [])]) hr(x[0]);
    }
    for (const x of [...Object.values(KIDS.monster).flat(), ...KIDS.places]) hr(x[0]);
    for (const x of KIDS.tips) hr(x[0], 'w');
    for (const x of KIDS.praise) hr(x);
    const asked = KIDS.sets.flatMap(s => [...(s.quiz || []), ...(s.facts || []), ...(s.order || [])].map(x => x[0]));
    for (const q of new Set(asked)) hr('de:' + q);
    // Beim Fehlerdetektiv wird der richtige Text vorgelesen
    for (const s of KIDS.sets)
      for (const x of [...(s.gaps || []), ...(s.fehler || [])])
        hr('de:' + x.replace(/\|[^\]]*/g, '').replace(/[[\]]/g, ''));
    for (const x of [KIDS.science.hello, ...KIDS.science.praise]) hr(x);
    const e = KIDS.english;
    for (const x of [e.hello, ...e.praise, KIDS.spanish.hello, ...KIDS.spanish.praise]) hr(x);
    for (const s of KIDS.sets)
      if (s.spiele.some(([k]) => k === 'look'))
        for (const c of s.w) for (const w of Object.keys(e.wear)) hr(e.phrase(c, w));
    for (const [ear] of Object.values(KIDS.help)) if (ear) out.push([ear, 'de', 's']);
    return out;
  }
  return { build, spoken, letters, chars, plain, code, english, shuffle, written, hint, wrongArticle };
};
