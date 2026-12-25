// Kleiner Server ohne npm-Pakete: liefert public/ aus und speichert den Lernstand in SQLite.
// Die Datenbank liegt in DATA_DIR, nie im Repo. git pull fasst sie nicht an.
const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const reminder = require('./reminder.js');
const PORT = +(process.env.PORT || 8080),
  PUBLIC = path.join(__dirname, '..', 'public');
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data')),
  BACKUPS = path.join(DATA, 'backups');
fs.mkdirSync(BACKUPS, { recursive: true });
const db = new DatabaseSync(path.join(DATA, 'kroatisch.db'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;');

// Schema nur erweitern: neue Schritte hinten anhängen, alte nie ändern.
const MIGRATIONS = [
  `
  CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
  CREATE TABLE sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
  CREATE TABLE progress (user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, version INTEGER NOT NULL, state TEXT NOT NULL, updated INTEGER NOT NULL);`,
  // Wer zuerst angelegt wurde, darf Updates einspielen.
  `ALTER TABLE users ADD COLUMN admin INTEGER NOT NULL DEFAULT 0; UPDATE users SET admin=1 WHERE id=(SELECT MIN(id) FROM users);`,
  reminder.SCHEMA
];
function backup(tag) {
  const f = path.join(BACKUPS, `${tag}.db`);
  if (fs.existsSync(f)) return;
  db.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`);
  const old = fs
    .readdirSync(BACKUPS)
    .filter(x => /^\d{4}-\d\d-\d\d\.db$/.test(x))
    .sort()
    .slice(0, -14);
  for (const x of old) fs.unlinkSync(path.join(BACKUPS, x));
}
const have = db.prepare('PRAGMA user_version').get().user_version;
if (have && have < MIGRATIONS.length) backup('vor-schema-' + MIGRATIONS.length);
for (let i = have; i < MIGRATIONS.length; i++) {
  // Einzeln ausführen, damit ein Kommentar im Schema niemals das COMMIT verschluckt.
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(MIGRATIONS[i]);
    db.exec(`PRAGMA user_version=${i + 1}`);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

const remind = reminder(db);

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hash = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, k) => (e ? no(e) : ok(k))));

async function setUser(name) {
  name = (name || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{2,30}$/.test(name)) {
    console.error('Name: 2 bis 30 Zeichen aus a-z, 0-9, Punkt, Strich');
    process.exit(1);
  }
  const pw = crypto.randomBytes(9).toString('base64url'),
    salt = crypto.randomBytes(16).toString('hex'),
    h = (await hash(pw, salt)).toString('hex');
  db.prepare(
    'INSERT INTO users(name,salt,hash,admin) VALUES(?,?,?,NOT EXISTS(SELECT 1 FROM users)) ON CONFLICT(name) DO UPDATE SET salt=excluded.salt, hash=excluded.hash'
  ).run(name, salt, h);
  db.prepare('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE name=?)').run(name);
  console.log(
    `Name: ${name}\nPasswort: ${pw}\nDer Lernstand bleibt unverändert. Erneut aufrufen setzt ein neues Passwort.`
  );
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};
const OPEN = new Set([
  '/login.html',
  '/sw.js',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable.png',
  '/manifest.webmanifest'
]);
const send = (res, code, body, head = {}) => {
  res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store', ...head });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
};
const body = (req, max) =>
  new Promise((ok, no) => {
    const b = [];
    let n = 0;
    req.on('data', c => {
      n += c.length;
      if (n > max) {
        no(Object.assign(new Error('zu groß'), { code: 413 }));
        req.destroy();
      } else b.push(c);
    });
    req.on('end', () => {
      try {
        ok(JSON.parse(Buffer.concat(b).toString()));
      } catch {
        no(Object.assign(new Error('kein JSON'), { code: 400 }));
      }
    });
    req.on('error', no);
  });
const token = req => /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
const who = req => {
  const t = token(req);
  return (
    t &&
    db
      .prepare(
        'SELECT u.id, u.name, u.admin FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?'
      )
      .get(sha(t), Date.now())
  );
};
const cookie = (req, v, age) =>
  `sid=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`;
const fails = new Map();
// Prüft Name und Passwort und bremst nach fünf Fehlversuchen. Liefert { user } oder { code, error }.
async function verify(req, name, password) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',').pop().trim(),
    k = ip + '|' + name,
    f = fails.get(k),
    hot = f && Date.now() - f.t < 60e3;
  if (hot && f.n >= 5) return { code: 429, error: 'Zu viele Versuche. Warte eine Minute.' };
  fails.set(k, { n: hot ? f.n + 1 : 1, t: Date.now() });
  if (fails.size > 5000) fails.clear();
  const user = db.prepare('SELECT * FROM users WHERE name=?').get(name),
    h = await hash(String(password || ''), user?.salt || 'x');
  if (!user || !crypto.timingSafeEqual(h, Buffer.from(user.hash, 'hex')))
    return { code: 403, error: 'Name oder Passwort stimmt nicht.' };
  fails.delete(k);
  return { user };
}

// ---------- Updates: Auftrag in den Briefkasten legen, die Arbeit macht server/updater.js ----------
const UPDATE = process.env.UPDATE_DIR,
  readStatus = () => {
    try {
      return JSON.parse(fs.readFileSync(path.join(UPDATE, 'status.json'), 'utf8'));
    } catch {
      return null;
    }
  };
let installing = null;
function order(action) {
  const id = crypto.randomBytes(8).toString('hex'),
    f = path.join(UPDATE, 'request.json');
  fs.writeFileSync(f + '.tmp', JSON.stringify({ id, action }));
  fs.renameSync(f + '.tmp', f);
  return id;
}
function watch(id, from) {
  // nach dem Einspielen neu starten, damit der neue Servercode läuft
  installing = id;
  const t0 = Date.now(),
    t = setInterval(() => {
      const s = readStatus(),
        fin = s?.id === id && (s.state === 'done' || s.state === 'error');
      if (!fin && Date.now() - t0 < 5 * 60e3) return;
      clearInterval(t);
      installing = null;
      if (fin && s.state === 'done' && s.current.hash !== from)
        setTimeout(() => process.kill(process.pid, 'SIGTERM'), 2500);
    }, 500);
}
async function update(req, res, u, p) {
  if (!u.admin) return send(res, 403, { error: 'Nur das erste Konto darf Updates einspielen.' });
  const s = UPDATE && readStatus(),
    alive = !!s && Date.now() - s.beat < 5 * 60e3;
  if (p === '/api/update' && req.method === 'GET') {
    if (!s) return send(res, 200, { alive });
    const { id, state, error, current, pending, checked, setup } = s;
    return send(res, 200, { alive, id, state, error, current, pending, checked, setup });
  }
  if (req.method !== 'POST' || !(req.headers['content-type'] || '').startsWith('application/json'))
    return send(res, 405, {});
  if (!alive) return send(res, 503, { error: 'Der Update-Dienst läuft nicht.' });
  if (installing) return send(res, 409, { error: 'Es läuft schon ein Update.' });
  if (p === '/api/update/check') return send(res, 200, { id: order('check') });
  if (p === '/api/update/install') {
    const v = await verify(req, u.name, (await body(req, 2000))?.password);
    if (v.error) return send(res, v.code, { error: v.code === 403 ? 'Das Passwort stimmt nicht.' : v.error });
    if (installing) return send(res, 409, { error: 'Es läuft schon ein Update.' });
    fs.rmSync(path.join(BACKUPS, 'vor-update.db'), { force: true });
    backup('vor-update');
    const id = order('install');
    watch(id, s.current?.hash);
    return send(res, 200, { id });
  }
  return send(res, 404, {});
}

async function handle(req, res) {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/health') return send(res, 200, { ok: true });
  const json = (req.headers['content-type'] || '').startsWith('application/json');
  if (p === '/api/login' && req.method === 'POST') {
    if (!json) return send(res, 415, {});
    const b = await body(req, 2000),
      v = await verify(
        req,
        String(b?.name || '')
          .trim()
          .toLowerCase(),
        b?.password
      );
    if (v.error) return send(res, v.code, { error: v.error });
    const u = v.user,
      t = crypto.randomBytes(32).toString('base64url'),
      days = 180;
    db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(sha(t), u.id, Date.now() + days * 864e5);
    return send(res, 200, { ok: true }, { 'set-cookie': cookie(req, t, days * 86400) });
  }
  const u = who(req);
  if (p.startsWith('/api/')) {
    if (!u) return send(res, 401, { error: 'Nicht angemeldet' });
    if (p === '/api/logout' && req.method === 'POST') {
      db.prepare('DELETE FROM sessions WHERE token=?').run(sha(token(req)));
      return send(res, 200, { ok: true }, { 'set-cookie': cookie(req, '', 0) });
    }
    if (p === '/api/update' || p.startsWith('/api/update/')) return update(req, res, u, p);
    if (p === '/api/reminder' || p.startsWith('/api/reminder/')) {
      if (req.method !== 'GET' && !json) return send(res, 415, {});
      const own = `${req.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https'}://${req.headers.host}`;
      return send(
        res,
        ...(await remind.api(req.method, p.slice(13), u, req.method === 'GET' ? null : await body(req, 4000), own))
      );
    }
    if (p === '/api/progress') {
      const row = db.prepare('SELECT version, state FROM progress WHERE user_id=?').get(u.id),
        now = { user: u.name, version: row?.version || 0, state: row ? JSON.parse(row.state) : null };
      if (req.method === 'GET') return send(res, 200, now);
      if (req.method === 'PUT') {
        if (!json) return send(res, 415, {});
        const b = await body(req, 2e6);
        if (!b?.state || typeof b.state !== 'object' || b.state.v !== 1 || !Number.isInteger(b.base))
          return send(res, 400, { error: 'Ungültiger Lernstand' });
        // Nur überschreiben, was der Browser auch kennt. Sonst führt er zuerst zusammen.
        const r = b.base
          ? db
              .prepare('UPDATE progress SET version=version+1, state=?, updated=? WHERE user_id=? AND version=?')
              .run(JSON.stringify(b.state), Date.now(), u.id, b.base)
          : db.prepare('INSERT OR IGNORE INTO progress VALUES(?,1,?,?)').run(u.id, JSON.stringify(b.state), Date.now());
        if (r.changes) return send(res, 200, { version: b.base + 1 });
        const c = db.prepare('SELECT version, state FROM progress WHERE user_id=?').get(u.id);
        return send(res, 409, { version: c?.version || 0, state: c ? JSON.parse(c.state) : null });
      }
    }
    return send(res, 404, {});
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, {});
  let f = p === '/' ? '/index.html' : p;
  if (!u && !OPEN.has(f)) {
    if (f === '/index.html') f = '/login.html';
    else return send(res, 401, {});
  }
  const file = path.join(PUBLIC, f),
    type = TYPES[path.extname(file)];
  if (!file.startsWith(PUBLIC + path.sep) || !type) return send(res, 404, {});
  let st;
  try {
    st = fs.statSync(file);
  } catch {
    return send(res, 404, {});
  }
  const etag = `"${st.size}-${Math.floor(st.mtimeMs)}"`,
    head = {
      'content-type': type,
      'cache-control': 'no-cache',
      etag,
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'same-origin'
    };
  if (f !== '/login.html' && req.headers['if-none-match'] === etag) {
    res.writeHead(304, head);
    return res.end();
  }
  if (f === '/login.html') {
    head['cache-control'] = 'no-store';
    delete head.etag;
  }
  res.writeHead(200, { ...head, 'content-length': st.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res);
}

if (process.argv[2] === 'user') setUser(process.argv[3]).then(() => db.close());
else {
  const daily = () => {
    try {
      backup(new Date().toISOString().slice(0, 10));
    } catch (e) {
      console.error('Sicherung fehlgeschlagen:', e.message);
    }
  };
  daily();
  setInterval(daily, 36e5).unref();
  const srv = http.createServer((q, r) =>
    handle(q, r).catch(e => {
      if (!e.code && !(e instanceof URIError)) console.error(e);
      if (!r.headersSent)
        send(r, e instanceof URIError ? 400 : typeof e.code === 'number' ? e.code : 500, { error: 'Fehler' });
    })
  );
  remind.start();
  srv.listen(PORT, () => console.log(`Kroatisch läuft auf Port ${PORT}, Daten in ${DATA}`));
  for (const s of ['SIGTERM', 'SIGINT'])
    process.on(s, () => {
      srv.close(() => {
        db.close();
        process.exit(0);
      });
      srv.closeIdleConnections();
      setTimeout(() => process.exit(0), 3000).unref();
    });
}
