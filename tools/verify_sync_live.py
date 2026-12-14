#!/usr/bin/env python3
"""쇼케이스 즉시 반영 · 자동 동기화 · 음성 전사 — 라이브(https://showcase.aidodo.kr) 검증.

사용:
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_sync_live.py

확인 항목
  A. 배포 자산 — index 가 ?v=20261214sync 를 가리키고, app.js 에 자동 동기화·전사 코드가 있다, sw 캐시 이름
  B. 미로그인(실서버) — 저장 즉시 목록·6칸 카드, 콘솔 에러 0, 가로 넘침 0
  C. 같은 브라우저 두 탭 — 한쪽 저장이 다른 탭에 새로고침 없이 즉시 반영
  D. 회원(세션·sync 모의) — 창 복귀 동기화로 다른 기기 기록 반영, 저장 직후 POST
  E. 판단 6칸 — AI 늦은 응답에도 #jawInput 포커스·커서·입력 유지
  F. 음성 — SR 없는 환경에서 녹음 → 실서버 POST /v1/showcase/transcribe 응답 확인
  G. 390 가로 넘침 0
"""
import json
import os
import time

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "https://showcase.aidodo.kr/")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT = "/workspace/work/showcase-aidodo/screenshots/sync-2026-12-14"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


MEMBER = {"ok": True, "authenticated": True, "user": {"id": "qa-live-member", "email": "qa@example.test"}}
EMPTY_SYNC = {"ok": True, "entries": {"upserted": [], "deleted": []},
              "profile": {"upserted": [], "deleted": []}, "hasMore": False}
REMOTE = {"ok": True, "entries": {"upserted": [
    {"localId": "srv-live-1", "kind": "memo", "day": "2026-12-14", "ts": "2026-12-14T02:00:00.000Z",
     "text": "라이브 · 다른 기기에서 쓴 기록", "photoFileId": None, "source": "showcase", "meta": {},
     "updatedAt": "2026-12-14T02:00:00.000Z", "createdAt": "2026-12-14T02:00:00.000Z"}], "deleted": []},
    "profile": {"upserted": [], "deleted": []}, "hasMore": False}
AI_CARD = {"ok": True, "source": "gemini", "analysis": {
    "situation": "AI-상황: 라이브 확인", "core_problem": "AI-문제: 배분",
    "chosen_action": "AI-행동: 예약 몫 먼저", "decision_rule": "AI-기준: 약속이 먼저",
    "outcome": "AI-결과: 매출은 줄고 후기는 좋음", "competencies": ["고객 응대"],
    "ppr_candidate": {"trigger": "예약 6명", "action": "예약 몫 확보"},
    "question": "AI-질문: 왜 예약을 먼저 두었나요?"}}

KILL_SR = """
try { Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true }); } catch (e) {}
try { Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true }); } catch (e) {}
"""

src = ""


def add_src(s):
    global src
    src += s


def overflow(page):
    return page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")


