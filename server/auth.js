// Konten, Anmeldung und Sitzungen. Passwörter und Sitzungen liegen nur als Hash in der Datenbank.
const crypto = require('node:crypto');

const DAYS = 180; // so lange bleibt ein Gerät angemeldet
const TRIES = 5; // Fehlversuche pro Minute, Adresse und Name

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hash = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, key) => (e ? no(e) : ok(key))));
const normalize = name =>
  String(name || '')
    .trim()
    .toLowerCase();

const tokenOf = req => /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
const cookie = (req, value, age) =>
  `sid=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`;

module.exports = db => {
  // Legt ein Konto an oder setzt ein neues Passwort. Das erste Konto darf Updates einspielen.
  async function setUser(input) {
    const name = normalize(input);
    if (!/^[a-z0-9._-]{2,30}$/.test(name)) throw new Error('Name: 2 bis 30 Zeichen aus a-z, 0-9, Punkt, Strich');
    const password = crypto.randomBytes(9).toString('base64url');
    const salt = crypto.randomBytes(16).toString('hex');
    db.prepare(
      `INSERT INTO users(name,salt,hash,admin) VALUES(?,?,?,NOT EXISTS(SELECT 1 FROM users))
       ON CONFLICT(name) DO UPDATE SET salt=excluded.salt, hash=excluded.hash`
    ).run(name, salt, (await hash(password, salt)).toString('hex'));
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
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(sha(token), v.user.id, Date.now() + DAYS * 864e5);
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

  return { setUser, verify, login, logout, userOf };
};
