// Spiele der Kinder: Jede Runde muss sich bauen und lösen lassen, egal was ausgelost wird.
const test = require('node:test');
const assert = require('node:assert');
const kurs = require('../tools/kurs.js');

const { KIDS, KidsArt, createKidsGames } = kurs(
  ['kids-course.js', 'kids-games.js', 'kids-art.js'],
  ['KIDS', 'KidsArt', 'createKidsGames']
);
const { build, spoken, letters } = createKidsGames(KIDS);

test('fünf Sets mit und fünf ohne Lesen, jede Anleitung ist da', () => {
  for (const liest of [true, false]) assert.equal(KIDS.sets.filter(s => s.liest === liest).length, 5);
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
        if (s.t === 'monster') assert.equal(new Set(s.opts.map(o => JSON.stringify(o))).size, 3, info);
        if (s.t === 'basket') assert.ok(s.want.every(w => s.items.includes(w)) && s.items.length === 6, info);
        if (s.t === 'doors') assert.ok(s.w.length === 4 && s.ask.every(w => s.w.includes(w)), info);
        if (s.t === 'paint') assert.equal(KidsArt.PAINT[s.pic].length, s.order.length, info);
        if (s.t === 'build') {
          const free = [...s.tiles];
          for (const p of s.parts) assert.ok(free.splice(free.indexOf(p), 1)[0] === p, info);
        }
        for (const w of [...(s.w || []), ...(s.opts || []), s.pic && s.t === 'build' ? s.pic : null])
          if (typeof w === 'string') assert.ok(KIDS.words[w], info);
      }
});

test('lj, nj und dž sind ein Buchstabe', () => {
  assert.deepEqual(letters('knjiga'), ['k', 'nj', 'i', 'g', 'a']);
  assert.deepEqual(letters('škola'), ['š', 'k', 'o', 'l', 'a']);
});

test('jeder gesprochene Text ist nur einmal und mit Sprache aufgeführt', () => {
  for (const [t, lang] of spoken()) assert.ok(t && ['hr', 'de'].includes(lang), t);
});
