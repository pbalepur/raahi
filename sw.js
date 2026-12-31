/**
 * Raahi Service Worker
 * Handles Web Push notifications for new inbox bookings.
 */

const APP_URL    = 'https://heyraahi.com/japan.html#bookings';

// ─── Push event ───────────────────────────────────────────────────────────────

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    // The API is private and a service worker can't read the saved token,
    // so the notification stays generic.
    const title = '📬 Raahi';
    const body  = 'Tap to open your trip';
    const tag   = 'raahi-inbox';

    return self.registration.showNotification(title, {
      body,
      icon:     '/icon-192.png',
      badge:    '/favicon-32.png',
      tag,
      renotify: true,
      data:     { url: APP_URL },
    });
  })());
});

// ─── Notification click ───────────────────────────────────────────────────────

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data?.url || APP_URL;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      // Focus existing tab if one is open
      for (const client of list) {
        if (client.url.includes('japan.html')) return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});
