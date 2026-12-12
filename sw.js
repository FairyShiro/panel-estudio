// Service worker del panel móvil. Guarda la «carcasa» de la app para abrirla sin conexión.
// Estrategia: primero la red (así una versión nueva llega sola al abrir con señal) y, si no hay red, lo guardado.
// Los datos (Apps Script) NO pasan por aquí: la propia página guarda su última copia.
const CACHE = 'estudio-v1';
const CARCASA = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CARCASA)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;  // lo de otros sitios, directo
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then((r) => r || caches.match('./'))));
});
