#!/usr/bin/env python3
"""쇼케이스 서비스워커 — 캐시에 옛 파일이 남아 있어도 새 파일을 여는지 (2026-12-17)

이영복 님 제보: 홈 화면에 설치한 Showcase 앱(PWA)이 구버전 UI 캐시에 갇혀 있었다.
수정 후 sw.js 는 셸 자산도 「네트워크 우선」이라, 온라인에서는 캐시에 옛 복사본이 있어도
항상 서버의 새 파일을 쓴다. 이 스크립트가 그 사실을 실제 브라우저 SW 로 확인한다.

  A. SW 가 등록·활성화되고 캐시 이름이 새 버전(showcase-shell-v2026-12-17token1)이다
  B. 현재 URL 의 복사본을 일부러 「옛 파일」로 바꿔 두어도 새로고침하면 새 파일을 쓴다
  C. 옛 캐시(showcase-shell-v2026-12-17copyfix1)는 activate 에서 지워진다
  D. 오프라인이 되면 캐시로 화면이 열린다(설치형 앱 오프라인 동작 유지)

실행: python3 tools/verify_sw_cache_local.py
"""
import functools
import http.server
import os
import shutil
import socketserver
import sys
import threading
import time

os.environ['LD_LIBRARY_PATH'] = '/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu'

SRC = '/workspace/work/showcase-aidodo'
ROOT = '/workspace/work/_tokenqa/sw-site'
PORT = 8842
BASE = 'http://127.0.0.1:%d/' % PORT
CACHE_NEW = 'showcase-shell-v2026-12-17token1'
CACHE_OLD = 'showcase-shell-v2026-12-17copyfix1'


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Q, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def prepare():
    if os.path.isdir(ROOT):
        shutil.rmtree(ROOT)
    os.makedirs(ROOT)
    for name in ('index.html', 'sw.js', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml',
                 'privacy.html', 'terms.html', '404.html'):
        shutil.copy2(os.path.join(SRC, name), os.path.join(ROOT, name))
    for d in ('assets',):
        shutil.copytree(os.path.join(SRC, d), os.path.join(ROOT, d))


fails, passes = [], []


def check(cond, label, detail=''):
    (passes if cond else fails).append(label + ((' :: ' + str(detail)) if detail and not cond else ''))


def main():
    from playwright.sync_api import sync_playwright
    prepare()
    serve()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')
        ctx.route('**/api.aidodo.kr/**', lambda r: r.fulfill(status=401, body='{"ok":false}',
                                                            headers={'access-control-allow-origin': 'http://127.0.0.1:%d' % PORT,
                                                                     'access-control-allow-credentials': 'true',
                                                                     'content-type': 'application/json'}))
        ctx.route('**/cloud.aidodo.kr/**', lambda r: r.fulfill(status=204, body=''))
        ctx.route('**/cs.aidodo.kr/**', lambda r: r.fulfill(status=204, body=''))
        page = ctx.new_page()
        page.goto(BASE, wait_until='load')
        page.wait_for_selector('#memoForm', timeout=15000)
        # SW 활성화 대기
        ok = False
        for _ in range(40):
            st = page.evaluate("() => navigator.serviceWorker.controller ? 'ctl' : (navigator.serviceWorker.ready ? 'ready' : 'no')")
            if st == 'ctl':
                ok = True
                break
            page.wait_for_timeout(300)
        check(ok, '[A] 서비스워커가 페이지를 제어한다')
        keys = page.evaluate("() => caches.keys()")
        check(CACHE_NEW in keys, '[A] 캐시 이름이 새 버전이다 (%s)' % CACHE_NEW, keys)

        # B. 현재 URL 의 캐시 복사본을 「옛 파일」로 바꿔 둔다
        page.evaluate("""
          async () => {
            const c = await caches.open('%s');
            await c.put('/assets/app.js?v=20261217token1',
              new Response('/*STALECOPY*/ window.__stale=true;', {headers: {'content-type': 'text/javascript'}}));
            const hit = await c.match('/assets/app.js?v=20261217token1');
            return hit ? await hit.text() : 'none';
          }
        """ % CACHE_NEW)
        body = page.evaluate("""async () => {
            const r = await fetch('/assets/app.js?v=20261217token1');
            return await r.text();
        }""")
        check('STALECOPY' not in body and 'scRevokeToken' in body,
              '[B] 캐시에 옛 복사본이 있어도 온라인에서는 새 파일을 준다', body[:80])

        # 옛 캐시를 만들고, SW 를 다시 등록(activate)해 지워지는지 확인
        page.evaluate("""async () => { const c = await caches.open('%s'); await c.put('/x', new Response('old')); }""" % CACHE_OLD)
        page.evaluate("() => navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.unregister())))")
        page.wait_for_timeout(400)
        page.reload(wait_until='load')
        page.wait_for_selector('#memoForm', timeout=15000)
        for _ in range(30):
            keys2 = page.evaluate("() => caches.keys()")
            if CACHE_OLD not in keys2:
                break
            page.wait_for_timeout(300)
        page.wait_for_timeout(400)
        keys2 = page.evaluate("() => caches.keys()")
        check(CACHE_OLD not in keys2, '[C] 옛 캐시(copyfix1)가 지워진다', keys2)

        # D. 오프라인 — 캐시로 연다
        ctx.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        page.wait_for_timeout(900)
        title = page.title()
        check('쇼케이스' in title or 'Showcase' in title, '[D] 오프라인에서도 화면이 열린다', title)
        ctx.set_offline(False)
        browser.close()

    print('\n'.join('PASS ' + x for x in passes))
    print('\n'.join('FAIL ' + x for x in fails))
    print('\n== %d passed, %d failed ==' % (len(passes), len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
