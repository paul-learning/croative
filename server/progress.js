// Lernstand lesen und speichern. Jede Fassung hat eine Nummer: Ein Gerät darf nur überschreiben, was es kennt.
// Bei 409 führt der Browser beide Stände zusammen (merge in public/store.js) und versucht es noch einmal.
const valid = b => b?.state && typeof b.state === 'object' && b.state.v === 1 && Number.isInteger(b.base);

// Ein Gerät mit älterer App-Version kennt die Spielrunden der Kinder (log) und die Freischaltung (spiel) nicht
// und schickt sie nicht mit. Die gespeicherten bleiben dann stehen. Neuere Versionen führen sie selbst zusammen.
function keepUnknown(state, old) {
  if (!Array.isArray(state.kids) || !Array.isArray(old?.kids)) return state;
  const known = new Map(old.kids.filter(Boolean).map(k => [k.id, k]));
  const kids = state.kids.map(k => {
    const o = known.get(k?.id);
    if (!o || k.weg) return k;
    return {
      ...k,
      ...(!k.log && Array.isArray(o.log) ? { log: o.log } : {}),
      ...(!k.spiel && Array.isArray(o.spiel?.w) ? { spiel: o.spiel } : {})
    };
  });
  return { ...state, kids };
}

module.exports = db => {
  function read(userId) {
    const row = db.prepare('SELECT version, state FROM progress WHERE user_id=?').get(userId);
    return { version: row?.version || 0, state: row ? JSON.parse(row.state) : null };
  }
  // base: Fassung, auf der die Änderung beruht, 0 beim allerersten Speichern. Liefert [Status, Antwort].
  function write(userId, b) {
    if (!valid(b)) return [400, { error: 'Ungültiger Lernstand' }];
    const state = JSON.stringify(keepUnknown(b.state, read(userId).state));
    const { changes } = b.base
      ? db
          .prepare('UPDATE progress SET version=version+1, state=?, updated=? WHERE user_id=? AND version=?')
          .run(state, Date.now(), userId, b.base)
      : db.prepare('INSERT OR IGNORE INTO progress VALUES(?,1,?,?)').run(userId, state, Date.now());
    return changes ? [200, { version: b.base + 1 }] : [409, read(userId)];
  }
  return { read, write };
};
