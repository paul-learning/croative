// Konten, Anmeldung und Sitzungen. Passwörter und Sitzungen liegen nur als Hash in der Datenbank.
const crypto = require('node:crypto');

const DAYS = 180; // so lange bleibt ein Gerät angemeldet
const TRIES = 5; // Fehlversuche pro Minute, Adresse und Name
const NAME = /^[a-z0-9._-]{2,30}$/;
const NAME_HELP = 'Name: 2 bis 30 Zeichen aus a-z, 0-9, Punkt, Strich';
const PASSWORD_HELP = 'Das Passwort braucht 8 bis 200 Zeichen.';

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hash = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, key) => (e ? no(e) : ok(key))));
const normalize = name =>
  String(name || '')
    .trim()
    .toLowerCase();

const validPassword = pw => typeof pw === 'string' && pw.length >= 8 && pw.length <= 200;
// Salz und Hash für ein neues Passwort, so wie sie in der Datenbank stehen
async function seal(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return [salt, (await hash(password, salt)).toString('hex')];
}

const tokenOf = req => /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
const cookie = (req, value, age) =>
  `sid=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`;

module.exports = db => {
  // Legt ein Konto an oder setzt ein neues Passwort. Das erste Konto darf Updates einspielen.
  async function setUser(input) {
    const name = normalize(input);
    if (!NAME.test(name)) throw new Error(NAME_HELP);
    const password = crypto.randomBytes(9).toString('base64url');
    db.prepare(
      `INSERT INTO users(name,salt,hash,admin) VALUES(?,?,?,NOT EXISTS(SELECT 1 FROM users))
       ON CONFLICT(name) DO UPDATE SET salt=excluded.salt, hash=excluded.hash`
    ).run(name, ...(await seal(password)));
    db.prepare('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE name=?)').run(name);
    return { name, password };
  }

  const fails = new Map();
  // Prüft Name und Passwort und bremst nach fünf Fehlversuchen. Liefert { user } oder { code, error }.
  async function verify(req, name, password) {
    // Der letzte Eintrag stammt vom eigenen Webserver, die davor kann der Absender selbst erfinden.
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',').pop().trim();
    const key = ip + '|' + name;
    const last = fails.get(key);
    const recent = last && Date.now() - last.t < 60e3;
    if (recent && last.n >= TRIES) return { code: 429, error: 'Zu viele Versuche. Warte eine Minute.' };
    fails.set(key, { n: recent ? last.n + 1 : 1, t: Date.now() });
    if (fails.size > 5000) fails.clear();
    const user = db.prepare('SELECT * FROM users WHERE name=?').get(name);
    // Auch bei unbekanntem Namen rechnen, sonst verrät die Antwortzeit, welche Namen es gibt.
    const given = await hash(String(password || ''), user?.salt || 'x');
    if (!user || !crypto.timingSafeEqual(given, Buffer.from(user.hash, 'hex')))
      return { code: 403, error: 'Name oder Passwort stimmt nicht.' };
    fails.delete(key);
    return { user };
  }

  // Wie verify, bei Erfolg zusätzlich mit dem Cookie der neuen Sitzung
  async function login(req, name, password) {
    const v = await verify(req, normalize(name), password);
    if (v.error) return v;
    const token = crypto.randomBytes(32).toString('base64url');
    db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
    // Nur, wenn das geprüfte Passwort noch gilt. Es kann sich während der Prüfung geändert haben.
    const { changes } = db
      .prepare('INSERT INTO sessions SELECT ?, id, ? FROM users WHERE id=? AND hash=?')
      .run(sha(token), Date.now() + DAYS * 864e5, v.user.id, v.user.hash);
    if (!changes) return { code: 403, error: 'Name oder Passwort stimmt nicht.' };
    return { user: v.user, cookie: cookie(req, token, DAYS * 86400) };
  }
  function logout(req) {
    db.prepare('DELETE FROM sessions WHERE token=?').run(sha(tokenOf(req)));
    return { cookie: cookie(req, '', 0) };
  }
  // Wer fragt? { id, name, admin } oder undefined
  function userOf(req) {
    const token = tokenOf(req);
    if (!token) return undefined;
    return db
      .prepare(
        `SELECT u.id, u.name, u.admin FROM sessions s JOIN users u ON u.id=s.user_id
         WHERE s.token=? AND s.expires>?`
      )
      .get(sha(token), Date.now());
  }

  // Eigenes Passwort ändern. Dieses Gerät bleibt angemeldet, alle anderen nicht. Liefert [Status, Antwort].
  async function changePassword(req, user, current, password) {
    if (!validPassword(password)) return [400, { error: PASSWORD_HELP }];
    const v = await verify(req, user.name, current);
    if (v.error) return [v.code, { error: v.code === 403 ? 'Das bisherige Passwort stimmt nicht.' : v.error }];
    const { changes } = db
      .prepare('UPDATE users SET salt=?, hash=? WHERE id=? AND hash=?')
      .run(...(await seal(password)), user.id, v.user.hash);
    if (!changes) return [409, { error: 'Das Passwort wurde gerade an anderer Stelle geändert.' }];
    db.prepare('DELETE FROM sessions WHERE user_id=? AND token<>?').run(user.id, sha(tokenOf(req)));
    return [200, { ok: true }];
  }

  // Gastzugänge: alle Konten außer dem ersten. create, reset und remove liefern [Status, Antwort].
  const listGuests = () => ({
    guests: db
      .prepare('SELECT name FROM users WHERE admin=0 ORDER BY name')
      .all()
      .map(u => u.name)
  });
  const unknown = [404, { error: 'Diesen Gastzugang gibt es nicht.' }];
  const guests = {
    list: listGuests,
    async create(input, password) {
      const name = normalize(input);
      if (!NAME.test(name)) return [400, { error: NAME_HELP }];
      if (!validPassword(password)) return [400, { error: PASSWORD_HELP }];
      // Ein vorhandenes Konto bleibt unberührt, auch das eigene.
      const { changes } = db
        .prepare('INSERT OR IGNORE INTO users(name,salt,hash,admin) VALUES(?,?,?,0)')
        .run(name, ...(await seal(password)));
      return changes ? [200, listGuests()] : [409, { error: `Den Namen „${name}“ gibt es schon.` }];
    },
    async reset(input, password) {
      if (!validPassword(password)) return [400, { error: PASSWORD_HELP }];
      const name = normalize(input);
      const { changes } = db
        .prepare('UPDATE users SET salt=?, hash=? WHERE name=? AND admin=0')
        .run(...(await seal(password)), name);
      if (!changes) return unknown;
      db.prepare('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE name=?)').run(name);
      return [200, listGuests()];
    },
    // Lernstand, Sitzungen und Erinnerungen hängen am Konto und verschwinden mit.
    remove(input) {
      const { changes } = db.prepare('DELETE FROM users WHERE name=? AND admin=0').run(normalize(input));
      return changes ? [200, listGuests()] : unknown;
    }
  };

  return { setUser, verify, login, logout, userOf, changePassword, guests };
};
