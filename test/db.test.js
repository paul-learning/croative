// Schema: Jede jemals ausgelieferte Datenbank muss sich ohne Verlust auf den neuesten Stand bringen lassen.
// Der Probestart beim Update nutzt eine leere Datenbank, dort fiele ein Fehler hier nicht auf.
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { MIGRATIONS, openDatabase } = require('../server/db.js');
const { tempDir } = require('./hilfe.js');

// Ausgelieferte Schritte. Neue unten anhängen, die alten nie anpassen.
const SHIPPED = ['555f0ea3fb411dd7', 'fc7cc4ad91cdfbc6', '50363ff80b756c4b'];

test('ausgelieferte Schema-Schritte sind unverändert', () => {
  const now = MIGRATIONS.map(m => crypto.createHash('sha256').update(m).digest('hex').slice(0, 16));
  assert.deepEqual(now, SHIPPED);
});

const columns = db =>
  db
    .prepare(
      `SELECT m.name || '.' || c.name AS x FROM sqlite_master m, pragma_table_info(m.name) c WHERE m.type='table'`
    )
    .all()
    .map(r => r.x);

for (let from = 1; from <= MIGRATIONS.length; from++)
  test(`Datenbank im Stand ${from} wird übernommen`, t => {
    const dir = tempDir(t);
    const old = new DatabaseSync(path.join(dir, 'kroatisch.db'));
    for (const m of MIGRATIONS.slice(0, from)) old.exec(m);
    old.exec(`PRAGMA user_version=${from};
      INSERT INTO users(id,name,salt,hash) VALUES(1,'ana','s','h'),(2,'luka','s','h');
      INSERT INTO progress VALUES(1,7,'{"v":1,"coins":77}',1);`);
    old.close();

    const { db } = openDatabase(dir);
    assert.equal(db.prepare('SELECT state FROM progress WHERE user_id=1').get().state, '{"v":1,"coins":77}');
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, MIGRATIONS.length);
    const fresh = openDatabase(tempDir(t)).db;
    assert.deepEqual(columns(db), columns(fresh));
    db.close();
    fresh.close();
    const saved = fs.existsSync(path.join(dir, 'backups', `vor-schema-${MIGRATIONS.length}.db`));
    assert.equal(saved, from < MIGRATIONS.length, 'Sicherung nur vor einer Änderung');
  });

test('Sicherungen: 14 Tage bleiben, eine abgebrochene stört nicht', t => {
  const dir = tempDir(t);
  const { db, backup } = openDatabase(dir);
  const backups = path.join(dir, 'backups');
  backup('vor-update');
  fs.writeFileSync(path.join(backups, '2026-11-30.db.tmp'), 'halb');
  for (let d = 1; d <= 16; d++) backup(`2026-12-${String(d).padStart(2, '0')}`);
  db.close();
  const files = fs.readdirSync(backups).sort();
  assert.equal(files.length, 15);
  assert.equal(files[0], '2026-12-03.db');
  assert.equal(files.at(-1), 'vor-update.db');
  new DatabaseSync(path.join(backups, '2026-12-16.db'), { readOnly: true }).close();
});