def member_routes(page, sync_seq):
    """세션·동기화 응답만 모의한다(실서버는 회원 쿠키가 없으므로)."""
    state = {"n": 0, "seen": []}

    def handler(route, request):
        state["seen"].append(request)
        url = request.url
        if "/v1/account/session" in url:
            route.fulfill(status=200, content_type="application/json", body=json.dumps(MEMBER))
        elif "/v1/showcase/sync" in url:
            n = state["n"]
            state["n"] += 1
            body = sync_seq[min(n, len(sync_seq) - 1)]
            route.fulfill(status=200, content_type="application/json", body=json.dumps(body))
        elif "/v1/showcase/analyze" in url:
            time.sleep(1.4)
            route.fulfill(status=200, content_type="application/json", body=json.dumps(AI_CARD))
        elif "/v1/showcase/entries" in url:
            route.fulfill(status=201, content_type="application/json",
                          body=json.dumps({"ok": True, "count": 1, "entries": []}))
        elif "/v1/showcase/profile" in url:
            route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "items": []}))
        elif "/v1/wallet" in url:
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps({"ok": True, "wallet": {"balance": 0, "log": []}}))
        else:
            route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True}))

    page.route("**/v1/**", handler)
    return state


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    # ── A · 배포 자산 ─────────────────────────────────────────
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text)
            if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.goto(BASE, wait_until="load")
    page.wait_for_timeout(1200)
    html = page.content()
    check("app.js?v=20261214sync" in html, "A · index 가 app.js?v=20261214sync 를 가리킴")
    check("i18n.js?v=20261214sync" in html, "A · index 가 i18n.js?v=20261214sync 를 가리킴")
    js = page.evaluate("""async () => {
        const r = await fetch('/assets/app.js?v=20261214sync', { cache: 'no-store' });
        const t = await r.text();
        return { status: r.status, len: t.length, light: t.indexOf('lightSync') >= 0,
                 storage: t.indexOf("addEventListener('storage'") >= 0,
                 transcribe: t.indexOf('/v1/showcase/transcribe') >= 0,
                 session: t.indexOf('sessionKnown') >= 0 };
      }""")
    check(js["status"] == 200 and js["light"], "A · 배포된 app.js 200 · 자동 동기화 코드 포함")
    check(js["storage"] and js["session"], "A · storage 이벤트·세션 확인 코드 포함")
    check(js["transcribe"], "A · 음성 전사(/v1/showcase/transcribe) 코드 포함")
    sw = page.evaluate("""async () => { const r = await fetch('/sw.js', {cache:'no-store'}); const t = await r.text();
        return { status: r.status, cache: (t.match(/showcase-shell-[0-9a-z-]+/) || [''])[0] }; }""")
    check(sw["status"] == 200 and sw["cache"] == "showcase-shell-v2026-12-14sync",
          "A · sw.js 캐시 %s" % sw["cache"])

    # ── B · 미로그인 — 저장 즉시 반영 ──────────────────────────
    dt = page.evaluate("""() => new Promise(res => {
        const el = document.querySelector('#memoText');
        el.value = '라이브 확인 · 오후 3시에 원두가 2잔 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 뗐다.';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        const t0 = performance.now();
        document.querySelector('#goBtn').click();
        const tick = () => {
          if (document.querySelectorAll('#memoList li').length >= 1) res(Math.round(performance.now() - t0));
          else requestAnimationFrame(tick);
        };
        tick();
      })""")
    check(dt < 400, "B · 라이브 저장 → 목록 표시 %dms (지연 없음)" % dt)
    check(page.locator("#result .jcell").count() >= 6, "B · 저장 직후 6칸 판단 카드")
    check(page.locator("#result .rthinking").count() == 0, "B · 대기 애니메이션 없음")
    check(overflow(page) == 0, "B · 1440 가로 넘침 0 (%d)" % overflow(page))
    check(not [e for e in errs if 'api.aidodo.kr' not in e], "B · 콘솔 에러 0 %s" % ([e for e in errs if 'api.aidodo.kr' not in e][:3],))
    page.screenshot(path=os.path.join(OUT, "live-immediate-1440.png"))
    check(page.locator("#result .jcell").count() >= 6, "B · 카드 유지")
    ctx.close()

    # ── C · 두 탭 — storage 즉시 반영 ─────────────────────────
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
    a = ctx.new_page()
    a.goto(BASE, wait_until="load")
    a.wait_for_timeout(1000)
    bb = ctx.new_page()
    bb.goto(BASE, wait_until="load")
    bb.wait_for_timeout(1000)
    a.evaluate("""() => { const el = document.querySelector('#memoText');
        el.value = '라이브 두 탭 확인 · 다른 탭에서 쓴 한 줄';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#goBtn').click(); }""")
    got = False
    for _ in range(30):
        if bb.locator("#memoList li").count() >= 1:
            got = True
            break
        bb.wait_for_timeout(100)
    check(got, "C · 다른 탭 저장이 새로고침 없이 반영 (390)")
    check(overflow(bb) == 0, "C · 390 가로 넘침 0 (%d)" % overflow(bb))
    bb.screenshot(path=os.path.join(OUT, "live-two-tabs-390.png"))
    ctx.close()

    # ── D · 회원(모의) — 창 복귀 동기화·저장 즉시 전송 ────────────
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text)
            if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    st = member_routes(page, [EMPTY_SYNC, REMOTE])
    page.goto(BASE, wait_until="load")
    page.wait_for_selector("#syncChip[data-state='member']", timeout=8000)
    page.wait_for_timeout(1000)
    page.evaluate("""() => new Promise(res => { const el = document.querySelector('#memoText');
        el.value = '라이브 회원 확인 · 저장하면 바로 계정으로';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#goBtn').click();
        const tick = () => { if (document.querySelectorAll('#memoList li').length >= 1) res(1); else requestAnimationFrame(tick); };
        tick(); })""")
    posted = False
    for _ in range(40):
        if any(r.method == "POST" and "/v1/showcase/entries" in r.url for r in st["seen"]):
            posted = True
            break
        page.wait_for_timeout(100)
    check(posted, "D · 저장 직후 POST /v1/showcase/entries")
    page.evaluate("() => window.dispatchEvent(new Event('focus'))")
    got = False
    for _ in range(40):
        if "라이브 · 다른 기기에서 쓴 기록" in page.inner_text("#memoList"):
            got = True
            break
        page.wait_for_timeout(100)
    check(got, "D · 창 복귀(focus) 후 다른 기기 기록 반영")
    page.screenshot(path=os.path.join(OUT, "live-focus-sync-1440.png"))

    # ── E · 판단 6칸 — AI 늦은 응답에도 입력창 유지 ─────────────
    page.evaluate("""() => new Promise(res => { const el = document.querySelector('#memoText');
        el.value = '오후 3시에 원두가 2잔 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 뗐다.';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#goBtn').click(); res(1); })""")
    page.wait_for_selector("#jawInput", timeout=3000)
    page.click("#jawInput")
    page.type("#jawInput", "약속이 먼저라고 봤다", delay=15)
    page.evaluate("() => document.querySelector('#jawInput').setSelectionRange(3, 3)")
    caret = page.evaluate("() => document.querySelector('#jawInput').selectionStart")
    page.wait_for_selector("#result .jsrc[data-src='ai']", timeout=10000)
    page.wait_for_timeout(150)
    focused = page.evaluate("() => document.activeElement && document.activeElement.id")
    val = page.evaluate("() => document.querySelector('#jawInput') && document.querySelector('#jawInput').value")
    caret2 = page.evaluate("() => document.querySelector('#jawInput') && document.querySelector('#jawInput').selectionStart")
    check(focused == "jawInput", "E · AI 갱신 뒤 #jawInput 포커스 유지 (%s)" % focused)
    check(val == "약속이 먼저라고 봤다", "E · 입력값 유지 %r" % (val,))
    check(caret2 == caret, "E · 커서 유지 (%s→%s)" % (caret, caret2))
    check("AI-상황" in page.inner_text("#result"), "E · 카드가 AI 문장으로 갱신")
    page.screenshot(path=os.path.join(OUT, "live-ai-render-1440.png"))
    ctx.close()

    # ── F · 음성 — SR 없이 녹음 → 실서버 전사 ──────────────────
    b2 = p.chromium.launch(executable_path=CHROME, args=[
        "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
    ctx = b2.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR",
                         permissions=["microphone"])
    page = ctx.new_page()
    page.add_init_script(KILL_SR)
    tr = {"status": None, "url": "", "body": None, "err": ""}

    def watch(route, request):
        if "/v1/showcase/transcribe" in request.url:
            route.continue_()
        else:
            route.continue_()

    def on_response(resp):
        if "/v1/showcase/transcribe" in resp.url:
            tr["status"] = resp.status
            tr["url"] = resp.url
            try:
                tr["body"] = resp.text()[:300]
            except Exception as e:
                tr["err"] = str(e)

    page.on("response", on_response)
    page.goto(BASE, wait_until="load")
    page.wait_for_timeout(900)
    check(not page.evaluate("() => !!(window.SpeechRecognition || window.webkitSpeechRecognition)"),
          "F · SpeechRecognition 없는 환경 재현")
    page.click("#voiceBtn")
    page.wait_for_timeout(400)
    check(page.evaluate("() => document.querySelector('#voiceBtn').classList.contains('is-rec')"),
          "F · 녹음 시작 표시(is-rec)")
    page.wait_for_timeout(1200)
    page.click("#voiceBtn")
    for _ in range(80):
        if tr["status"] is not None:
            break
        page.wait_for_timeout(100)
    page.wait_for_timeout(600)
    check(tr["url"].startswith("https://api.aidodo.kr/v1/showcase/transcribe"), "F · 실서버 전사 요청 %s" % tr["url"])
    check(tr["status"] == 200, "F · 전사 응답 %s %s" % (tr["status"], (tr["body"] or "")[:80]))
    toast = page.inner_text("#toast")
    memo = page.evaluate("() => document.querySelector('#memoText').value")
    check(bool(toast) or bool(memo), "F · 결과 안내(토스트 또는 메모 반영) %r" % (toast or memo,))
    check(not page.evaluate("() => document.querySelector('#voiceBtn').classList.contains('is-rec')"), "F · 정지 후 is-rec 해제")
    page.screenshot(path=os.path.join(OUT, "live-voice-1440.png"))
    ctx.close()
    b2.close()

    # ── G · 390 넘침 ─────────────────────────────────────────
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
    page = ctx.new_page()
    page.goto(BASE, wait_until="load")
    page.wait_for_timeout(1200)
    check(overflow(page) == 0, "G · 390 가로 넘침 0 (%d)" % overflow(page))
    ctx.close()

    b.close()

for line in notes:
    print(line)
for line in fails:
    print(line)
print("\n%d/%d 통과" % (len(notes), len(notes) + len(fails)))
if fails:
    raise SystemExit(1)
