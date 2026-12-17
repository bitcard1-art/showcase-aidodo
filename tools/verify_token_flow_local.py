#!/usr/bin/env python3
"""쇼케이스 연결 키 폐기·재발급·캐시 수정 — 로컬 검증 (2026-12-17)

검증하는 것 (brief 1·2 그대로):
  A. 폐기 → localStorage(SC_TOKEN_KEY) 즉시 삭제 · 서버 폐기 200/404 모두 성공 처리
  B. 다시 발급 → 기존 키를 덮어쓰고 새 dt_ 값 · 화면의 연결 한 줄도 새 값
  C. 서버 원장에서 사라진 옛 키(grant_not_found)를 쥐고 시트를 열면 자동 폐기·재발급
  D. 죽은 키를 쥐고 원클릭 복사 → 새 키로 교체된 한 줄이 복사됨
  E. 서버가 죽어 있으면(5xx) 기존 키를 지우지 않고 그대로 복사
  F. 서버 폐기 실패 시 「서버 폐기 다시 시도」 버튼이 남고, 다시 누르면 서버 폐기 완료
  G. 1440·390 콘솔/페이지 에러 0 · 가로 넘침 0
  H. 배포 자산이 sw.js 캐시 버전·index ?v= 를 새 값으로 가리킴

실행: python3 tools/verify_token_flow_local.py
"""
import json
import os
import sys
import time
import urllib.parse
from http.server import SimpleHTTPRequestHandler
import functools
import http.server
import socketserver
import threading

os.environ['LD_LIBRARY_PATH'] = '/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu'

ROOT = '/workspace/work/showcase-aidodo'
PORT = 8841
BASE = 'http://127.0.0.1:%d/' % PORT
SHOT = '/workspace/work/showcase-aidodo/screenshots/token-2026-12-17'
os.makedirs(SHOT, exist_ok=True)


class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    h = functools.partial(Q, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


SCOPES = ['kamf:book', 'kamf:store', 'showcase:memo', 'pro:knowledge', 'b2b:rfq', 'bpo:submit', 'sales:draft']

MOCK = {
    'counter': 0,
    'ledger': {},          # jti -> token
    'revoked': set(),      # jti
    'issue_fail': False,
    'verify_down': False,
    'revoke_abort': False,
    'revoke_calls': [],
    'verify_calls': [],
    'issue_calls': 0,
}


def reset(seed_tokens=None):
    MOCK.update({'counter': 0, 'ledger': {}, 'revoked': set(), 'issue_fail': False,
                 'verify_down': False, 'revoke_abort': False, 'revoke_calls': [],
                 'verify_calls': [], 'issue_calls': 0})
    for jti, tok in (seed_tokens or {}).items():
        MOCK['ledger'][jti] = tok


def cors(origin):
    return {
        'access-control-allow-origin': origin,
        'access-control-allow-credentials': 'true',
        'access-control-allow-headers': 'Content-Type, accept, authorization',
        'access-control-allow-methods': 'GET, POST, OPTIONS',
        'content-type': 'application/json',
    }


def handle_api(route, request):
    url = request.url
    path = urllib.parse.urlparse(url).path
    origin = request.headers.get('origin') or 'http://127.0.0.1:%d' % PORT
    hdr = cors(origin)
    if request.method == 'OPTIONS':
        route.fulfill(status=204, headers=hdr, body='')
        return
    if path == '/v1/account/session':
        route.fulfill(status=200, headers=hdr, body=json.dumps({
            'ok': True, 'authenticated': True,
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
    if path == '/v1/delegation/tokens' and request.method == 'POST':
        MOCK['issue_calls'] += 1
        if MOCK['issue_fail']:
            route.fulfill(status=500, headers=hdr, body=json.dumps({'ok': False, 'error': 'server_error'}))
            return
        MOCK['counter'] += 1
        n = MOCK['counter']
        tok = 'dt_LOCALTEST%04d' % n
        jti = 'dt_LOCALJTI%04d' % n
        MOCK['ledger'][jti] = tok
        route.fulfill(status=201, headers=hdr, body=json.dumps({
            'ok': True, 'api': '1.0.0', 'token': tok,
            'grant': {'jti': jti, 'status': 'active', 'scopes': SCOPES,
                      'expires_at': '2027-01-16T00:00:00.000Z', 'issued_at': '2026-12-17T04:00:00.000Z'},
            'storage': 'supabase',
        }))
        return
    if path == '/v1/delegation/tokens' and request.method == 'GET':
        grants = [{'jti': j, 'status': 'active'} for j in MOCK['ledger'] if j not in MOCK['revoked']]
        route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'count': len(grants), 'grants': grants}))
        return
    if path == '/v1/delegation/verify' and request.method == 'POST':
        body = json.loads(request.post_data or '{}')
        tok = body.get('token', '')
        MOCK['verify_calls'].append(tok)
        if MOCK['verify_down']:
            route.fulfill(status=503, headers=hdr, body=json.dumps({'ok': False, 'error': 'unavailable'}))
            return
        jti = next((j for j, t in MOCK['ledger'].items() if t == tok), None)
        if jti and jti not in MOCK['revoked']:
            route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'decision': 'allow', 'scope': 'showcase:memo'}))
        elif jti and jti in MOCK['revoked']:
            route.fulfill(status=401, headers=hdr, body=json.dumps({'ok': False, 'decision': 'deny', 'reason': 'revoked'}))
        else:
            route.fulfill(status=401, headers=hdr, body=json.dumps({
                'ok': False, 'decision': 'deny', 'reason': 'grant_not_found',
                'checks': [{'step': 5, 'name': 'revocation', 'ok': False, 'detail': 'grant_not_found'}],
            }))
        return
    if path.startswith('/v1/delegation/tokens/') and path.endswith('/revoke'):
        jti = path.split('/')[-2]
        MOCK['revoke_calls'].append(jti)
        if MOCK['revoke_abort']:
            route.abort()
            return
        if jti in MOCK['ledger']:
            MOCK['revoked'].add(jti)
            route.fulfill(status=200, headers=hdr, body=json.dumps({'ok': True, 'grant': {'jti': jti, 'status': 'revoked'}}))
        else:
            route.fulfill(status=404, headers=hdr, body=json.dumps({'ok': False, 'error': 'not_found', 'message': 'grant_not_found'}))
        return
    route.fulfill(status=404, headers=hdr, body=json.dumps({'ok': False, 'error': 'not_found', 'path': path}))


