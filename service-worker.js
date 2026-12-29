const CACHE = "vivac-kit-v51-guide-detail-inventory-header";
const BASE = new URL("./", self.location).pathname;
const APP_SHELL = [
  BASE,
  BASE+"index.html",
  BASE+"styles.css",
  BASE+"app.js",
  BASE+"manifest.webmanifest",
  BASE+"icons/icon.svg",
  BASE+"assets/field-cover.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL.map(path=>new Request(path,{cache:"reload"})))));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  if(event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if(url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
    return response;
  }).catch(()=>caches.match(BASE+"index.html"))));
});