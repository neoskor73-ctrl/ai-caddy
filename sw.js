// 앱 화면과 골프장 지도 조각을 휴대폰에 보관해서 전파가 약해도 쓰게 함
const APP = "aicaddy-app-v2", TILES = "aicaddy-tiles-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon.svg", "courses.json",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"];
self.addEventListener("install", e => { e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const url = e.request.url;
  if (e.request.method !== "GET") return;
  if (url.includes("arcgisonline.com") || url.includes("elevation-tiles-prod")) { // 지도 조각·지형 자료: 저장본 먼저
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(e.request, { ignoreVary: true }); if (hit) return hit;
      const r = await fetch(e.request); c.put(e.request, r.clone()); return r;
    }));
  } else if (url.includes("open-meteo.com") || url.includes("anthropic.com")) {
    return;                                          // 날씨·AI는 항상 새로
  } else {                                           // 앱 화면: 새 버전 먼저, 안 되면 저장본
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(APP).then(c => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true })));
  }
});
