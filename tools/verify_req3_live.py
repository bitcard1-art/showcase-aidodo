#!/usr/bin/env python3
"""필수 기본정보 3종(생년월일·지역·성별) — 라이브(showcase.aidodo.kr) 검증.

· 게스트: 카드·배지, 안내 숨김, 빈 값 차단
· 회원(임시 계정): 필수 3종 저장 → /v1/showcase/profile 서버 upsert → 재방문 유지 → 중복 없음
· 검증 후 임시 회원·서버 행 삭제

LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu 필요.
"""
import json
import os
import secrets
import sys
import time
import urllib.parse
import urllib.request

from playwright.sync_api import sync_playwright

CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
BASE = "https://showcase.aidodo.kr/"
OUT = "/workspace/work/showcase-aidodo/screenshots/req3-live"
os.makedirs(OUT, exist_ok=True)

SUPABASE = "https://gpuqbakwiktozqaidzck.supabase.co"
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
STAMP = time.strftime("%Y%m%d%H%M%S")
EMAIL = "req3-e2e-%s@sso-qa.net" % STAMP
PASSWORD = os.environ.get("QA_TEMP_PASSWORD") or secrets.token_urlsafe(18)
NAME = "필수3종검증"

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def sb(path, method="GET", body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(SUPABASE + path, data=data, method=method)
    req.add_header("apikey", SERVICE_KEY)
    req.add_header("Authorization", "Bearer " + SERVICE_KEY)
    req.add_header("Content-Type", "application/json")
    req.add_header("Prefer", "return=representation")
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            raw = r.read().decode()
            return r.status, (json.loads(raw) if raw.strip() else None)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:300]


def create_user():
    st, body = sb("/auth/v1/admin/users", "POST", {
        "email": EMAIL, "password": PASSWORD, "email_confirm": True,
        "user_metadata": {"name": NAME},
    })
    if st in (200, 201):
        return body.get("id")
    print("create_user failed", st, body)
    return None


def delete_user(uid):
    if not uid:
        return
    st, _ = sb("/auth/v1/admin/users/" + uid, "DELETE")
    notes.append(("PASS " if st in (200, 204) else "FAIL ") + "정리: 임시 회원 삭제 (%s)" % st)


def delete_rows(uid):
    st, rows = sb("/rest/v1/showcase_profile_items?member_id=eq.%s&select=id,local_id,kind" % uid)
    if st != 200:
        notes.append("FAIL 정리: 행 조회 %s %s" % (st, rows))
        return
    if not rows:
        notes.append("PASS 정리: 남은 기초정보 행 없음")
        return
    st2, _ = sb("/rest/v1/showcase_profile_items?member_id=eq.%s" % uid, "DELETE")
    notes.append(("PASS " if st2 in (200, 204) else "FAIL ") + "정리: 기사정보 행 %d건 삭제 (%s)" % (len(rows), st2))


def ov(page):
    return page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")


def sync_payload(page):
    return page.evaluate("""async () => {
      const r = await fetch('https://api.aidodo.kr/v1/showcase/sync', {credentials: 'include'});
      return r.ok ? await r.json() : {error: r.status};
    }""")


