// node --test
const test = require('node:test'), assert = require('node:assert'), crypto = require('node:crypto'), { DatabaseSync } = require('node:sqlite'), reminder = require('../server/reminder.js');
const E = 'https://fcm.googleapis.com/fcm/send/abc';
function setup(time = '19:00', state = {}, tz = 'Europe/Berlin') {
  const db = new DatabaseSync(':memory:'); db.exec('PRAGMA foreign_keys=ON; CREATE TABLE users(id INTEGER PRIMARY KEY); CREATE TABLE progress(user_id INTEGER, state TEXT); INSERT INTO users VALUES(1),(2);' + reminder.SCHEMA);
  db.prepare('INSERT INTO progress VALUES(1,?)').run(JSON.stringify(state)); db.prepare("INSERT INTO reminders VALUES(1,?,?,'')").run(time, tz); db.prepare('INSERT INTO devices VALUES(?,1,?)').run(E, 'https://app.example');
  const sent = []; let status = 201; global.fetch = async (url, o) => { sent.push({ url, o }); if (status === 0) throw new Error('offline'); return new Response(null, { status }); };
  return { db, r: reminder(db), sent, set: x => status = x };
}
const at = s => new Date(s);
test('einmal am Tag zur eingestellten Ortszeit', async () => {
  const { r, sent } = setup();
  await r.tick(at('2026-12-26T17:59:00Z')); assert.equal(sent.length, 0);
  await r.tick(at('2026-12-26T18:00:00Z')); await r.tick(at('2026-12-26T18:00:30Z')); assert.equal(sent.length, 1);
  await r.tick(at('2026-12-27T18:01:00Z')); assert.equal(sent.length, 2);
});
test('Sommerzeit und andere Zeitzone', async () => {
  const a = setup(); await a.r.tick(at('2026-07-01T17:00:00Z')); assert.equal(a.sent.length, 1);
  const b = setup('08:30', {}, 'America/New_York'); await b.r.tick(at('2026-12-26T13:30:00Z')); assert.equal(b.sent.length, 1);
});
test('still, wenn an dem Tag schon geübt wurde', async () => {
  const { r, sent } = setup('19:00', { days: { '2026-12-26': { xp: 15 } } }); await r.tick(at('2026-12-26T18:00:00Z')); assert.equal(sent.length, 0);
  await r.tick(at('2026-12-27T18:00:00Z')); assert.equal(sent.length, 1);
});
test('nach langem Ausfall nicht mitten in der Nacht', async () => { const { r, sent } = setup(); await r.tick(at('2026-12-26T22:30:00Z')); assert.equal(sent.length, 0); });
test('Fehler: später noch einmal, abgemeldetes Gerät: löschen', async () => {
  const { r, sent, set, db } = setup(); set(500); await r.tick(at('2026-12-26T18:00:00Z')); await r.tick(at('2026-12-26T18:01:00Z')); assert.equal(sent.length, 1);
  set(0); await r.tick(at('2026-12-26T18:11:00Z')); assert.equal(sent.length, 2); set(410); await r.tick(at('2026-12-26T18:22:00Z')); assert.equal(db.prepare('SELECT COUNT(*) n FROM devices').get().n, 0);
});
test('Signatur ist gültig und enthält nur die eigene Adresse', async () => {
  const { r, sent } = setup(); await r.tick(at('2026-12-26T18:00:00Z')); const [, t, k] = /^vapid t=(\S+), k=(\S+)$/.exec(sent[0].o.headers.authorization), [h, p, sig] = t.split('.'), raw = Buffer.from(k, 'base64url');
  assert.equal(raw.length, 65); const pub = crypto.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') } });
  assert.ok(crypto.verify('sha256', Buffer.from(h + '.' + p), { key: pub, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')));
  const c = JSON.parse(Buffer.from(p, 'base64url')); assert.equal(c.aud, 'https://fcm.googleapis.com'); assert.equal(c.sub, 'https://app.example'); assert.equal(sent[0].o.body, undefined);
});
test('Schlüssel bleibt nach Neustart gleich', async () => { const { r, db } = setup(); const k = async x => (await x.api('GET', '', { id: 1 }))[1].key; assert.equal(await k(r), await k(reminder(db))); });
test('nur echte Push-Dienste, fremde Geräte bleiben unberührt', async () => {
  const { r } = setup(), put = (endpoint, x = {}) => r.api('PUT', '', { id: 2 }, { time: '20:00', tz: 'Europe/Berlin', endpoint, ...x }, 'https://app.example');
  for (const e of ['http://fcm.googleapis.com/x', 'https://localhost/x', 'https://fcm.googleapis.com.evil.example/x', 'https://fcm.googleapis.com:8443/x', 'https://a@fcm.googleapis.com/x', null]) assert.equal((await put(e))[0], 400, String(e));
  assert.equal((await put(E + '2', { time: '25:00' }))[0], 400); assert.equal((await put(E + '2', { tz: 'Mond' }))[0], 400); assert.equal((await put(E + '2'))[0], 200);
  await r.api('POST', '/off', { id: 2 }, { endpoint: E }); assert.deepEqual((await r.api('GET', '', { id: 1 }))[1].devices, [E]); assert.equal((await r.api('POST', '/test', { id: 2 }, { endpoint: E }))[0], 404);
});
