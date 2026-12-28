// Zusammenführen zweier Lernstände: Von keinem Gerät darf Fortschritt verloren gehen.
const test = require('node:test');
const assert = require('node:assert');
const kurs = require('../tools/kurs.js');

const { Store } = kurs(['store.js'], ['Store']);
const { merge, blank, same } = Store;
const state = x => ({ ...blank(), ...x });

const phone = state({
  updated: 100,
  coins: 50,
  days: { '2026-12-24': { xp: 30, l: 2, q: { xp: 1 } }, '2026-12-25': { xp: 10 } },
  done: { u1l1: 3, u1l2: 1 },
  srs: { bok: [3, '2026-12-28', 5], hvala: [1, '2026-12-26', 1] },
  badges: { first: '2026-12-01' }
});
const pc = state({
  updated: 200,
  coins: 20,
  days: { '2026-12-24': { xp: 15, p: 1, q: { p: 1 } } },
  done: { u1l1: 1, u1l3: 2 },
  srs: { bok: [0, '2026-12-25', 6] },
  badges: { first: '2026-12-02', s3: '2026-12-03' },
  frozen: { '2026-12-23': 1 }
});

test('beide Geräte behalten ihren Fortschritt, egal wer zuerst kommt', () => {
  const m = merge(phone, pc);
  assert.ok(same(m, merge(pc, phone)));
  assert.deepEqual(m.done, { u1l1: 3, u1l2: 1, u1l3: 2 });
  assert.deepEqual(m.days['2026-12-24'], { xp: 30, l: 2, p: 1, q: { xp: 1, p: 1 } });
  assert.equal(m.days['2026-12-25'].xp, 10);
  assert.deepEqual(m.srs, { bok: [0, '2026-12-25', 6], hvala: [1, '2026-12-26', 1] }, 'öfter geübt gewinnt');
  assert.deepEqual(m.frozen, { '2026-12-23': 1 });
  assert.equal(m.coins, 20, 'Münzen vom neueren Stand, sonst ließen sie sich doppelt ausgeben');
  assert.deepEqual(m.badges, { first: '2026-12-02', s3: '2026-12-03' });
});

test('noch einmal zusammenführen ändert nichts, die Vorlagen bleiben unberührt', () => {
  const before = structuredClone([phone, pc]);
  const m = merge(phone, pc);
  assert.ok(same(merge(m, pc), m));
  assert.ok(same(merge(m, m), m));
  assert.deepEqual([phone, pc], before);
});

test('„Von vorn beginnen“ gilt auch für andere Geräte', () => {
  const reset = state({ epoch: 1, updated: 50 });
  assert.deepEqual(merge(phone, reset).done, {});
  assert.deepEqual(merge(reset, phone).done, {});
});

test('Kinder: beide Geräte behalten alles, Entfernte bleiben weg, Zurücksetzen betrifft sie nicht', () => {
  const kid = (id, t, done, x) => ({ id, name: id.toUpperCase(), liest: false, t, done, ...x });
  const a = state({ updated: 9, kids: [kid('a', 1, { k1: 2 }), kid('c', 5, {}, { weg: true, name: '' })] });
  const b = state({
    epoch: 1,
    kids: [kid('a', 2, { k1: 1, k2: 1 }, { liest: true }), kid('b', 1, {}), kid('c', 9, { k1: 1 })]
  });
  const m = merge(a, b);
  assert.ok(same(m, merge(b, a)));
  assert.deepEqual(
    m.kids.map(k => [k.id, k.name, k.liest, k.done, !!k.weg]),
    [
      ['a', 'A', true, { k1: 2, k2: 1 }, false],
      ['b', 'B', false, {}, false],
      ['c', '', false, {}, true]
    ]
  );
  assert.deepEqual(merge({ v: 1, kids: [null, { id: 1 }, 'x'] }, { v: 1 }).kids, []);
});

test('eigene Wörter der Kinder: die neueren gelten, ein Gerät mit alter Version löscht sie nicht', () => {
  const kid = (t, en) => ({ v: 1, kids: [{ id: 'a', name: 'A', liest: true, t, done: {}, ...(en ? { en } : {}) }] });
  const old = { t: 1, w: [['dog', 'Hund']] },
    neu = { t: 2, w: [['cat', 'Katze']] };
  for (const [a, b] of [
    [kid(1, old), kid(2, neu)],
    [kid(9), kid(2, neu)],
    [kid(9, old), kid(1, neu)]
  ]) {
    assert.deepEqual(merge(a, b).kids[0].en, neu);
    assert.deepEqual(merge(b, a).kids[0].en, neu);
  }
  assert.ok(!('en' in merge(kid(1), kid(2)).kids[0]));
  assert.ok(!('en' in merge(kid(1, { t: 1, w: 'x' }), kid(2)).kids[0]));
});

