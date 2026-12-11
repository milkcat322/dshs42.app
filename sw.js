// 나의 시간표 — 서비스 워커
// 시간표 내용을 바꾼 뒤에는 아래 CACHE 버전 숫자를 꼭 올려주세요.
const CACHE = 'dshs-study-v383';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './config.js',
  './dshs-study.js',
  './updates.js',
  './learn-track.js',
  './vocab.html',
  './bio.html',
  './bio2.html',
  './lang.html',
  './algolee.html',
  './bio-book.js',
  './bio-notes-jang.js',
  './algograph.html',
  './icon-144.png',
  './icon-192.png',
  './icon-256.png',
  './icon-384.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

// index.html 이 아닌 따로 된 페이지 (navigate 요청에 그 파일을 줌)
const PAGES = ['vocab', 'bio', 'bio2', 'calc', 'calc2', 'phys', 'phys2', 'algo', 'algograph', 'algolee', 'lang', 'chem', 'bio-vocab', 'ai'];

// 오프라인 공부용 보관 캐시: 공부 페이지 · 스크립트 · 그림 · 글꼴을 버전(CACHE)이 바뀌어도 지우지 않고 남겨 둡니다.
// 평소에는 쓰지 않고 서버에 닿지 않을 때만 꺼내 씁니다 (그래서 인터넷이 있을 때 동작은 그대로).
// 학생 화면(dshs-study.js 의 learnPrefetch)이 듣는 과목의 공부 페이지를 'learn-prefetch' 로 미리 받아 두게 합니다.
// 이름은 dshsplus 묶기(build-plus.mjs)가 지우는 캐시(dshs-study- · dshs43- 로 시작)와 겹치지 않게.
const KEEP = 'dshs-learn-keep';
const keepPut = (key, res) => caches.open(KEEP).then(c => c.put(key, res)).catch(() => {});
const keepGet = key => caches.open(KEEP).then(c => c.match(key)).catch(() => undefined);

// 캐시해도 되는 외부 정적 파일 서버 (버전이 URL 에 박혀 있어 내용이 바뀌지 않음)
const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'esm.sh'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      // 브라우저 캐시를 거치지 않고 서버에서 새로 받습니다 (새 버전 파일이 옛 파일과 섞이지 않도록)
      .then(c => Promise.allSettled(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).filter(k => k !== KEEP).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'skip-waiting') self.skipWaiting();
  else if (e.data && e.data.type === 'learn-prefetch' && Array.isArray(e.data.files)) e.waitUntil(learnPrefetch(e.data.files));
});

// 공부 페이지 미리 받기: 보관본이 있으면 ETag 로 바뀌었는지만 묻고(안 바뀌면 304 — 거의 받지 않음), 바뀌었거나 없으면 받아 둡니다.
// 받은 글(페이지 · 스크립트) 안의 그림 주소(bio-img/… · bio-notes/… , 캠벨 쪽 그림 c/ 와 PDF 는 빼고)도 없으면 받아 둡니다 — 그림은 이름이 바뀌지 않아 다시 묻지 않음.
const PREFETCH_IMG = /\b(?:bio-img|bio-notes)\/(?!c\/|pdf\/)[\w.-]+\.(?:jpg|jpeg|png|webp|svg)\b/g;
let prefetching = null;
function learnPrefetch(files) {
  if (prefetching) return prefetching;
  prefetching = (async () => {
    const c = await caches.open(KEEP), imgs = new Set();
    for (const f of files) {
      const key = './' + String(f).replace(/^\.?\//, '');
      try {
        const old = await c.match(key), tag = old && old.headers.get('etag');
        const res = await fetch(key, { cache: 'no-store', headers: tag ? { 'If-None-Match': tag } : {} });
        let body = null;
        if (res.status === 200) { await c.put(key, res.clone()); body = await res.text(); }
        else if (res.status === 304 && old) body = await old.text();
        if (body) for (const m of body.matchAll(PREFETCH_IMG)) imgs.add('./' + m[0]);
      } catch (err) { /* 못 받으면 다음에 */ }
    }
    for (const key of imgs) {
      try { if (!(await c.match(key))) { const res = await fetch(key); if (res.ok) await c.put(key, res); } } catch (err) {}
    }
  })().finally(() => { prefetching = null; });
  return prefetching;
}

// 네트워크 우선. 다만 네트워크가 느리면(SLOW_MS) 기다리지 않고 저장해 둔 것을 먼저 보여 주고,
// 늦게 온 새 응답은 저장만 해 두었다가 다음에 열 때 씁니다. 저장해 둔 게 없으면 네트워크를 끝까지 기다립니다.
const SLOW_MS = 1200;
// keep: 받은 것을 보관 캐시(KEEP)에도 남기고, 서버에 닿지 않을 때 이 버전 캐시에 없으면 보관본을 씀 (오프라인 공부)
function networkFirst(req, key, keep) {
  const net = fetch(req).then(res => {
    if (res.ok) {
      const copy = res.clone(), copy2 = keep ? res.clone() : null;
      caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {});
      if (copy2) keepPut(key, copy2);
    }
    return res;
  });
  // 느릴 때 먼저 보여 줄 것은 이 버전 캐시에서만 (보관본은 옛 버전일 수 있어 서버에 닿지 않을 때만)
  const cached = () => caches.open(CACHE).then(c => c.match(key)).then(hit => hit || (key === './index.html' ? caches.match('./') : undefined));
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (res) => { if (!done && res) { done = true; resolve(res); } };
    const timer = setTimeout(() => cached().then(finish), SLOW_MS);
    net.then(res => { clearTimeout(timer); finish(res); })
      .catch(() => { clearTimeout(timer); cached().then(hit => hit || (keep ? keepGet(key) : undefined)).then(hit => hit ? finish(hit) : (!done && reject(new Error('offline')))); });
  });
}

