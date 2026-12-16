// Service worker de Notas ROCA: recibe los avisos y los muestra
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data.json(); d = j.data || j.notification || j; } catch (err) {}
  const titulo = d.titulo || 'Nueva nota';
  const cuerpo = d.cuerpo || '';
  e.waitUntil((async () => {
    const vent = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const visible = vent.find(c => c.visibilityState === 'visible');
    if (visible) { visible.postMessage({ tipo: 'nota', titulo }); return; }
    await self.registration.showNotification(titulo, {
      body: cuerpo, icon: 'icono-192.png', badge: 'icono-192.png', tag: d.id || undefined, data: { id: d.id }
    });
    try {
      const n = await self.registration.getNotifications();
      if (self.navigator.setAppBadge) self.navigator.setAppBadge(n.length);
    } catch (err) {}
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const vent = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (vent.length) return vent[0].focus();
    return self.clients.openWindow('./');
  })());
});
