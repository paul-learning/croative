// Bereiche „Passwort ändern“ und „Gastzugänge“ in den Einstellungen.
// Nur auf dem eigenen Server und nur für das erste Konto. Die Rechte prüft der Server (server/auth.js).
window.Accounts = (() => {
  let guests = null,
    no = false,
    loading = false,
    failed = false,
    list = null,
    note = null;
  const el = (t, text, p = {}) =>
    Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, p);
  const api = async (p, method, b) => {
    const r = await fetch(
        '/api/' + p,
        method ? { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined
      ),
      j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || 'Der Server antwortet nicht.'), { code: r.status });
    return j;
  };
  const input = (label, p) => {
    const l = el('label', label),
      i = el('input', null, { required: true, ...p });
    l.append(i);
    return [l, i];
  };
  const PASSWORD = { minLength: 8, maxLength: 200 };
  // Das Passwort für Gäste ist sichtbar, denn du gibst es ja weiter.
  const guestPassword = id =>
    input('Passwort, mindestens 8 Zeichen', {
      ...PASSWORD,
      id,
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: false
    });
  // Führt f aus und zeigt das Ergebnis in out. Der Knopf ist so lange gesperrt.
  async function act(button, out, f) {
    if (button.disabled) return;
    button.disabled = true;
    out.textContent = '';
    try {
      out.textContent = await f();
    } catch (e) {
      out.textContent = e.message;
    }
    button.disabled = false;
  }

  function passwordForm() {
    const f = el('form', null, { id: 'pw-form' });
    // Unsichtbar, damit der Passwortspeicher weiß, zu welchem Konto das neue Passwort gehört
    const user = el('input', null, { hidden: true, autocomplete: 'username', value: Store.user });
    const [l1, old] = input('Bisheriges Passwort', {
      id: 'pw-old',
      type: 'password',
      autocomplete: 'current-password'
    });
    const neu = { ...PASSWORD, type: 'password', autocomplete: 'new-password' };
    const [l2, a] = input('Neues Passwort, mindestens 8 Zeichen', { ...neu, id: 'pw-new' });
    const [l3, b] = input('Neues Passwort wiederholen', { ...neu, id: 'pw-again' });
    const go = el('button', 'Passwort ändern', { className: 'plain', id: 'pw-go' }),
      out = el('p', '', { id: 'pw-msg' });
    out.setAttribute('role', 'status');
    f.append(user, l1, l2, l3, go, out);
    f.onsubmit = e => {
      e.preventDefault();
      act(go, out, async () => {
        if (a.value !== b.value) return 'Die beiden neuen Passwörter sind verschieden.';
        await api('password', 'POST', { current: old.value, password: a.value });
        f.reset();
        return 'Gespeichert. Andere Geräte müssen sich mit dem neuen Passwort anmelden.';
      });
    };
    return f;
  }

  function guestRow(name) {
    const li = el('li'),
      reset = el('button', 'Neues Passwort', { className: 'plain', type: 'button' }),
      remove = el('button', 'Entfernen', { className: 'plain', type: 'button' });
    let armed = false;
    reset.onclick = () => {
      if (li.querySelector('form')) return li.querySelector('form').remove();
      const f = el('form'),
        [l, i] = guestPassword(''),
        go = el('button', 'Passwort setzen', { className: 'plain' });
      f.append(l, go);
      f.onsubmit = e => {
        e.preventDefault();
        act(go, note, async () => {
          await api('guests', 'PUT', { name, password: i.value });
          f.remove();
          return `Neues Passwort für „${name}“ gespeichert. Der Gast muss sich neu anmelden.`;
        });
      };
      li.append(f);
      i.focus();
    };
    remove.onclick = () => {
      if (!armed) {
        armed = true;
        remove.textContent = 'Samt Lernstand entfernen? Noch einmal tippen';
        setTimeout(() => {
          armed = false;
          remove.textContent = 'Entfernen';
        }, 6000);
        return;
      }
      act(remove, note, async () => {
        ({ guests } = await api('guests', 'DELETE', { name }));
        drawList();
        return `„${name}“ ist entfernt.`;
      });
    };
    li.append(el('b', name), reset, remove);
    return li;
  }
  const drawList = () => list.replaceChildren(...guests.map(guestRow));

  function guestForm() {
    const f = el('form', null, { id: 'guest-form' });
    const [l1, name] = input('Name des Gastes', {
      id: 'guest-name',
      minLength: 2,
      maxLength: 30,
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: false
    });
    const [l2, pw] = guestPassword('guest-pw');
    const go = el('button', 'Gastzugang anlegen', { className: 'plain', id: 'guest-go' });
    f.append(l1, l2, go);
    f.onsubmit = e => {
      e.preventDefault();
      act(go, note, async () => {
        ({ guests } = await api('guests', 'POST', { name: name.value, password: pw.value }));
        const made = name.value.trim().toLowerCase();
        f.reset();
        drawList();
        return `Angelegt. Anmelden auf ${location.host} mit dem Namen „${made}“ und dem Passwort von eben.`;
      });
    };
    return f;
  }

  function guestArea() {
    list = el('ul', null, { id: 'guests' });
    note = el('p', '', { id: 'guest-msg' });
    note.setAttribute('role', 'status');
    drawList();
    return [
      el(
        'p',
        'Gäste melden sich mit eigenem Namen und Passwort an und haben einen eigenen Lernstand. Deinen sehen sie nicht. Beim ersten Anmelden wählen sie selbst, was sie lernen möchten.'
      ),
      list,
      guestForm(),
      note
    ];
  }
  const AREAS = { pw: () => [el('h2', 'Passwort ändern'), passwordForm()], gast: guestArea };
  // Ein Bereich bleibt beim Neuzeichnen der Seite erhalten, damit nichts Eingetipptes verschwindet.
  // Verlässt man das Untermenü, ist er weg und mit ihm getippte Passwörter.
  const shown = {};
  function draw() {
    if (no) return;
    for (const [id, build] of Object.entries(AREAS)) {
      const box = document.getElementById(id);
      if (!box) delete shown[id];
      else if (failed) {
        const again = el('button', 'Noch einmal versuchen', { className: 'plain' });
        again.onclick = () => {
          failed = false;
          draw();
        };
        box.replaceChildren(el('p', 'Dieser Bereich lässt sich gerade nicht laden.'), again);
      } else if (!guests) return void load();
      else box.replaceChildren(...(shown[id] ||= build()));
    }
  }
  async function load() {
    if (loading) return;
    loading = true;
    try {
      ({ guests } = await api('guests'));
    } catch (e) {
      if (e.code === 403) no = true;
      else failed = true;
    }
    loading = false;
    draw();
  }
  draw();
  return { draw };
})();
