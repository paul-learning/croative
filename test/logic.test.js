// Spielregeln aus public/logic.js: Serie, Herzen, Wiederholungsplan, Belohnung
const test = require('node:test');
const assert = require('node:assert');
const Logic = require('../public/logic.js');

const T = '2026-12-25';
const MIN = 60e3;
const state = (x = {}) => ({
  coins: 0,
  freezes: 1,
  hearts: { n: 5, t: 0 },
  days: {},
  done: {},
  srs: {},
  badges: {},
  frozen: {},
  opts: { goal: 30, hearts: true },
  ...x
});
const days = (...list) => Object.fromEntries(list.map(d => [d, { xp: 10 }]));
const COURSE = [
  { id: 'a', city: 'Zagreb', lessons: [{ id: 'a1', w: [['bok', 'hallo']] }], d: { id: 'ad' } },
  { id: 'b', city: 'Split', lessons: [{ id: 'b1', w: [['more', 'Meer']] }], d: { id: 'bd' } }
];
const round = x => ({ kind: 'l', u: 'a', l: 'a1', good: 10, bad: 0, max: 5, ear: 0, ...x });

test('Tage: über Monat, Jahr und Schalttag', () => {
  assert.equal(Logic.plusDays('2026-12-31', 1), '2027-01-01');
  assert.equal(Logic.plusDays('2028-03-01', -1), '2028-02-29');
  assert.equal(Logic.plusDays('2026-03-30', -2), '2026-03-28'); // Zeitumstellung dazwischen
});

test('Serie: heute noch offen bricht nicht, geschützte Tage überbrücken ohne zu zählen', () => {
  assert.equal(Logic.streak(state(), T), 0);
  assert.equal(Logic.streak(state({ days: days('2026-12-23', '2026-12-24') }), T), 2);
  assert.equal(Logic.streak(state({ days: days('2026-12-23', '2026-12-24', T) }), T), 3);
  assert.equal(Logic.streak(state({ days: days('2026-12-22', '2026-12-23') }), T), 0);
  assert.equal(Logic.streak(state({ days: days('2026-12-23', T), frozen: { '2026-12-24': 1 } }), T), 2);
});

test('Serien-Schutz wird nur verbraucht, wenn er die ganze Lücke füllt', () => {
  const one = state({ days: days('2026-12-23') });
  assert.equal(Logic.useFreezes(one, T), true);
  assert.deepEqual([one.freezes, one.frozen], [0, { '2026-12-24': 1 }]);
  const two = state({ days: days('2026-12-22') });
  assert.equal(Logic.useFreezes(two, T), false);
  assert.deepEqual([two.freezes, two.frozen], [1, {}]);
  assert.equal(Logic.useFreezes(state(), T), false, 'ohne Serie gibt es nichts zu schützen');
});

test('Herzen: alle 20 Minuten eins, höchstens fünf, nie unter null', () => {
  const S = state();
  Logic.loseHeart(S, 100 * MIN);
  Logic.loseHeart(S, 105 * MIN);
  assert.equal(Logic.hearts(S, 119 * MIN), 3);
  assert.equal(Logic.hearts(S, 120 * MIN), 4, 'die Uhr läuft ab dem ersten Verlust');
  assert.equal(Logic.hearts(S, 1000 * MIN), 5);
  const empty = state({ hearts: { n: 0, t: 0 } });
  Logic.loseHeart(empty, MIN);
  assert.equal(empty.hearts.n, 0);
});

test('Wiederholungsplan: richtig rückt weiter weg, falsch kommt heute wieder', () => {
  const S = state();
  Logic.grade(S, 'bok', true, true, T);
  assert.deepEqual(S.srs.bok, [1, '2026-12-26', 1]);
  Logic.grade(S, 'bok', true, false, T);
  assert.deepEqual(S.srs.bok, [1, '2026-12-26', 1], 'zweite richtige Antwort in der Runde zählt nicht');
  Logic.grade(S, 'bok', false, false, T);
  assert.deepEqual(S.srs.bok, [0, T, 2]);
  S.srs.bok = [5, T, 9];
  Logic.grade(S, 'bok', true, true, T);
  assert.deepEqual(S.srs.bok, [5, '2027-01-10', 10], 'Stufe 5 ist die höchste');
});

