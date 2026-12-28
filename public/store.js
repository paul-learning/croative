// Lernstand. Alles, was speichert, läuft über Store: load(), save(state), onRemote.
// Dieselben Dateien laufen als Claude-Artefakt und auf dem eigenen Server (server/server.js).
const Store = (() => {
  const KEY = 'hr-progress-v1';
  const OWNER = 'hr-konto'; // Name des Kontos, zu dem der Stand in diesem Browser gehört
  const blank = () => ({
    v: 1,
    epoch: 0,
    updated: 0,
    coins: 0,
    freezes: 1,
    hearts: { n: 5, t: 0 },
    days: {},
    done: {},
    srs: {},
    badges: {},
    frozen: {},
    kids: [],
    opts: { goal: 30, sound: true, hearts: true }
  });
  const num = (x, d = 0) => (Number.isFinite(x) ? x : d);
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // Spielrunden eines Kindes für die Lernübersicht, älteste zuerst. t ist der Beginn und zugleich der Schlüssel:
  // { t, s: Set, d: Sekunden, e: 1 zu Ende gespielt, 0 abgebrochen, r: [[Aufgabe, Wort oder Satz, Fehler]] }
  // Der Lernstand geht bei jedem Speichern ganz über das Netz, deshalb behalten nur die neuesten Runden ihre Ergebnisse.
  const ROUNDS = 500,
    DETAILS = 80;
  function mergeLog(...logs) {
    const by = new Map();
    for (const x of logs.flatMap(l => (Array.isArray(l) ? l : []))) {
      if (!Number.isFinite(x?.t) || typeof x.s !== 'string') continue;
      const r = (Array.isArray(x.r) ? x.r : []).filter(
        y => Array.isArray(y) && typeof y[0] === 'string' && typeof y[1] === 'string' && Number.isFinite(y[2])
      );
      const neu = { t: x.t, s: x.s, d: num(x.d), e: x.e ? 1 : 0, r },
        o = by.get(x.t);
      // Dieselbe Runde von zwei Geräten oder vor und nach einer Pause: die weiter gespielte gilt
      if (!o || (neu.e - o.e || neu.d - o.d || neu.r.length - o.r.length) > 0) by.set(x.t, neu);
    }
    const all = [...by.values()].sort((a, b) => a.t - b.t).slice(-ROUNDS);
    return all.map((x, i) => (i < all.length - DETAILS ? { ...x, r: [] } : x));
  }
  // Kinder: { id, name, liest, t: letzte Änderung, done: { Set: wie oft gespielt }, weg: entfernt,
  //   log: letzte Spielrunden (siehe mergeLog), fehlt ohne Runden,
  //   en: { t: letzte Änderung, w: [[Englisch, Deutsch]] } eigene Wörter, fehlt ohne eigene,
  //   fach: { t: letzte Änderung, w: ['hr', 'es'] } gewählte Fächer, fehlt ohne Auswahl (dann alle),
  //   spiel: { t: letzte Änderung, w: ['hr', 'es'] } Fächer mit freigeschaltetem Spielplatz (siehe KIDS.playground) }.
  // Name und Einstellung vom neueren Eintrag. Entfernte bleiben als leerer Eintrag, sonst brächte ein Gerät sie zurück.
  function mergeKids(a, b) {
    const out = {};
    for (const k of [a, b].flatMap(s => (Array.isArray(s.kids) ? s.kids : []))) {
      if (typeof k?.id !== 'string' || typeof k.name !== 'string') continue;
      const o = out[k.id],
        neu = !o || num(k.t) > num(o.t) ? k : o;
      const done = { ...obj(o?.done) };
      for (const [set, n] of Object.entries(obj(k.done))) done[set] = Math.max(num(done[set]), num(n));
      const base = { id: k.id, name: neu.name, liest: !!neu.liest, t: num(neu.t) };
      // Eigene Wörter, Fächer und Spielplatz haben eine eigene Zeit. So löscht ein Gerät mit alter App-Version, das sie nicht kennt, sie nicht.
      const newest = field => {
        const [e, f] = [o?.[field], k[field]].map(x => (Array.isArray(x?.w) ? x : null));
        return e && f ? (num(f.t) > num(e.t) ? f : e) : e || f;
      };
      const en = newest('en'),
        fach = newest('fach'),
        spiel = newest('spiel');
      const log = mergeLog(o?.log, k.log);
      out[k.id] =
        o?.weg || k.weg
          ? { ...base, name: '', done: {}, weg: true }
          : {
              ...base,
              done,
              ...(en ? { en } : {}),
              ...(fach ? { fach } : {}),
              ...(spiel ? { spiel } : {}),
              ...(log.length ? { log } : {})
            };
    }
    return Object.values(out).sort((x, y) => (x.id < y.id ? -1 : 1));
  }
  // Zwei Stände zusammenführen, ohne dass Fortschritt verloren geht (Handy und PC).
  function merge(a, b) {
    const kids = mergeKids(a, b);
    if (num(a.epoch) !== num(b.epoch)) return { ...structuredClone(num(a.epoch) > num(b.epoch) ? a : b), kids };
    const neu = num(a.updated) >= num(b.updated) ? a : b,
      r = { ...blank(), ...structuredClone(neu), kids };
    for (const k of ['days', 'done', 'srs', 'badges', 'frozen', 'opts']) r[k] = obj(r[k]);
    for (const s of [a, b]) {
      for (const [d, v] of Object.entries(obj(s.days))) {
        const t = (r.days[d] = { ...obj(r.days[d]) });
        for (const [k, x] of Object.entries(obj(v)))
          t[k] = k === 'q' ? { ...obj(t.q), ...obj(x) } : Math.max(num(t[k]), num(x));
      }
      for (const [k, x] of Object.entries(obj(s.done))) r.done[k] = Math.max(num(r.done[k]), num(x));
      for (const [k, x] of Object.entries(obj(s.srs)))
        if (Array.isArray(x) && (!Array.isArray(r.srs[k]) || num(x[2]) > num(r.srs[k][2]))) r.srs[k] = [...x];
      r.badges = { ...obj(s.badges), ...r.badges };
      r.opts = { ...obj(s.opts), ...r.opts }; // eine ältere App-Version kennt die Auswahl der Kurse noch nicht
      Object.assign(r.frozen, obj(s.frozen));
    }
    r.hearts = { n: num(r.hearts?.n, 5), t: num(r.hearts?.t) };
    r.coins = num(r.coins);
    r.freezes = num(r.freezes);
    return r;
  }
  // Gleicher Inhalt, egal in welcher Reihenfolge die Felder stehen?
  const sorted = (_, x) =>
    obj(x) === x ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x;
  const same = (a, b) => JSON.stringify(a, sorted) === JSON.stringify(b, sorted);
  // mine: Konto, dem der Stand auf dieser Seite gehört. found: Es gibt hier schon einen gespeicherten.
  let mine = null,
    found = false;
  // Meldet sich im selben Browser ein anderes Konto an, etwa ein Gast, darf es den alten Stand nicht übernehmen.
  // Liefert true, wenn der Stand auf dieser Seite fremd ist. Dann muss sie neu laden.
  // Vor den Gastzugängen stand kein Name dabei, solche Stände gelten als die des ersten Kontos.
  function claim({ user, admin }) {
    const foreign = mine ? mine !== user : admin === false && found;
    try {
      if (localStorage.getItem(OWNER) !== user) {
        if (foreign) localStorage.removeItem(KEY);
        localStorage.setItem(OWNER, user);
      }
    } catch {}
    if (!foreign) mine = user;
    return foreign;
  }
  const save = s => {
    try {
      if (localStorage.getItem(OWNER) !== mine) return; // in einem anderen Tab ist jetzt jemand anderes angemeldet
      found = true;
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  };
  // Zwei Ablagen mit gleicher Form: connect(get, onRemote) und push(state).
  let remote = null,
    next = null,
    busy = false;
  const api = {
    blank,
    merge,
    same,
    ROUNDS,
    DETAILS,
    outdated: '', // Kennung der App auf dem Server, wenn sie neuer ist als die auf dieser Seite
    status: 'lokal',
    user: '',
    fresh: false, // in diesem Browser lag beim Laden noch kein Lernstand
    admin: false, // darf Gäste verwalten und Updates einspielen
    load() {
      try {
        mine = localStorage.getItem(OWNER);
        const x = JSON.parse(localStorage.getItem(KEY));
        found = !!x;
        api.fresh = !found;
        return x ? merge(x, x) : blank();
      } catch {
        return blank();
      }
    },
    save(s) {
      s.updated = Date.now();
      save(s);
      push(s);
    },
    // Für die Kinder und die Lernzeit: ohne neue Zeit. Sonst gälten beim Abgleich auch die alten eigenen Münzen dieses Geräts als neuer.
    saveKids(s) {
      save(s);
      push(s);
    },
    keep: save,
    async connect(get, onRemote) {
      const r = window.claude?.use ? claudeRemote : serverRemote;
      try {
        await r.connect(get, onRemote);
      } catch {}
    },
    async logout() {
      await window.Reminder?.leave();
      await fetch('/api/logout', { method: 'POST' });
      try {
        localStorage.removeItem(KEY);
        localStorage.removeItem(OWNER);
      } catch {}
      location.reload();
    }
  };
  async function push(s) {
    if (!remote) return;
    next = structuredClone(s);
    if (busy) return;
    busy = true;
    while (next) {
      const x = next;
      next = null;
      try {
        await remote(x);
        api.status = 'konto';
      } catch {
        api.status = 'lokal';
      }
    }
    busy = false;
  }
  // 1. Als Claude-Artefakt: privates Dokument im Claude-Konto
  const claudeRemote = {
    async connect(get, cb) {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      const doc = db.doc('data/users/' + id + '/progress');
      doc.onSnapshot(
        snap => {
          const cached = snap.metadata?.fromCache,
            r = snap.exists ? structuredClone(snap.data()) : null;
          if (r) cb(merge(get(), r));
          if (!cached && !remote) {
            remote = x => doc.set(x);
            api.status = 'konto';
            cb(get());
            if (!same(r, get())) push(get());
          }
        },
        () => {
          remote = null;
          api.status = 'lokal';
          cb(get());
        }
      );
    }
  };
  // 2. Auf dem eigenen Server: /api/progress mit Versionsnummer, bei Konflikt zusammenführen
  const serverRemote = {
    async connect(get, cb) {
      let version = 0;
      const app = document.querySelector('meta[name=app]')?.content; // Kennung der App auf dieser Seite, siehe static.js
      const read = async () => {
        const r = await fetch('/api/progress');
        if (r.status === 401) return location.reload();
        if (!r.ok) throw 0;
        return r.json();
      };
      const write = async x => {
        for (let i = 0; i < 5; i++) {
          const r = await fetch('/api/progress', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ user: api.user, base: version, state: x })
          });
          if (r.ok) {
            version = (await r.json()).version;
            return;
          }
          if (r.status === 412) return location.reload(); // ein anderes Konto ist angemeldet
          if (r.status !== 409) throw 0;
          const c = await r.json();
          version = c.version;
          if (c.state) {
            x = merge(x, c.state);
            if (next) next = merge(next, c.state); // sonst überschreibt der wartende Stand das andere Gerät
            cb(merge(get(), c.state));
          }
        }
        throw 0;
      };
      const sync = async () => {
        try {
          const c = await read();
          if (!c) return;
          if (claim(c)) return location.reload();
          const fresh = c.version !== version || !remote;
          version = Math.max(version, c.version);
          api.outdated = app && c.app && c.app !== app ? c.app : '';
          api.user = c.user;
          api.admin = c.admin !== false; // fehlt nur, solange beim Update noch der alte Server läuft
          api.status = 'konto';
          remote = write;
          if (fresh) {
            if (c.state) cb(merge(get(), c.state));
            else cb(get());
          }
          // Nicht nach der Uhrzeit gehen: Auch der ältere Stand kann Lektionen enthalten, die dem Server fehlen.
          if (!same(c.state, get())) push(get());
        } catch {
          api.status = 'lokal';
        }
      };
      await sync();
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !busy) sync().then(() => api.outdated && cb(get()));
      });
      addEventListener('online', sync);
    }
  };
  return api;
})();
