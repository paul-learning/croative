// Tägliche Erinnerung über Web-Push, ohne Firebase-Konto und ohne Pakete.
// Der Push enthält keinen Text. Den holt sich der Service Worker danach selbst hier vom Server.
const crypto = require('node:crypto');
const { practised, plusDays, streak, isDue, courses, course, langOf } = require('../public/logic.js');

const HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^jmt\d+\.google\.com$/,
  /^([\w-]+\.)*push\.services\.mozilla\.com$/,
  /^([\w-]+\.)*push\.apple\.com$/,
  /^([\w-]+\.)*notify\.windows\.com$/
];
const LATE = 3 * 60; // so viele Minuten nach der Uhrzeit wird noch erinnert, etwa nach einem Neustart
const minutes = t => +t.slice(0, 2) * 60 + +t.slice(3);

// sent: Tag der letzten Erinnerung. skip: Tag, dessen Uhrzeit beim Einstellen schon vorbei war.
const SCHEMA = `
  CREATE TABLE vapid (id INTEGER PRIMARY KEY CHECK (id=1), jwk TEXT NOT NULL);
  CREATE TABLE devices (endpoint TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, origin TEXT NOT NULL,
    time TEXT NOT NULL, tz TEXT NOT NULL,
    sent TEXT NOT NULL DEFAULT '',
    skip TEXT NOT NULL DEFAULT '');`;

const validEndpoint = e => {
  if (typeof e !== 'string') return false;
  try {
    const u = new URL(e);
    return e.length < 1000 && u.protocol === 'https:' && !u.port && !u.username && HOSTS.some(h => h.test(u.hostname));
  } catch {
    return false;
  }
};
const validZone = tz => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return typeof tz === 'string' && tz.length < 60;
  } catch {
    return false;
  }
};
function local(tz, now) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
      .formatToParts(now)
      .map(x => [x.type, x.value])
  );
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}

// Letzter Termin vor jetzt: sein Tag und wie viele Minuten er her ist. Um 00:10 ist das für 23:55 der Vortag.
function latest({ time, tz }, now) {
  const { day, min } = local(tz, now),
    late = min - minutes(time);
  return late >= 0 ? { day, late } : { day: plusDays(day, -1), late: late + 1440 };
}

// Heute schon gelernt? Wer ohne Lesen lernt, sammelt keine Punkte, seine Runden stehen unter „ich-“ (siehe public/kids.js).
// Lernen in dem Konto nur die Kinder, zählen deren Runden.
const learned = (s, day, tz) =>
  practised(s, day) ||
  (s.kids || []).some(
    k =>
      (s.opts?.nurKinder || k?.id?.startsWith('ich-')) && k?.log?.some(x => x.e && local(tz, new Date(x.t)).day === day)
  );

