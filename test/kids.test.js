// Spiele der Kinder: Jede Runde muss sich bauen und lösen lassen, egal was ausgelost wird.
const test = require('node:test');
const assert = require('node:assert');
const kurs = require('../tools/kurs.js');

const { KIDS, KidsArt, createKidsGames } = kurs(
  [
    'kids-course.js',
    'kids-english.js',
    'kids-science.js',
    'kids-spanish.js',
    'kids-extra.js',
    'kids-games.js',
    'kids-art.js'
  ],
  ['KIDS', 'KidsArt', 'createKidsGames']
);
const { build, spoken, letters, chars, written, hint, wrongArticle } = createKidsGames(KIDS);

test('jedes Fach hat seine Sets mit und ohne Lesen, jede Anleitung ist da', () => {
  const count = (liest, lang) => KIDS.sets.filter(s => s.liest === liest && s.lang === lang).length;
  assert.deepEqual(
    [
      count(true),
      count(false),
      count(true, 'es'),
      count(false, 'es'),
      count(true, 'en'),
      count(false, 'en'),
      count(true, 'sk')
    ],
    [13, 11, 14, 11, 18, 12, 16]
  );
  for (const s of KIDS.sets) for (const [k] of s.spiele) assert.ok(KIDS.help[k][s.liest ? 1 : 0], `${s.id} ${k}`);
});

test('jede Aufgabe hat genau eine Lösung', () => {
  for (let round = 0; round < 100; round++)
    for (const set of KIDS.sets)
      for (const s of build(set)) {
        const info = `${set.id}: ${JSON.stringify(s)}`;
        if (s.t === 'pick') {
          assert.equal(new Set(s.opts).size, s.opts.length, info);
          assert.equal(s.opts.filter(w => w === s.a).length, 1, info);
        }
        if (s.k === 'odd') assert.ok(!s.opts.includes('torba') && !set.bag.includes(s.a), info);
        if (s.t === 'pick' && s.show !== 'pic')
          assert.equal(new Set(s.opts.map(w => KIDS.words[w][0])).size, s.opts.length, info);
        if (s.t === 'look') {
          assert.equal(new Set(s.opts.map(String)).size, 4, info);
          assert.equal(KIDS.english.phrase(...s.opts[s.a]), s.say, info);
        }
        if (s.t === 'quiz') {
          assert.equal(new Set(s.opts).size, s.opts.length, info);
          assert.equal(s.opts.filter(x => x === s.a).length, 1, info);
          if (s.word) assert.ok(s.word[s.at], info);
        }
        if (['gaps', 'order'].includes(s.t)) {
          assert.equal(new Set(s.tiles).size, s.tiles.length, info);
          const right = s.t === 'order' ? s.parts : s.parts.filter((_, i) => i % 2);
          assert.deepEqual([...s.tiles].sort(), [...right].sort(), info);
        }
        if (s.t === 'write') assert.ok(KIDS.words[s.word] && written(s.word, s.word), info);
        if (s.t === 'monster') assert.equal(new Set(s.opts.map(o => JSON.stringify(o))).size, 3, info);
        if (s.t === 'basket') assert.ok(s.want.every(w => s.items.includes(w)) && s.items.length === 6, info);
        if (s.t === 'doors') assert.ok(s.w.length === 4 && s.ask.every(w => s.w.includes(w)), info);
        if (s.t === 'paint') assert.equal(KidsArt.PAINT[s.pic].length, s.order.length, info);
        if (s.t === 'build') {
          const free = [...s.tiles];
          for (const p of s.parts) assert.ok(free.splice(free.indexOf(p), 1)[0] === p, info);
        }
        for (const w of [...(s.w || []), ...(s.opts || []), s.pic && s.t === 'build' ? s.pic : null])
          if (typeof w === 'string' && s.t !== 'quiz') assert.ok(KIDS.words[w], info);
      }
});

