// Update-Knopf der App: legt den Auftrag in den Briefkasten (dir), die Arbeit macht der Update-Dienst updater.js.
// request.json geht hin, status.json kommt zurück. Beide Seiten können verschieden alt sein, Felder also nur ergänzen.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const PATIENCE = 5 * 60e3; // so lange darf der Update-Dienst schweigen

module.exports = ({ dir, backup, verify, restart }) => {
  let installing = null; // id des laufenden Auftrags

  function readStatus() {
    if (!dir) return null;
    try {
      return JSON.parse(fs.readFileSync(path.join(dir, 'status.json'), 'utf8'));
    } catch {
      return null;
    }
  }
  function order(action) {
    const id = crypto.randomBytes(8).toString('hex');
    const file = path.join(dir, 'request.json');
    fs.writeFileSync(file + '.tmp', JSON.stringify({ id, action }));
    fs.renameSync(file + '.tmp', file);
    return id;
  }
  // Wartet auf das Ende des Einspielens und startet dann neu, damit der neue Servercode läuft.
  function watch(id, oldHash) {
    installing = id;
    const since = Date.now();
    const timer = setInterval(() => {
      const s = readStatus();
      const finished = s?.id === id && (s.state === 'done' || s.state === 'error');
      if (!finished && Date.now() - since < PATIENCE) return;
      clearInterval(timer);
      if (installing === id) installing = null;
      // Kurz warten, damit der Browser das Ergebnis noch abholen kann.
      if (finished && s.state === 'done' && s.current.hash !== oldHash) setTimeout(restart, 2500);
    }, 500);
  }

  function status() {
    const s = readStatus();
    if (!s) return { alive: false };
    const { id, state, error, current, pending, checked, setup } = s;
    return { alive: Date.now() - s.beat < PATIENCE, id, state, error, current, pending, checked, setup };
  }
  // Nach einem Fehler ist sofort wieder frei, nach Erfolg erst nach dem Neustart.
  function busy() {
    const s = readStatus();
    return installing && !(s?.id === installing && s.state === 'error');
  }
  // check und install liefern [Status, Antwort].
  const blocked = () => {
    if (!status().alive) return [503, { error: 'Der Update-Dienst läuft nicht.' }];
    if (busy()) return [409, { error: 'Es läuft schon ein Update.' }];
    return null;
  };
  const check = () => blocked() || [200, { id: order('check') }];
  async function install(req, user, password) {
    const before = blocked();
    if (before) return before;
    const v = await verify(req, user.name, password);
    if (v.error) return [v.code, { error: v.code === 403 ? 'Das Passwort stimmt nicht.' : v.error }];
    const after = blocked(); // Während der Prüfung kann ein zweiter Auftrag gekommen sein.
    if (after) return after;
    const oldHash = readStatus().current?.hash;
    backup('vor-update', { replace: true });
    const id = order('install');
    watch(id, oldHash);
    return [200, { id }];
  }
  return { status, check, install };
};
