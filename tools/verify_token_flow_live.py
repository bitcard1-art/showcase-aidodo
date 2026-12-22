#!/usr/bin/env python3
"""쇼케이스 연결 키 폐기·재발급 — 라이브 검증 (2026-12-17, 실서버·실계정)

임시 SSO 회원을 만들어 실제 https://showcase.aidodo.kr + https://api.aidodo.kr 로 확인한다.
  A. 로그인하면 키가 자동 발급되고, 고급에 「키 끝 6자리 · 서버 확인: 사용 가능」이 보인다
  B. 폐기 → localStorage 즉시 삭제 · 서버 폐기 확인 · 그 키는 verify 에서 거부된다
  C. 다시 발급 → 새 dt_ 로 교체, 화면의 연결 한 줄도 새 값, 이전 키는 거부
  D. 이영복 님 사례 그대로 — 서버에서 사라진 옛 키(dt_MXQUJJ2C5552BC828292C3BE)를 쥐고
     새로고침하면 자동으로 새 키로 교체되고, 복사한 한 줄에 옛 키가 없다
  E. 1440·390 콘솔/페이지 에러 0 · 가로 넘침 0

검증 후 임시 회원과 그 키(DB 행)를 지운다.

실행: SUPABASE_SERVICE_ROLE_KEY=... python3 tools/verify_token_flow_live.py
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
OLD_DEAD = "dt_MXQUJJ2C5552BC828292C3BE"     # 이영복 님 10:05 발급 → 10:10 grant_not_found
STAMP = time.strftime("%Y%m%d%H%M%S")
EMAIL = "token-flow-%s@sso-qa.net" % STAMP
PASSWORD = os.environ.get("QA_TEMP_PASSWORD") or secrets.token_urlsafe(18)
SHOT = "/workspace/work/showcase-aidodo/screenshots/token-live-2026-12-17"
os.makedirs(SHOT, exist_ok=True)

fails, passes = [], []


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
            return e.code, raw[:200]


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


def stored(page):
    return page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.pickle.grant.v1') || 'null'); } catch(e) { return null; } }")


def wait_for(fn, timeout=20.0, step=0.3):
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


def login(page):
    target = BASE + "#memo"
    page.goto("https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(target, safe=""),
              wait_until="load", timeout=60000)
    page.wait_for_selector("#loginEmail", timeout=30000)
    page.fill("#loginEmail", EMAIL)
    page.fill("#loginPassword", PASSWORD)
    page.click("#loginSubmit")
    page.wait_for_url(lambda u: u.startswith("https://showcase.aidodo.kr"), timeout=60000)
    page.wait_for_selector("#memoForm", timeout=30000)


def main():
    from playwright.sync_api import sync_playwright

    st, body = sb("/auth/v1/admin/users", "POST", {
        "email": EMAIL, "password": PASSWORD, "email_confirm": True,
        "user_metadata": {"name": "토큰교체검증"},
    })
    uid = (body or {}).get("id") if isinstance(body, dict) else None
    check(bool(uid), "임시 SSO 회원 생성 %s" % EMAIL, body)
    if not uid:
        print('\n'.join(fails))
        raise SystemExit(1)

    # 옛 키가 정말 죽었는지 먼저 확인 (이영복 님 사례의 기준선)
    stv, jv = verify(OLD_DEAD)
    # 실측: 401 decision=deny, reason 은 bad_format(서명부 없는 옛 형식) — 어느 쪽이든 이 계정에서 쓸 수 없는 키다.
    check(stv == 401 and jv.get("decision") == "deny",
          "제보된 옛 키(dt_MXQUJJ…92C3BE)는 지금도 서버에서 거부된다 (reason=%s)" % jv.get("reason"),
          (stv, jv.get('reason')))

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            # ── A·B·C : 390 (모바일) ─────────────────────────────
            for w, h, tag in [(390, 844, 'm'), (1440, 900, 'd')]:
                ctx = browser.new_context(viewport={"width": w, "height": h}, locale="ko-KR",
                                          permissions=["clipboard-read", "clipboard-write"])
                page = ctx.new_page()
                errs = []
                page.on("console", lambda m: errs.append("CONSOLE " + m.text)
                        if (m.type == "error" and "Failed to load resource" not in m.text) else None)
                page.on("pageerror", lambda e: errs.append("PAGEERROR " + str(e)))
                login(page)
                got = wait_for(lambda: stored(page) is not None, 25)
                first = stored(page)
                check(got, f"[{w}] 로그인하면 연결 키가 자동 발급된다", first)
                if not got:
                    ctx.close()
                    continue
                tok1 = first["token"]
                stv, jv = verify(tok1)
                check(stv == 200 and jv.get("decision") == "allow",
                      f"[{w}] 방금 발급된 키가 서버에서 allow", (stv, jv.get("reason")))

                open_sheet(page)
                page.click('#aiaAdv summary')
                page.wait_for_timeout(300)
                meta = page.inner_text('#aiaTokenMeta')
                check(tok1[-6:] in meta, f"[{w}] 고급에 키 끝 6자리가 보인다", meta)
                wait_for(lambda: (page.inner_text('#aiaTokenState') if page.query_selector('#aiaTokenState') else '') != '', 10)
                state = page.inner_text('#aiaTokenState') if page.query_selector('#aiaTokenState') else ''
                check('사용할 수 있는 키' in state, f"[{w}] 서버 확인 = 사용 가능", state)
                line1 = page.input_value('#aiaLine')
                check(tok1 in line1, f"[{w}] 연결 한 줄에 실제 키", line1[:70])

                # B. 폐기
                page.click('[data-sc-token-revoke]')
                page.wait_for_timeout(400)
                check(stored(page) is None, f"[{w}] 폐기하면 이 브라우저에서 키가 즉시 사라진다", stored(page))
                note_ok = wait_for(lambda: '서버 폐기까지 확인' in page.inner_text('#aiaToken'), 15)
                check(note_ok, f"[{w}] 서버 폐기까지 확인했다고 알린다",
                      page.inner_text('#aiaToken')[:160])
                stv, jv = verify(tok1)
                check(stv == 401 and jv.get("reason") == "revoked",
                      f"[{w}] 폐기한 키는 서버에서 거부된다(revoked)", (stv, jv.get("reason")))
                page.screenshot(path=os.path.join(SHOT, 'revoked-%d.png' % w))

                # C. 다시 발급
                page.click('[data-sc-token-issue]')
                rep = wait_for(lambda: (stored(page) or {}).get("token") not in (None, tok1), 25)
                tok2 = (stored(page) or {}).get("token")
                check(rep, f"[{w}] 「발급」으로 키가 새 값으로 교체된다", tok2)
                line2 = page.input_value('#aiaLine') if page.query_selector('#aiaLine') else ''
                check(bool(tok2) and tok2 != tok1 and tok2 in line2 and tok1 not in line2,
                      f"[{w}] 화면의 연결 한 줄도 새 키로 바뀐다", (line2 or '')[:70])
                stv, jv = verify(tok2)
                check(stv == 200 and jv.get("decision") == "allow",
                      f"[{w}] 새 키가 서버에서 allow", (stv, jv.get("reason")))
                page.screenshot(path=os.path.join(SHOT, 'reissued-%d.png' % w))
                ov = page.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
                check(ov <= 0, f"[{w}] 가로 넘침 0px", ov)
                check(not errs, f"[{w}] 콘솔/페이지 에러 0", errs[:3])
                ctx.close()

            # ── D. 이영복 님 사례 : 서버에 없는 옛 키를 쥐고 새로고침 ────────
            ctx = browser.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR",
                                      permissions=["clipboard-read", "clipboard-write"])
            page = ctx.new_page()
            errs = []
            page.on("console", lambda m: errs.append("CONSOLE " + m.text)
                    if (m.type == "error" and "Failed to load resource" not in m.text) else None)
            page.on("pageerror", lambda e: errs.append("PAGEERROR " + str(e)))
            login(page)
            wait_for(lambda: stored(page) is not None, 25)
            # 옛(죽은) 키를 저장소에 심고 새로고침 — 제보 상황과 동일
            page.evaluate("""(t) => localStorage.setItem('showcase.pickle.grant.v1', JSON.stringify(
                {token: t, jti: t, expires_at: '2027-01-16T00:00:00.000Z',
                 scopes: ['kamf:book','kamf:store','showcase:memo','pro:knowledge','b2b:rfq','bpo:submit','sales:draft'],
                 at: 1797468847000}))""", OLD_DEAD)
            page.reload(wait_until="load")
            page.wait_for_selector("#memoForm", timeout=30000)
            replaced = wait_for(lambda: (stored(page) or {}).get("token") not in (None, OLD_DEAD), 30)
            now = stored(page)
            check(replaced, "[D] 죽은 옛 키를 쥐고 새로고침하면 새 키로 자동 교체된다", now)
            check(bool(now) and now["token"] != OLD_DEAD, "[D] 교체된 키는 옛 문자열과 다르다", now)
            open_sheet(page)
            page.click('#aiaAdv summary')
            page.wait_for_timeout(350)
            box = page.inner_text('#aiaToken')
            check('92C3BE' in box, "[D] 「서버에서 사라진 옛 키(끝 92C3BE)」를 지우고 새 키를 발급했다고 보인다", box[:220])
            page.click('#aiaClose')
            page.wait_for_timeout(350)
            open_sheet(page)
            page.click('#aiaOneClick')
            page.wait_for_timeout(1500)
            clip = page.evaluate("() => navigator.clipboard.readText()")
            check(bool(now) and now["token"] in clip, "[D] 원클릭 복사 결과가 새 키다", (clip or '')[:90])
            check(OLD_DEAD not in clip, "[D] 복사한 한 줄에 옛 키가 없다", (clip or '')[:90])
            stv, jv = verify(now["token"])
            check(stv == 200 and jv.get("decision") == "allow", "[D] 복사한 새 키가 서버에서 allow", (stv, jv.get("reason")))
            ov = page.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
            check(ov <= 0, "[D] 가로 넘침 0px", ov)
            check(not errs, "[D] 콘솔/페이지 에러 0", errs[:3])
            page.screenshot(path=os.path.join(SHOT, 'stale-replaced-live-390.png'))
            page.click('#aiaClose')
            page.wait_for_timeout(300)
            page.set_viewport_size({"width": 1440, "height": 900})
            open_sheet(page)
            page.click('#aiaAdv summary')
            page.wait_for_timeout(300)
            page.screenshot(path=os.path.join(SHOT, 'stale-replaced-live-1440.png'))
            ctx.close()
            browser.close()
    finally:
        # 정리 — 이 임시 회원의 키 행과 회원 삭제
        sb("/rest/v1/delegation_grants?member_id=eq." + uid, "DELETE")
        sb("/auth/v1/admin/users/" + uid, "DELETE")
        st, left = sb("/rest/v1/delegation_grants?member_id=eq." + uid + "&select=jti")
        check(left == [], "임시 회원의 위임 키 행 정리 완료", left)

    print('\n'.join('PASS ' + x for x in passes))
    print('\n'.join('FAIL ' + x for x in fails))
    print('\n== %d passed, %d failed ==' % (len(passes), len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
