/* Vampex: red primero y copia guardada si no hay conexión. Solo archivos propios del sitio. */
var CACHE = 'vampex-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'index.html', 'img/logo.svg', 'img/icono-192.png']); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== CACHE; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.url.indexOf('/voz/') >= 0) return;
  e.respondWith(fetch(r).then(function (res) { var c = res.clone(); if (res.ok) caches.open(CACHE).then(function (k) { k.put(r, c); }); return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('index.html'); }); }));
});
