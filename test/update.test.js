// Der wichtigste Test: Kommt eine laufende Installation über den Update-Knopf auf diesen Stand,
// ohne Lernstand zu verlieren? Und kommt sie von hier aus auch wieder weiter?
// Nachgestellt wird der echte Ablauf: Die Version von main läuft und spielt den Arbeitsstand ein.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { ROOT, until, tempDir, run, startServer, createUser, client } = require('./hilfe.js');

const git = (cwd, ...a) =>
  execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...a], {
    cwd,
    stdio: 'pipe',
    maxBuffer: 64e6
  });
const text = (...a) =>
  git(...a)
    .toString()
    .trim();
const sha = ref => {
  try {
    return text(ROOT, 'rev-parse', '--verify', '--quiet', ref + '^{commit}');
  } catch {
    return '';
  }
};
// Auf main selbst ist der Vorgänger die Version, die gerade läuft.
function runningVersion() {
  const main = sha('origin/main');
  const base = main && main !== sha('HEAD') ? main : sha('HEAD~1');
  assert.ok(base, 'Vorherige Version fehlt. Bitte mit ganzer Historie klonen (fetch-depth: 0).');
  return base;
}
function commit(repo, message) {
  git(repo, 'add', '-A');
  git(repo, 'commit', '--quiet', '--allow-empty', '-m', message);
  return text(repo, 'rev-parse', 'HEAD');
}
function copyWorkingTree(to) {
  for (const f of fs.readdirSync(to)) if (f !== '.git') fs.rmSync(path.join(to, f), { recursive: true });
  const files = text(ROOT, 'ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0');
  for (const f of new Set(files))
    if (f && fs.existsSync(path.join(ROOT, f))) fs.cpSync(path.join(ROOT, f), path.join(to, f));
}

test(
  'Update über die App: von main hierher, bei einem Fehler zurück, danach wieder weiter',
  { timeout: 120e3 },
  async t => {
    const dir = tempDir(t);
    const [origin, app, data, box] = ['origin', 'app', 'data', 'update'].map(x => path.join(dir, x));
    git(dir, 'init', '--quiet', '-b', 'main', origin);
    fs.writeFileSync(path.join(dir, 'alt.tar'), git(ROOT, 'archive', runningVersion()));
    execFileSync('tar', ['-xf', path.join(dir, 'alt.tar'), '-C', origin]);
    commit(origin, 'Version auf dem Server');
    git(dir, 'clone', '--quiet', origin, app);

    const env = { UPDATE_DIR: box };
    const pw = createUser(data, 'ana', app);
    let server, updater, call;
    const start = async () => {
      updater = run(t, app, 'server/updater.js', env);
      await until('Update-Dienst', () => fs.existsSync(path.join(box, 'status.json')));
      server = await startServer(t, { data, root: app, env });
      ({ call } = await client(server.url, 'ana', pw));
    };
    const order = async (what, body) => {
      const r = await call('POST', '/api/update/' + what, body);
      assert.equal(r.status, 200, JSON.stringify(r.body));
      return until(what, async () => {
        const s = (await call('GET', '/api/update')).body;
        return s?.id === r.body.id && ['done', 'error'].includes(s.state) && s;
      });
    };
    const install = async () => {
      const s = await order('install', { password: pw });
      if (s.state === 'done') await Promise.all([server.gone, updater.gone]); // Docker startet beide neu
      return s;
    };
    const coins = async () => (await call('GET', '/api/progress')).body.state.coins;
    const head = () => text(app, 'rev-parse', 'HEAD');

    await start();
    await call('PUT', '/api/progress', { base: 0, state: { v: 1, coins: 77 } });

    // 1. Die laufende Version spielt den Arbeitsstand ein.
    copyWorkingTree(origin);
    const here = commit(origin, 'Dieser Stand');
    assert.deepEqual(
      (await order('check', {})).pending.map(x => x.text),
      ['Dieser Stand']
    );
    assert.equal((await call('POST', '/api/update/install', { password: 'falsch' })).status, 403);
    const first = await install();
    assert.equal(first.error, '');
    assert.equal(first.state, 'done');
    assert.equal(head(), here);
    await start();
    assert.equal(await coins(), 77);
    assert.ok(fs.existsSync(path.join(data, 'backups', 'vor-update.db')));

    // 2. Eine kaputte Version nimmt der neue Update-Dienst zurück, die App läuft weiter.
    const file = path.join(origin, 'server', 'server.js');
    const good = fs.readFileSync(file);
    fs.writeFileSync(file, 'das ist kein JavaScript');
    commit(origin, 'Kaputt');
    const bad = await install();
    assert.equal(bad.state, 'error');
    assert.match(bad.error, /zurückgenommen/);
    assert.equal(head(), here);
    assert.equal(await coins(), 77);

    // 3. Die Reparatur lässt sich ganz normal einspielen.
    fs.writeFileSync(file, good);
    const fixed = commit(origin, 'Repariert');
    assert.equal((await install()).state, 'done');
    assert.equal(head(), fixed);
    await start();
    assert.equal(await coins(), 77);
  }
);
