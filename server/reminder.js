// Tägliche Erinnerung über Web-Push, ohne Firebase-Konto und ohne Pakete.
// Der Push enthält keinen Text. Den holt sich der Service Worker danach selbst hier vom Server.
const crypto = require('node:crypto');
const HOSTS = [/^fcm\.googleapis\.com$/, /^([\w-]+\.)*push\.services\.mozilla\.com$/, /^([\w-]+\.)*push\.apple\.com$/, /^([\w-]+\.)*notify\.windows\.com$/];
const LATE = 3 * 60; // so viele Minuten nach der Uhrzeit wird noch erinnert, etwa nach einem Neustart
const minutes = t => +t.slice(0, 2) * 60 + +t.slice(3);

const SCHEMA = `
  CREATE TABLE vapid (id INTEGER PRIMARY KEY CHECK (id=1), jwk TEXT NOT NULL);
  CREATE TABLE reminders (user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, time TEXT NOT NULL, tz TEXT NOT NULL, last TEXT NOT NULL DEFAULT '');
  CREATE TABLE devices (endpoint TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, origin TEXT NOT NULL);`;

const validEndpoint = e => { try { const u = new URL(e); return e.length < 1000 && u.protocol === 'https:' && !u.port && !u.username && HOSTS.some(h => h.test(u.hostname)); } catch { return false; } };
const validZone = tz => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return typeof tz === 'string' && tz.length < 60; } catch { return false; } };
function local(tz, now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
const before = day => new Date(Date.parse(day + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);

module.exports = db => {
  // Das Schlüsselpaar entsteht beim ersten Start und bleibt in der Datenbank auf dem Server.
  let row = db.prepare('SELECT jwk FROM vapid').get();
  if (!row) { db.prepare('INSERT INTO vapid VALUES(1,?)').run(JSON.stringify(crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' }))); row = db.prepare('SELECT jwk FROM vapid').get(); }
  const jwk = JSON.parse(row.jwk), priv = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
  const key = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]).toString('base64url');
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');

  async function push({ endpoint, origin }) { // 'ok', 'weg' (Gerät abgemeldet) oder 'fehler'
    const text = b64({ typ: 'JWT', alg: 'ES256' }) + '.' + b64({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: origin });
    const jwt = text + '.' + crypto.sign('sha256', Buffer.from(text), { key: priv, dsaEncoding: 'ieee-p1363' }).toString('base64url');
    try {
      const r = await fetch(endpoint, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15e3), headers: { authorization: `vapid t=${jwt}, k=${key}`, ttl: String(LATE * 60), urgency: 'high' } });
      if (r.status === 404 || r.status === 410) { db.prepare('DELETE FROM devices WHERE endpoint=?').run(endpoint); return 'weg'; }
      if (!r.ok) console.error('Push abgelehnt:', r.status, (await r.text()).slice(0, 200));
      return r.ok ? 'ok' : 'fehler';
    } catch (e) { console.error('Push fehlgeschlagen:', e.message); return 'fehler'; }
  }
  const progress = id => { const r = db.prepare('SELECT state FROM progress WHERE user_id=?').get(id); try { return r ? JSON.parse(r.state) : {}; } catch { return {}; } };
  const practised = (s, day) => (s.days?.[day]?.xp || 0) > 0;

  const retry = new Map(); let busy = false;
  async function tick(now = new Date()) {
    if (busy) return; busy = true;
    try {
      for (const r of db.prepare('SELECT * FROM reminders').all()) {
        const { day, min } = local(r.tz, now), late = min - minutes(r.time);
        if (r.last === day || late < 0 || late > LATE || (retry.get(r.user_id) || 0) > now.getTime()) continue;
        const list = db.prepare('SELECT * FROM devices WHERE user_id=?').all(r.user_id);
        const res = practised(progress(r.user_id), day) ? [] : await Promise.all(list.map(push));
        if (res.includes('fehler') && !res.includes('ok')) { retry.set(r.user_id, now.getTime() + 10 * 60e3); continue; }
        retry.delete(r.user_id); db.prepare('UPDATE reminders SET last=? WHERE user_id=? AND time=? AND tz=?').run(day, r.user_id, r.time, r.tz);
      }
    } finally { busy = false; }
  }

  function message(id) {
    const r = db.prepare('SELECT tz FROM reminders WHERE user_id=?').get(id), s = progress(id), { day } = local(r?.tz || 'Europe/Berlin', new Date());
    let n = 0, d = practised(s, day) ? day : before(day); while (practised(s, d) || s.frozen?.[d]) { if (practised(s, d)) n++; d = before(d); }
    const due = Object.values(s.srs || {}).filter(x => Array.isArray(x) && x[1] <= day).length;
    return { title: n > 1 ? `Halte deine ${n}-Tage-Serie am Leben` : 'Zeit für ein bisschen Kroatisch', body: due > 1 ? `${due} Wörter sind heute dran. Eine kurze Runde reicht.` : 'Eine kurze Runde reicht. Pjega wartet schon.' };
  }

  // req.method, Pfad nach /api/reminder, Nutzer, Body, eigene Adresse. Liefert [Status, Antwort].
  async function api(method, sub, u, b, origin) {
    const mine = () => ({ key, ...(db.prepare('SELECT time, tz FROM reminders WHERE user_id=?').get(u.id) || {}), devices: db.prepare('SELECT endpoint FROM devices WHERE user_id=?').all(u.id).map(x => x.endpoint) });
    if (method === 'GET' && sub === '') return [200, mine()];
    if (method === 'GET' && sub === '/message') return [200, message(u.id)];
    if (method === 'PUT' && sub === '') {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b?.time) || !validZone(b.tz) || !validEndpoint(b.endpoint)) return [400, { error: 'Die Angaben passen nicht.' }];
      const count = db.prepare('SELECT COUNT(*) n FROM devices WHERE user_id=? AND endpoint<>?').get(u.id, b.endpoint).n; if (count >= 10) return [400, { error: 'Es sind schon zehn Geräte angemeldet.' }];
      const { day, min } = local(b.tz, new Date()), old = db.prepare('SELECT * FROM reminders WHERE user_id=?').get(u.id);
      const last = old && old.time === b.time && old.tz === b.tz ? old.last : min >= minutes(b.time) ? day : ''; // eine schon vergangene Uhrzeit gilt ab morgen
      db.prepare('INSERT INTO reminders VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET time=excluded.time, tz=excluded.tz, last=excluded.last').run(u.id, b.time, b.tz, last);
      db.prepare('INSERT INTO devices VALUES(?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id, origin=excluded.origin').run(b.endpoint, u.id, origin);
      return [200, mine()];
    }
    if (method === 'POST' && sub === '/off') { db.prepare('DELETE FROM devices WHERE endpoint=? AND user_id=?').run(String(b?.endpoint), u.id); return [200, mine()]; }
    if (method === 'POST' && sub === '/test') {
      const d = db.prepare('SELECT * FROM devices WHERE endpoint=? AND user_id=?').get(String(b?.endpoint), u.id); if (!d) return [404, { error: 'Dieses Gerät ist nicht angemeldet.' }];
      const r = await push(d); return r === 'ok' ? [200, { ok: true }] : [502, { error: r === 'weg' ? 'Das Gerät hat sich abgemeldet. Schalte die Erinnerung neu ein.' : 'Der Push-Dienst hat die Nachricht nicht angenommen.' }];
    }
    return [404, {}];
  }
  return { api, tick, start: () => setInterval(() => tick().catch(e => console.error(e)), 30e3).unref() };
};
module.exports.SCHEMA = SCHEMA;
