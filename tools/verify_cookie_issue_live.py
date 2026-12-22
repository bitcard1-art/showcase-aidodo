#!/usr/bin/env python3
"""쿠키 SSO 회원 발급 회귀 검증 — 라이브(api.aidodo.kr + showcase.aidodo.kr), 2026-12-17.

사고: 브라우저(쿠키 SSO)로 로그인한 모든 회원의 POST /v1/delegation/tokens 가
      503 store_unavailable(verified_by check 제약 위반)이었다.
이 스크립트는 임시 회원으로 실제 로그인(쿠키) → 발급 → DB 행 존재 → verify allow →
쇼케이스 화면이 '연결 준비 완료' 인지 확인하고, 임시 회원·키를 정리한다.

실행: SUPABASE_SERVICE_ROLE_KEY=... python3 tools/verify_cookie_issue_live.py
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
API = "https://api.aidodo.kr"
BASE = "https://showcase.aidodo.kr/"
STAMP = time.strftime("%Y%m%d%H%M%S")
EMAIL = "cookie-issue-%s@sso-qa.net" % STAMP
PASSWORD = os.environ.get("QA_TEMP_PASSWORD") or secrets.token_urlsafe(18)
SHOT = "/workspace/work/showcase-aidodo/screenshots/cookie-issue-2026-12-17"
os.makedirs(SHOT, exist_ok=True)

passes, fails = [], []


def check(cond, label, detail=''):
    (passes if cond else fails).append(label + ((' :: ' + str(detail)) if detail and not cond else ''))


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


def verify(token):
    body = json.dumps({"token": token, "scope": "showcase:memo"}).encode()
    req = urllib.request.Request(API + "/v1/delegation/verify", data=body, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Origin", "https://showcase.aidodo.kr")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {}


def wait_for(fn, timeout=30.0, step=0.4):
    end = time.time() + timeout
    while time.time() < end:
        try:
            if fn():
                return True
        except Exception:
            pass
        time.sleep(step)
    return False


def open_sheet(page):
    if page.query_selector('#drawer.is-open') is None:
        page.click('#menuBtn')
        page.wait_for_selector('#drawer.is-open', timeout=8000)
        page.wait_for_timeout(260)
    page.click('#aiAssistantBtn')
    page.wait_for_timeout(500)


def main():
    from playwright.sync_api import sync_playwright

    st, body = sb("/auth/v1/admin/users", "POST", {
        "email": EMAIL, "password": PASSWORD, "email_confirm": True,
        "user_metadata": {"name": "쿠키발급검증"},
    })
    uid = (body or {}).get("id") if isinstance(body, dict) else None
    check(bool(uid), "임시 SSO 회원 생성 %s" % EMAIL, body)
    if not uid:
        print('\n'.join(fails))
        raise SystemExit(1)

    jtis = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for w, h in [(390, 844), (1440, 900)]:
                ctx = browser.new_context(viewport={"width": w, "height": h}, locale="ko-KR",
                                          permissions=["clipboard-read", "clipboard-write"],
                                          service_workers="block")
                page = ctx.new_page()
                calls = []

                def on_resp(r, calls=calls):
                    if "/v1/delegation/tokens" in r.url and r.request.method == "POST" and "/revoke" not in r.url:
                        try:
                            calls.append((r.status, r.request.post_data))
                        except Exception:
                            calls.append((r.status, None))
                page.on("response", on_resp)
                errs = []
                page.on("console", lambda m, errs=errs: errs.append(m.text)
                        if (m.type == "error" and "Failed to load resource" not in m.text) else None)
                page.on("pageerror", lambda e, errs=errs: errs.append("PAGEERROR " + str(e)))

                # 1) 실제 통합 로그인 → 쿠키 세션
                target = BASE + "#memo"
                page.goto("https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(target, safe=""),
                          wait_until="load", timeout=60000)
                page.wait_for_selector("#loginEmail", timeout=30000)
                page.fill("#loginEmail", EMAIL)
                page.fill("#loginPassword", PASSWORD)
                page.click("#loginSubmit")
                page.wait_for_url(lambda u: u.startswith("https://showcase.aidodo.kr"), timeout=60000)
                page.wait_for_selector("#memoForm", timeout=30000)

                # 2) 로그인하면 키가 자동 발급된다
                grant = wait_for(lambda: page.evaluate(
                    "() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }") is not None, 30)
                g = page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }")
                check(grant, f"[{w}] 쿠키 로그인으로 연결 키가 자동 발급된다", g)
                statuses = [c[0] for c in calls]
                check(statuses and statuses[-1] == 201, f"[{w}] POST /v1/delegation/tokens 가 201", statuses)
                if g:
                    jtis.append(g.get("jti"))
                    tok = g.get("token") or ""
                    check(tok.startswith("dt_"), f"[{w}] 발급된 키가 dt_ 로 시작", tok[:20])
                    stv, jv = verify(tok)
                    check(stv == 200 and jv.get("decision") == "allow",
                          f"[{w}] 발급 키가 /verify 에서 allow", (stv, jv.get("reason")))
                    srow, rows = sb("/rest/v1/delegation_grants?jti=eq." + urllib.parse.quote(g.get("jti") or "", safe="") + "&select=jti,verified_by,member_id")
                    check(srow == 200 and isinstance(rows, list) and len(rows) == 1,
                          f"[{w}] DB(delegation_grants)에 행이 영구 저장됐다", rows)
                    if isinstance(rows, list) and rows:
                        check(rows[0].get("verified_by") in ("sso", "bearer", "admin_key"),
                              f"[{w}] verified_by 가 제약을 통과하는 값이다", rows[0])

                # 3) 화면 상태
                open_sheet(page)
                state = page.inner_text('#aiaState').replace("\n", " | ")
                note = page.query_selector('#aiaStateNote')
                note_txt = (note.inner_text() if note else "") or ""
                check('연결 준비 완료' in state, f"[{w}] 화면이 '연결 준비 완료'", state)
                check('HTTP' not in note_txt, f"[{w}] 실패 사유 줄이 비어 있다(실패 아님)", note_txt)
                page.click('#aiaAdv summary')
                page.wait_for_timeout(300)
                box = page.inner_text('#aiaToken')
                check('HTTP 5' not in box and 'store_unavailable' not in box, f"[{w}] 고급에 503 흔적 없음", box[:160])
                page.screenshot(path=os.path.join(SHOT, 'ready-%d.png' % w))

                # 4) 원클릭 복사가 방금 발급한 키를 담는다
                page.click('#aiaClose')
                page.wait_for_timeout(300)
                open_sheet(page)
                page.click('#aiaOneClick')
                page.wait_for_timeout(1500)
                clip = page.evaluate("() => navigator.clipboard.readText()")
                check(bool(g) and (g.get("token") or "") in (clip or ""), f"[{w}] 원클릭 복사에 이 키가 들어 있다", (clip or "")[:80])
                ov = page.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
                check(ov <= 0, f"[{w}] 가로 넘침 0px", ov)
                check(not errs, f"[{w}] 콘솔/페이지 에러 0", errs[:3])
                ctx.close()

            # 5) 새로고침 후에도 같은 키가 살아 있고 화면이 준비 완료 (이영복 님 제보 경로)
            ctx = browser.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR",
                                      permissions=["clipboard-read", "clipboard-write"], service_workers="block")
            page = ctx.new_page()
            page.goto("https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(BASE + "#memo", safe=""),
                      wait_until="load", timeout=60000)
            page.wait_for_selector("#loginEmail", timeout=30000)
            page.fill("#loginEmail", EMAIL)
            page.fill("#loginPassword", PASSWORD)
            page.click("#loginSubmit")
            page.wait_for_url(lambda u: u.startswith("https://showcase.aidodo.kr"), timeout=60000)
            page.wait_for_selector("#memoForm", timeout=30000)
            wait_for(lambda: page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }") is not None, 30)
            before = page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }")
            page.reload(wait_until="load")
            page.wait_for_selector("#memoForm", timeout=30000)
            page.wait_for_timeout(4000)
            after = page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }")
            check(bool(after) and before and after.get("token") == before.get("token"),
                  "[새로고침] 살아 있는 키는 그대로 유지된다(불필요한 재발급 없음)", (before or {}).get("jti"))
            open_sheet(page)
            page.wait_for_timeout(1200)
            state = page.inner_text('#aiaState').replace("\n", " | ")
            check('연결 준비 완료' in state, "[새로고침] 연결 시트가 '연결 준비 완료'", state)
            page.click('#aiaOneClick')
            page.wait_for_timeout(1500)
            clip = page.evaluate("() => navigator.clipboard.readText()")
            check(bool(after) and (after.get("token") or "") in (clip or ""), "[새로고침] 원클릭 복사가 새 키를 담는다", (clip or "")[:80])
            page.screenshot(path=os.path.join(SHOT, 'after-reload-390.png'))
            stv, jv = verify((after or {}).get("token") or "")
            check(stv == 200 and jv.get("decision") == "allow", "[새로고침] 키가 서버에서 allow", (stv, jv.get("reason")))
            ctx.close()
            browser.close()
    finally:
        sb("/rest/v1/delegation_grants?member_id=eq." + uid, "DELETE")
        sb("/auth/v1/admin/users/" + uid, "DELETE")
        srow, left = sb("/rest/v1/delegation_grants?member_id=eq." + uid + "&select=jti")
        check(left == [], "임시 회원·키 행 정리 완료", left)

    print('\n'.join('PASS ' + x for x in passes))
    print('\n'.join('FAIL ' + x for x in fails))
    print('\n== %d passed, %d failed ==' % (len(passes), len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
