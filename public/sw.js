// Zeigt die tägliche Erinnerung an. Speichert keine Seiten zwischen, Updates kommen also sofort an.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('push', e =>
  e.waitUntil(
    (async () => {
      let m = { title: 'Zeit für ein bisschen Kroatisch', body: 'Eine kurze Runde reicht.' };
      try {
        const r = await fetch('/api/reminder/message', { signal: AbortSignal.timeout(8000) });
        if (r.ok) m = await r.json();
      } catch {}
      await self.registration.showNotification(m.title, {
        body: m.body,
        icon: '/icon-192.png',
        tag: 'erinnerung',
        lang: 'de'
      });
    })()
  )
);
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    (async () => {
      const w = (await clients.matchAll({ type: 'window', includeUncontrolled: true }))[0];
      if (w) return w.focus();
      return clients.openWindow('/');
    })()
  );
});
