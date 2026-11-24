// alcove's service worker: the app kept for opening with no connection,
// and its notifications.
//
// Kept: the page itself, asked for afresh whenever there's a connection
// (so a new version of the site is always the one shown) and kept as it
// last came, for when there isn't (its icons too); and the files it's
// built from, each kept once as it's first fetched (their names change
// with every build, so a kept one is never out of date). What the reader's library holds is
// kept by the app itself (src/shared/lib/offlineCopy.ts).
//
// A message from the server (server/src/push/send.ts) is shown as a
// notification; tapped, it opens where it says in alcove: in the window
// already open if there is one (which goes there itself, as any link
// would: app/FollowNotifications), or else in a new one.

const SHELL = 'alcove-shell-1';
const PAGE = '/index.html';

// A new version takes over at once, the open windows too; what an older
// one kept, let go
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name !== SHELL) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);

// The files the app is built from, named anew with every build
const isBuilt = (url) => url.pathname.startsWith('/assets/');
// Its icons and the like, whose names stay as they are
const isKept = (url) =>
  /^\/(icon-|favicon|apple-touch-icon|manifest)/.test(url.pathname);

// Asked for afresh, and kept as it came (under `as`), for when there's no
// connection
async function fresh(request, as = request) {
  try {
    const answer = await fetch(request);
    if (answer.ok) await (await caches.open(SHELL)).put(as, answer.clone());
    return answer;
  } catch {
    return (await caches.match(as)) ?? Response.error();
  }
}

// Kept once, as it first came
async function once(request) {
  const known = await caches.match(request);
  if (known) return known;
  const answer = await fetch(request);
  if (answer.ok) await (await caches.open(SHELL)).put(request, answer.clone());
  return answer;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') event.respondWith(fresh(request, PAGE));
  else if (isBuilt(url)) event.respondWith(once(request));
  else if (isKept(url)) event.respondWith(fresh(request));
});

self.addEventListener('push', (event) => {
  const message = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(message.title || 'alcove', {
      body: message.body,
      tag: message.tag,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      data: { url: message.url || '/library' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const to = event.notification.data?.url || '/library';
  event.waitUntil(
    (async () => {
      const [here] = await self.clients.matchAll({ type: 'window' });
      if (!here) return self.clients.openWindow(to);
      here.postMessage({ goTo: to });
      return here.focus();
    })(),
  );
});
