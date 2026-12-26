// Bereich „Tägliche Erinnerung“ in den Einstellungen. Nur auf dem eigenen Server.
window.Reminder = (() => {
  const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let s = null,
    here = null,
    time = '',
    msg = '',
    busy = false;
  const el = (t, text, p = {}) =>
    Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, p);
  const api = async (p, method, b) => {
    const r = await fetch(
        '/api/reminder' + p,
        method ? { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined
      ),
      j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Der Server antwortet nicht.');
    return j;
  };
  const bytes = k => Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const current = async () =>
    (await (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription()) || null;
  function draw() {
    const box = document.getElementById('rem');
    if (!box) return;
    box.replaceChildren(el('h2', 'Tägliche Erinnerung'));
    if (!can)
      return box.append(
        el('p', 'Dieser Browser kann keine Benachrichtigungen anzeigen. Auf Android klappt es mit Chrome.')
      );
    if (!s) {
      if (!msg) return void load();
      const again = el('button', 'Noch einmal versuchen', { id: 'rem-again', className: 'plain' });
      again.onclick = () => {
        msg = '';
        draw();
      };
      return box.append(el('p', msg, { role: 'status' }), again);
    }
    const mine = here && s.devices.find(d => d.endpoint === here.endpoint),
      on = !!mine,
      denied = Notification.permission === 'denied';
    if (!denied)
      box.append(
        el(
          'p',
          on
            ? `Dieses Gerät erinnert dich täglich um ${mine.time} Uhr, außer du hast schon geübt.`
            : 'Eine Nachricht am Tag, und nur, wenn du noch nicht geübt hast.'
        )
      );
    if (denied)
      return box.append(
        el(
          'p',
          'Benachrichtigungen sind für diese Seite blockiert. Erlaube sie in den Website-Einstellungen von Chrome und lade die Seite neu.'
        )
      );
    const l = el('label', 'Uhrzeit'),
      i = el('input', null, { id: 'rem-time', type: 'time', required: true, value: time || mine?.time || '19:00' });
    i.oninput = () => {
      time = i.value;
    };
    l.append(i);
    const b = el('button', on ? 'Uhrzeit speichern' : 'Erinnerung einschalten', {
      id: 'rem-on',
      className: 'cta',
      disabled: busy
    });
    b.onclick = () => act(() => turnOn(i.value));
    box.append(l, b);
    if (on)
      for (const [id, t, f] of [
        ['rem-test', 'Jetzt testen', test],
        ['rem-off', 'Ausschalten', turnOff]
      ]) {
        const x = el('button', t, { id, className: 'plain', disabled: busy });
        x.onclick = () => act(f);
        box.append(x);
      }
    if (msg) box.append(el('p', msg, { id: 'rem-msg', role: 'status' }));
  }
  async function load() {
    try {
      [s, here] = await Promise.all([api(''), current()]);
    } catch {
      msg = 'Die Einstellung lässt sich gerade nicht laden.';
    }
    draw();
  }
  async function act(f) {
    if (busy) return;
    busy = true;
    msg = '';
    draw();
    try {
      msg = await f();
    } catch (e) {
      msg = e.message;
    }
    busy = false;
    draw();
  }
  async function turnOn(t) {
    if (!t) return 'Stell zuerst eine Uhrzeit ein.';
    if ((await Notification.requestPermission()) !== 'granted')
      return 'Ohne Erlaubnis für Benachrichtigungen geht es nicht.';
    await navigator.serviceWorker.register('/sw.js');
    const reg = await navigator.serviceWorker.ready,
      o = { userVisibleOnly: true, applicationServerKey: bytes(s.key) };
    try {
      here = await reg.pushManager.subscribe(o);
    } catch (e) {
      const old = await reg.pushManager.getSubscription();
      if (!old) throw new Error('Chrome konnte die Benachrichtigungen nicht einrichten: ' + e.message);
      await old.unsubscribe();
      here = await reg.pushManager.subscribe(o);
    }
    s = await api('', 'PUT', {
      time: t,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      endpoint: here.endpoint
    });
    time = '';
    return 'Gespeichert.';
  }
  async function test() {
    await api('/test', 'POST', { endpoint: here.endpoint });
    return 'Unterwegs. Die Nachricht sollte gleich erscheinen.';
  }
  async function turnOff() {
    s = await api('/off', 'POST', { endpoint: here.endpoint });
    await here.unsubscribe();
    here = null;
    return 'Ausgeschaltet.';
  }
  async function leave() {
    try {
      const h = can && (await current());
      if (h) {
        await h.unsubscribe();
        await api('/off', 'POST', { endpoint: h.endpoint });
      }
    } catch {}
  }
  draw();
  return { draw, leave };
})();
