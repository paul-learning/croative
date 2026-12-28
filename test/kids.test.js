// Spiele der Kinder: Jede Runde muss sich bauen und lösen lassen, egal was ausgelost wird.
const test = require('node:test');
const assert = require('node:assert');
const kurs = require('../tools/kurs.js');

const { KIDS, KidsArt, createKidsGames } = kurs(
  ['kids-course.js', 'kids-english.js', 'kids-science.js', 'kids-spanish.js', 'kids-games.js', 'kids-art.js'],
  ['KIDS', 'KidsArt', 'createKidsGames']
);
const { build, spoken, letters, written, hint, wrongArticle } = createKidsGames(KIDS);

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
    [5, 5, 6, 5, 9, 6, 8]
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
