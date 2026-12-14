#!/usr/bin/env python3
"""쇼케이스 즉시 반영 · 자동 동기화 · 음성 전사 — 로컬(정적 서버) 검증.

사용:
  cd work/showcase-aidodo
  (python3 -m http.server 8811 --bind 127.0.0.1 &)
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_sync_local.py

검증 항목
  A. 작성 즉시 반영 — 저장 누른 뒤 지연 없이 #memoList·#result 6칸 카드(대기 애니메이션 없음)
  B. 계정 반영 — 회원이면 저장 직후 POST /v1/showcase/entries, 세션 확인 전에 쓰면 확인 직후 올라감
  C. 자동 동기화 — 다른 탭 저장(storage) 즉시, 창 복귀(focus) 3초 쿨다운, 화면이 보이는 동안 15초 주기 pull
  D. 판단 6칸 — AI 응답이 늦게 와도 #jawInput 포커스·커서·입력값 유지, 카드·출처만 갱신
  E. PPR — 답 저장 즉시 목록·카드 반영 + meta.ppr 전송, 다른 기기 규칙은 pull 로 즉시 반영
  F. 음성 — SpeechRecognition 이 없으면 녹음(MediaRecorder) → POST /v1/showcase/transcribe → 메모창에 반영,
     마이크가 아예 없으면 안내 토스트
  G. 390·1440 가로 넘침 0, 콘솔 에러 0
"""
import json
import os
import time

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT = "/workspace/work/showcase-aidodo/screenshots/sync-2026-12-14"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


MEMBER = {"ok": True, "authenticated": True, "user": {"id": "qa-sync-member", "email": "qa@example.test"}}
GUEST = {"ok": False, "authenticated": False}
AI_CARD = {
    "ok": True,
    "source": "gemini",
    "analysis": {
        "situation": "AI-상황: 오후 3시, 원두 2잔과 단체 예약 6명",
        "core_problem": "AI-문제: 예약과 대기 손님 사이의 배분",
        "chosen_action": "AI-행동: 예약 몫을 먼저 떼어 두고 할인을 제안",
        "decision_rule": "AI-기준: 약속을 지키는 것이 먼저",
        "outcome": "AI-결과: 매출은 줄고 후기는 좋아짐",
        "competencies": ["고객 응대", "자원 배분"],
        "ppr_candidate": {"trigger": "예약 6명·원두 2잔", "action": "예약 몫 먼저 확보"},
        "question": "AI-질문: 매출이 줄어도 예약을 먼저 둔 이유는 무엇인가요?",
    },
}


KILL_SR = """
try { Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true }); } catch (e) {}
try { Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true }); } catch (e) {}
"""
KILL_MEDIA = """
try { Object.defineProperty(window, 'MediaRecorder', { value: undefined, configurable: true }); } catch (e) {}
try { Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }); } catch (e) {}
"""


