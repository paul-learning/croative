// Update-Dienst: wartet auf Aufträge der App (check, install) und führt nur diese beiden aus.
// Eine neue Version wird erst probeweise gestartet. Startet sie nicht, geht es zurück zur alten.
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path'),
  { spawn } = require('node:child_process');
const ROOT = path.join(__dirname, '..'),
  DIR = process.env.UPDATE_DIR || '/update',
  KEY = '/run/deploy_key';
const REQ = path.join(DIR, 'request.json'),
  STAT = path.join(DIR, 'status.json');
const env = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  GIT_CONFIG_COUNT: '2',
  GIT_CONFIG_KEY_0: 'safe.directory',
  GIT_CONFIG_VALUE_0: '*',
  GIT_CONFIG_KEY_1: 'core.hooksPath',
  GIT_CONFIG_VALUE_1: '/dev/null',
  GIT_SSH_COMMAND:
    `ssh -o BatchMode=yes -o ConnectTimeout=15 -o StrictHostKeyChecking=yes -o UserKnownHostsFile=${ROOT}/deploy/known_hosts` +
    (fs.existsSync(KEY) && fs.statSync(KEY).isFile() ? ` -i ${KEY} -o IdentitiesOnly=yes` : '')
};
const run = (cmd, args, ms = 120e3) =>
  new Promise((ok, no) => {
    const p = spawn(cmd, args, { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let o = '',
      e = '';
    const t = setTimeout(() => p.kill('SIGKILL'), ms);
    p.stdout.on('data', d => (o += d));
    p.stderr.on('data', d => (e += d));
    p.on('error', no);
    p.on('close', c => {
      clearTimeout(t);
      c === 0 ? ok(o.trim()) : no(new Error((e || o || 'Abbruch nach Zeitüberschreitung').trim().slice(-600)));
    });
  });
const git = (...a) => run('git', a);
const log = async range =>
  (await git('log', '-n', '30', '--format=%h%x1f%cI%x1f%s', range))
    .split('\n')
    .filter(Boolean)
    .map(l => {
      const [hash, date, text] = l.split('\x1f');
      return { hash, date, text };
    });
let status = {};
function write(x) {
  status = { ...status, ...x, beat: Date.now() };
  fs.writeFileSync(STAT + '.tmp', JSON.stringify(status));
  fs.renameSync(STAT + '.tmp', STAT);
}
const current = async () => (await log('-1'))[0];
function own() {
  // Dateien gehören weiter dem, der das Repo geklont hat
  const { uid, gid } = fs.statSync(ROOT);
  if (uid === 0) return Promise.resolve();
  return run('chown', ['-R', `${uid}:${gid}`, ROOT]);
}
async function trial() {
  // neue Version mit leerer Datenbank auf einem internen Port starten
  await run('node', ['tools/texte.js', '--pruefen']);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-')),
    port = 18080;
  const p = spawn('node', ['server/server.js'], {
    cwd: ROOT,
    env: { PATH: process.env.PATH, PORT: port, DATA_DIR: dir, NODE_NO_WARNINGS: '1' },
    stdio: ['ignore', 'ignore', 'pipe']
  });
  let err = '',
    dead = false;
  p.stderr.on('data', d => (err += d));
  p.on('close', () => (dead = true));
  try {
    for (let i = 0; i < 60 && !dead; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/health`);
        if (r.ok) return;
      } catch {}
      await new Promise(r => setTimeout(r, 250));
    }
    throw new Error('Die neue Version startet nicht. ' + err.trim().slice(-300));
  } finally {
    p.kill('SIGKILL');
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
async function pending() {
  await git('fetch', '--quiet', 'origin');
  return log('HEAD..@{upstream}');
}
async function work({ id, action }) {
  if (action !== 'check' && action !== 'install') return;
  write({ id, state: action === 'check' ? 'checking' : 'installing', error: '' });
  let old = '',
    restart = false;
  try {
    let list = await pending();
    if (action === 'install' && list.length) {
      old = await git('rev-parse', 'HEAD');
      await git('merge', '--ff-only', '--quiet', '@{upstream}');
      try {
        await trial();
      } catch (e) {
        await git('reset', '--keep', '--quiet', old);
        throw new Error('Update zurückgenommen, die alte Version läuft weiter. ' + e.message);
      }
      const setup = (await git('diff', '--name-only', old, 'HEAD', '--', 'compose*.yaml', 'Dockerfile')) !== '';
      write({ setup: setup || !!status.setup });
      list = [];
      restart = true;
    }
    write({ state: 'done', current: await current(), pending: list, checked: Date.now() });
  } catch (e) {
    write({ state: 'error', error: e.message, current: await current().catch(() => status.current) });
  }
  await own().catch(e => console.error(e.message));
  if (restart) setTimeout(() => process.exit(0), 500); // Docker startet den Dienst mit neuem Code
}
(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  try {
    status = JSON.parse(fs.readFileSync(STAT, 'utf8'));
  } catch {}
  // Wer den Container neu baut, hat die Änderungen an compose.yaml übernommen.
  const boot = os.hostname();
  if (status.box !== boot) status.setup = false;
  if (status.state === 'checking' || status.state === 'installing')
    Object.assign(status, {
      state: 'error',
      error: 'Der Update-Dienst wurde unterbrochen. Bitte noch einmal versuchen.'
    });
  write({ box: boot, current: await current().catch(e => ({ hash: '?', date: '', text: e.message })) });
  for (;;) {
    try {
      const r = JSON.parse(fs.readFileSync(REQ, 'utf8'));
      fs.unlinkSync(REQ);
      await work(r);
    } catch (e) {
      if (e.code !== 'ENOENT') console.error(e.message);
    }
    if (Date.now() - status.beat > 10e3) write({});
    await new Promise(r => setTimeout(r, 700));
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
process.on('SIGTERM', () => process.exit(0));
