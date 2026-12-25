// Bereich „Version“ in den Einstellungen. Nur auf dem eigenen Server und nur für das erste Konto.
window.Updates = (() => {
  let s = null,
    no = false,
    busy = '',
    msg = '';
  const el = (t, text, p = {}) =>
    Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, p);
  const date = d => (d ? new Date(d).toLocaleString('de', { dateStyle: 'long', timeStyle: 'short' }) : '');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const api = async (p, b) => {
    const r = await fetch(
        '/api/update' + p,
        b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined
      ),
      j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || 'Der Server antwortet nicht.'), { code: r.status });
    return j;
  };
  function draw() {
    const box = document.getElementById('upd');
    if (!box || no) return;
    if (!s) return void load();
    const pw = document.getElementById('upd-pw')?.value || '';
    box.replaceChildren(el('h2', 'Version'));
    if (!s.alive)
      return box.append(
        el('p', 'Der Update-Dienst läuft nicht. Er startet mit „docker compose up -d“ auf dem Server.')
      );
    box.append(el('p', `Deine Version ist vom ${date(s.current?.date)}.`));
    if (s.setup)
      box.append(el('p', 'Diese Version ändert auch den Aufbau auf dem Server. Führe dort einmal ./setup.sh aus.'));
    const list = s.pending || [];
    if (busy) box.append(el('p', busy, { role: 'status' }));
    else if (list.length) {
      box.append(el('p', list.length === 1 ? 'Eine Neuerung ist da:' : `${list.length} Neuerungen sind da:`));
      const ul = el('ul');
      list.forEach(c => ul.append(el('li', c.text)));
      box.append(ul);
      const f = el('form'),
        l = el('label', 'Dein Passwort'),
        i = el('input', null, {
          id: 'upd-pw',
          type: 'password',
          autocomplete: 'current-password',
          required: true,
          value: pw
        });
      l.append(i);
      f.append(l, el('button', 'Jetzt aktualisieren', { id: 'upd-go', className: 'cta' }));
      f.onsubmit = e => {
        e.preventDefault();
        install(i.value);
      };
      box.append(f);
    } else {
      const b = el('button', 'Nach Updates suchen', { id: 'upd-check', className: 'plain' });
      b.onclick = check;
      box.append(b);
    }
    if (msg && !busy) box.append(el('p', msg, { role: 'status', id: 'upd-msg' }));
  }
  async function load() {
    try {
      s = await api('');
      draw();
    } catch (e) {
      if (e.code === 403) no = true;
    }
  }
  async function done(id, ms) {
    const t = Date.now();
    while (Date.now() - t < ms) {
      await wait(1000);
      try {
        const x = await api('');
        if (x.id === id && (x.state === 'done' || x.state === 'error')) return x;
      } catch (e) {
        if (e.code === 401) location.reload();
      }
    }
    throw new Error('Das dauert zu lange. Schau später noch einmal nach.');
  }
  async function check() {
    busy = 'Suche nach Updates …';
    msg = '';
    draw();
    try {
      s = await done((await api('/check', {})).id, 90e3);
      msg =
        s.state === 'error'
          ? 'Die Suche ging schief: ' + s.error
          : s.pending.length
            ? ''
            : 'Du hast die neueste Version.';
    } catch (e) {
      msg = e.message;
    }
    busy = '';
    draw();
  }
  async function install(password) {
    busy = 'Neue Version wird geprüft und eingespielt …';
    msg = '';
    draw();
    try {
      s = await done((await api('/install', { password })).id, 240e3);
      if (s.state === 'error') msg = s.error;
      else {
        busy = 'Fertig. Die App startet neu …';
        draw();
        await wait(4000);
        for (let i = 0; i < 60; i++) {
          try {
            if ((await fetch('/health')).ok) return location.reload();
          } catch {}
          await wait(1000);
        }
        msg = 'Die App ist noch nicht zurück. Lade die Seite gleich neu.';
      }
    } catch (e) {
      msg = e.message;
    }
    busy = '';
    draw();
  }
  draw();
  return { draw };
})();

// Bereich „Als App“: Chrome meldet mit beforeinstallprompt, dass sich die Seite installieren lässt.
window.Install = () => {
  const box = document.getElementById('inst');
  if (!box || matchMedia('(display-mode: standalone)').matches) return;
  const h = document.createElement('h2'),
    p = document.createElement('p');
  h.textContent = 'Als App auf dem Handy';
  p.textContent = 'Mit eigenem Symbol und ohne Browserleiste.';
  box.replaceChildren(h, p);
  if (window.installEvent) {
    const b = document.createElement('button');
    b.className = 'cta';
    b.id = 'install';
    b.textContent = 'Auf dem Handy installieren';
    box.append(b);
    b.onclick = async () => {
      const e = window.installEvent;
      window.installEvent = null;
      await e.prompt();
      await e.userChoice;
      window.Install();
    };
  } else
    p.textContent +=
      ' Tippe in Chrome oben oder unten rechts auf die drei Punkte und dann auf „Zum Startbildschirm hinzufügen“.';
};
window.Install();
