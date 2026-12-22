#!/usr/bin/env python3
"""AI 판단 카드 · PPR — 라이브 회원(임시 계정) 검증.

· 임시 SSO 회원 생성 → 로그인 → 메모 → AI 카드(Gemini) → 답변 → PPR 확정
· 서버(showcase_entries)에 meta.ppr 행이 남는지 · 다른 기기(로컬 캐시 삭제)에서 복원되는지
· 검증 후 임시 회원·행 삭제

LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu \
SUPABASE_SERVICE_ROLE_KEY=... python3 tools/verify_judge_member_live.py
"""
import json
import os
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request

from playwright.sync_api import sync_playwright

CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
BASE = "https://showcase.aidodo.kr/"
OUT = "/workspace/work/showcase-aidodo/screenshots/judge-live"
os.makedirs(OUT, exist_ok=True)

SUPABASE = "https://gpuqbakwiktozqaidzck.supabase.co"
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
STAMP = time.strftime("%Y%m%d%H%M%S")
EMAIL = "judge-e2e-%s@sso-qa.net" % STAMP
PASSWORD = os.environ.get("QA_TEMP_PASSWORD") or secrets.token_urlsafe(18)
NAME = "판단카드검증"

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
        "email": EMAIL, "password": PASSWORD, "email_confirm": True, "user_metadata": {"name": NAME},
    })
    return body.get("id") if st in (200, 201) else None


def login(page):
    target = BASE + "#memo"
    page.goto("https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(target, safe=""), wait_until="load", timeout=45000)
    page.wait_for_selector("#loginEmail", timeout=20000)
    page.fill("#loginEmail", EMAIL)
    page.fill("#loginPassword", PASSWORD)
    page.click("#loginSubmit")
    page.wait_for_url(lambda u: u.startswith("https://showcase.aidodo.kr"), timeout=45000)
    page.wait_for_selector("#memoForm", timeout=20000)
    page.wait_for_timeout(2500)
    return page


uid = create_user()
notes.append(("PASS " if uid else "FAIL ") + "임시 회원 생성 %s" % EMAIL)
if not uid:
    print("\n".join(notes))
    raise SystemExit(1)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))

    login(page)
    member = page.evaluate("""async () => {
      const r = await fetch('https://api.aidodo.kr/v1/account/session?probe=1', {credentials: 'include'});
      const d = await r.json().catch(() => ({}));
      return Boolean(d.authenticated);
    }""")
    check(member, "통합 로그인 세션 유효")

    page.click("button.ex[data-ex='2']")
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=20000)
    page.wait_for_timeout(2500)
    check("AI" in page.inner_text(".jsrc"), "회원 카드는 AI 분석 칩 (%s)" % page.inner_text(".jsrc"))
    cells = page.eval_on_selector_all(".jcell", "els => els.map(e => e.innerText.replace(/\\n/g,' '))")
    check(len(cells) == 6 and all(c.strip() for c in cells), "회원 6칸 카드")
    print("MEMBER CELLS:", json.dumps(cells, ensure_ascii=False, indent=1)[:800])

    page.fill("#jawInput", "매출보다 예약한 손님과의 약속이 먼저라고 판단했다")
    page.click("#jawGo")
    page.wait_for_timeout(1500)
    check(page.inner_text("#jaw .jp-state") == "내 계정에 동기화", "PPR 확정 → 계정 동기화 표시")
    rule = page.inner_text("#jaw .jp-rule")
    check("기준:" in rule, "PPR 규칙 문장")
    page.screenshot(path=os.path.join(OUT, "m-ppr-1440.png"))

    # 서버 행 확인
    time.sleep(2)
    st, rows = sb("/rest/v1/showcase_entries?member_id=eq.%s&select=local_id,kind,text,meta,deleted_at" % uid)
    ppr_rows = [r for r in (rows or []) if isinstance(r.get("meta"), dict) and (r["meta"].get("ppr") or {}).get("rule")]
    check(st == 200 and len(ppr_rows) == 1, "서버 showcase_entries 에 meta.ppr 행 1건 (%s)" % st)
    if ppr_rows:
        row = ppr_rows[0]
        check(row["local_id"].startswith("ppr-"), "local_id = %s" % row["local_id"])
        check(row["kind"] == "memo", "kind = memo")
        check(row["meta"]["ppr"]["answer"].startswith("매출보다"), "meta.ppr.answer 저장")

    # 다른 기기 흉내: 로컬 캐시만 지우고 다시 접속 → 서버에서 PPR 복원
    page.evaluate("""() => { try { ['showcase.memos.v1','showcase.ppr.v1','showcase.profile.v1','showcase.sync.v1','showcase.tomb.v1'].forEach(k => localStorage.removeItem(k)); } catch (e) {} }""")
    page.goto(BASE + "#memo", wait_until="load")
    page.wait_for_timeout(4000)
    page.evaluate("""async () => { await fetch('https://api.aidodo.kr/v1/showcase/sync', {credentials:'include'}); }""")
    page.reload(wait_until="load")
    page.wait_for_timeout(3500)
    restored = page.eval_on_selector_all("#pprList li", "els => els.map(e => e.innerText)")
    check(len(restored) == 1, "로컬 캐시 삭제 후 서버에서 PPR 복원 (%d건)" % len(restored))
    if restored:
        check("매출보다" in restored[0], "복원된 규칙에 답 포함")
    page.screenshot(path=os.path.join(OUT, "m-restored-1440.png"))

    # 정리: PPR 행 삭제 + 임시 회원 삭제
    sb("/rest/v1/showcase_entries?member_id=eq.%s" % uid, "DELETE")
    st2, _ = sb("/auth/v1/admin/users/" + uid, "DELETE")
    notes.append(("PASS " if st2 in (200, 204) else "FAIL ") + "정리: 임시 회원·행 삭제 (%s)" % st2)

    check(len(errs) == 0, "회원 흐름 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()
    b.close()

print("\n".join(notes))
print("\n".join(fails))
print("\n%d checks · %d failed" % (len(notes) + len(fails), len(fails)))
