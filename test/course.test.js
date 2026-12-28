// Der Kurs muss zu den gespeicherten Lernständen passen, und jede Aufgabe muss lösbar sein.
const test = require('node:test');
const assert = require('node:assert');
const { current, known } = require('../tools/ids.js');
const kurs = require('../tools/kurs.js');

const { COURSE, COURSE_ES, Logic, createExercises } = kurs(
  ['course.js', 'course-es.js', 'logic.js', 'exercises.js'],
  ['COURSE', 'COURSE_ES', 'Logic', 'createExercises']
);
const { judge } = createExercises(COURSE);
const COURSES = Object.entries({ hr: COURSE, es: COURSE_ES });
const TODAY = '2026-12-25';
const blank = () => ({ days: {}, done: {}, srs: {}, badges: {}, frozen: {}, hearts: { n: 5, t: 0 }, opts: {} });

test('keine id und kein Wort ist verschwunden, denn daran hängt der Fortschritt', () => {
  const [old, now] = [known(), current()];
  for (const k of ['ids', 'words']) {
    const gone = old[k].filter(x => !now[k].includes(x));
    assert.deepEqual(gone, [], 'Fehlt im Kurs. Bitte in course.js nicht umbenennen oder löschen.');
    const added = now[k].filter(x => !old[k].includes(x));
    assert.deepEqual(added, [], 'Neu im Kurs. Bitte einmal „node tools/ids.js“ ausführen und mit einchecken.');
  }
});

test('Auswahl: nie zwei gleiche Antworten', () => {
  const units = COURSES.flatMap(([, x]) => x);
  for (const l of units.flatMap(u => u.lessons)) {
    const german = l.w.map(w => w[1]);
    assert.equal(new Set(german).size, german.length, l.id);
    for (const [s, right, wrong] of l.g) assert.equal(new Set([right, ...wrong]).size, 3, s);
  }
  for (const [q, right, wrong] of units.flatMap(u => u.d.q)) assert.equal(new Set([right, ...wrong]).size, 3, q);
});

// Die Antwort, die ein Mensch geben würde, der alles weiß
function solve(s) {
  if (s.t === 'type') return s.ok[0];
  if (s.t !== 'bank') return s.a;
  const free = s.tiles.map((t, i) => [t, i]);
  return s.ok[0]
    .replace(/[.,!?¿¡]/g, '')
    .split(' ')
    .map(
      w =>
        free.splice(
          free.findIndex(([t]) => t === w),
          1
        )[0][1]
    );
}
function checkRound({ judge, repeat }, steps, what) {
  assert.ok(steps.length >= 5, what);
  for (const s of steps.flatMap(s => [s, repeat(s)])) {
    const info = `${what}: ${JSON.stringify(s)}`;
    if (s.t === 'match') assert.deepEqual([...s.R].sort(), [0, 1, 2, 3, 4], info);
    if (!['choice', 'q', 'gap', 'bank', 'type'].includes(s.t)) continue;
    if (s.opts) assert.equal(new Set(s.opts).size, s.opts.length, info);
    if (s.t === 'choice') assert.equal(s.opts.length, 4, info);
    assert.equal(judge(s, solve(s)).ok, true, info);
  }
}

for (const [lang, units] of COURSES)
  test(`jede Runde des Kurses lässt sich bauen und lösen (${lang})`, () => {
    const ex = createExercises(units, lang),
      { WORDS, build } = ex;
    const S = blank();
    // Aufgaben werden ausgelost, deshalb mehrere Durchgänge
    for (let round = 0; round < 20; round++) {
      for (const u of units) {
        for (const l of u.lessons)
          for (const stars of [0, 1, 2, 3]) {
            S.done = { [l.id]: stars };
            checkRound(ex, build('l', u, l, S, TODAY), `${l.id} mit ${stars} Sternen`);
          }
        checkRound(ex, build('d', u, null, S, TODAY), u.d.id);
        checkRound(ex, build('p', u, null, S, TODAY), u.id + 'p');
      }
      S.done = { [units[0].lessons[0].id]: 1 };
      S.srs = Object.fromEntries(Object.keys(WORDS).map((w, i) => [Logic.keyOf(lang, w), [i % 6, TODAY, 1]]));
      S.srs['gibt es nicht mehr'] = [1, TODAY, 1];
      for (const kind of ['r', 'o']) checkRound(ex, build(kind, null, null, S, TODAY), 'Wiederholung ' + kind);
    }
  });

test('Schreiben: Groß- und Kleinschreibung egal, fehlende Häkchen mit Hinweis, falsch bleibt falsch', () => {
  const s = { t: 'type', ok: ['laku noć'] };
  assert.deepEqual(judge(s, ' Laku  Noć! '), { ok: true, hint: '' });
  const almost = judge(s, 'laku noc');
  assert.equal(almost.ok, true);
  assert.match(almost.hint, /Häkchen/);
  assert.equal(judge(s, 'dobar dan').ok, false);
});

test('Spanisch: Akzente mit Hinweis, umgedrehte Satzzeichen egal, jedes deutsche Wort nur einmal', () => {
  const es = createExercises(COURSE_ES, 'es');
  const almost = es.judge({ t: 'type', ok: ['adiós'] }, 'Adios');
  assert.equal(almost.ok, true);
  assert.match(almost.hint, /Akzente/);
  assert.deepEqual(es.judge({ t: 'type', ok: ['cómo estás'] }, '¿Cómo estás?'), { ok: true, hint: '' });
  const german = Object.values(es.WORDS).map(w => w.de);
  assert.deepEqual(
    german.filter((x, i) => german.indexOf(x) !== i),
    []
  );
});

test('Sätze: auch die anderen richtigen Übersetzungen zählen', () => {
  const s = { t: 'bank', tiles: ['Ja', 'sam', 'dobro'], ok: ['Dobro sam', 'Ja sam dobro'] };
  assert.equal(judge(s, [0, 1, 2]).ok, true);
  assert.equal(judge(s, [2, 1]).ok, true);
  assert.equal(judge(s, [1, 2]).ok, false);
});

for (const [lang, units] of COURSES)
  test(`der Weg führt durch den ganzen Kurs bis zum Ende (${lang})`, () => {
    const S = blank();
    const seen = [];
    for (let n; (n = Logic.nextNode(units, S));) {
      const id = n.o?.id || n.u.id + 'p';
      assert.ok(!seen.includes(id), id);
      seen.push(id);
      S.done[id] = 1;
    }
    assert.equal(seen.length, units.length * 6);
  });

test('Spanisch: übliche andere Schreibweisen gelten', () => {
  const es = createExercises(COURSE_ES, 'es');
  const all = COURSE_ES.flatMap(u => u.lessons).flatMap(l => l.s);
  for (const [first, other] of [
    ['Yo soy Pablo.', 'Soy Pablo'],
    ['No tengo gato.', 'No tengo un gato']
  ]) {
    const x = all.find(y => y[0] === first);
    assert.ok(x?.[2].es.map(es.norm).includes(es.norm(other)), other);
  }
});
