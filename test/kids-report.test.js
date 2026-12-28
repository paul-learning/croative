// Auswertung der Spielrunden für die Lernübersicht
const test = require('node:test');
const assert = require('node:assert');
const kurs = require('../tools/kurs.js');

const { KIDS, createKidsReport } = kurs(
  ['kids-course.js', 'kids-english.js', 'kids-science.js', 'kids-spanish.js', 'kids-extra.js', 'kids-report.js'],
  ['KIDS', 'createKidsReport']
);
const { summary, SKILLS } = createKidsReport(KIDS);
const DAY = 864e5,
  NOW = 100 * DAY;
const round = (ago, s, r, x) => ({ t: NOW - ago * DAY, s, d: 60, e: 1, r, ...x });
const kid = (log, x) => ({ id: 'a', name: 'A', liest: true, done: {}, log, ...x });

test('jede Spielart ist einer Fähigkeit zugeordnet oder zählt bewusst nicht', () => {
  const unrated = ['cards', 'memo', 'doors', 'count', 'studio', 'tip', 'wardrobe', 'pump'];
  // Diese tragen ihre Ergebnisse unter einer anderen Spielart ein (skill oder k der Frage, siehe kids-games.js)
  unrated.push('search', 'match', 'missing', 'trail');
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
    ['g3', 'g4', 'g5'],
    'gesperrter Spielplatz fehlt'
  );
  const open = summary(kid([], { spiel: { t: 1, w: ['hr'] } }), 'hr', NOW);
  assert.ok(open.fresh.some(x => x.id === 'g10'));
  assert.equal(hr.recent[0].t, NOW - DAY, 'neueste zuerst');
  const en = summary(k, 'en', NOW);
  assert.deepEqual([en.rounds, en.played.map(x => x.id)], [1, ['e8']]);
  assert.deepEqual(summary(kid(undefined), 'hr', NOW).played, [], 'alter Lernstand ohne Runden');
});

test('Sachkunde wird getrennt gezählt und nennt zur Frage die Antwort', () => {
  const [q, answer] = KIDS.sets.find(s => s.id === 'sk6').quiz[0];
  const k = kid([
    round(1, 'e8', [['trans', 'en:cat', 1]]),
    round(0, 'sk6', [
      ['quiz', q, 1],
      ['write', 'de:die Nieren', 1],
      ['gaps', 'Gewitter', 1],
      ['order', 'Welchen Weg nimmt der Urin?', 1]
    ])
  ]);
  const r = summary(k, 'sk', NOW);
  assert.deepEqual(
    r.practise.map(x => [x.w, x.de]),
    [
      [q, answer],
      ['die Nieren', KIDS.words['de:die Nieren'][0]],
      ['Gewitter', 'Bei Gewitter gehe ich sofort hinaus.'],
      ['Welchen Weg nimmt der Urin?', 'Nieren, Blase, Toilette']
    ]
  );
  assert.equal(summary(k, 'hr', NOW).rounds, 0);
  assert.match(text(k), /Auf Englisch gibt es ein Wort zum Üben/);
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
    { w: 'dog', de: 'Hund', skills: [{ name: 'Wörter schreiben', wrong: 2, n: 2 }], wrong: 2 },
    { w: 'mouse', de: 'Mäuschen', skills: [{ name: 'Wörter schreiben', wrong: 1, n: 1 }], wrong: 1 }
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

// Die Ansicht ohne Browser, Markup weggelassen
const text = k => {
  const { view } = createKidsReport(KIDS, { esc: String, details: 80 });
  return view([k], { id: 'ich', name: 'Du', view: () => '' })
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ');
};

test('„Noch üben“ nennt öfter falsche Wörter zuerst und zählt die letzten fünf Male', () => {
  const dog = bad => ['write', 'en:dog', bad];
  const k = kid([
    ...[3, 1, 0, 1, 0, 2].map((bad, i) => round(9 - i, 'e8', [dog(bad)])),
    round(0, 'e8', [['trans', 'en:cat', 4]])
  ]);
  const [first, second] = summary(k, 'en', NOW).practise;
  assert.deepEqual(first, { w: 'dog', de: 'Hund', skills: [{ name: 'Wörter schreiben', wrong: 3, n: 5 }], wrong: 3 });
  assert.equal(second.w, 'cat');
  const t = text(k); // öffnet von selbst die Sprache, die zuletzt gespielt wurde
  assert.match(t, /Öfter falsch dog Hund Wörter schreiben: 3 von 5 Mal falsch Einmal falsch cat Katze/);
});

test('„Noch üben“ sagt immer, warum nichts dasteht', () => {
  const old = kid(undefined, { done: { e8: 2 } });
  assert.equal(summary(old, 'en', NOW).untracked, 2);
  assert.match(text(old), /Noch üben Zu diesen Spielen gibt es noch keine Ergebnisse/);
  assert.match(text(kid([round(0, 'g1', [], { e: 0 })])), /Noch üben Noch keine Ergebnisse/);
  const fine = [['trans', 'en:cat', 0]];
  assert.match(
    text(kid([round(0, 'e8', fine)], { done: { e8: 1 } })),
    /Noch üben Gerade kein Wort\. .* ohne Fehler\. Was/
  );
  assert.match(text(kid([round(0, 'e8', fine)], { done: { e8: 3 } })), /2 Spiele wurden ohne Ergebnisse gespielt/);
  const both = kid([round(1, 'e8', [['trans', 'en:cat', 1]]), round(0, 'g1', [['read', 'pas', 0]])]);
  assert.match(text(both), /Auf Englisch gibt es ein Wort zum Üben/);
  assert.match(text(kid(undefined)), /noch nichts gespielt/);
  const many = Array.from({ length: 500 }, (_, i) => round(500 - i, i < 5 ? 'g1' : 'e8', i < 420 ? [] : fine));
  const long = kid(many, { done: { g1: 5, e8: 900 } });
  assert.equal(summary(long, 'en', NOW).untracked, 0, 'älteste Runden fehlen nur, weil sie weggefallen sind');
  const { view } = createKidsReport(KIDS, { esc: String });
  assert.ok(!view([long], { id: 'ich', name: 'Du', view: () => '' }).includes('ohne Ergebnisse gespielt'));
  assert.match(
    text(kid([round(200, 'g1', []), ...many.slice(-85).map(x => ({ ...x, s: 'g2', r: [] }))])),
    /Keine aktuellen Ergebnisse/
  );
});

test('Heute zählt ab Mitternacht, dazu die Zeit in allen Fächern', () => {
  const now = new Date(2026, 11, 28, 9).getTime(),
    at = (h, s, d) => ({ t: new Date(2026, 11, 28, h).getTime(), s, d, e: 1, r: [] });
  const k = kid([at(-1, 'g1', 600), at(8, 'g1', 120), at(8.5, 'e8', 180)]);
  const r = summary(k, 'hr', now);
  assert.deepEqual([r.today, r.week.seconds], [{ rounds: 1, seconds: 120 }, 720]);
  assert.equal(summary(k, 'en', now).today.seconds, 180);
  const fresh = kid([
    { t: Date.now(), s: 'g1', d: 120, e: 1, r: [] },
    { t: Date.now() + 1, s: 'e8', d: 180, e: 1, r: [] }
  ]);
  assert.match(text(fresh), /Heute 3 Min\. 1 Runde, in allen Fächern 5 Min\./);
});
