// Datenbank öffnen, Schema auf den neuesten Stand bringen, Sicherungen anlegen
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const reminder = require('./reminder.js');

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
const KEEP_DAYS = 14;

function migrate(db, backup) {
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
}

function openDatabase(dir) {
  const backups = path.join(dir, 'backups');
  fs.mkdirSync(backups, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'kroatisch.db'));
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;');

  // Legt backups/<name>.db an. Eine vorhandene bleibt, außer bei replace.
  function backup(name, { replace = false } = {}) {
    const file = path.join(backups, `${name}.db`);
    if (fs.existsSync(file) && !replace) return;
    // Erst unter anderem Namen schreiben: Eine halbe Sicherung darf nie wie eine fertige aussehen.
    const part = file + '.tmp';
    for (const x of fs.readdirSync(backups)) if (x.endsWith('.db.tmp')) fs.unlinkSync(path.join(backups, x));
    db.exec(`VACUUM INTO '${part.replace(/'/g, "''")}'`);
    fs.renameSync(part, file);
    const daily = fs.readdirSync(backups).filter(x => /^\d{4}-\d\d-\d\d\.db$/.test(x));
    for (const old of daily.sort().slice(0, -KEEP_DAYS)) fs.unlinkSync(path.join(backups, old));
  }

  migrate(db, backup);
  return { db, backup };
}

module.exports = { openDatabase, MIGRATIONS };
