// Free For All offline support: fresh files when online, the saved copy when offline.
const CACHE = 'ffa-v16';
// Who Am I? pictures stay saved between updates: the last 300 that came up.
const PICS = 'ffa-pics', PIC_MAX = 300;
const PIC_HOST = /^((thumb|upload)\.wikimedia\.org|static\.tvmaze\.com|s4\.anilist\.co|raw\.githubusercontent\.com|media\.valorant-api\.com|ddragon\.leagueoflegends\.com)$/;
const SHELL = ['./', './index.html', './content.js', './hints.js', './ai.js', './logic.js', './face.js', './pics.js', './vendor/pico/facefinder', './app.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== PICS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };

// A picture never changes, so the saved copy is always good. New ones are saved as they load, and push out the oldest.
async function picture(req) {
  const c = await caches.open(PICS), hit = await c.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    const copy = res.clone();
    c.put(req, copy).then(() => c.keys()).then(k => Promise.all(k.slice(0, Math.max(0, k.length - PIC_MAX)).map(r => c.delete(r)))).catch(() => { /* no room: it still shows */ });
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(fetch(req).then(res => save(req, res))
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))));
  } else if (PIC_HOST.test(url.hostname)) {
    e.respondWith(picture(req));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => save(req, res))));
  }
});
