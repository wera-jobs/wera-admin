/* The admin console's service worker (wera-admin#86, #87).
 *
 * It keeps only the app shell on the device: index.html (fetched fresh
 * whenever there is a connection) and the hashed files under /assets/.
 * Nothing from /api or /healthz is ever stored: admin data must not sit
 * on a phone. Offline, the console opens and says the API is not
 * answering; it never shows old numbers.
 *
 * It also shows the server's alerts (Web Push) and opens the page an
 * alert links to when tapped.
 *
 * BUILD is replaced at build time, so each release installs a new worker
 * and the console offers "Reload for the new version".
 */
const BUILD = '__BUILD__';
const CACHE = `wera-admin-shell-${BUILD}`;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add('/index.html')));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('wera-admin-shell-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// The page asks the waiting worker to take over when the admin chooses to reload.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/healthz') return; // never cached

  if (req.mode === 'navigate') {
    // The newest shell when online; the stored one offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            void caches.open(CACHE).then((c) => c.put('/index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('/index.html').then((r) => r || Response.error())),
    );
    return;
  }
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/fonts/')) {
    // Hashed and immutable: the stored copy is the right one.
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              void caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});

self.addEventListener('push', (event) => {
  let m = { title: 'Wera Admin', body: '', link: '/', level: 'normal', tag: '' };
  try {
    m = { ...m, ...event.data.json() };
  } catch {
    if (event.data) m.body = event.data.text();
  }
  const urgent = m.level === 'urgent';
  event.waitUntil(
    self.registration.showNotification(m.title, {
      body: m.body,
      tag: m.tag || undefined,
      renotify: !!m.tag && urgent,
      requireInteraction: urgent,
      silent: m.level === 'summary',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      data: { link: m.link || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = new URL(event.notification.data?.link || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (new URL(w.url).origin === self.location.origin && 'navigate' in w) {
          return w.focus().then(() => w.navigate(link));
        }
      }
      return self.clients.openWindow(link);
    }),
  );
});
