/* SHOWCASE · AIDODO — service worker
   Keeps the shell so the app opens from a home-screen icon, even offline.
   Bump CACHE when the shell changes.

   2026-12-17 (token1): 셸 자산도 「네트워크 우선」으로 바꿨다.
   예전에는 캐시 우선이라 홈 화면에 설치한 앱(삼성 브라우저 등)이 예전 app.js 를 계속 열어
   연결 키 폐기·재발급 화면이 갱신되지 않았다. 이제 온라인이면 항상 새 파일을 받고,
   오프라인일 때만 캐시를 쓴다.

   2026-12-17 (fail2): 연결 실패의 실제 사유(HTTP 상태)를 첫 화면에 보이고, 401은 재로그인으로,
   5xx·타임아웃은 자동 1회 재시도로 이어진다. 캐시 이름·자산 버전을 fail2 로 올린다. */
var CACHE = 'showcase-shell-v2026-12-27kfree1';
var SHELL = [
  '/',
  '/index.html',
  '/assets/styles.css?v=20261219foot1',
  '/assets/pro6.css?v=20261227cpo2',
  '/assets/app.js?v=20261223clean',
  '/assets/oneline.js?v=20261222p6',
  '/assets/i18n.js?v=20261227cpo2',
  '/assets/cases.js?v=20261222p6',
  '/assets/aidodo-brand.js?v=20261221b',
  '/cases/',
  '/cases/index.html',
  '/assets/aidodo-logo-mark.png',
  '/assets/aidodo-logo-full.png',
  '/manifest.webmanifest',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/apple-touch-icon-180.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  /* 화면 이동 — 네트워크 우선, 실패하면 캐시(오프라인). */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('/', copy); });
        return res;
      }).catch(function () {
        return caches.match('/').then(function (hit) {
          return hit || caches.match('/index.html');
        });
      })
    );
    return;
  }

  /* 셸 자산(js·css·html) — 네트워크 우선. 온라인에서는 절대 옛 파일을 주지 않는다. */
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok && res.type !== 'opaque') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req);
    })
  );
});
