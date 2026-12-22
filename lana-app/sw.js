// При каждом обновлении приложения поменяй номер версии: телефон скачает новые файлы.
const CACHE = 'lana-2';
const FILES = ['./', 'app.css', 'config.js', 'app.js', 'manifest.webmanifest', 'fonts/onest-cyrillic.woff2', 'fonts/onest-latin.woff2', 'fonts/yeseva-cyrillic.woff2', 'fonts/yeseva-latin.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('lana-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r)));
});

/* Напоминания: с сервера приходит только время, текст берём из памяти телефона */
const list = () => new Promise((ok) => {
  const r = indexedDB.open('lana-push', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('k');
  r.onerror = () => ok([]);
  r.onsuccess = () => { try { const q = r.result.transaction('k').objectStore('k').get('list'); q.onsuccess = () => ok(q.result || []); q.onerror = () => ok([]); } catch { ok([]); } };
});
const show = (title, body, tag, go) => self.registration.showNotification(title, { body, tag, icon: 'icons/icon-192.png', data: { go } });
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let d = {}; try { d = e.data.json(); } catch { /* пустой сигнал */ }
    if (d.test) return show('Уведомления работают', 'Теперь я буду напоминать вовремя', 'test', 'today');
    const due = (await list()).filter((x) => (d.t || []).includes(x.t));
    if (!due.length) return show('Загляни в план на сегодня', 'Там есть что отметить', 'plan', 'today');
    await Promise.all(due.slice(0, 5).map((x) => show(x.title, x.body, x.id, x.go)));
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const go = (e.notification.data && e.notification.data.go) || 'today';
  e.waitUntil((async () => {
    const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0];
    if (w) { w.postMessage({ go }); return w.focus(); }
    return self.clients.openWindow('./#/' + go);
  })());
});
