// Lernstand lesen und speichern. Jede Fassung hat eine Nummer: Ein Gerät darf nur überschreiben, was es kennt.
// Bei 409 führt der Browser beide Stände zusammen (merge in public/store.js) und versucht es noch einmal.
const valid = b => b?.state && typeof b.state === 'object' && b.state.v === 1 && Number.isInteger(b.base);

module.exports = db => {
  function read(userId) {
    const row = db.prepare('SELECT version, state FROM progress WHERE user_id=?').get(userId);
    return { version: row?.version || 0, state: row ? JSON.parse(row.state) : null };
  }
  // base: Fassung, auf der die Änderung beruht, 0 beim allerersten Speichern. Liefert [Status, Antwort].
  function write(userId, b) {
    if (!valid(b)) return [400, { error: 'Ungültiger Lernstand' }];
    const state = JSON.stringify(b.state);
    const { changes } = b.base
      ? db
          .prepare('UPDATE progress SET version=version+1, state=?, updated=? WHERE user_id=? AND version=?')
          .run(state, Date.now(), userId, b.base)
      : db.prepare('INSERT OR IGNORE INTO progress VALUES(?,1,?,?)').run(userId, state, Date.now());
    return changes ? [200, { version: b.base + 1 }] : [409, read(userId)];
  }
  return { read, write };
};