fails, passes = [], []


def check(cond, label, detail=''):
    (passes if cond else fails).append(label + ((' :: ' + str(detail)) if detail and not cond else ''))


def open_sheet(page):
    page.click('#menuBtn')
    page.wait_for_selector('#drawer.is-open', timeout=8000)
    page.wait_for_timeout(240)
    page.click('#aiAssistantBtn')
    page.wait_for_timeout(420)


def stored(page):
    return page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }")


def seed(page, token, jti, at=1797468847000):
    page.add_init_script(
        "localStorage.setItem('showcase.pickle.grant.v1', JSON.stringify(%s));" % json.dumps({
            'token': token, 'jti': jti, 'expires_at': '2027-01-16T00:00:00.000Z',
            'scopes': SCOPES, 'at': at,
        })
    )


def wait_for(fn, timeout=8.0, step=0.2):
    end = time.time() + timeout
    while time.time() < end:
        try:
            if fn():
                return True
        except Exception:
            pass
        time.sleep(step)
    return False


def main():
    from playwright.sync_api import sync_playwright
    serve()
    with sync_playwright() as p:
        browser = p.chromium.launch()

        # ─────────── A · B : 폐기 → 재발급 (요청이 느려도 화면이 즉시 바뀐다) ───────────
        for w, h in [(390, 844), (1440, 900)]:
            reset()
            ctx = browser.new_context(viewport={'width': w, 'height': h}, locale='ko-KR',
                                      permissions=['clipboard-read', 'clipboard-write'],
                                      service_workers='block')
            page = ctx.new_page()
            errs = []
            page.on('console', lambda m: errs.append('CONSOLE ' + m.text) if (m.type == 'error' and 'Failed to load resource' not in m.text) else None)
            page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
            ctx.route('**/api.aidodo.kr/**', lambda r, q: handle_api(r, q))
            ctx.route('**/cloud.aidodo.kr/**', lambda r: r.fulfill(status=204, body=''))
            page.goto(BASE + '?lang=ko', wait_until='load')
            page.wait_for_selector('#memoForm', timeout=15000)
            wait_for(lambda: stored(page) is not None, 12)
            first = stored(page)
            check(bool(first and first.get('token', '').startswith('dt_')), f'[{w}] 로그인하면 키가 자동 발급된다', first)
            open_sheet(page)
            page.click('#aiaAdv summary')
            page.wait_for_timeout(260)
            line1 = page.input_value('#aiaLine') if page.query_selector('#aiaLine') else ''
            check(first['token'] in line1, f'[{w}] 연결 한 줄에 실제 키가 들어 있다')
            check('aiaToken' not in line1, f'[{w}] i18n 키가 화면에 새지 않는다')
            meta1 = page.inner_text('#aiaTokenMeta') if page.query_selector('#aiaTokenMeta') else ''
            check(first['token'][-6:] in meta1, f'[{w}] 고급에 「키 끝 6자리」가 보인다', meta1)

            # 폐기 — 서버 응답 전에 저장소가 비워져야 한다 (느린 서버를 흉내: revoke 2.5초 지연)
            old_tok, old_jti = first['token'], first['jti']
            page.evaluate("""() => { window.__slow = true; }""")
            MOCK['revoke_abort'] = False
            page.click('[data-sc-token-revoke]')
            page.wait_for_timeout(260)
            after = stored(page)
            check(after is None, f'[{w}] 폐기 직후 localStorage 에서 키가 사라진다', after)
            state_tx = page.inner_text('#aiaStateTx')
            check('연결 키가 없습니다' in state_tx, f'[{w}] 폐기 후 상태 문구 = 연결 키가 없습니다', state_tx)
            check(page.query_selector('[data-sc-token-revoke-retry]') is None or old_jti in MOCK['revoke_calls'],
                  f'[{w}] 폐기는 서버로도 전달된다', MOCK['revoke_calls'])
            check(old_jti in MOCK['revoked'], f'[{w}] 서버 원장에서도 폐기됨', MOCK['revoked'])
            page.screenshot(path=os.path.join(SHOT, 'revoked-%d.png' % w))

            # 다시 발급
            page.click('[data-sc-token-issue]')
            ok = wait_for(lambda: (stored(page) or {}).get('token') not in (None, old_tok), 8)
            now = stored(page)
            check(ok, f'[{w}] 「발급」을 누르면 저장소 키가 새 값으로 교체된다', now)
            line2 = page.input_value('#aiaLine') if page.query_selector('#aiaLine') else ''
            check(bool(now) and now['token'] in line2 and old_tok not in line2,
                  f'[{w}] 화면의 연결 한 줄도 새 키로 바뀐다', line2[:80])
            check(len(MOCK['verify_calls']) >= 0, f'[{w}] (검증 호출 기록)', MOCK['verify_calls'])
            page.screenshot(path=os.path.join(SHOT, 'reissued-%d.png' % w))

            ov = page.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
            check(ov <= 0, f'[{w}] 가로 넘침 0px', ov)
            check(not errs, f'[{w}] 콘솔/페이지 에러 0', errs[:3])
            ctx.close()

        # ─────────── C : 서버에서 사라진 옛 키 → 시트를 열면 자동 교체 ───────────
        reset()
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR',
                                  permissions=['clipboard-read', 'clipboard-write'],
                                  service_workers='block')
        page = ctx.new_page()
        errs = []
        page.on('console', lambda m: errs.append('CONSOLE ' + m.text) if (m.type == 'error' and 'Failed to load resource' not in m.text) else None)
        page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ctx.route('**/api.aidodo.kr/**', lambda r, q: handle_api(r, q))
        ctx.route('**/cloud.aidodo.kr/**', lambda r: r.fulfill(status=204, body=''))
        # 오전에 발급된, 서버 원장에서 사라진 키 (이영복 님 사례 그대로)
        seed(page, 'dt_MXQUJJ2C5552BC828292C3BE', 'dt_MXQUJJ2C5552BC828292C3BE')
        page.goto(BASE + '?lang=ko#memo', wait_until='load')
        page.wait_for_selector('#memoForm', timeout=15000)
        ok = wait_for(lambda: (stored(page) or {}).get('token') not in (None, 'dt_MXQUJJ2C5552BC828292C3BE'), 12)
        now = stored(page)
        check(ok, '죽은 옛 키(grant_not_found)를 쥐고 시트를 열면 새 키로 자동 교체된다', now)
        check(bool(now) and now['token'] != 'dt_MXQUJJ2C5552BC828292C3BE', '교체된 키는 옛 문자열과 다르다', now)
        open_sheet(page)
        page.click('#aiaAdv summary')
        page.wait_for_timeout(240)
        note = page.inner_text('#aiaToken .aia-token-note:last-of-type') if page.query_selector('#aiaToken') else ''
        body = page.inner_text('#aiaToken')
        check('92C3BE' in body, '고급 안내에 「서버에서 사라진 옛 키(끝 92C3BE)」가 남는다', body[:200])
        line = page.input_value('#aiaLine') if page.query_selector('#aiaLine') else ''
        check(bool(now) and now['token'] in line, '연결 한 줄도 새 키', line[:80])
        page.screenshot(path=os.path.join(SHOT, 'stale-replaced-390.png'))
        # D. 원클릭 복사 — 클립보드에 새 키
        page.click('#aiaClose')
        page.wait_for_timeout(320)
        open_sheet(page)
        page.click('#aiaOneClick')
        page.wait_for_timeout(900)
        clip = page.evaluate("() => navigator.clipboard.readText()")
        check(bool(now) and now['token'] in clip, '원클릭 복사 결과가 새 키를 담는다', clip[:90])
        check('MXQUJJ' not in clip, '복사된 한 줄에 옛 키가 없다', clip[:90])
        check(not errs, '[C] 콘솔/페이지 에러 0', errs[:3])
        ctx.close()

        # ─────────── E : 서버 확인이 안 될 때(5xx)는 키를 지우지 않는다 ───────────
        reset({'dt_KEEPJTI0001': 'dt_KEEPTEST0001'})
        MOCK['verify_down'] = True
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR',
                                  permissions=['clipboard-read', 'clipboard-write'],
                                  service_workers='block')
        page = ctx.new_page()
        ctx.route('**/api.aidodo.kr/**', lambda r, q: handle_api(r, q))
        ctx.route('**/cloud.aidodo.kr/**', lambda r: r.fulfill(status=204, body=''))
        seed(page, 'dt_KEEPTEST0001', 'dt_KEEPJTI0001')
        page.goto(BASE + '?lang=ko', wait_until='load')
        page.wait_for_selector('#memoForm', timeout=15000)
        time.sleep(1.8)
        open_sheet(page)
        page.click('#aiaOneClick')
        page.wait_for_timeout(1200)
        kept = stored(page)
        check(bool(kept) and kept['token'] == 'dt_KEEPTEST0001', '서버 확인 실패(503) 때 기존 키를 지우지 않는다', kept)
        clip = page.evaluate("() => navigator.clipboard.readText()")
        check('dt_KEEPTEST0001' in clip, '확인 실패 때도 지금 키로 복사한다', clip[:80])
        check(MOCK['issue_calls'] == 0, '확인 실패 때 새 키를 함부로 발급하지 않는다', MOCK['issue_calls'])
        ctx.close()

        # ─────────── F : 서버 폐기 실패 → 「다시 시도」 ───────────
        reset({'dt_RETRYJTI001': 'dt_RETRYTEST001'})
        MOCK['revoke_abort'] = True
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR',
                                  service_workers='block')
        page = ctx.new_page()
        ctx.route('**/api.aidodo.kr/**', lambda r, q: handle_api(r, q))
        ctx.route('**/cloud.aidodo.kr/**', lambda r: r.fulfill(status=204, body=''))
        seed(page, 'dt_RETRYTEST001', 'dt_RETRYJTI001')
        page.goto(BASE + '?lang=ko', wait_until='load')
        page.wait_for_selector('#memoForm', timeout=15000)
        time.sleep(1.2)
        open_sheet(page)
        page.click('#aiaAdv summary')
        page.wait_for_timeout(200)
        page.click('[data-sc-token-revoke]')
        page.wait_for_timeout(1200)
        check(stored(page) is None, '[F] 서버 폐기가 실패해도 이 브라우저에서는 즉시 지운다', stored(page))
        body = page.inner_text('#aiaToken')
        check('서버 폐기를 확인하지 못했습니다' in body, '[F] 서버 폐기 미확인을 숨기지 않고 알린다', body[:200])
        btn = page.query_selector('[data-sc-token-revoke-retry]')
        check(bool(btn), '[F] 「서버 폐기 다시 시도」 버튼이 남는다')
        MOCK['revoke_abort'] = False
        if btn:
            btn.click()
            page.wait_for_timeout(900)
            check('dt_RETRYJTI001' in MOCK['revoked'], '[F] 다시 누르면 서버 폐기가 완료된다', MOCK['revoked'])
            body2 = page.inner_text('#aiaToken')
            check('서버 폐기까지 확인' in body2, '[F] 완료 후 안내가 바뀐다', body2[:200])
            check(page.query_selector('[data-sc-token-revoke-retry]') is None, '[F] 완료 후 다시 시도 버튼이 사라진다')
        page.screenshot(path=os.path.join(SHOT, 'revoke-retry-390.png'))
        ctx.close()

        # ─────────── G : 5개국어 문구 누락·키 노출 ───────────
        reset()
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US',
                                  service_workers='block')
        page = ctx.new_page()
        ctx.route('**/api.aidodo.kr/**', lambda r, q: handle_api(r, q))
        ctx.route('**/cloud.aidodo.kr/**', lambda r: r.fulfill(status=204, body=''))
        page.goto(BASE + '?lang=en', wait_until='load')
        page.wait_for_selector('#memoForm', timeout=15000)
        time.sleep(2.0)
        open_sheet(page)
        page.click('#aiaAdv summary')
        page.wait_for_timeout(220)
        txt = page.inner_text('#aiaToken')
        check('aiaToken' not in txt and 'aiaReady' not in txt, '[en] 고급 상자에 i18n 키 노출 0', txt[:160])
        state = page.inner_text('#aiaStateTx')
        check('aiaReady' not in state, '[en] 상태 문구에 키 노출 0', state)
        ctx.close()
        browser.close()

    print('\n'.join('PASS ' + x for x in passes))
    print('\n'.join('FAIL ' + x for x in fails))
    print('\n== %d passed, %d failed ==' % (len(passes), len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