class Mock:
    """한 페이지의 API 응답을 정한다. sync 는 호출 횟수에 따라 다른 응답을 줄 수 있다."""

    def __init__(self, member=True, session_delay=0.0, sync_seq=None, analyze=None, analyze_delay=0.0,
                 transcribe=None, transcribe_delay=0.0):
        self.member = member
        self.session_delay = session_delay
        self.sync_seq = list(sync_seq or [])
        self.sync_n = 0
        self.analyze = analyze
        self.analyze_delay = analyze_delay
        self.transcribe = transcribe
        self.transcribe_delay = transcribe_delay
        self.seen = []
        self.errs = []

    def empty_sync(self):
        return {"ok": True, "entries": {"upserted": [], "deleted": []},
                "profile": {"upserted": [], "deleted": []}, "hasMore": False}

    def handler(self, route, request):
        url = request.url
        self.seen.append(request)
        if "cloud.aidodo.kr" in url:
            # 공통 로그인 위젯은 이 테스트에서 끈다(세션 확인은 앱이 직접 한다)
            route.fulfill(status=200, content_type="application/javascript", body="/* widget off */")
            return
        if "/v1/account/session" in url:
            if self.session_delay:
                time.sleep(self.session_delay)
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps(MEMBER if self.member else GUEST))
        elif "/v1/showcase/sync" in url:
            n = self.sync_n
            self.sync_n += 1
            body = self.sync_seq[min(n, len(self.sync_seq) - 1)] if self.sync_seq else self.empty_sync()
            route.fulfill(status=200, content_type="application/json", body=json.dumps(body))
        elif "/v1/showcase/analyze" in url:
            if self.analyze_delay:
                time.sleep(self.analyze_delay)
            if self.analyze is None:
                route.fulfill(status=404, content_type="application/json", body=json.dumps({"ok": False}))
            else:
                route.fulfill(status=200, content_type="application/json", body=json.dumps(self.analyze))
        elif "/v1/showcase/transcribe" in url:
            if self.transcribe_delay:
                time.sleep(self.transcribe_delay)
            if self.transcribe is None:
                route.fulfill(status=500, content_type="application/json", body=json.dumps({"ok": False}))
            else:
                route.fulfill(status=200, content_type="application/json", body=json.dumps(self.transcribe))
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

    def open(self, ctx):
        page = ctx.new_page()
        page.on("console", lambda m: self.errs.append(m.type + ": " + m.text)
                if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
        page.on("pageerror", lambda e: self.errs.append("pageerror: " + str(e)))
        page.route("**/v1/**", self.handler)
        page.route("**/assets/account-widget.js*", self.handler)
        page.goto(BASE, wait_until="load")
        return page

    def posts(self, kind):
        out = []
        for r in self.seen:
            if r.method == "POST" and kind in r.url:
                try:
                    out.append(json.loads(r.post_data or "{}"))
                except Exception:
                    out.append({})
        return out


def new_ctx(b, w=1440):
    return b.new_context(viewport={"width": w, "height": 900}, locale="ko-KR",
                         permissions=[])


def wait_count(page, n, timeout=3000):
    try:
        page.wait_for_function("(n) => document.querySelectorAll('#memoList li').length >= n", arg=n, timeout=timeout)
        return True
    except Exception:
        return False


def open_fold(page):
    """판단 6단계는 기본 접힘 — 입력창을 쓰려면 먼저 펼친다."""
    if page.locator("[data-jfold]").count() and page.get_attribute("[data-jfold]", "aria-expanded") != "true":
        page.click("[data-jfold]")
        page.wait_for_timeout(250)


def overflow(page):
    return page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")


def entry(local_id, text, ts="2026-12-14T02:00:00.000Z"):
    return {"localId": local_id, "kind": "memo", "day": "2026-12-14", "ts": ts, "text": text,
            "photoFileId": None, "source": "showcase", "meta": {},
            "updatedAt": ts, "createdAt": ts}


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    # ── A · 작성 즉시 반영(미로그인) ─────────────────────────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=False)
    page = m.open(ctx)
    page.wait_for_timeout(900)
    page.fill("#memoText", "오후 3시에 원두가 2잔 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 뗐다.")
    dt = page.evaluate("""() => new Promise(res => {
        const t0 = performance.now();
        document.querySelector('#goBtn').click();
        const tick = () => {
          if (document.querySelectorAll('#memoList li').length >= 1) res(Math.round(performance.now() - t0));
          else requestAnimationFrame(tick);
        };
        tick();
      })""")
    check(dt < 400, "A · 저장 → 목록 표시 %dms (640ms 지연 없음)" % dt)
    check(page.locator("#result .rthinking").count() == 0, "A · 대기 애니메이션(.rthinking) 없음")
    check(page.locator("#result .jcell").count() >= 6, "A · 저장 직후 6칸 카드 표시 (%d칸)" % page.locator("#result .jcell").count())
    check(page.eval_on_selector(".jgrid", "e => e.textContent").find("01") >= 0, "A · 카드 첫 칸(01) 즉시 표시(접힌 6칸에 이미 채워짐)")
    check("1" in page.inner_text("#mineCount"), "A · 건수 1 반영 (%r)" % page.inner_text("#mineCount"))
    check(m.posts("/v1/showcase/entries") == [], "A · 미로그인은 서버로 보내지 않음")
    check(overflow(page) == 0, "A · 1440 가로 넘침 0 (%d)" % overflow(page))
    check(not m.errs, "A · 콘솔 에러 0 %s" % (m.errs[:3],))
    ctx.close()

    # ── B · 회원 — 저장 직후 서버 전송 ───────────────────────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=True)
    page = m.open(ctx)
    page.wait_for_selector("#syncChip[data-state='member']", timeout=5000)
    page.fill("#memoText", "오늘 아침에 약 먹고 나서 왼쪽 엉덩이가 좀 덜 아팠다.")
    dt = page.evaluate("""() => new Promise(res => {
        const t0 = performance.now();
        document.querySelector('#goBtn').click();
        const tick = () => {
          if (document.querySelectorAll('#memoList li').length >= 1) res(Math.round(performance.now() - t0));
          else requestAnimationFrame(tick);
        };
        tick();
      })""")
    check(dt < 400, "B · 회원 저장 → 목록 표시 %dms" % dt)
    got = False
    for _ in range(40):
        if m.posts("/v1/showcase/entries"):
            got = True
            break
        page.wait_for_timeout(100)
    posts = m.posts("/v1/showcase/entries")
    check(got, "B · 저장 직후 POST /v1/showcase/entries (%d건)" % len(posts))
    check(bool(posts) and "왼쪽 엉덩이" in json.dumps(posts[0], ensure_ascii=False), "B · 전송 본문에 쓴 문장 포함")
    ctx.close()

    # ── B2 · 세션 확인 전에 쓴 기록 — 확인 직후 올라감 ─────────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=True, session_delay=1.6)
    page = m.open(ctx)
    page.fill("#memoText", "회의가 길어져서 아이 학원 픽업을 아내에게 부탁했다.")
    page.click("#goBtn")
    ok = wait_count(page, 1, 800)
    check(ok, "B2 · 세션 확인 전에도 목록에 즉시 표시")
    check(m.posts("/v1/showcase/entries") == [], "B2 · 확인 전에는 아직 전송하지 않음")
    got = False
    for _ in range(45):
        if m.posts("/v1/showcase/entries"):
            got = True
            break
        page.wait_for_timeout(100)
    check(got, "B2 · 로그인 확인 직후 큐에서 올라감")
    q = page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.sync.v1')||'{}').queue || [] } catch(e) { return ['err'] } }")
    check(q == [], "B2 · 큐 비움 %s" % (q,))
    ctx.close()

    # ── B3 · 진짜 게스트 — 세션 확인 전에 쓴 것은 이 기기에만 ────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=False, session_delay=1.2)
    page = m.open(ctx)
    page.fill("#memoText", "게스트로 쓴 한 줄")
    page.click("#goBtn")
    wait_count(page, 1, 800)
    page.wait_for_timeout(2600)
    q = page.evaluate("() => { try { return JSON.parse(localStorage.getItem('showcase.sync.v1')||'{}').queue || [] } catch(e) { return ['err'] } }")
    check(q == [], "B3 · 게스트로 확인되면 큐에서 빠짐(로컬에만) %s" % (q,))
    check(wait_count(page, 1, 800), "B3 · 기록은 이 브라우저에 남아 있음")
    ctx.close()

    # ── C1 · 같은 브라우저 다른 탭 저장 → storage 즉시 반영 ────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=False)
    a = m.open(ctx)
    bpage = ctx.new_page()
    bpage.goto(BASE, wait_until="load")
    a.wait_for_timeout(800)
    bpage.wait_for_timeout(800)
    a.fill("#memoText", "다른 탭에서 쓴 메모")
    a.click("#goBtn")
    ok = wait_count(bpage, 1, 1500)
    check(ok, "C1 · 다른 탭에 새로고침 없이 반영(storage)")
    ctx.close()

    # ── C2 · 창 복귀(focus) — 3초 쿨다운 가벼운 동기화 ─────────────
    ctx = new_ctx(b, 1440)
    remote = [entry("srv-1", "폰 앱에서 쓴 기록 · 창을 다시 열면 보여야 한다")]
    m = Mock(member=True, sync_seq=[m.empty_sync(),
                                    {"ok": True, "entries": {"upserted": remote, "deleted": []},
                                     "profile": {"upserted": [], "deleted": []}, "hasMore": False}])
    page = m.open(ctx)
    page.wait_for_selector("#syncChip[data-state='member']", timeout=5000)
    page.wait_for_timeout(1200)
    before = page.locator("#memoList li").count()
    t0 = time.time()
    page.evaluate("() => window.dispatchEvent(new Event('focus'))")
    ok = wait_count(page, before + 1, 4000)
    dt = int((time.time() - t0) * 1000)
    check(ok, "C2 · 창 복귀(focus) 후 다른 기기 기록 반영 %dms" % dt)
    check("폰 앱에서 쓴 기록" in page.inner_text("#memoList"), "C2 · 반영된 문장 확인")
    n_sync = len([r for r in m.seen if "/v1/showcase/sync" in r.url])
    page.evaluate("() => window.dispatchEvent(new Event('focus'))")
    page.wait_for_timeout(600)
    n_sync2 = len([r for r in m.seen if "/v1/showcase/sync" in r.url])
    check(n_sync2 == n_sync, "C2 · 3초 쿨다운 — 연속 focus 는 요청을 더 내지 않음 (%d→%d)" % (n_sync, n_sync2))
    ctx.close()

    # ── C3 · 화면이 보이는 동안 15초 주기 pull ────────────────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=True)
    m.sync_seq = [m.empty_sync(), {"ok": True, "entries": {"upserted": [entry("srv-2", "15초 주기로 자동 반영된 기록")], "deleted": []},
                                   "profile": {"upserted": [], "deleted": []}, "hasMore": False}]
    page = m.open(ctx)
    page.wait_for_selector("#syncChip[data-state='member']", timeout=5000)
    t0 = time.time()
    ok = wait_count(page, 1, 20000)
    dt = int((time.time() - t0) * 1000)
    check(ok and dt >= 9000, "C3 · 주기 pull 자동 반영 %dms (15초 타이머)" % dt)
    check("15초 주기로" in page.inner_text("#memoList") or not ok, "C3 · 주기 반영 문장 확인")
    ctx.close()

    # ── D · AI 응답이 늦게 와도 답 쓰던 입력창 유지 ────────────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=True, analyze=AI_CARD, analyze_delay=1.4)
    page = m.open(ctx)
    page.wait_for_selector("#syncChip[data-state='member']", timeout=5000)
    page.fill("#memoText", "오후 3시에 원두가 2잔 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 뗐다.")
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=4000)
    open_fold(page)
    page.wait_for_selector("#jawInput", timeout=2000)
    page.click("#jawInput")
    page.type("#jawInput", "약속이 먼저라고 봤다", delay=15)
    page.evaluate("() => { const i = document.querySelector('#jawInput'); i.setSelectionRange(3, 3); }")
    caret = page.evaluate("() => document.querySelector('#jawInput').selectionStart")
    page.wait_for_selector("#result .jsrc[data-src='ai']", timeout=8000)
    page.wait_for_timeout(150)
    focused = page.evaluate("() => document.activeElement && document.activeElement.id")
    val = page.evaluate("() => document.querySelector('#jawInput') && document.querySelector('#jawInput').value")
    caret2 = page.evaluate("() => document.querySelector('#jawInput') && document.querySelector('#jawInput').selectionStart")
    body = page.inner_text("#result")
    check(focused == "jawInput", "D · AI 갱신 뒤에도 #jawInput 포커스 유지 (%s)" % focused)
    check(val == "약속이 먼저라고 봤다", "D · 입력값 유지 %r" % (val,))
    check(caret2 == caret, "D · 커서 위치 유지 (%s→%s)" % (caret, caret2))
    check("AI-상황" in body, "D · 6칸 카드가 AI 문장으로 갱신")
    check(page.locator("#result .jsrc[data-src='ai']").count() == 1, "D · 분석 출처 칩 'AI' 표시")
    check(page.locator("#result .jcell").count() >= 6, "D · 6칸 카드 유지")
    page.screenshot(path=os.path.join(OUT, "local-ai-render-1440.png"), full_page=False)
    ctx.close()

    # ── E1 · PPR 답 저장 즉시 목록·카드 반영 + 전송 ────────────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=True)
    page = m.open(ctx)
    page.wait_for_selector("#syncChip[data-state='member']", timeout=5000)
    page.fill("#memoText", "오후 3시에 원두가 2잔 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 뗐다.")
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=4000)
    open_fold(page)
    page.wait_for_selector("#jawInput", timeout=2000)
    page.fill("#jawInput", "매출보다 예약한 손님과의 약속이 먼저였다")
    dt = page.evaluate("""() => new Promise(res => {
        const t0 = performance.now();
        document.querySelector('#jawGo').click();
        const tick = () => {
          if (document.querySelectorAll('#pprList li').length >= 1) res(Math.round(performance.now() - t0));
          else requestAnimationFrame(tick);
        };
        tick();
      })""")
    check(dt < 500, "E1 · PPR 답 저장 → 목록 반영 %dms" % dt)
    check(page.locator("#result .jaw.is-done").count() == 1, "E1 · 카드에 확정된 규칙 표시")
    got = False
    for _ in range(40):
        if m.posts("/v1/showcase/entries"):
            got = True
            break
        page.wait_for_timeout(100)
    on = m.posts("/v1/showcase/entries")
    with_ppr = [x for x in on if "ppr" in json.dumps(x, ensure_ascii=False)]
    check(got and bool(with_ppr), "E1 · meta.ppr 로 계정 전송 (%d/%d건)" % (len(with_ppr), len(on)))
    ctx.close()

    # ── E2 · 다른 기기에서 온 PPR 규칙이 pull 로 즉시 반영 ─────────
    ctx = new_ctx(b, 1440)
    ppr_row = {"localId": "ppr-srv-9", "kind": "memo", "day": "2026-12-14", "ts": "2026-12-14T01:00:00.000Z",
               "text": "규칙: 예약 손님 → 약속 먼저", "photoFileId": None, "source": "showcase",
               "meta": {"ppr": {"version": 1, "sourceId": "srv-9", "question": "왜 예약을 먼저?",
                                "answer": "약속이 먼저", "rule": "규칙: 예약 손님 → 약속 먼저",
                                "trigger": "예약 6명", "action": "예약 몫 확보",
                                "competencies": [], "lang": "ko"}},
               "updatedAt": "2026-12-14T01:00:00.000Z", "createdAt": "2026-12-14T01:00:00.000Z"}
    m = Mock(member=True, sync_seq=[{"ok": True, "entries": {"upserted": [ppr_row], "deleted": []},
                                     "profile": {"upserted": [], "deleted": []}, "hasMore": False}])
    page = m.open(ctx)
    page.wait_for_selector("#syncChip[data-state='member']", timeout=5000)
    got = False
    for _ in range(30):
        if page.locator("#pprList li").count() >= 1:
            got = True
            break
        page.wait_for_timeout(100)
    check(got, "E2 · 다른 기기의 PPR 규칙이 목록에 반영")
    check("약속이 먼저" in page.inner_text("#pprList"), "E2 · 규칙 문장 확인")
    ctx.close()

    # ── F1 · SR 없음 → 녹음 → 서버 전사 → 메모창 ──────────────────
    b2 = p.chromium.launch(executable_path=CHROME, args=[
        "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
    ctx = b2.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR",
                         permissions=["microphone"])
    m = Mock(member=False, transcribe={"ok": True, "text": "음성으로 적은 한 줄입니다"}, transcribe_delay=0.4)
    page = m.open(ctx)
    page.add_init_script(KILL_SR)
    page.reload(wait_until="load")
    page.wait_for_timeout(700)
    has_sr = page.evaluate("() => !!(window.SpeechRecognition || window.webkitSpeechRecognition)")
    check(not has_sr, "F1 · SpeechRecognition 없는 환경 재현")
    page.click("#voiceBtn")
    page.wait_for_timeout(400)
    rec = page.evaluate("() => document.querySelector('#voiceBtn').classList.contains('is-rec')")
    check(rec, "F1 · 녹음 시작 표시(is-rec)")
    page.wait_for_timeout(900)
    page.click("#voiceBtn")
    got = False
    for _ in range(60):
        v = page.evaluate("() => document.querySelector('#memoText').value")
        if "음성으로 적은" in v:
            got = True
            break
        page.wait_for_timeout(100)
    check(got, "F1 · 전사 문장이 메모창에 들어감 %r" % page.evaluate("() => document.querySelector('#memoText').value"))
    tr = m.posts("/v1/showcase/transcribe")
    audio = (tr[0] or {}).get("audio", "") if tr else ""
    check(bool(tr) and str(audio).startswith("data:audio/"), "F1 · POST /v1/showcase/transcribe · audio data URL (%d건)" % len(tr))
    check(bool(tr) and (tr[0] or {}).get("lang") == "ko", "F1 · lang 전달")
    check(page.evaluate("() => document.querySelector('#voiceBtn').classList.contains('is-rec')") is False,
          "F1 · 정지 후 is-rec 해제")
    check(not m.errs, "F1 · 콘솔 에러 0 %s" % (m.errs[:3],))
    ctx.close()
    b2.close()

    # ── F2 · 마이크 자체가 없으면 안내만 ─────────────────────────
    ctx = new_ctx(b, 1440)
    m = Mock(member=False)
    page = m.open(ctx)
    page.add_init_script(KILL_SR + "\n" + KILL_MEDIA)
    page.reload(wait_until="load")
    page.wait_for_timeout(600)
    page.click("#voiceBtn")
    page.wait_for_timeout(300)
    toast = page.inner_text("#toast")
    check("음성 인식" in toast or "마이크" in toast, "F2 · 안내 토스트 %r" % toast)
    check(not page.evaluate("() => document.querySelector('#voiceBtn').classList.contains('is-rec')"),
          "F2 · 녹음 표시 없음")
    ctx.close()

    # ── G · 390 가로 넘침 ────────────────────────────────────────
    ctx = new_ctx(b, 390)
    m = Mock(member=True)
    page = m.open(ctx)
    page.wait_for_timeout(900)
    page.fill("#memoText", "390 폭에서도 기다림 없이 바로 뜨는지 확인하는 한 줄")
    page.click("#goBtn")
    wait_count(page, 1, 1200)
    check(overflow(page) == 0, "G · 390 가로 넘침 0 (%d)" % overflow(page))
    page.screenshot(path=os.path.join(OUT, "local-sync-390.png"))
    check(not m.errs, "G · 390 콘솔 에러 0 %s" % (m.errs[:3],))
    ctx.close()

    b.close()

total = len(notes) + len(fails)
for line in notes:
    print(line)
for line in fails:
    print(line)
print("\n%d/%d 통과" % (len(notes), total))
if fails:
    raise SystemExit(1)