test('Tagesaufgaben: drei verschiedene, am selben Tag dieselben', () => {
  for (let i = 0; i < 60; i++) {
    const ids = Logic.quests(Logic.plusDays(T, i)).map(q => q.id);
    assert.equal(new Set(ids).size, 3);
    assert.deepEqual(
      Logic.quests(Logic.plusDays(T, i)).map(q => q.id),
      ids
    );
  }
});

test('Lektion: Punkte, Stern, Serie und Abzeichen', () => {
  const S = state();
  const r = Logic.reward(COURSE, S, round({ max: 8 }), T, 0);
  assert.equal(r.x, 20);
  assert.equal(r.pc, 100);
  assert.deepEqual([r.st, r.up], [1, true]);
  assert.equal(S.days[T].xp, 20);
  assert.equal(S.done.a1, 1);
  assert.equal(S.coins, r.c);
  assert.equal(S.badges.first, T);
  for (let i = 0; i < 4; i++) Logic.reward(COURSE, S, round(), T, 0);
  assert.equal(S.done.a1, 3, 'höchstens drei Sterne');
});

test('Tagesziel und Aufgaben bringen ihre Münzen nur einmal am Tag', () => {
  const S = state({ opts: { goal: 15, hearts: true } });
  const first = Logic.reward(COURSE, S, round(), T, 0);
  assert.ok(first.news.includes('Tagesziel erreicht'));
  for (let i = 0; i < 5; i++) Logic.reward(COURSE, S, round({ kind: 'r', max: 9, ear: 20 }), T, 0);
  const late = Logic.reward(COURSE, S, round({ kind: 'r' }), T, 0);
  assert.equal(late.c, 10);
  assert.deepEqual(late.news, []);
});

test('Prüfung öffnet die nächste Etappe und überschreibt nichts Gelerntes', () => {
  const S = state({ done: { a1: 3 }, srs: { bok: [4, '2027-01-01', 8] } });
  assert.equal(Logic.unlocked(COURSE, S, 1), false);
  const r = Logic.reward(COURSE, S, round({ kind: 'p', l: undefined }), T, 0);
  assert.match(r.news[0], /Zagreb geschafft/);
  assert.equal(Logic.unlocked(COURSE, S, 1), true);
  assert.equal(S.done.a1, 3);
  assert.deepEqual(S.srs.bok, [4, '2027-01-01', 8]);
});

test('Wiederholen bringt ein Herz zurück', () => {
  const S = state({ hearts: { n: 2, t: 0 } });
  Logic.reward(COURSE, S, round({ kind: 'r' }), T, MIN);
  assert.equal(S.hearts.n, 3);
});

test('Kurse: ohne Auswahl Kroatisch, sonst nur gewählte, unbekannte zählen nicht', () => {
  assert.deepEqual(Logic.courses(state()), ['hr']);
  assert.deepEqual(Logic.courses({}), ['hr']);
  const both = state({ opts: { courses: ['es', 'xx', 'hr'], course: 'es' } });
  assert.deepEqual(Logic.courses(both), ['hr', 'es']);
  assert.equal(Logic.course(both), 'es');
  assert.equal(Logic.course(state({ opts: { courses: ['es'], course: 'hr' } })), 'es');
  for (const lang of Logic.COURSES) assert.equal(Logic.langOf(Logic.keyOf(lang, 'no')), lang);
});

test('Spanisch: eigene Wörter im Wiederholungsplan und eigenes Abzeichen am Ziel', () => {
  const S = state();
  Logic.reward(COURSE, S, round({ kind: 'p', lang: 'es' }), T, 0);
  assert.deepEqual(Object.keys(S.srs), ['es:bok']);
  Logic.reward(COURSE, S, round({ kind: 'p', u: 'b', lang: 'es' }), T, 0);
  assert.ok(S.badges['sea-es'] && !S.badges.sea);
  assert.equal(Logic.level(S, 'es').now[0], 'Turista');
});

test('Abzeichen für 50 Wörter zählt je Sprache', () => {
  const words = (n, p) => Object.fromEntries(Array.from({ length: n }, (_, i) => [p + 'w' + i, [1, T, 1]]));
  const S = state({ srs: { ...words(49, ''), ...words(30, 'es:') } });
  Logic.reward(COURSE, S, round({ kind: 'r' }), T, 0);
  assert.ok(!S.badges.w50 && !S.badges['w50-es'], 'beide zusammen zählen nicht');
  Object.assign(S.srs, words(50, 'es:'));
  Logic.reward(COURSE, S, round({ kind: 'r', lang: 'es' }), T, 0);
  assert.ok(S.badges['w50-es'] && !S.badges.w50);
});