test('Spielplatz: Rätsel gehen auf, Bingo und Schatzsuche haben genug Aufgaben', () => {
  for (let round = 0; round < 150; round++)
    for (const set of KIDS.sets.filter(s => s.extra))
      for (const s of build(set)) {
        const info = `${set.id}: ${JSON.stringify(s)}`;
        if (s.t === 'search') {
          assert.equal(s.words.length, set.lang === 'sk' ? 4 : 5, info);
          const lines = [...s.grid.map(r => r.join('')), ...s.grid.map((_, c) => s.grid.map(r => r[c]).join(''))];
          for (const { w, cells } of s.words) {
            const word = chars(w).join('');
            assert.equal(cells.map(([r, c]) => s.grid[r][c]).join(''), word, info);
            assert.equal(
              lines.reduce((n, l) => n + l.split(word).length - 1, 0),
              1,
              info
            );
          }
        }
        if (s.t === 'cross') {
          assert.equal(s.words.length, 5, info);
          assert.ok(s.rows <= 9 && s.cols <= 9, info);
          const at = new Map();
          for (const { w, cells } of s.words)
            chars(w).forEach((c, i) => {
              const [r, k] = cells[i];
              assert.ok(r >= 0 && k >= 0 && r < s.rows && k < s.cols, info);
              assert.equal(at.get(cells[i].join()) ?? c, c, info);
              at.set(cells[i].join(), c);
            });
          // Alles, was nebeneinander steht, ist ein Wort aus dem Rätsel
          const rows = Array.from({ length: s.rows }, (_, r) =>
            Array.from({ length: s.cols }, (_, c) => at.get([r, c].join()) || ' ')
          );
          const lines = [...rows.map(r => r.join('|')), ...rows[0].map((_, c) => rows.map(r => r[c]).join('|'))];
          const runs = lines.flatMap(l => l.split('| |').map(x => x.split('|').filter(c => c.trim())));
          // Einzelne Buchstaben sind die Kreuzungen, lj und nj zählen als einer
          const found = runs.filter(x => x.length > 1).map(x => x.join(''));
          assert.deepEqual(found.sort(), s.words.map(x => chars(x.w).join('')).sort(), info);
        }
        if (s.t === 'match') assert.deepEqual([...s.left].sort(), [...s.right].sort(), info);
        if (s.t === 'match') assert.equal(new Set(s.left.map(w => KIDS.words[w][0])).size, set.liest ? 5 : 4, info);
        if (!set.liest && ['bingo', 'match'].includes(s.t)) {
          const pics = (s.w || s.left).map(w => KIDS.words[w][1]);
          assert.ok(!(pics.includes('🍎') && pics.some(p => typeof p === 'number')), info);
        }
        if (s.t === 'bingo') assert.ok(new Set(s.w).size === 9 && s.order.length === 9, info);
        if (['bingo', 'missing'].includes(s.t)) assert.ok(!s.w.some(w => set.vague?.includes(w)), info);
        if (s.t === 'secret')
          assert.ok(
            s.keys.every(c => s.abc.includes(c)),
            info
          );
        if (s.t === 'sort')
          assert.ok(s.items.length >= (set.liest ? 6 : 5) && s.items.every(([x, i]) => x && s.boxes[i]), info);
        if (s.t === 'sort') {
          assert.ok(!s.items.some(([x]) => set.unsure?.includes(x)), info);
          assert.ok(!set.clash?.some(p => p.every(x => s.boxes.some(b => b[0] === x))), info);
        }
        if (s.t === 'missing')
          assert.ok(s.left.length === (set.liest ? 5 : 3) && !s.left.includes(s.a) && s.opts.includes(s.a), info);
        if (s.t === 'detective') {
          assert.equal(new Set(s.tiles).size, s.tiles.length, info);
          for (const p of s.parts.filter((_, i) => i % 2)) assert.ok(p.length === 2 && p[0] !== p[1], info);
        }
        if (s.t === 'trail') {
          assert.equal(s.asks.length, s.fields - 2, info);
          for (const q of s.asks) {
            assert.equal(new Set(q.opts).size, q.opts.length, info);
            assert.equal(q.opts.filter(x => x === q.a).length, 1, info);
            assert.ok(KIDS.help[q.k][1], info);
          }
        }
      }
});

test('Spielplatz nimmt Wörter, die zuletzt nicht geklappt haben, bevorzugt', () => {
  const weak = ['en:trousers', 'en:jacket', 'en:yellow'];
  const set = KIDS.sets.find(s => s.id === 'e13');
  for (let i = 0; i < 50; i++) {
    const words = build(set, weak).map(s => s.word);
    assert.ok(
      weak.every(w => words.includes(w)),
      words.join()
    );
    assert.equal(new Set(words).size, 5);
  }
});

test('Kroatisch schreiben: Haken dürfen fehlen, andere Buchstaben nicht', () => {
  for (const x of ['mačka', 'macka', ' Mačka ']) assert.ok(written('mačka', x), x);
  for (const x of ['maka', 'mašta', '']) assert.ok(!written('mačka', x), x);
  assert.equal(hint('škola', 'skala').join(''), 'šk___');
});

