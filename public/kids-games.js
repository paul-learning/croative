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
  const pool = (s, w) => (s.mix ? KIDS.sets.find(x => x !== s && x.lang === s.lang && x.w.includes(w)).w : s.w);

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

  // Jede Funktion liefert n Aufgaben. n fehlt, wenn es immer genau eine ist.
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
    truth: (s, n) => {
      const all = [...KIDS.places.keys()];
      const right = shuffle(Array.from({ length: n }, (_, i) => i % 2 === 0)); // nie alle gleich
      return pick(all, n).map((place, i) => ({ t: 'truth', place, says: right[i] ? place : others(all, place, 1)[0] }));
    }
  };
  // Selbst geschrieben: Groß und klein, Bindestrich und Apostroph sind egal, „a“ davor darf fehlen oder dazukommen,
  // „die“ darf fehlen, aber nicht falsch sein
  // Fehlende Akzente im Spanischen gelten nicht als Fehler, die Kinder kennen sie von der Tastatur nicht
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
    if (spanish(w)) return [plain(w), ...KIDS.words[w][2]].some(x => noAccents(tidy(x)) === noAccents(got));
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
    const same = spanish(w) ? noAccents : t => t;
    const short = t => same(bare(t).replace(article(w), '').replaceAll(' ', ''));
    const right = short(w),
      got = short(typed);
    let n = 0,
      i = 0;
    while (n < right.length && right[n] === got[n]) n++;
    return [...plain(w).replace(article(w), '')].map(c => (/[\p{L}\p{N}]/u.test(c) && i++ >= n ? '_' : c));
  }
  const build = set => set.spiele.flatMap(([k, n]) => MAKE[k](set, n || 1).map(s => ({ ...s, k })));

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
    for (const s of KIDS.sets) for (const x of s.gaps || []) hr('de:' + x.replace(/[[\]]/g, ''));
    for (const x of [KIDS.science.hello, ...KIDS.science.praise]) hr(x);
    const e = KIDS.english;
    for (const x of [e.hello, ...e.praise, KIDS.spanish.hello, ...KIDS.spanish.praise]) hr(x);
    for (const s of KIDS.sets)
      if (s.spiele.some(([k]) => k === 'look'))
        for (const c of s.w) for (const w of Object.keys(e.wear)) hr(e.phrase(c, w));
    for (const [ear] of Object.values(KIDS.help)) if (ear) out.push([ear, 'de', 's']);
    return out;
  }
  return { build, spoken, letters, plain, code, english, shuffle, written, hint, wrongArticle };
};