def main():
    uid = create_user()
    notes.append(("PASS " if uid else "FAIL ") + "임시 회원 생성 %s" % EMAIL)
    rows_for_cleanup = []

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)

        # ── A. 게스트
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
        page = ctx.new_page()
        errs = []
        page.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        page.on("requestfailed", lambda r: errs.append("reqfail " + r.url))
        page.goto(BASE + "#profile", wait_until="load")
        page.wait_for_selector("#reqCard", timeout=20000)
        page.wait_for_timeout(1200)
        check("미입력 3" in page.inner_text("#reqBadge"), "라이브 게스트 배지: " + page.inner_text("#reqBadge"))
        check(page.eval_on_selector("#memoGate", "el => el.hidden") is True, "라이브 게스트 — 기록 없으면 일기 안내 숨김")
        check(page.eval_on_selector("#walletGate", "el => el.hidden") is True, "라이브 게스트 — 지갑 안내 숨김")
        page.click("#reqSave")
        page.wait_for_timeout(300)
        check("생년월일" in page.inner_text("#reqErr"), "라이브 빈 값 저장 차단: " + page.inner_text("#reqErr").replace("\n", " "))
        page.screenshot(path=os.path.join(OUT, "01-guest-profile-1440.png"), full_page=False)

        # ── B. 임시 회원 로그인
        target = BASE + "#profile"
        start = "https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(target, safe="")
        page.goto(start, wait_until="load", timeout=45000)
        page.wait_for_selector("#loginEmail", timeout=20000)
        page.fill("#loginEmail", EMAIL)
        page.fill("#loginPassword", PASSWORD)
        page.click("#loginSubmit")
        try:
            page.wait_for_url(lambda u: u.startswith("https://showcase.aidodo.kr"), timeout=40000)
            back = True
        except Exception:
            back = False
        check(back, "로그인 후 showcase 복귀: " + page.url)
        page.wait_for_selector("#reqCard", timeout=20000)
        page.wait_for_timeout(2500)
        member = page.evaluate("""() => new Promise(async (res) => {
          for (let i = 0; i < 40; i++) {
            const r = await fetch('https://api.aidodo.kr/v1/account/session?probe=1', {credentials: 'include'});
            const d = await r.json().catch(() => ({}));
            if (d.authenticated) return res(true);
            await new Promise(s => setTimeout(s, 400));
          }
          return res(false);
        })""")
        check(member, "라이브 SSO 세션 인증")
        page.reload(wait_until="load")
        page.wait_for_selector("#reqCard", timeout=20000)
        page.wait_for_timeout(2500)

        # 로그인 상태 — 필수 3종 안내
        check(page.eval_on_selector("#memoGate", "el => el.hidden") is False, "라이브 회원 — 일기 상단 필수 3종 안내 표시")
        gate = page.inner_text("#memoGate")
        check("생년월일·지역·성별(필수 3종)" in gate and "필수 정보 입력하기" in gate, "라이브 안내 문구: " + gate.replace("\n", " ")[:80])
        page.eval_on_selector("[data-view='wallet'].dnav", "el => el.click()")
        page.wait_for_timeout(500)
        check(page.eval_on_selector("#walletGate", "el => el.hidden") is False, "라이브 회원 — 지갑 상단 필수 3종 안내 표시")
        page.screenshot(path=os.path.join(OUT, "02-member-wallet-gate-1440.png"), full_page=False)
        page.eval_on_selector(".dnav[data-view='profile']", "el => el.click()")
        page.wait_for_timeout(500)
        check("미입력 3" in page.inner_text("#reqBadge"), "라이브 회원 배지(신규): " + page.inner_text("#reqBadge"))

        # ── C. 3종 저장
        page.fill("#reqBirth", "1969-06-13")
        page.fill("#reqRegion", "경기 광명시")
        page.check("input[name='reqGender'][value='male']")
        page.click("#reqSave")
        page.wait_for_timeout(2500)
        check("3/3 완료" in page.inner_text("#reqBadge"), "라이브 저장 후 배지: " + page.inner_text("#reqBadge"))
        state = page.inner_text("#reqState") if not page.eval_on_selector("#reqState", "el => el.hidden") else ""
        check("내 계정에 저장" in state, "라이브 저장 상태 문구: " + state)
        page.screenshot(path=os.path.join(OUT, "03-member-saved-1440.png"), full_page=False)

        data = sync_payload(page)
        prof = (data.get("profile") or {}).get("upserted") or []
        mine = [r for r in prof if r.get("kind") in ("birth", "region", "gender")]
        kinds = sorted([r["kind"] for r in mine])
        rows_for_cleanup = [r.get("localId") for r in mine]
        check(kinds == ["birth", "gender", "region"], "라이브 서버 기초정보 3종 1건씩: " + json.dumps([(r["kind"], r.get("title")) for r in mine], ensure_ascii=False))

        # 중복 저장 시도 → 서버 여전히 3건
        page.click("#reqSave")
        page.wait_for_timeout(2000)
        data2 = sync_payload(page)
        mine2 = [r for r in ((data2.get("profile") or {}).get("upserted") or []) if r.get("kind") in ("birth", "region", "gender")]
        check(len(mine2) == 3, "라이브 재저장 후에도 3건 유지 (%d)" % len(mine2))

        # ── D. 재방문(새 컨텍스트, 같은 쿠키) 유지
        cookies = ctx.cookies("https://api.aidodo.kr")
        ctx2 = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR", device_scale_factor=2)
        ctx2.add_cookies(cookies)
        page2 = ctx2.new_page()
        errs2 = []
        page2.on("console", lambda m: errs2.append(m.type + ": " + m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: errs2.append("pageerror: " + str(e)))
        page2.goto(BASE + "#profile", wait_until="load")
        page2.wait_for_selector("#reqCard", timeout=20000)
        page2.wait_for_timeout(3500)
        check("3/3 완료" in page2.inner_text("#reqBadge"), "라이브 재방문 배지: " + page2.inner_text("#reqBadge"))
        check(page2.input_value("#reqBirth") == "1969-06-13", "라이브 재방문 생년월일: " + page2.input_value("#reqBirth"))
        check(page2.input_value("#reqRegion") == "경기 광명시", "라이브 재방문 지역: " + page2.input_value("#reqRegion"))
        check(page2.eval_on_selector("input[name='reqGender'][value='male']", "el => el.checked") is True, "라이브 재방문 성별 남성")
        check(page2.eval_on_selector("#memoGate", "el => el.hidden") is True, "라이브 재방문 — 3종 완료로 일기 안내 숨김")
        page2.screenshot(path=os.path.join(OUT, "04-member-390-profile.png"), full_page=False)

        for w in (390, 1440):
            page2.set_viewport_size({"width": w, "height": 900})
            page2.wait_for_timeout(200)
            o = ov(page2)
            check(o["doc"] <= o["win"], "라이브 가로 넘침 없음 @%d (%d<=%d)" % (w, o["doc"], o["win"]))
        page2.set_viewport_size({"width": 390, "height": 844})
        page2.eval_on_selector(".tabs .tab[data-view='memo']", "el => el.click()")
        page2.wait_for_timeout(400)
        page2.screenshot(path=os.path.join(OUT, "05-member-390-memo.png"), full_page=False)

        real2 = [e for e in errs2 if "favicon" not in e]
        check(not real2, "라이브 콘솔 에러 0 @390/1440: " + str(real2[:3]))
        real = [e for e in errs if "favicon" not in e]
        check(not real, "라이브 콘솔 에러 0 (게스트/1440): " + str(real[:3]))

        # ── E. 정리
        if rows_for_cleanup:
            for lid in rows_for_cleanup:
                if not lid:
                    continue
                page.evaluate("""async (id) => {
                  await fetch('https://api.aidodo.kr/v1/showcase/profile/' + encodeURIComponent(id), {method: 'DELETE', credentials: 'include'});
                }""", lid)
        ctx.close()
        ctx2.close()
        b.close()

    delete_rows(uid)
    delete_user(uid)

    print("\n".join(notes))
    print("\n".join(fails) if fails else "\nALL PASS (%d checks)" % len(notes))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
