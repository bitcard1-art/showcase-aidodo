#!/usr/bin/env python3
"""PRO·KAMF 연결 발급 타임아웃/사유 표시 — 로컬 스모크 (2026-12-17)

두 사이트도 쇼케이스와 같은 위임 발급 경로(POST /v1/delegation/tokens)를 쓰므로,
서버가 503 일 때 ① 안내 문구에 HTTP 상태가 남는지 ② 응답이 없을 때 버튼이 영구히 잠기지 않는지
(15초 타임아웃) 확인한다.
실행: python3 tools/_smoke_pro_kamf_issue.py   (도구는 showcase 저장소에 두고 사이트 경로만 쓴다)
"""
import functools
import json
import os
import socketserver
import sys
import threading
import time
import urllib.parse
from http.server import SimpleHTTPRequestHandler

os.environ['LD_LIBRARY_PATH'] = '/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu'

SITES = [('pro', '/workspace/work/pro-aidodo', 8851), ('kamf', '/workspace/work/kamf-aidodo', 8852)]
MOCK = {'status': 503, 'calls': 0}

passes, fails = [], []


def check(cond, label, detail=''):
    (passes if cond else fails).append(label + ((' :: ' + str(detail)) if detail and not cond else ''))


class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(root, port):
    h = functools.partial(Q, directory=root)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', port), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def cors(origin):
    return {
        'access-control-allow-origin': origin,
        'access-control-allow-credentials': 'true',
        'access-control-allow-headers': 'Content-Type, accept, authorization',
        'access-control-allow-methods': 'GET, POST, OPTIONS',
        'content-type': 'application/json',
    }


def handle(route, request):
    path = urllib.parse.urlparse(request.url).path
    origin = request.headers.get('origin') or 'http://127.0.0.1'
    hdr = cors(origin)
    if request.method == 'OPTIONS':
        route.fulfill(status=204, headers=hdr, body='')
        return
    if path == '/v1/account/session':
        route.fulfill(status=200, headers=hdr, body=json.dumps({
            'ok': True, 'authenticated': True,
            'user': {'id': 'smoke-1', 'email': 'smoke@sso-qa.net', 'name': '스모크'},
            'roles': ['owner'], 'activeRole': 'owner',
        }))
        return
    if path.endswith('/v1/delegation/tokens') and request.method == 'POST':
        MOCK['calls'] += 1
        route.fulfill(status=MOCK['status'], headers=hdr, body=json.dumps({
            'ok': False, 'error': 'store_unavailable', 'message': 'store_unavailable'}))
        return
    route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'entries': [], 'count': 0, 'balance': 0, 'ledger': []}))


def main():
    from playwright.sync_api import sync_playwright

    servers = [serve(root, port) for _, root, port in SITES]
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, root, port in SITES:
            MOCK['status'] = 503
            MOCK['calls'] = 0
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', service_workers='block')
            page = ctx.new_page()
            page.route('https://api.aidodo.kr/**', lambda route, request: handle(route, request))
            errs = []
            page.on('console', lambda m: errs.append(m.text)
                    if (m.type == 'error' and 'Failed to load resource' not in m.text) else None)
            page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
            page.goto('http://127.0.0.1:%d/' % port, wait_until='load', timeout=40000)
            page.wait_for_timeout(1800)
            # 연결 시트를 연다 — 시트를 열 때 자동 발급이 돈다
            page.evaluate("""() => {
                const op = document.querySelector('[data-pickle-open]');
                if (op) { op.click(); return 'pickle-open'; }
                const b = document.querySelector('#ccOneClick');
                if (b) { b.click(); return 'cc-oneclick'; }
                return 'none';
            }""")
            page.wait_for_timeout(3500)
            txt = page.evaluate("() => document.body.textContent || ''")
            check(MOCK['calls'] >= 1, '[%s] 로그인 상태에서 발급을 시도한다' % name, MOCK['calls'])
            check('HTTP 503' in txt, '[%s] 실패 사유에 HTTP 503 이 보인다' % name, txt[:0])
            check('store_unavailable' in txt or '발급에 실패' in txt, '[%s] 발급 실패 문구가 있다' % name)
            check(not errs, '[%s] 콘솔/페이지 에러 0' % name, errs[:3])
            ctx.close()

        # 응답이 없을 때(무응답) 버튼 잠김 없이 15초 안에 실패로 끝나는지 — 타임아웃 경로
        for name, root, port in SITES:
            MOCK['status'] = 503
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', service_workers='block')
            page = ctx.new_page()

            def hang(route, request):
                path = urllib.parse.urlparse(request.url).path
                if path.endswith('/v1/delegation/tokens'):
                    time.sleep(20)   # 응답하지 않는다
                    try:
                        route.abort()
                    except Exception:
                        pass
                    return
                handle(route, request)
            page.route('https://api.aidodo.kr/**', hang)
            page.goto('http://127.0.0.1:%d/' % port, wait_until='load', timeout=40000)
            page.wait_for_timeout(1500)
            page.evaluate("""() => {
                const op = document.querySelector('[data-pickle-open]');
                if (op) op.click();
                else { const b = document.querySelector('#ccOneClick'); if (b) b.click(); }
            }""")
            page.wait_for_timeout(20000)
            st = page.evaluate("""() => {
                const a = document.querySelector('#ccOneClick') || document.querySelector('#kpOneClick');
                const busy = document.querySelector('#ccState') ? document.querySelector('#ccState').getAttribute('data-state') : '';
                return {disabled: a ? !!a.disabled : null, busy: busy};
            }""")
            check(st.get('disabled') is False or st.get('disabled') is None,
                  '[%s] 응답이 없어도 버튼이 영구히 잠기지 않는다(15초 타임아웃)' % name, st)
            ctx.close()
        b.close()
    print('\n'.join('PASS ' + x for x in passes))
    print('\n'.join('FAIL ' + x for x in fails))
    print('\n== %d passed, %d failed ==' % (len(passes), len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
