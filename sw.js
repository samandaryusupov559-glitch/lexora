// Lexora service worker: lets the app install on phones and open without internet.
// Pages and code: network first (always fresh when online), saved copy when offline.
// Firebase and other sites are never cached here.
const CACHE = 'lexora-v91';
const CORE = ['./', './index.html', './snow.js', './start-lesson.css', './call-room.css', './hw-teacher.css', './teacher-pro.css', './schedule-pro.css', './setup-pro.css', './student-pro.css', './exam-pro.css', './newyear-pro.css', './viewer-pro.css', './motion-pro.css', './motion.js', './newyear.js', './i18n.js', './placement.js', './placement.css', './guest-refresh.css', './guest-motion.css', './guest-features.css', './guest-b2.css', './guest-b2.js?v=2', './kito.css?v=4', './kito-wave.js?v=2', './student-home.css', './student-sections.css', './student-all.css', './coins.css', './student-new-year.css', './schedule.css', './assets/kito/front/happy.webp', './assets/kito/front/care.webp', './assets/kito/front/winter-happy.webp', './assets/kito/front/winter-care.webp', './spaced-repetition.js', './learning-roadmap.js', './config.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});
