// Eigene Lernerfolge des Erwachsenen für die Lernübersicht
const test = require('node:test');
const assert = require('node:assert');
const kurs = require('../tools/kurs.js');

const { COURSE, COURSE_ES, Logic, createExercises, createOwnReport } = kurs(
  ['course.js', 'course-es.js', 'logic.js', 'exercises.js', 'own-report.js'],
  ['COURSE', 'COURSE_ES', 'Logic', 'createExercises', 'createOwnReport']
);
const COURSES = {
  hr: { name: 'Kroatisch', units: COURSE, ...createExercises(COURSE) },
  es: { name: 'Spanisch', units: COURSE_ES, ...createExercises(COURSE_ES, 'es') }
};
const { summary, view } = createOwnReport(COURSES, { esc: String, time: String });
const T = '2026-12-25';
const state = x => ({ days: {}, done: {}, srs: {}, badges: {}, frozen: {}, opts: { goal: 30 }, ...x });

test('Woche, Tagesziel und Lektionen je Sprache', () => {
  const S = state({
    days: { [T]: { xp: 40, sec: 300 }, [Logic.plusDays(T, -1)]: { xp: 10 }, [Logic.plusDays(T, -7)]: { xp: 90 } },
    done: { es1l1: 1 },
    opts: { goal: 30, courses: ['es'] }
  });
  const r = summary(S, T);
  assert.deepEqual(r.today, { sec: 300, xp: 40 });
  assert.deepEqual([r.days, r.goal, r.xp, r.total, r.streak], [2, 1, 50, 140, 2]);
  assert.deepEqual(
    r.courses.map(c => [c.id, c.lessons, c.units]),
    [['es', [1, 24], [0, 6]]]
  );
});

test('Wörter: sicher, noch üben, abgewählte Sprache mit Wörtern bleibt stehen', () => {
  const [a, b, c] = Object.keys(COURSES.hr.WORDS);
  const S = state({ srs: { [a]: [5, T, 6], [b]: [0, T, 4], [c]: [1, T, 1] }, opts: { goal: 30, courses: ['es'] } });
  const [hr, es] = summary(S, T).courses;
  assert.deepEqual([hr.id, hr.words[0], hr.solid, hr.weak], ['hr', 3, 1, [b]]);
  assert.equal(es.words[0], 0);
  assert.match(view(S, T), /Noch üben/);
});

test('leerer Lernstand lässt sich zeigen', () => {
  assert.doesNotMatch(view(state(), T), /NaN|undefined/);
});
