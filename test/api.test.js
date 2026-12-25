// Anmeldung, Zugriffsschutz und Speichern über die echte HTTP-Schnittstelle
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { tempDir, startServer, createUser, login, client } = require('./hilfe.js');

async function setup(t) {
  const data = tempDir(t);
  const pw = createUser(data, 'ana');
  const server = await startServer(t, { data });
  return { data, pw, server, url: server.url };
}
const state = x => ({ v: 1, ...x });

// fetch räumt Pfade wie /../ vorher auf, http.request schickt sie unverändert.
const rawStatus = (url, p, headers = {}) =>
  new Promise((ok, no) => {
    const { hostname, port } = new URL(url);
    http.get({ hostname, port, path: p, headers }, r => (r.resume(), ok(r.statusCode))).on('error', no);
  });

test('ohne Anmeldung sind nur Anmeldeseite und Symbole erreichbar', async t => {
  const { url } = await setup(t);
  assert.match(await (await fetch(url + '/')).text(), /Anmelden/);
  for (const p of ['/app.js', '/course.js', '/audio/u1.mp3']) assert.equal((await fetch(url + p)).status, 401, p);
  for (const p of ['/api/progress', '/api/update', '/api/reminder'])
    assert.equal((await fetch(url + p)).status, 401, p);
  for (const p of ['/sw.js', '/icon.svg', '/manifest.webmanifest']) assert.equal((await fetch(url + p)).status, 200, p);
});

test('angemeldet kommt die App, aber nichts außerhalb von public', async t => {
  const { url, pw } = await setup(t);
  const { cookie } = await client(url, 'ana', pw);
  const page = await (await fetch(url + '/', { headers: { cookie } })).text();
  const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  assert.ok(scripts.includes('app.js'));
  for (const s of scripts) assert.equal((await fetch(`${url}/${s}`, { headers: { cookie } })).status, 200, s);
  for (const p of ['/../server/server.js', '/..%2fserver%2fserver.js', '/%2e%2e/README.md', '/gibtsnicht.js'])
    assert.equal(await rawStatus(url, p, { cookie }), 404, p);
  assert.equal(await rawStatus(url, '/%', { cookie }), 400);
});

test('falsches Passwort: abgelehnt und nach fünf Versuchen gebremst', async t => {
  const { url, pw } = await setup(t);
  for (let i = 0; i < 5; i++) assert.equal((await login(url, 'ana', 'falsch')).status, 403);
  assert.equal((await login(url, 'ana', pw)).status, 429);
  assert.equal(
    (await login(url, 'ana', pw, { 'x-forwarded-for': '203.0.113.7' })).status,
    200,
    'andere Adresse nicht gebremst'
  );
});

test('Anmelde-Cookie ist geschützt, Abmelden macht ihn ungültig', async t => {
  const { url, pw } = await setup(t);
  const set = (await login(url, 'ana', pw, { 'x-forwarded-proto': 'https' })).headers.get('set-cookie');
  for (const x of [/HttpOnly/, /SameSite=Lax/, /Secure/]) assert.match(set, x);
  const { call } = await client(url, 'ana', pw);
  assert.equal((await call('POST', '/api/logout')).status, 200);
  assert.equal((await call('GET', '/api/progress')).status, 401);
});

test('neues Passwort meldet alle Geräte ab und behält den Lernstand', async t => {
  const { url, pw, data } = await setup(t);
  const old = await client(url, 'ana', pw);
  await old.call('PUT', '/api/progress', { base: 0, state: state({ coins: 5 }) });
  const pw2 = createUser(data, 'ana');
  assert.equal((await old.call('GET', '/api/progress')).status, 401);
  assert.equal((await login(url, 'ana', pw)).status, 403);
  const neu = await client(url, 'ana', pw2);
  assert.equal((await neu.call('GET', '/api/progress')).body.state.coins, 5);
});

test('ein veralteter Browser überschreibt keinen neueren Lernstand', async t => {
  const { url, pw } = await setup(t);
  const { call } = await client(url, 'ana', pw);
  const put = (base, coins) => call('PUT', '/api/progress', { base, state: state({ coins }) });
  assert.deepEqual(await put(0, 10), { status: 200, body: { version: 1 } });
  assert.deepEqual(await put(1, 20), { status: 200, body: { version: 2 } });
  for (const stale of [0, 1])
    assert.deepEqual(await put(stale, 99), { status: 409, body: { version: 2, state: state({ coins: 20 }) } });
  assert.equal((await call('GET', '/api/progress')).body.state.coins, 20);
});

test('unbrauchbare Lernstände werden abgelehnt', async t => {
  const { url, pw } = await setup(t);
  const { call } = await client(url, 'ana', pw);
  for (const b of [
    { base: 0 },
    { base: 0, state: 'x' },
    { base: 0, state: { v: 2 } },
    { base: '0', state: state() },
    { state: state() }
  ])
    assert.equal((await call('PUT', '/api/progress', b)).status, 400, JSON.stringify(b));
  assert.equal(
    (await call('PUT', '/api/progress', { base: 0, state: state() }, { 'content-type': 'text/plain' })).status,
    415
  );
  assert.deepEqual((await call('GET', '/api/progress')).body, { user: 'ana', version: 0, state: null });
});

test('zweites Konto: eigener Lernstand, keine Updates', async t => {
  const { url, pw, data } = await setup(t);
  const a = await client(url, 'ana', pw);
  const b = await client(url, 'luka', createUser(data, 'luka'));
  await a.call('PUT', '/api/progress', { base: 0, state: state({ coins: 7 }) });
  assert.equal((await b.call('GET', '/api/progress')).body.state, null);
  assert.equal((await b.call('GET', '/api/update')).status, 403);
  assert.equal((await b.call('POST', '/api/update/install', { password: 'x' })).status, 403);
  assert.deepEqual(await a.call('GET', '/api/update'), { status: 200, body: { alive: false } });
});

test('die tägliche Sicherung lässt sich öffnen und enthält den Lernstand', async t => {
  const { url, pw, data, server } = await setup(t);
  const { call } = await client(url, 'ana', pw);
  await call('PUT', '/api/progress', { base: 0, state: state({ coins: 42 }) });
  await server.kill('SIGTERM');
  const dir = path.join(data, 'backups');
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
  await startServer(t, { data });
  const files = fs.readdirSync(dir);
  assert.equal(files.length, 1);
  assert.match(files[0], /^\d{4}-\d\d-\d\d\.db$/);
  const copy = new DatabaseSync(path.join(dir, files[0]), { readOnly: true });
  t.after(() => copy.close());
  assert.equal(JSON.parse(copy.prepare('SELECT state FROM progress').get().state).coins, 42);
});
