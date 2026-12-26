// Baut aus einem Set der Kinder die Spielrunde. Wie exercises.js ohne Bildschirm und Netz.
// Jede Aufgabe hat t (welches Spiel sie zeichnet, siehe kids.js) und k (Anleitung aus KIDS.help).
//   cards  Bilder antippen und hören        w
//   pick   das Richtige antippen            opts, a, say, text, show: 'pic' oder 'word'
//   doors  merken, wer in welchem Haus ist  w, ask: Reihenfolge der Fragen
//   memo   Paare finden                     cards: [Wort, 'pic' oder 'word']
//   count  Knochen füttern                  n, word
//   paint  Bild ausmalen                    pic, order: Farben in Hörreihenfolge
//   basket Einkaufskorb                     items, want, read: als Zettel zum Lesen
//   build  Wort oder Satz zusammensetzen    parts, tiles, say, de, pic, gap: Zwischenraum
//   monster, studio, tip, cat, truth        Monster und Katzenversteck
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
  const letters = w => w.match(/lj|nj|dž|./gu);
  const words = s => s.split(' ');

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
        opts: shuffle([w, ...others(s.w, w, i ? 3 : 1)]),
        a: w
      })),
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
    odd: (s, n) =>
      pick(s.odd, n).map(w => ({ t: 'pick', show: 'word', opts: shuffle([w, ...others(s.w, 'škola', 3)]), a: w })),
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
    paint: (s, n) => pick(['haus', 'brod'], n).map(pic => ({ t: 'paint', pic, order: shuffle(s.w) })),
    basket: (s, n) =>
      Array.from({ length: n }, (_, i) => {
        const items = pick(s.w, 6);
        return { t: 'basket', items, want: pick(items, s.liest ? 4 : 2 + (i > 0)), read: s.liest };
      }),
    spell: (s, n) =>
      pick(
        s.w.filter(w => letters(w).length > 3),
        n
      ).map(w => {
        const parts = letters(w);
        const extra = pick(
          [...'aeioukmstčšž'].filter(x => !parts.includes(x)),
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
  const build = set => set.spiele.flatMap(([k, n]) => MAKE[k](set, n || 1).map(s => ({ ...s, k })));

  // Alles, was gesprochen wird: [Text, Sprache, w Wort oder s Satz]. Für die Aufnahmen und ihre Prüfung.
  function spoken() {
    const out = [];
    const hr = (t, k = 's') => out.push([t, 'hr', k]);
    for (const w of Object.keys(KIDS.words)) hr(w, 'w');
    for (const s of KIDS.sets) {
      if (s.frage) for (const w of s.w) hr(KIDS.question(w));
      for (const x of [...(s.riddles || []), ...(s.sentences || [])]) hr(x[0]);
    }
    for (const x of [...Object.values(KIDS.monster).flat(), ...KIDS.places]) hr(x[0]);
    for (const x of KIDS.tips) hr(x[0], 'w');
    for (const x of KIDS.praise) hr(x);
    for (const [ear] of Object.values(KIDS.help)) if (ear) out.push([ear, 'de', 's']);
    return out;
  }
  return { build, spoken, letters };
};
