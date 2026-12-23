// "Prima la rete": online prende sempre l'ultima versione, offline usa la copia salvata. I dati li gestisce Firebase.
const CACHE = 'training-record-v1'
self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])).catch(() => {}))
})
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      // L'indirizzo è condiviso con altre app: si tocca solo la propria cache
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('training-record-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (!r.ok) return caches.match(e.request).then((c) => c || r)
        const copia = r.clone()
        caches.open(CACHE).then((c) => c.put(e.request, copia))
        return r
      })
      .catch(() => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))),
  )
})