function cacheFirst(req, key, keep) {
  return caches.open(CACHE).then(c => c.match(key, { ignoreSearch: key === './index.html' })
    .then(hit => hit || (key === './index.html' ? c.match('./') : undefined))
    .then(hit => hit || networkFirst(req, key, keep)));
}
// 그림 · 글꼴 · CSS 처럼 한 번 받으면 되는 것: 이 버전 캐시 → 서버(받으면 두 캐시에) → 서버에 닿지 않으면 보관본
function staticFirst(req) {
  return caches.open(CACHE).then(c => c.match(req)).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone(), copy2 = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      keepPut(req, copy2);
    }
    return res;
  }, err => keepGet(req).then(hit => hit || Promise.reject(err))));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 외부 리소스는 바뀌지 않는 정적 파일(폰트·라이브러리)만 캐시합니다.
  // Supabase 같은 데이터 요청은 건드리지 않습니다 — 캐시하면 고친 일정 대신 예전 응답이 나옵니다.
  if (url.origin !== location.origin) {
    if (!STATIC_HOSTS.includes(url.hostname)) return;
    e.respondWith(staticFirst(req));
    return;
  }

  // 데이터 파일(학사일정 academic.json 등): 매일 바뀌므로 네트워크 우선
  if (url.pathname.endsWith('.json')) {
    e.respondWith(networkFirst(req, req));
    return;
  }

  // 앱 문서 · 스크립트: 이 버전(CACHE)에 받아 둔 것을 서버를 기다리지 않고 바로 씁니다.
  // 새 버전은 sw.js 의 CACHE 가 바뀌면 브라우저가 알아채 install 에서 새로 받고, 페이지가 알아서 다시 엽니다(index.html).
  // 그래서 프론트 파일을 고치면 CACHE 버전을 꼭 올려야 합니다.
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    // 공부 탭의 따로 된 페이지(단어장 · 일반생물학 · 미적분학Ⅱ)는 index.html 대신 그 파일을 줍니다 (주소의 ?embed=1 은 빼고 찾음).
    // Netlify 가 링크를 확장자 없는 주소(/calc2)로 바꾸기도 해서 둘 다 알아봅니다. 미적분학Ⅱ · 일반물리학Ⅱ 는 파일이 커서 SHELL 에 넣지 않고 처음 열 때 받아 둡니다.
    const page = PAGES.find(p => url.pathname.endsWith('/' + p + '.html') || url.pathname.endsWith('/' + p));
    if (page) { e.respondWith(cacheFirst(req, './' + page + '.html', true)); return; }
    e.respondWith(cacheFirst(req, './index.html'));
    return;
  }
  if (url.pathname.endsWith('.js')) {
    e.respondWith(cacheFirst(req, req, true));
    return;
  }

  // 그 외 정적 파일(그림 · CSS 등): 캐시 우선, 서버에 닿지 않으면 보관본
  e.respondWith(staticFirst(req));
});

// ---------- 웹 푸시 ----------
self.addEventListener('push', e => {
  let d = { title: 'dshs+', body: '새 알림이 있어요', url: './' };
  try { if (e.data) d = { ...d, ...e.data.json() }; } catch (err) { if (e.data) d.body = e.data.text(); }
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: d.tag || 'dshs-study',
    renotify: true,
    data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL(e.notification.data?.url || './', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.startsWith(self.location.origin)) {
        // 열려 있는 창은 새로고침 없이 알림 주소로 가게 알려 줍니다
        return c.focus().then(() => { c.postMessage({ type: 'open-url', url: target }); }, () => {});
      }
    }
    return self.clients.openWindow(target);
  }));
});