module.exports = db => {
  // Das Schlüsselpaar entsteht beim ersten Start und bleibt in der Datenbank auf dem Server.
  let row = db.prepare('SELECT jwk FROM vapid').get();
  if (!row) {
    db.prepare('INSERT INTO vapid VALUES(1,?)').run(
      JSON.stringify(crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' }))
    );
    row = db.prepare('SELECT jwk FROM vapid').get();
  }
  const jwk = JSON.parse(row.jwk),
    priv = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
  const key = Buffer.concat([
    Buffer.from([4]),
    Buffer.from(jwk.x, 'base64url'),
    Buffer.from(jwk.y, 'base64url')
  ]).toString('base64url');
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');

  async function push({ endpoint, origin }) {
    // 'ok', 'weg' (Gerät abgemeldet) oder 'fehler'
    const text =
      b64({ typ: 'JWT', alg: 'ES256' }) +
      '.' +
      b64({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: origin });
    const jwt =
      text +
      '.' +
      crypto.sign('sha256', Buffer.from(text), { key: priv, dsaEncoding: 'ieee-p1363' }).toString('base64url');
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(15e3),
        headers: { authorization: `vapid t=${jwt}, k=${key}`, ttl: String(LATE * 60), urgency: 'high' }
      });
      if (r.status === 404 || r.status === 410) {
        db.prepare('DELETE FROM devices WHERE endpoint=?').run(endpoint);
        return 'weg';
      }
      if (!r.ok) console.error('Push abgelehnt:', r.status, (await r.text()).slice(0, 200));
      return r.ok ? 'ok' : 'fehler';
    } catch (e) {
      console.error('Push fehlgeschlagen:', e.message);
      return 'fehler';
    }
  }
  const progress = id => {
    const r = db.prepare('SELECT state FROM progress WHERE user_id=?').get(id);
    try {
      return r ? JSON.parse(r.state) : {};
    } catch {
      return {};
    }
  };

  const retry = new Map();
  let busy = false;
  async function remindDevice(d, now) {
    const { day, late } = latest(d, now);
    if (late > LATE || d.sent === day || d.skip === day || (retry.get(d.endpoint) || 0) > now.getTime()) return;
    if (!learned(progress(d.user_id), day, d.tz) && (await push(d)) === 'fehler')
      return void retry.set(d.endpoint, now.getTime() + 10 * 60e3);
    retry.delete(d.endpoint);
    db.prepare('UPDATE devices SET sent=? WHERE endpoint=?').run(day, d.endpoint);
  }
  async function tick(now = new Date()) {
    if (busy) return;
    busy = true;
    try {
      await Promise.all(
        db
          .prepare('SELECT * FROM devices')
          .all()
          .map(d => remindDevice(d, now))
      );
    } finally {
      busy = false;
    }
  }

  function message(id) {
    const r = db.prepare('SELECT tz FROM devices WHERE user_id=? LIMIT 1').get(id),
      s = progress(id),
      { day } = local(r?.tz || 'Europe/Berlin', new Date());
    if (learned(s, day, r?.tz || 'Europe/Berlin'))
      return { title: 'Für heute geschafft. Bravo!', body: 'Morgen geht es weiter.' };
    if (s.opts?.nurKinder)
      return { title: 'Zeit für eine Runde mit den Kindern', body: 'Eine kurze Runde reicht. Pjega wartet schon.' };
    // Ohne Lesen gibt es weder Serie noch Wiederholungen
    const alone = s.opts?.ohne,
      n = alone ? 0 : streak(s, day);
    // Nur Wörter der gewählten Sprachen
    const mine = courses(s);
    const due = Object.entries((!alone && s.srs) || {}).filter(
      ([w, x]) => mine.includes(langOf(w)) && isDue(x, day)
    ).length;
    return {
      title:
        n > 1
          ? `Halte deine ${n}-Tage-Serie am Leben`
          : `Zeit für ein bisschen ${{ hr: 'Kroatisch', es: 'Spanisch' }[course(s)]}`,
      body:
        due > 1
          ? `${due} Wörter sind heute dran. Eine kurze Runde reicht.`
          : 'Eine kurze Runde reicht. Pjega wartet schon.'
    };
  }

  // req.method, Pfad nach /api/reminder, Nutzer, Body, eigene Adresse. Liefert [Status, Antwort].
  async function api(method, sub, u, b, origin) {
    const mine = () => ({ key, devices: db.prepare('SELECT endpoint, time FROM devices WHERE user_id=?').all(u.id) });
    if (method === 'GET' && sub === '') return [200, mine()];
    if (method === 'GET' && sub === '/message') return [200, message(u.id)];
    if (method === 'PUT' && sub === '') {
      if (
        typeof b?.time !== 'string' ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(b?.time) ||
        !validZone(b.tz) ||
        !validEndpoint(b.endpoint)
      )
        return [400, { error: 'Die Angaben passen nicht.' }];
      const count = db
        .prepare('SELECT COUNT(*) n FROM devices WHERE user_id=? AND endpoint<>?')
        .get(u.id, b.endpoint).n;
      if (count >= 10) return [400, { error: 'Es sind schon zehn Geräte angemeldet.' }];
      const skip = latest(b, new Date()).day; // eine schon vergangene Uhrzeit gilt ab dem nächsten Mal
      db.prepare(
        `INSERT INTO devices(endpoint, user_id, origin, time, tz, skip) VALUES(?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET
        sent=CASE WHEN user_id=excluded.user_id THEN sent ELSE '' END, user_id=excluded.user_id, origin=excluded.origin, time=excluded.time, tz=excluded.tz, skip=excluded.skip`
      ).run(b.endpoint, u.id, origin, b.time, b.tz, skip);
      return [200, mine()];
    }
    if (method === 'POST' && sub === '/off') {
      db.prepare('DELETE FROM devices WHERE endpoint=? AND user_id=?').run(String(b?.endpoint), u.id);
      return [200, mine()];
    }
    if (method === 'POST' && sub === '/test') {
      const d = db.prepare('SELECT * FROM devices WHERE endpoint=? AND user_id=?').get(String(b?.endpoint), u.id);
      if (!d) return [404, { error: 'Dieses Gerät ist nicht angemeldet.' }];
      const r = await push(d);
      return r === 'ok'
        ? [200, { ok: true }]
        : [
            502,
            {
              error:
                r === 'weg'
                  ? 'Das Gerät hat sich abgemeldet. Schalte die Erinnerung neu ein.'
                  : 'Der Push-Dienst hat die Nachricht nicht angenommen.'
            }
          ];
    }
    return [404, {}];
  }
  return { api, tick, start: () => setInterval(() => tick().catch(e => console.error(e)), 30e3).unref() };
};
module.exports.SCHEMA = SCHEMA;
