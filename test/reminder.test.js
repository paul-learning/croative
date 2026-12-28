// node --test
const test = require('node:test'),
  assert = require('node:assert'),
  crypto = require('node:crypto'),
  { DatabaseSync } = require('node:sqlite'),
  reminder = require('../server/reminder.js');
const E = 'https://fcm.googleapis.com/fcm/send/abc';
function setup(time = '19:00', state = {}, tz = 'Europe/Berlin') {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'PRAGMA foreign_keys=ON; CREATE TABLE users(id INTEGER PRIMARY KEY); CREATE TABLE progress(user_id INTEGER, state TEXT); INSERT INTO users VALUES(1),(2);' +
      reminder.SCHEMA
  );
  db.prepare('INSERT INTO progress VALUES(1,?)').run(JSON.stringify(state));
  const add = (e, t = time) =>
    db
      .prepare('INSERT INTO devices(endpoint,user_id,origin,time,tz) VALUES(?,1,?,?,?)')
      .run(e, 'https://app.example', t, tz);
  add(E);
  const sent = [];
  let status = 201;
  global.fetch = async (url, o) => {
    sent.push({ url, o });
    if (url.endsWith('kaputt')) return new Response(null, { status: 500 });
    if (status === 0) throw new Error('offline');
    return new Response(null, { status });
  };
  return { db, add, r: reminder(db), sent, set: x => (status = x) };
}
const at = s => new Date(s);
test('einmal am Tag zur eingestellten Ortszeit', async () => {
  const { r, sent } = setup();
  await r.tick(at('2026-12-26T17:59:00Z'));
  assert.equal(sent.length, 0);
  await r.tick(at('2026-12-26T18:00:00Z'));
  await r.tick(at('2026-12-26T18:00:30Z'));
  assert.equal(sent.length, 1);
  await r.tick(at('2026-12-27T18:01:00Z'));
  assert.equal(sent.length, 2);
});
test('Sommerzeit und andere Zeitzone', async () => {
  const a = setup();
  await a.r.tick(at('2026-07-01T17:00:00Z'));
  assert.equal(a.sent.length, 1);
  const b = setup('08:30', {}, 'America/New_York');
  await b.r.tick(at('2026-12-26T13:30:00Z'));
  assert.equal(b.sent.length, 1);
});
test('still, wenn an dem Tag schon geübt wurde', async () => {
  const { r, sent } = setup('19:00', { days: { '2026-12-26': { xp: 15 } } });
  await r.tick(at('2026-12-26T18:00:00Z'));
  assert.equal(sent.length, 0);
  await r.tick(at('2026-12-27T18:00:00Z'));
  assert.equal(sent.length, 1);
});
test('still auch nach einer eigenen Runde ohne Lesen, aber nicht nach einer Runde der Kinder', async () => {
  const played = (id, e = 1) => ({ kids: [{ id, log: [{ t: +at('2026-12-26T09:00:00Z'), e }] }] });
  for (const [state, n] of [
    [played('ich-0'), 0],
    [played('ich-0', 0), 1],
    [played('m1abc'), 1],
    [{ ...played('m1abc'), opts: { nurKinder: true } }, 0]
  ]) {
    const { r, sent } = setup('19:00', state);
    await r.tick(at('2026-12-26T18:00:00Z'));
    assert.equal(sent.length, n);
  }
});
test('nach langem Ausfall nicht mitten in der Nacht', async () => {
  const { r, sent } = setup();
  await r.tick(at('2026-12-26T22:30:00Z'));
  assert.equal(sent.length, 0);
});
test('Fehler: später noch einmal, abgemeldetes Gerät: löschen', async () => {
  const { r, sent, set, db } = setup();
  set(500);
  await r.tick(at('2026-12-26T18:00:00Z'));
  await r.tick(at('2026-12-26T18:01:00Z'));
  assert.equal(sent.length, 1);
  set(0);
  await r.tick(at('2026-12-26T18:11:00Z'));
  assert.equal(sent.length, 2);
  set(410);
  await r.tick(at('2026-12-26T18:22:00Z'));
  assert.equal(db.prepare('SELECT COUNT(*) n FROM devices').get().n, 0);
});
test('Signatur ist gültig und enthält nur die eigene Adresse', async () => {
  const { r, sent } = setup();
  await r.tick(at('2026-12-26T18:00:00Z'));
  const [, t, k] = /^vapid t=(\S+), k=(\S+)$/.exec(sent[0].o.headers.authorization),
    [h, p, sig] = t.split('.'),
    raw = Buffer.from(k, 'base64url');
  assert.equal(raw.length, 65);
  const pub = crypto.createPublicKey({
    format: 'jwk',
    key: {
      kty: 'EC',
      crv: 'P-256',
      x: raw.subarray(1, 33).toString('base64url'),
      y: raw.subarray(33).toString('base64url')
    }
  });
  assert.ok(
    crypto.verify(
      'sha256',
      Buffer.from(h + '.' + p),
      { key: pub, dsaEncoding: 'ieee-p1363' },
      Buffer.from(sig, 'base64url')
    )
  );
  const c = JSON.parse(Buffer.from(p, 'base64url'));
  assert.equal(c.aud, 'https://fcm.googleapis.com');
  assert.equal(c.sub, 'https://app.example');
  assert.equal(sent[0].o.body, undefined);
});
test('Schlüssel bleibt nach Neustart gleich', async () => {
  const { r, db } = setup();
  const k = async x => (await x.api('GET', '', { id: 1 }))[1].key;
  assert.equal(await k(r), await k(reminder(db)));
});
test('nur echte Push-Dienste, fremde Geräte bleiben unberührt', async () => {
  const { r } = setup(),
    put = (endpoint, x = {}) =>
      r.api('PUT', '', { id: 2 }, { time: '20:00', tz: 'Europe/Berlin', endpoint, ...x }, 'https://app.example');
  for (const e of [
    'http://fcm.googleapis.com/x',
    'https://localhost/x',
    'https://fcm.googleapis.com.evil.example/x',
    'https://fcm.googleapis.com:8443/x',
    'https://a@fcm.googleapis.com/x',
    null,
    [E]
  ])
    assert.equal((await put(e))[0], 400, String(e));
  for (const time of ['25:00', ['19:00'], undefined]) assert.equal((await put(E + '2', { time }))[0], 400);
  assert.equal((await put(E + '2', { tz: 'Mond' }))[0], 400);
  assert.equal((await put(E + '2'))[0], 200);
  await r.api('POST', '/off', { id: 2 }, { endpoint: E });
  assert.deepEqual(
    (await r.api('GET', '', { id: 1 }))[1].devices.map(d => d.endpoint),
    [E]
  );
  assert.equal((await r.api('POST', '/test', { id: 2 }, { endpoint: E }))[0], 404);
});
test('kurz vor Mitternacht: Wiederholung am nächsten Morgen zählt noch für den Abend', async () => {
  const { r, sent, set } = setup('23:55');
  set(500);
  await r.tick(at('2026-12-26T22:55:00Z'));
  set(201);
  await r.tick(at('2026-12-26T23:06:00Z'));
  await r.tick(at('2026-12-26T23:30:00Z'));
  assert.equal(sent.length, 2);
  await r.tick(at('2026-12-27T22:55:00Z'));
  assert.equal(sent.length, 3);
});
test('jedes Gerät hat seine Uhrzeit, ein Fehler trifft nur das eine', async () => {
  const { r, add, sent } = setup('08:00');
  add(E + '/kaputt', '08:00');
  add(E + '/abends', '19:00');
  await r.tick(at('2026-12-26T07:00:00Z'));
  await r.tick(at('2026-12-26T07:11:00Z'));
  assert.deepEqual(sent.map(x => x.url.slice(E.length)).sort(), ['', '/kaputt', '/kaputt']);
  await r.tick(at('2026-12-26T18:00:00Z'));
  assert.equal(sent.at(-1).url, E + '/abends');
});
test('Uhrzeit ändern: vergangene gilt ab morgen, nach dem Senden keine zweite am selben Tag', async t => {
  const { r, sent, db } = setup('19:00'),
    put = time => r.api('PUT', '', { id: 1 }, { time, tz: 'Europe/Berlin', endpoint: E }, 'https://app.example');
  t.mock.timers.enable({ apis: ['Date'], now: at('2026-12-26T17:00:00Z') });
  await put('08:00');
  await r.tick(new Date());
  assert.equal(sent.length, 0);
  await put('19:00');
  t.mock.timers.setTime(+at('2026-12-26T18:00:00Z'));
  await r.tick(new Date());
  assert.equal(sent.length, 1);
  await put('20:00');
  t.mock.timers.setTime(+at('2026-12-26T19:00:00Z'));
  await r.tick(new Date());
  assert.equal(sent.length, 1);
  t.mock.timers.setTime(+at('2026-12-27T19:00:00Z'));
  await r.tick(new Date());
  assert.equal(sent.length, 2);
  assert.equal(db.prepare('SELECT time FROM devices').get().time, '20:00');
});
test('Text: Serie, fällige Wörter und schon geübt', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: at('2026-12-26T18:00:00Z') });
  const m = async state => (await setup('19:00', state).r.api('GET', '/message', { id: 1 }))[1],
    xp = { xp: 10 };
  const a = await m({
    days: { '2026-12-25': xp, '2026-12-23': xp },
    frozen: { '2026-12-24': 1 },
    srs: { bok: [1, '2026-12-26', 1], dan: [1, '2026-12-20', 1], sir: [1, '2026-12-30', 1] }
  });
  assert.match(a.title, /2-Tage/);
  assert.match(a.body, /^2 Wörter/);
  assert.match((await m({ days: { '2026-12-26': xp } })).title, /geschafft/);
  assert.match((await m({})).title, /Kroatisch/);
  // Ohne Lesen gibt es weder Serie noch Wiederholungen
  const alone = await m({
    days: { '2026-12-24': xp, '2026-12-25': xp },
    srs: { bok: [1, '2026-12-20', 1], dan: [1, '2026-12-20', 1] },
    opts: { ohne: true }
  });
  assert.match(alone.title, /Kroatisch/);
  assert.match(alone.body, /Pjega/);
  assert.match((await m({ opts: { nurKinder: true } })).title, /mit den Kindern/);
  // Nur Wörter der gewählten Sprache zählen
  const srs = { bok: [1, '2026-12-20', 1], 'es:hola': [1, '2026-12-20', 1], 'es:sí': [1, '2026-12-20', 1] };
  const es = await m({ srs, opts: { courses: ['es'] } });
  assert.match(es.title, /Spanisch/);
  assert.match(es.body, /^2 Wörter/);
});
