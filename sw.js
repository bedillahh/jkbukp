// Service worker sederhana: menyimpan "cangkang" aplikasi agar bisa dipasang
// dan tetap tampil (dengan pesan offline) saat tidak ada internet.
// Data jurnal tidak disimpan di HP — selalu diambil langsung dari Google.
const CACHE = 'jurnal-shell-v2';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/logo.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // Google tidak disentuh
  // Jaringan dulu (agar perubahan config.js langsung terpakai), cache bila offline
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const salin = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, salin));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html')))
  );
});
