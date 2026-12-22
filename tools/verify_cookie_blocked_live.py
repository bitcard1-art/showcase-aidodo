#!/usr/bin/env python3
"""쿠키가 실리지 않는 브라우저(삼성 브라우저 추적 방지 등) 재현 — 라이브 (2026-12-17)

실서버·실계정으로, ① 일반 상태 ② 위임 발급 POST 에서만 Cookie 헤더가 빠지는 상태(브라우저가
쿠키를 막는 상황)를 만들어 화면이 어떻게 안내하는지 확인한다.

  A. 일반: 로그인 → 자동 발급 201 → '연결 준비 완료' → 원클릭 복사
  B. 쿠키 차단(POST만): GET(로그인 확인)은 정상 → 발급 401 → 화면이 'HTTP 401' 사유와
     '다시 로그인' 으로 이어진다(무한 '버튼을 한 번 더' 아님). 재로그인 링크는 cloud 계정으로 향한다.

실행: SUPABASE_SERVICE_ROLE_KEY=... python3 tools/verify_cookie_blocked_live.py
"""
import json
import os
import secrets
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu')

SB = "https://gpuqbakwiktozqaidzck.supabase.co"
KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
BASE = "https://showcase.aidodo.kr/"
STAMP = time.strftime("%Y%m%d%H%M%S")
EMAIL = "cookie-block-%s@sso-qa.net" % STAMP
PASSWORD = os.environ.get("QA_TEMP_PASSWORD") or secrets.token_urlsafe(18)
SHOT = "/workspace/work/showcase-aidodo/screenshots/connect-fail-2026-12-17"
os.makedirs(SHOT, exist_ok=True)

passes, fails = [], []


def check(cond, label, detail=''):
    (passes if cond else fails).append(label + ((' :: ' + str(detail)) if detail and not cond else ''))
    print(('PASS ' if cond else 'FAIL ') + label + ('' if cond or not detail else ' :: ' + str(detail)[:200]), flush=True)


def sb(path, method="GET", body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(SB + path, data=data, method=method)
    req.add_header("apikey", KEY)
    req.add_header("Authorization", "Bearer " + KEY)
    if data is not None:
        req.add_header("Content-Type", "application/json")
    req.add_header("Prefer", "return=representation")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read().decode()
            return r.status, (json.loads(raw) if raw.strip() else None)
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw) if raw.strip() else None
        except Exception:
            return e.code, raw[:300]


def login(page):
    page.goto("https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(BASE + "#memo", safe=""),
              wait_until="load", timeout=60000)
    page.wait_for_selector("#loginEmail", timeout=30000)
    page.fill("#loginEmail", EMAIL)
    page.fill("#loginPassword", PASSWORD)
    page.click("#loginSubmit")
    page.wait_for_url(lambda u: u.startswith("https://showcase.aidodo.kr"), timeout=60000)
    page.wait_for_selector("#memoForm", timeout=30000)


def stored(page):
    return page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }")


def open_sheet(page):
    if page.query_selector('#drawer.is-open') is None:
        page.click('#menuBtn')
        page.wait_for_selector('#drawer.is-open', timeout=8000)
        page.wait_for_timeout(260)
    page.click('#aiAssistantBtn')
    page.wait_for_timeout(600)


def wait_for(fn, timeout=25.0, step=0.3):
    end = time.time() + timeout
    while time.time() < end:
        try:
            if fn():
                return True
        except Exception:
            pass
        time.sleep(step)
    return False


def note(page):
    return page.evaluate("() => { const n = document.querySelector('#aiaStateNote'); return n && !n.hidden ? n.textContent : ''; }")


