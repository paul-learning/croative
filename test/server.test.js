// node --test: Umstieg von der Version mit zwei Schema-Schritten, dabei darf kein Lernstand verloren gehen
const test = require('node:test'),
  assert = require('node:assert'),
  fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path'),
  { spawn, execFileSync } = require('node:child_process'),
  { DatabaseSync } = require('node:sqlite');
const SERVER = path.join(__dirname, '..', 'server', 'server.js'),
  PORT = '18231',
  U = 'http://127.0.0.1:' + PORT;
test('Lernstand übersteht Migration und harten Neustart', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kroatisch-')),
    env = { ...process.env, DATA_DIR: dir, PORT, NODE_NO_WARNINGS: '1' };
  let p,
    err = '';
  t.after(() => {
    p?.kill('SIGKILL');
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const old = new DatabaseSync(path.join(dir, 'kroatisch.db'));
  old.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, admin INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE progress (user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, version INTEGER NOT NULL, state TEXT NOT NULL, updated INTEGER NOT NULL);
    INSERT INTO users VALUES(1,'test','x','00',1); INSERT INTO progress VALUES(1,7,'{"v":1,"coins":77}',1); PRAGMA user_version=2;`);
  old.close();
  const pw = /Passwort: (\S+)/.exec(execFileSync('node', [SERVER, 'user', 'test'], { env }).toString())[1];
  const up = async () => {
    p = spawn('node', [SERVER], { env, stdio: ['ignore', 'ignore', 'pipe'] });
    p.stderr.on('data', d => (err += d));
    for (let i = 0; i < 50; i++) {
      try {
        await fetch(U + '/health');
        return;
      } catch {
        await new Promise(r => setTimeout(r, 100));
      }
    }
    throw new Error(err);
  };
  await up();
  const json = { 'content-type': 'application/json' },
    r = await fetch(U + '/api/login', {
      method: 'POST',
      headers: json,
      body: JSON.stringify({ name: 'test', password: pw })
    }),
    cookie = r.headers.get('set-cookie').split(';')[0];
  const get = async () => (await fetch(U + '/api/progress', { headers: { cookie } })).json();
  assert.equal((await get()).state.coins, 77);
  assert.equal(
    (
      await fetch(U + '/api/progress', {
        method: 'PUT',
        headers: { ...json, cookie },
        body: JSON.stringify({ base: 7, state: { v: 1, coins: 88 } })
      })
    ).status,
    200
  );
  const gone = new Promise(r => p.on('exit', r));
  p.kill('SIGKILL');
  await gone;
  await up();
  assert.equal((await get()).state.coins, 88);
  assert.equal(err, '');
  assert.ok(fs.readdirSync(path.join(dir, 'backups')).includes('vor-schema-3.db'));
  assert.ok(fs.readdirSync(path.join(dir, 'backups')).some(f => /^\d{4}-/.test(f)));
});
