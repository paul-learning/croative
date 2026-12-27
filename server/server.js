// Kleiner Server ohne npm-Pakete: liefert public/ aus und speichert den Lernstand in SQLite.
// Die Datenbank liegt in DATA_DIR, nie im Repo. git pull fasst sie nicht an.
//
// Diese Aufrufe und /health müssen bleiben, eine ältere Version nutzt sie beim Update (updater.js, setup.sh):
//   node server/server.js              startet auf PORT mit DATA_DIR
//   node server/server.js user NAME    legt ein Konto an oder setzt ein neues Passwort
const http = require('node:http');
const path = require('node:path');
const { openDatabase } = require('./db.js');
const { send, isJson, readJson, pathOf } = require('./http.js');
const serveFile = require('./static.js');

const PORT = +(process.env.PORT || 8080);
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));

const { db, backup } = openDatabase(DATA);
const auth = require('./auth.js')(db);

function serve() {
  const progress = require('./progress.js')(db);
  const remind = require('./reminder.js')(db);
  const updates = require('./updates.js')({
    dir: process.env.UPDATE_DIR,
    backup,
    verify: auth.verify,
    restart: () => process.kill(process.pid, 'SIGTERM') // Docker startet den Container neu
  });

  const APP = serveFile.version();
  async function updateApi(req, res, user, sub) {
    if (!user.admin) return send(res, 403, { error: 'Nur das erste Konto darf Updates einspielen.' });
    if (req.method === 'GET' && sub === '') return send(res, 200, updates.status());
    if (req.method !== 'POST' || !isJson(req)) return send(res, 405, {});
    if (sub === '/check') return send(res, ...updates.check());
    if (sub === '/install') {
      const b = await readJson(req, 2000);
      return send(res, ...(await updates.install(req, user, b?.password)));
    }
    return send(res, 404, {});
  }
  async function reminderApi(req, res, user, sub) {
    if (req.method !== 'GET' && !isJson(req)) return send(res, 415, {});
    const origin = `${req.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https'}://${req.headers.host}`;
    const b = req.method === 'GET' ? null : await readJson(req, 4000);
    return send(res, ...(await remind.api(req.method, sub, user, b, origin)));
  }
  async function progressApi(req, res, user, sub) {
    if (sub !== '') return send(res, 404, {});
    if (req.method === 'GET')
      return send(res, 200, { user: user.name, admin: !!user.admin, app: APP, ...progress.read(user.id) });
    if (req.method !== 'PUT') return send(res, 404, {});
    if (!isJson(req)) return send(res, 415, {});
    const b = await readJson(req, 2e6);
    // Ein offener Tab kann noch zu einem anderen Konto gehören als die Anmeldung. Ältere Tabs schicken keinen Namen.
    if (b?.user && b.user !== user.name) return send(res, 412, { error: 'Es ist ein anderes Konto angemeldet.' });
    return send(res, ...progress.write(user.id, b));
  }
  async function logoutApi(req, res, user, sub) {
    if (sub !== '' || req.method !== 'POST') return send(res, 404, {});
    return send(res, 200, { ok: true }, { 'set-cookie': auth.logout(req).cookie });
  }
  async function passwordApi(req, res, user, sub) {
    if (!user.admin) return send(res, 403, { error: 'Das darf nur das erste Konto.' });
    if (sub !== '' || req.method !== 'POST') return send(res, 404, {});
    if (!isJson(req)) return send(res, 415, {});
    const b = await readJson(req, 4000);
    return send(res, ...(await auth.changePassword(req, user, b?.current, b?.password)));
  }
  async function guestsApi(req, res, user, sub) {
    if (!user.admin) return send(res, 403, { error: 'Das darf nur das erste Konto.' });
    if (sub !== '') return send(res, 404, {});
    if (req.method === 'GET') return send(res, 200, auth.guests.list());
    const action = { POST: 'create', PUT: 'reset', DELETE: 'remove' }[req.method];
    if (!action) return send(res, 405, {});
    if (!isJson(req)) return send(res, 415, {});
    const b = await readJson(req, 4000);
    return send(res, ...(await auth.guests[action](b?.name, b?.password)));
  }
  const API = {
    update: updateApi,
    reminder: reminderApi,
    progress: progressApi,
    logout: logoutApi,
    password: passwordApi,
    guests: guestsApi
  };

  async function login(req, res) {
    if (!isJson(req)) return send(res, 415, {});
    const b = await readJson(req, 2000);
    const v = await auth.login(req, b?.name, b?.password);
    if (v.error) return send(res, v.code, { error: v.error });
    return send(res, 200, { ok: true, user: v.user.name, admin: !!v.user.admin }, { 'set-cookie': v.cookie });
  }

  async function handle(req, res) {
    const p = pathOf(req);
    if (p === '/health') return send(res, 200, { ok: true });
    if (p === '/api/login' && req.method === 'POST') return login(req, res);
    const user = auth.userOf(req);
    if (p.startsWith('/api/')) {
      if (!user) return send(res, 401, { error: 'Nicht angemeldet' });
      const [, name, sub] = /^\/api\/([^/]*)(.*)$/s.exec(p);
      return Object.hasOwn(API, name) ? API[name](req, res, user, sub) : send(res, 404, {});
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, {});
    return serveFile(req, res, p, !!user);
  }

  const daily = () => {
    try {
      backup(new Date().toISOString().slice(0, 10));
    } catch (e) {
      console.error('Sicherung fehlgeschlagen:', e.message);
    }
  };
  daily();
  setInterval(daily, 36e5).unref();
  remind.start();

  const srv = http.createServer((req, res) =>
    handle(req, res).catch(e => {
      if (!e.status) console.error(e); // ohne status ist es ein Fehler im Programm, nicht in der Anfrage
      if (!res.headersSent) send(res, e.status || 500, { error: 'Fehler' });
    })
  );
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

async function setUser(name) {
  try {
    const u = await auth.setUser(name);
    console.log(
      `Name: ${u.name}\nPasswort: ${u.password}\nDer Lernstand bleibt unverändert. Erneut aufrufen setzt ein neues Passwort.`
    );
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
  db.close();
}

if (process.argv[2] === 'user') setUser(process.argv[3]);
else serve();