def main():
    from playwright.sync_api import sync_playwright

    st, body = sb("/auth/v1/admin/users", "POST", {
        "email": EMAIL, "password": PASSWORD, "email_confirm": True,
        "user_metadata": {"name": "쿠키차단검증"},
    })
    uid = (body or {}).get("id") if isinstance(body, dict) else None
    check(bool(uid), "임시 SSO 회원 생성", body)
    if not uid:
        print('\n'.join(fails))
        raise SystemExit(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            # A. 일반 상태
            ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR",
                                permissions=["clipboard-read", "clipboard-write"], service_workers="block")
            page = ctx.new_page()
            login(page)
            ok = wait_for(lambda: stored(page) is not None, 30)
            g = stored(page)
            check(ok and (g or {}).get("token", "").startswith("dt_"), "[A] 일반 상태: 로그인하면 키가 자동 발급(201)", g)
            open_sheet(page)
            page.wait_for_timeout(900)
            st1 = page.inner_text('#aiaState').replace("\n", " | ")
            check('연결 준비 완료' in st1, "[A] 일반 상태: '연결 준비 완료'", st1)
            check(note(page) == '', "[A] 일반 상태: 실패 사유 없음", note(page))
            page.click('#aiaOneClick')
            page.wait_for_timeout(1400)
            clip = page.evaluate("() => navigator.clipboard.readText()")
            check((g or {}).get("token", "") in (clip or ""), "[A] 일반 상태: 원클릭 복사가 이 키", (clip or "")[:60])

            # B. 쿠키가 아예 없는 상태(브라우저가 사이트 데이터를 막은 경우) — 게스트 + 로그인 CTA
            page.evaluate("() => localStorage.removeItem('showcase.pickle.grant.v1')")
            ctx.clear_cookies()
            page.reload(wait_until="load")
            page.wait_for_selector("#memoForm", timeout=30000)
            page.wait_for_timeout(3000)
            stt = page.evaluate("() => (document.querySelector('#aiaState') || {}).getAttribute && document.querySelector('#aiaState').getAttribute('data-state')")
            check(stt == 'guest', "[B] 쿠키 차단(전체): 상태가 guest 로 내려간다", stt)
            if page.evaluate("() => document.querySelector('#aiAssistantModal').hidden"):
                open_sheet(page)
            page.wait_for_timeout(900)
            label = page.inner_text('#aiaOneClick').replace("\n", " ").strip()
            check('로그인' in label, "[B] 쿠키 차단(전체): 버튼이 로그인 CTA", label)
            page.screenshot(path=os.path.join(SHOT, 'cookie-blocked-guest-390.png'))

            # C. 로그인 확인(GET)은 되는데 발급 POST 만 401 — 브라우저가 위임 요청의 쿠키만 막는 상황
            ctx2 = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR",
                                 permissions=["clipboard-read", "clipboard-write"], service_workers="block")
            page2 = ctx2.new_page()
            login(page2)
            wait_for(lambda: stored(page2) is not None, 30)
            page2.evaluate("() => localStorage.removeItem('showcase.pickle.grant.v1')")
            calls = {'post': 0}

            def force_401(route, request):
                if request.method == 'POST' and request.url.endswith('/v1/delegation/tokens'):
                    calls['post'] += 1
                    return route.fulfill(status=401, headers={
                        'access-control-allow-origin': 'https://showcase.aidodo.kr',
                        'access-control-allow-credentials': 'true',
                        'content-type': 'application/json'}, body=json.dumps(
                            {'ok': False, 'error': 'unauthenticated', 'message': '통합 로그인(SSO) 또는 관리자 키가 필요합니다.'}))
                return route.continue_()
            page2.route('https://api.aidodo.kr/**', force_401)
            page2.reload(wait_until="load")
            page2.wait_for_selector("#memoForm", timeout=30000)
            got = wait_for(lambda: 'HTTP 401' in (note(page2) or ''), 30)
            check(got, "[C] POST만 401: 첫 화면 사유에 HTTP 401", note(page2))
            check(calls['post'] == 2, "[C] POST만 401: 무한 반복 없이 2회에서 멈춘다", calls['post'])
            if page2.evaluate("() => document.querySelector('#aiAssistantModal').hidden"):
                open_sheet(page2)
            page2.wait_for_timeout(1200)
            n = note(page2) or ''
            check('HTTP 401' in n and '다시 로그인' in n, "[C] POST만 401: 재로그인 안내", n)
            label2 = page2.inner_text('#aiaOneClick').replace("\n", " ").strip()
            check('다시 로그인' in label2, "[C] POST만 401: 큰 버튼이 '다시 로그인'", label2)
            page2.screenshot(path=os.path.join(SHOT, 'cookie-blocked-401-390.png'))
            nav = []
            page2.on('request', lambda r: nav.append(r.url) if 'cloud.aidodo.kr/account' in r.url else None)
            page2.click('#aiaOneClick')
            page2.wait_for_timeout(2500)
            # 이미 로그인 상태면 계정 화면이 ?next= 로 곧장 되돌아온다 — 이동 자체(요청)를 확인한다.
            check(bool(nav), "[C] POST만 401: 버튼이 로그인 화면(cloud.aidodo.kr/account)으로 이어진다",
                  (nav[:2], page2.url))
            ctx2.close()
            ctx.close()
            b.close()
    finally:
        sb("/rest/v1/delegation_grants?member_id=eq." + uid, "DELETE")
        sb("/auth/v1/admin/users/" + uid, "DELETE")
        srow, left = sb("/rest/v1/delegation_grants?member_id=eq." + uid + "&select=jti")
        check(left == [], "임시 회원·키 정리 완료", left)

    print('\n'.join('PASS ' + x for x in passes))
    print('\n'.join('FAIL ' + x for x in fails))
    print('\n== %d passed, %d failed ==' % (len(passes), len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
