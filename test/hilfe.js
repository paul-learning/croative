// Gemeinsames für die Tests: Server auf freiem Port starten, Konto anlegen, anmelden.
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const JSON_HEAD = { 'content-type': 'application/json' };

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function until(what, check, ms = 30e3) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const x = await check();
    if (x) return x;
    await sleep(100);
  }
  throw new Error('Zu lange gewartet: ' + what);
}

function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kroatisch-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
  return dir;
}

const freePort = () =>
  new Promise((ok, no) => {
    const s = net.createServer().on('error', no);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => ok(port));
    });
  });

// Startet ein Skript wie im Container: gleiche Aufrufe wie in compose.yaml.
function run(t, root, script, env) {
  const p = spawn('node', [script], { cwd: root, env: { ...process.env, NODE_NO_WARNINGS: '1', ...env } });
  const x = { p, err: '', code: undefined };
  p.stderr.on('data', d => (x.err += d));
  p.stdout.resume();
  x.gone = new Promise(r => p.on('exit', c => r((x.code = c ?? 'Signal'))));
  x.kill = signal => (p.kill(signal), x.gone);
  t.after(() => x.kill('SIGKILL'));
  return x;
}

async function startServer(t, { data, root = ROOT, env = {} }) {
  const port = await freePort();
  const x = run(t, root, 'server/server.js', { DATA_DIR: data, PORT: port, ...env });
  x.url = 'http://127.0.0.1:' + port;
  await until('Serverstart', async () => {
    if (x.code !== undefined) throw new Error('Server beendet: ' + x.err);
    return fetch(x.url + '/health').then(
      r => r.ok,
      () => false
    );
  });
  return x;
}

function createUser(data, name, root = ROOT) {
  const env = { ...process.env, DATA_DIR: data, NODE_NO_WARNINGS: '1' };
  const out = execFileSync('node', ['server/server.js', 'user', name], { cwd: root, env }).toString();
  return /Passwort: (\S+)/.exec(out)[1];
}

const login = (url, name, password, head = {}) =>
  fetch(url + '/api/login', {
    method: 'POST',
    headers: { ...JSON_HEAD, ...head },
    body: JSON.stringify({ name, password })
  });

// Angemeldeter Zugriff: call('GET', '/api/progress') liefert { status, body }
async function client(url, name, password) {
  const r = await login(url, name, password);
  if (!r.ok) throw new Error('Anmeldung fehlgeschlagen: ' + r.status);
  const cookie = r.headers.get('set-cookie').split(';')[0];
  const call = async (method, p, body, head = JSON_HEAD) => {
    const res = await fetch(url + p, { method, headers: { ...head, cookie }, body: body && JSON.stringify(body) });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  return { cookie, call };
}

module.exports = { ROOT, until, tempDir, run, startServer, createUser, login, client };