test('gewählte Kurse und Fächer: die neueren gelten, ein Gerät mit alter Version löscht sie nicht', () => {
  const chosen = state({ updated: 100, opts: { goal: 30, courses: ['es'], course: 'es' } });
  const old = state({ updated: 200, opts: { goal: 60 } });
  for (const m of [merge(chosen, old), merge(old, chosen)])
    assert.deepEqual(m.opts, { goal: 60, courses: ['es'], course: 'es' });
  const kid = x => state({ kids: [{ id: 'a', name: 'A', liest: true, t: 5, done: {}, ...x }] });
  const [a, b, none] = [kid({ fach: { t: 1, w: ['hr'] } }), kid({ fach: { t: 2, w: ['es'] } }), kid({ t: 9 })];
  for (const m of [merge(a, b), merge(b, a), merge(none, b)]) assert.deepEqual(m.kids[0].fach.w, ['es']);
  const [open, shut] = [kid({ spiel: { t: 1, w: ['hr'] } }), kid({ spiel: { t: 2, w: [] } })];
  for (const m of [merge(open, shut), merge(shut, open), merge(none, shut)]) assert.deepEqual(m.kids[0].spiel.w, []);
});

test('Spielrunden der Kinder: beide Geräte zählen, die weiter gespielte Fassung gilt, alte verlieren nur Einzelheiten', () => {
  const kid = (log, x) => ({ v: 1, kids: [{ id: 'a', name: 'A', liest: true, t: 1, done: {}, log, ...x }] });
  const round = (t, x) => ({ t, s: 'k1', d: 60, e: 1, r: [['ear', 'pas', 0]], ...x });
  const early = round(2, { d: 20, e: 0, r: [] });
  for (const [a, b] of [
    [kid([round(1), early]), kid([round(2), round(3)])],
    [kid([round(2), round(3)]), kid([round(1), early])]
  ])
    assert.deepEqual(merge(a, b).kids[0].log, [round(1), round(2), round(3)]);
  assert.deepEqual(merge(kid([round(1)]), kid()).kids[0].log, [round(1)], 'alte App-Version kennt sie nicht');
  assert.ok(!('log' in merge(kid(), kid()).kids[0]));
  assert.ok(!('log' in merge(kid([round(1)]), kid([], { weg: true })).kids[0]), 'entfernt heißt auch ohne Runden');
  assert.deepEqual(merge(kid('x'), kid([null, { t: 'x' }, { t: 5, s: 'k1', r: [1, ['ear']] }])).kids[0].log, [
    { t: 5, s: 'k1', d: 0, e: 0, r: [] }
  ]);
  const many = Array.from({ length: 600 }, (_, i) => round(i + 1));
  const full = merge(kid(many), kid());
  const { log } = full.kids[0];
  assert.deepEqual([log.length, log[0].t, log.filter(x => x.r.length).length], [500, 101, Store.DETAILS]);
  assert.ok(same(full, merge(full, full)));
});

test('kaputte oder alte Stände ohne neue Felder machen nichts kaputt', () => {
  const m = merge(
    { v: 1, updated: 300, days: null, done: 'x', srs: { bok: 'kaputt' }, hearts: null, coins: NaN },
    phone
  );
  assert.deepEqual(m.done, phone.done);
  assert.deepEqual(m.srs, phone.srs);
  assert.deepEqual(m.hearts, { n: 5, t: 0 });
  assert.equal(m.coins, 0);
});

test('same achtet auf Inhalt, nicht auf Reihenfolge', () => {
  assert.ok(same({ a: 1, b: { c: [1, 2], d: 1 } }, { b: { d: 1, c: [1, 2] }, a: 1 }));
  assert.ok(!same({ a: [1, 2] }, { a: [2, 1] }));
  assert.ok(!same(null, {}));
});

test('zwei schnelle Speicherungen überschreiben kein anderes Gerät', async () => {
  // Kleiner Server im Speicher, der wie /api/progress nur die bekannte Fassung überschreiben lässt
  const server = { version: 1, state: blank() };
  const stubs = {
    window: {},
    document: { addEventListener() {}, querySelector: () => null },
    addEventListener() {},
    localStorage: { getItem: () => null, setItem() {} },
    fetch: async (_, o) => {
      await new Promise(r => setTimeout(r, 5));
      if (!o) return Response.json({ user: 'ana', ...server });
      const b = JSON.parse(o.body);
      if (b.base !== server.version) return Response.json(server, { status: 409 });
      server.version++;
      server.state = b.state;
      return Response.json({ version: server.version });
    }
  };
  const before = Object.fromEntries(Object.keys(stubs).map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  for (const [k, value] of Object.entries(stubs))
    Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  try {
    let S = blank();
    await Store.connect(
      () => S,
      m => (S = m)
    );
    Object.assign(server, { version: server.version + 1, state: state({ updated: 1, done: { u2l1: 1 } }) });
    for (const id of ['u1l1', 'u1l2']) {
      S.done[id] = 1;
      Store.save(S);
    }
    await new Promise(r => setTimeout(r, 200));
    assert.deepEqual(Object.keys(server.state.done).sort(), ['u1l1', 'u1l2', 'u2l1']);
  } finally {
    for (const [k, d] of Object.entries(before))
      if (d) Object.defineProperty(globalThis, k, d);
      else delete globalThis[k];
  }
});
