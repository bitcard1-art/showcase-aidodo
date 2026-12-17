#!/usr/bin/env python3
"""쇼케이스 연결 실패 안내 — 로컬 검증 (2026-12-17)

이영복 님 제보: 새로고침 후 연결 시트가 "● 준비하지 못했어요 — 버튼을 한 번 더 눌러 주세요"만
보이고, 실제 사유(HTTP 상태)는 접힌 「고급」 안에만 있었다. 원인은 서버 503(verified_by check)이었고,
화면은 그것을 '다시 눌러 보라'는 문구로 뭉뚱그렸다.

검증:
  1. 503 → 자동으로 한 번 더 시도(사용자가 누를 필요 없음) → 두 번째가 성공하면 그대로 '연결 준비 완료'
  2. 계속 503 → 첫 화면 상태줄 아래에 'HTTP 503' 사유가 보이고, 버튼은 그대로 '복사'(=다시 시도)
  3. 401 + 서버가 '로그인 아님' → 게스트 화면 + '로그인이 풀렸어요' 사유 + 로그인 버튼
  4. 401 + 서버는 '로그인 맞음' → 2회 시도 후 'HTTP 401' + 버튼이 '다시 로그인'
  5. 네트워크 실패 → 2회 시도 후 '서버에 닿지 못했어요'
  6. 성공 → '연결 준비 완료', 사유 줄 숨김, 원클릭 복사가 키를 담는다
  7. 1440·390 가로 넘침 0 · 콘솔/페이지 에러 0 · 5개국어 키 존재
실행: python3 tools/verify_connect_fail_local.py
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

ROOT = '/workspace/work/showcase-aidodo'
PORT = 8847
BASE = 'http://127.0.0.1:%d/' % PORT
SHOT = '/workspace/work/showcase-aidodo/screenshots/connect-fail-2026-12-17'
os.makedirs(SHOT, exist_ok=True)

SCOPES = ['kamf:book', 'kamf:store', 'showcase:memo', 'pro:knowledge', 'b2b:rfq', 'bpo:submit', 'sales:draft']
passes, fails = [], []

MOCK = {
    'issue_status': [201],   # 순서대로 소비, 마지막 값 반복
    'issue_calls': 0,
    'auth_seq': [True],      # /v1/account/session?probe=1 응답(순서대로 소비, 마지막 값 반복)
    'auth_calls': 0,
    'abort_issue': False,    # 위임 발급 POST 만 끊는다(네트워크 실패)
    'logout_after_issue': False,  # 발급이 401 로 끝난 뒤부터 세션 확인을 '로그아웃'으로 답한다
    'abort': False,
    'token': 'dt_LOCALFAILHEADER.payload.signature',
    'jti': 'dt_LOCALFAILJTI1',
}


def reset(**kw):
    MOCK.update({
        'issue_status': [201], 'issue_calls': 0, 'auth_seq': [True], 'auth_calls': 0,
        'abort_issue': False, 'logout_after_issue': False, 'abort': False,
        'token': 'dt_LOCALFAILHEADER.payload.signature', 'jti': 'dt_LOCALFAILJTI1',
    })
    MOCK.update(kw)


class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Q, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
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


def handle_api(route, request):
    path = urllib.parse.urlparse(request.url).path
    origin = request.headers.get('origin') or ('http://127.0.0.1:%d' % PORT)
    hdr = cors(origin)
    if request.method == 'OPTIONS':
        route.fulfill(status=204, headers=hdr, body='')
        return
    if path == '/v1/account/session':
        MOCK['auth_calls'] += 1
        seq = MOCK['auth_seq']
        authed = seq[min(MOCK['auth_calls'] - 1, len(seq) - 1)]
        if MOCK['logout_after_issue'] and MOCK['issue_calls'] >= 1:
            authed = False
        route.fulfill(status=200, headers=hdr, body=json.dumps({
            'ok': True, 'authenticated': bool(authed),
            'user': {'id': 'local-member', 'email': 'local@sso-qa.net', 'name': '로컬검증'},
        }))
        return
    if path == '/v1/showcase/sync':
        route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'entries': [], 'count': 0}))
        return
    if path == '/v1/showcase/entries':
        route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'entries': [], 'count': 0}))
        return
    if path == '/v1/wallet':
        route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'balance': 0, 'ledger': []}))
        return
    if path == '/v1/delegation/verify' and request.method == 'POST':
        route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'decision': 'allow', 'scope': 'showcase:memo'}))
        return
    if path == '/v1/delegation/tokens' and request.method == 'POST':
        MOCK['issue_calls'] += 1
        if MOCK['abort_issue'] or MOCK['abort']:
            route.abort()
            return
        seq = MOCK['issue_status']
        status = seq[min(MOCK['issue_calls'] - 1, len(seq) - 1)]
        if status == 201:
            route.fulfill(status=201, headers=hdr, body=json.dumps({
                'ok': True, 'token': MOCK['token'],
                'grant': {'jti': MOCK['jti'], 'status': 'active', 'scopes': SCOPES,
                          'expires_at': '2027-01-16T00:00:00.000Z'},
                'storage': 'supabase',
            }))
            return
        err = {503: 'store_unavailable', 500: 'server_error', 401: 'unauthenticated', 429: 'rate_limited'}.get(status, 'error')
        route.fulfill(status=status, headers=hdr, body=json.dumps({'ok': False, 'error': err, 'message': err}))
        return
    route.fulfill(status=404, headers=hdr, body=json.dumps({'ok': False, 'error': 'not_found', 'path': path}))


def check(cond, label, detail=''):
    (passes if cond else fails).append(label + ((' :: ' + str(detail)) if detail and not cond else ''))


def open_sheet(page):
    if page.query_selector('#drawer.is-open') is None:
        page.click('#menuBtn')
        page.wait_for_selector('#drawer.is-open', timeout=8000)
        page.wait_for_timeout(240)
    page.click('#aiAssistantBtn')
    page.wait_for_timeout(500)


def stored(page):
    return page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }")


def note_of(page):
    el = page.query_selector('#aiaStateNote')
    if not el:
        return None
    return page.evaluate("() => { const n = document.querySelector('#aiaStateNote'); return n && !n.hidden ? n.textContent : ''; }")


def state_of(page):
    return page.inner_text('#aiaState').replace('\n', ' | ')


def btn_of(page):
    return page.inner_text('#aiaOneClick').replace('\n', ' | ')


def wait_for(fn, timeout=15.0, step=0.25):
    end = time.time() + timeout
    while time.time() < end:
        try:
            if fn():
                return True
        except Exception:
            pass
        time.sleep(step)
    return False


def new_page(browser, w, h):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, locale='ko-KR',
                              permissions=['clipboard-read', 'clipboard-write'], service_workers='block')
    page = ctx.new_page()
    page.route('https://api.aidodo.kr/**', lambda route, request: handle_api(route, request))
    errs = []
    page.on('console', lambda m: errs.append(m.text)
            if (m.type == 'error' and 'Failed to load resource' not in m.text) else None)
    page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    page.goto(BASE + '?lang=ko', wait_until='load', timeout=30000)
    page.wait_for_selector('#memoForm', timeout=20000)
    page.wait_for_timeout(900)   # 로그인 확인 → 자동 발급 시도
    return ctx, page, errs


def main():
    from playwright.sync_api import sync_playwright

    serve()
    with sync_playwright() as p:
        b = p.chromium.launch()

        # 1) 503 → 자동 재시도 → 성공
        reset(issue_status=[503, 201], token='dt_LOCALRETRY.payload.signature', jti='dt_LOCALRETRYJTI')
        ctx, page, errs = new_page(b, 390, 844)
        got = wait_for(lambda: stored(page) is not None, 15)
        check(got, "[1] 503 뒤 자동 재시도로 키가 발급된다(사용자가 누를 필요 없음)", stored(page))
        check(MOCK['issue_calls'] == 2, "[1] 발급 요청이 정확히 2회(원래 1 + 자동 1)", MOCK['issue_calls'])
        open_sheet(page)
        page.wait_for_timeout(900)
        check('연결 준비 완료' in state_of(page), "[1] 화면 '연결 준비 완료'", state_of(page))
        check(note_of(page) == '', "[1] 성공 화면에는 실패 사유가 남지 않는다", note_of(page))
        ctx.close()

        # 2) 계속 503 → 사유가 첫 화면에 보인다
        reset(issue_status=[503])
        ctx, page, errs = new_page(b, 390, 844)
        wait_for(lambda: 'HTTP 503' in (note_of(page) or ''), 20)
        note = note_of(page) or ''
        check('HTTP 503' in note, "[2] 실패 사유에 실제 HTTP 503 이 보인다", note)
        check('store_unavailable' in note, "[2] 서버 오류 코드도 함께 보인다", note)
        check('연결을 마치지 못했어요' in state_of(page), "[2] 상태줄이 '연결을 마치지 못했어요'", state_of(page))
        check(MOCK['issue_calls'] == 2, "[2] 503 은 한 번만 자동 재시도한다(무한 반복 없음)", MOCK['issue_calls'])
        check('피클 연결 한 줄 복사' in btn_of(page), "[2] 버튼은 '복사'(누르면 다시 시도)", btn_of(page))
        check('버튼을 한 번 더' not in state_of(page) + btn_of(page), "[2] '버튼을 한 번 더' 문구는 사라졌다", state_of(page))
        page.screenshot(path=os.path.join(SHOT, 'fail-503-390.png'))
        check(not [e for e in errs if 'Failed to load resource' not in e], "[2] 콘솔/페이지 에러 0", errs[:3])
        ctx.close()

        # 3) 401 + 서버가 '로그인 아님' → 게스트 + '로그인이 풀렸어요'
        reset(issue_status=[401], auth_seq=[True], logout_after_issue=True)
        ctx, page, errs = new_page(b, 390, 844)
        wait_for(lambda: '로그인이 풀렸어요' in (note_of(page) or ''), 20)
        note = note_of(page) or ''
        check('로그인이 풀렸어요' in note, "[3] 로그아웃이면 '로그인이 풀렸어요'로 안내", note)
        check('로그인 한 번이면 연결됩니다' in state_of(page), "[3] 상태가 게스트(로그인 유도)로 내려간다", state_of(page))
        check('로그인' in btn_of(page) and '다시 로그인' not in btn_of(page), "[3] 버튼은 로그인 CTA", btn_of(page))
        check(MOCK['issue_calls'] == 1, "[3] 로그아웃에는 재시도하지 않는다", MOCK['issue_calls'])
        page.screenshot(path=os.path.join(SHOT, 'logged-out-390.png'))
        ctx.close()

        # 4) 401 + 서버는 '로그인 맞음' → 2회 시도 후 '다시 로그인' 버튼
        reset(issue_status=[401], auth_seq=[True])
        ctx, page, errs = new_page(b, 390, 844)
        wait_for(lambda: 'HTTP 401' in (note_of(page) or ''), 20)
        note = note_of(page) or ''
        check('HTTP 401' in note and '다시 로그인' in note, "[4] 401 사유와 재로그인 안내", note)
        check('다시 로그인' in btn_of(page), "[4] 큰 버튼이 '다시 로그인'으로 바뀐다", btn_of(page))
        check(MOCK['issue_calls'] == 2, "[4] 401 은 한 번 더 시도한 뒤 결론", MOCK['issue_calls'])
        check(page.evaluate("() => document.querySelector('#aiaOneClick').getAttribute('data-state')") == 'relogin',
              "[4] 버튼 상태 data-state=relogin")
        page.screenshot(path=os.path.join(SHOT, 'auth-401-390.png'))
        ctx.close()

        # 5) 네트워크 실패 → '서버에 닿지 못했어요'
        reset(issue_status=[201], abort_issue=True)
        ctx, page, errs = new_page(b, 390, 844)
        wait_for(lambda: '닿지 못했' in (note_of(page) or ''), 20)
        note = note_of(page) or ''
        check('서버에 닿지 못했어요' in note, "[5] 네트워크 실패는 '서버에 닿지 못했어요'", note)
        check(MOCK['issue_calls'] == 2, "[5] 네트워크 실패는 한 번 더 시도한다", MOCK['issue_calls'])
        ctx.close()

        # 6) 성공 경로 + 원클릭 복사
        reset(issue_status=[201], token='dt_LOCALOK.payload.signature', jti='dt_LOCALOKJTI')
        ctx, page, errs = new_page(b, 1440, 900)
        got = wait_for(lambda: stored(page) is not None, 15)
        check(got, "[6] 로그인하면 키가 자동 발급된다", stored(page))
        open_sheet(page)
        page.wait_for_timeout(700)
        check('연결 준비 완료' in state_of(page), "[6] 화면 '연결 준비 완료'", state_of(page))
        check(note_of(page) == '', "[6] 사유 줄 숨김", note_of(page))
        page.click('#aiaOneClick')
        page.wait_for_timeout(1200)
        clip = page.evaluate("() => navigator.clipboard.readText()")
        check('dt_LOCALOK.payload.signature' in (clip or ''), "[6] 원클릭 복사에 이 키가 담긴다", (clip or '')[:80])
        ov = page.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check(ov <= 0, "[6] 1440 가로 넘침 0px", ov)
        check(not errs, "[6] 콘솔/페이지 에러 0", errs[:3])
        page.screenshot(path=os.path.join(SHOT, 'ready-1440.png'))
        ctx.close()

        # 7) 390 넘침·5개국어 키
        for lang in ['en', 'vi', 'ja', 'zh']:
            reset(issue_status=[503])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', service_workers='block')
            page = ctx.new_page()
            page.route('https://api.aidodo.kr/**', lambda route, request: handle_api(route, request))
            page.goto(BASE + '?lang=' + lang, wait_until='load', timeout=30000)
            page.wait_for_selector('#memoForm', timeout=20000)
            wait_for(lambda: (note_of(page) or '') != '', 20)
            n = note_of(page) or ''
            check('HTTP 503' in n, "[%s] 실패 사유에 HTTP 상태가 보인다" % lang, n)
            check('aiaErrServer' not in n and '{status}' not in n, "[%s] 문구가 치환됐다(키 누출 없음)" % lang, n)
            ov = page.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
            check(ov <= 0, "[%s] 390 가로 넘침 0px" % lang, ov)
            if lang == 'en':
                page.screenshot(path=os.path.join(SHOT, 'fail-503-390-en.png'))
            ctx.close()
        b.close()

    print('\n'.join('PASS ' + x for x in passes))
    print('\n'.join('FAIL ' + x for x in fails))
    print('\n== %d passed, %d failed ==' % (len(passes), len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