test('Freischaltung: ohne Angabe ist der Spielplatz überall gesperrt', () => {
  assert.deepEqual(KIDS.playground({ liest: true }), []);
  assert.deepEqual(KIDS.playground({ liest: false }), []);
  assert.deepEqual(KIDS.playground({ liest: true, spiel: { t: 1, w: [] } }), []);
  assert.deepEqual(KIDS.playground({ liest: false, spiel: { t: 1, w: ['hr', 'sk'] } }), ['hr']);
  assert.deepEqual(KIDS.playground({ liest: true, spiel: { t: 1, w: ['hr', 'es'] }, fach: { t: 1, w: ['es'] } }), [
    'es'
  ]);
});

test('lj, nj und dž sind ein Buchstabe', () => {
  assert.deepEqual(letters('knjiga'), ['k', 'nj', 'i', 'g', 'a']);
  assert.deepEqual(letters('škola'), ['š', 'k', 'o', 'l', 'a']);
});

test('jeder gesprochene Text ist nur einmal und mit Sprache aufgeführt', () => {
  for (const [t, lang] of spoken()) assert.ok(t && ['hr', 'de', 'en', 'es'].includes(lang), t);
});

test('Fächer: ohne Auswahl alles, was passt, sonst die gewählten, nie gar keins', () => {
  const all = ['hr', 'es', 'en', 'sk'];
  assert.deepEqual(KIDS.chosen({ liest: true }), all);
  assert.deepEqual(KIDS.chosen({ liest: false }), ['hr', 'es', 'en']);
  assert.deepEqual(KIDS.chosen({ liest: true, fach: { t: 1, w: ['sk', 'es'] } }), ['es', 'sk']);
  assert.deepEqual(KIDS.chosen({ liest: false, fach: { t: 1, w: ['sk', 'es'] } }), ['es']);
  assert.deepEqual(KIDS.chosen({ liest: false, fach: { t: 1, w: ['sk'] } }), ['hr', 'es', 'en']);
});

test('Spanisch: Frage mit Artikel, Schreiben ohne Akzente und mit richtigem Artikel', () => {
  assert.equal(KIDS.question('es:vaca'), 'es:¿Dónde está la vaca?');
  assert.equal(KIDS.question('es:mamá'), 'es:¿Dónde está mamá?');
  for (const x of ['pájaro', 'pajaro', ' El Pájaro ']) assert.ok(written('es:pájaro', x), x);
  for (const x of ['la pájaro', 'pajero', '']) assert.ok(!written('es:pájaro', x), x);
  assert.equal(hint('es:plátano', 'platino').join(''), 'plát___');
});

test('Englisch: Frage mit „the“, außer bei Mama, Papa, Oma und Opa', () => {
  assert.equal(KIDS.question('en:dog'), 'en:Where is the dog?');
  assert.equal(KIDS.question('en:baby'), 'en:Where is the baby?');
  assert.equal(KIDS.question('en:mummy'), 'en:Where is mummy?');
  assert.equal(KIDS.question('pas'), 'Gdje je pas?');
});

test('Kleidungsstücke gibt es als Bild', () => {
  for (const [, pic] of Object.values(KIDS.words)) if (Array.isArray(pic)) assert.ok(KidsArt.WEAR[pic[0]], pic[0]);
});

test('Schreiben: Groß und klein, Artikel und Bindestrich sind egal, Tippfehler nicht', () => {
  for (const x of ['long-sleeved T-shirt', 'Long sleeved t-shirt '])
    assert.ok(written('en:long-sleeved T-shirt', x), x);
  for (const x of ['a guitar', 'guitar', ' Guitar']) assert.ok(written('en:a guitar', x), x);
  for (const x of ['gitar', 'a', '', 'guitars', 'an guitar']) assert.ok(!written('en:a guitar', x), x);
  assert.ok(written('en:pyjama', 'pyjamas') && written('en:skirt', 'a skirt') && written("en:don't", 'dont'));
  assert.ok(!written('en:trousers', 'a trousers'));
  for (const x of ['die Nieren', 'nieren', ' Die  Nieren ']) assert.ok(written('de:die Nieren', x), x);
  for (const x of ['Niren', 'der Nieren', 'die', '']) assert.ok(!written('de:die Nieren', x), x);
  assert.ok(wrongArticle('de:das Herz', 'die Herz') && !wrongArticle('de:das Herz', 'die Hertz'));
  assert.equal(hint('de:der Dünndarm', 'Dündam').join(''), 'Dün_____');
  assert.equal(hint('en:T-shirt', 'tsh').join(''), 'T-sh___');
  assert.equal(hint('en:yellow', 'yelow').join(''), 'yel___');
  assert.equal(hint('en:ice cream', 'x').join(''), '___ _____');
});
