// ceklahan service worker: simpan kerangka aplikasi supaya cepat dibuka.
// Data risiko (BNPB, USGS, OSM, dll.) selalu diambil langsung dari internet.
const CACHE = "ceklahan-v1";
const SHELL = ["./", "./index.html", "./tailwind.css", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];
const EXTRA = ["https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => Promise.all(EXTRA.map(u => c.add(u).catch(() => {})))))
  .then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  // halaman: ambil versi terbaru dulu, pakai simpanan kalau offline
  if (r.mode === "navigate") { e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put("./index.html", c)); return res; }).catch(() => caches.match("./index.html"))); return; }
  // file kerangka: simpanan dulu, lalu perbarui di belakang
  if (u.origin === location.origin || u.host === "unpkg.com") {
    e.respondWith(caches.match(r).then(hit => { const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; }).catch(() => hit); return hit || net; }));
  }
  // selain itu (data peta & risiko): langsung ke internet
});
