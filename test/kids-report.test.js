// Auswertung der Spielrunden für die Lernübersicht
const test = require('node:test');
const assert = require('node:assert');
const kurs = require('../tools/kurs.js');

const { KIDS, createKidsReport } = kurs(
  ['kids-course.js', 'kids-english.js', 'kids-report.js'],
  ['KIDS', 'createKidsReport']
);
const { summary, SKILLS } = createKidsReport(KIDS);
const DAY = 864e5,
  NOW = 100 * DAY;
const round = (ago, s, r, x) => ({ t: NOW - ago * DAY, s, d: 60, e: 1, r, ...x });
const kid = (log, x) => ({ id: 'a', name: 'A', liest: true, done: {}, log, ...x });

test('jede Spielart ist einer Fähigkeit zugeordnet oder zählt bewusst nicht', () => {
  const unrated = ['cards', 'memo', 'doors', 'count', 'studio', 'tip', 'wardrobe'];
  const rated = SKILLS.flatMap(([, kinds]) => kinds);
  for (const s of KIDS.sets)
    for (const [k] of s.spiele) assert.ok(rated.includes(k) !== unrated.includes(k), `${s.id} ${k}`);
});

test('Runden, Zeit und Häufigkeit je Sprache, auch von vor der Übersicht', () => {
  const k = kid([round(10, 'g1', []), round(1, 'g1', [], { d: 30, e: 0 }), round(0, 'e8', [])], {
    done: { g1: 4, e8: 1, g2: 1 }
  });
  const hr = summary(k, 'hr', NOW);
  assert.deepEqual([hr.rounds, hr.seconds, hr.week], [2, 90, { rounds: 1, seconds: 30 }]);
  assert.deepEqual(
    hr.played.map(x => [x.id, x.times, x.stopped, x.seconds]),
    [
      ['g1', 4, 1, 90],
      ['g2', 1, 0, 0]
    ]
  );
  assert.deepEqual(
    hr.fresh.map(x => x.id),
    ['g3', 'g4', 'g5']
  );
  assert.equal(hr.recent[0].t, NOW - DAY, 'neueste zuerst');
  const en = summary(k, 'en', NOW);
  assert.deepEqual([en.rounds, en.played.map(x => x.id)], [1, ['e8']]);
  assert.deepEqual(summary(kid(undefined), 'hr', NOW).played, [], 'alter Lernstand ohne Runden');
});

test('sitzt nach zweimal ohne Fehler, üben nach einem Fehler, je Fähigkeit getrennt', () => {
  const k = kid([
    round(3, 'e8', [
      ['write', 'en:dog', 2],
      ['trans', 'en:cat', 1],
      ['back', 'en:frog', 0]
    ]),
    round(2, 'e8', [
      ['write', 'en:dog', 1],
      ['trans', 'en:cat', 0],
      ['ear', 'en:dog', 0]
    ]),
    round(1, 'e8', [
      ['trans', 'en:cat', 0],
      ['ear', 'en:dog', 0]
    ]),
    round(0, 'own', [['write', 'en:mouse', 1]])
  ]);
  k.en = { t: 1, w: [['mouse', 'Mäuschen']] };
  const r = summary(k, 'en', NOW);
  assert.deepEqual(r.practise, [
    { w: 'dog', de: 'Hund', skills: ['Wörter schreiben'], bad: 3 },
    { w: 'mouse', de: 'Mäuschen', skills: ['Wörter schreiben'], bad: 1 }
  ]);
  assert.deepEqual(r.solid, [{ w: 'cat', de: 'Katze' }], 'frog kam erst einmal vor');
  assert.deepEqual(
    r.skills.map(s => [s.name, s.ok, s.n]),
    [
      ['Hören und verstehen', 2, 2],
      ['Von Deutsch nach Englisch', 2, 3],
      ['Von Englisch nach Deutsch', 1, 1],
      ['Wörter schreiben', 0, 3]
    ]
  );
});
