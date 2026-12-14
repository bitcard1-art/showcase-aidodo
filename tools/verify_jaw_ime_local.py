#!/usr/bin/env python3
"""답 입력창(#jawInput) 한글 조합 유지 · 메모에 맞는 추가 질문 — 로컬(정적 서버) 검증.

사용:
  cd work/showcase-aidodo
  (python3 -m http.server 8811 --bind 127.0.0.1 &)
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_jaw_ime_local.py

검증 항목
  A. AI 분석이 늦게 도착해 카드가 다시 그려져도 #jaw 노드가 DOM에서 떨어지지 않는다
     — activeElement · value · 커서 · 노드 동일성 그대로, 6칸은 AI 문장으로 갱신
  B. 다른 탭이 저장(storage 이벤트)해 카드가 다시 그려져도 입력창이 살아 있다
  C. 한글 조합 중(compositionstart) 에 다시 그리기가 와도 조합이 끊기지 않는다(보류 → 조합 종료 뒤 1회 반영)
  D. 답을 저장하면(제출) 예전처럼 PPR 카드로 바뀌고, 입력 리스너가 중복되지 않는다(1건 저장)
  E. 로컬 분석(오프라인·AI 실패)에서도 질문이 메모 내용을 반영한다(qGeneric 남발 없음) — 3개국어
"""
import json
import os

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
OUT = "/workspace/work/showcase-aidodo/screenshots/jaw-ime"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


AI_CARD = {
    "ok": True, "source": "gemini", "model": "gemini-2.5-flash",
    "situation": "AI-상황: 오후 3시 카페, 원두 2잔 남음",
    "core_problem": "AI-문제: 남은 원두와 단체 예약 손님 사이의 배분",
    "chosen_action": "AI-행동: 예약 손님을 먼저 받음",
    "decision_rule": "AI-기준: 예약한 손님과의 약속을 먼저 지킨다",
    "outcome": "AI-결과: 대기 손님은 돌아갔지만 예약 손님은 만족",
    "competencies": ["고객 응대", "우선순위 판단"],
    "ppr_candidate": {"trigger": "원두 2잔 · 예약 6명", "action": "예약 몫 먼저"},
    "follow_up_question": "원두가 2잔 남은 상황에서 단체 예약 손님을 먼저 받기로 한 기준은 무엇인가요?",
}

MEMBER_SESSION = {"ok": True, "authenticated": True, "user": {"id": "qa-ime", "email": "qa@example.test"}}


def new_page(b, w=390, lang="ko", member=False):
    ctx = b.new_context(viewport={"width": w, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    held = {"analyze": []}
    seen = []

    def handler(route, request):
        url = request.url
        seen.append(request)
        if "/v1/account/session" in url:
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps(MEMBER_SESSION if member else {"ok": False, "authenticated": False}))
        elif "/v1/showcase/sync" in url:
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps({"ok": True, "entries": {"upserted": [], "deleted": []},
                                           "profile": {"upserted": [], "deleted": []}, "hasMore": False}))
        elif "/v1/wallet" in url:
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps({"ok": True, "wallet": {"balance": 0, "log": []}}))
        elif "/v1/showcase/analyze" in url:
            held["analyze"].append(route)          # 테스트가 원하는 시점에 응답한다
        elif "/v1/showcase/entries" in url or "/v1/showcase/profile" in url:
            route.fulfill(status=201, content_type="application/json", body=json.dumps({"ok": True, "count": 1, "entries": [], "items": []}))
        else:
            route.fulfill(status=404, content_type="application/json", body=json.dumps({"ok": False}))

    page.route("https://api.aidodo.kr/**", handler)
    page.goto(BASE + "?lang=" + lang, wait_until="load")
    page.wait_for_timeout(800)
    return ctx, page, errs, held, seen


def make_card(page, ex=2):
    page.evaluate("() => localStorage.removeItem('showcase.memos.v1')")
    page.reload(wait_until="load")
    page.wait_for_timeout(600)
    page.click("button.ex[data-ex='%d']" % ex)
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=8000)
    page.wait_for_timeout(400)
    open_fold(page)


def open_fold(page):
    """판단 6단계는 기본 접힘 — 입력창을 쓰려면 먼저 펼친다."""
    if page.locator("[data-jfold]").count() and page.get_attribute("[data-jfold]", "aria-expanded") != "true":
        page.click("[data-jfold]")
        page.wait_for_timeout(250)


def wait_analyze(held, n=1, timeout=4000):
    waited = 0
    while len(held["analyze"]) < n and waited < timeout:
        page_wait()
        waited += 100
    return len(held["analyze"]) >= n


_pw_page = [None]


def page_wait():
    _pw_page[0].wait_for_timeout(100)


def arm_probe(page, text="예약"):
    """입력창에 포커스를 주고 값을 넣은 뒤, 노드·포커스·커서를 기억해 둔다."""
    page.click("#jawInput")
    page.fill("#jawInput", text)
    page.eval_on_selector("#jawInput", "e => e.setSelectionRange(2, 2)")
    return page.evaluate("""() => {
      const inp = document.querySelector('#jawInput');
      window.__jaw = inp;
      window.__jawNode = document.querySelector('#jaw');
      window.__jawNode.__probe = 1;
      return { value: inp.value, sel: inp.selectionStart, active: document.activeElement === inp };
    }""")


def after_probe(page):
    return page.evaluate("""() => {
      const inp = document.querySelector('#jawInput');
      return {
        same: window.__jaw === inp,
        jawSame: window.__jawNode === document.querySelector('#jaw'),
        probe: window.__jawNode.__probe === 1,
        value: inp ? inp.value : null,
        sel: inp ? inp.selectionStart : null,
        active: document.activeElement === inp,
        focusedId: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : null,
        src: (document.querySelector('.jsrc') || {}).textContent || '',
        cell: (document.querySelectorAll('.jcell p')[1] || {}).textContent || ''
      };
    }""")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    # ── A · AI 분석이 늦게 도착 ───────────────────────────────────
    ctx, page, errs, held, seen = new_page(b, 390, "ko")
    _pw_page[0] = page
    make_card(page, 2)
    check(wait_analyze(held, 1), "A · analyze 요청이 나갔다(공개 분석 기본)")
    before = arm_probe(page, "예약")
    check(before["active"] and before["value"] == "예약", "A · 입력창에 포커스·값이 들어갔다")
    held["analyze"][0].fulfill(status=200, content_type="application/json", body=json.dumps(AI_CARD))
    page.wait_for_timeout(900)
    after = after_probe(page)
    check(after["same"] and after["jawSame"] and after["probe"], "A · #jawInput·#jaw 노드가 DOM에서 떨어지지 않았다")
    check(after["active"], "A · activeElement 그대로 (%s)" % after["focusedId"])
    check(after["value"] == "예약", "A · 입력값 유지 (%r)" % after["value"])
    check(after["sel"] == 2, "A · 커서 위치 유지 (%s)" % after["sel"])
    check("AI" in after["src"], "A · 카드는 실제로 다시 그려졌다(출처 칩 %r)" % after["src"])
    check("AI-문제" in after["cell"], "A · 6칸도 AI 문장으로 갱신 (%r)" % after["cell"][:40])
    page.screenshot(path=os.path.join(OUT, "a-ai-arrives-390.png"), full_page=False)

    # ── B · 다른 탭이 저장(storage) ────────────────────────────────
    page.eval_on_selector("#jawInput", "e => e.setSelectionRange(1, 1)")
    page.evaluate("""() => window.dispatchEvent(new StorageEvent('storage', { key: 'showcase.memos.v1', newValue: localStorage.getItem('showcase.memos.v1') }))""")
    page.wait_for_timeout(400)
    after = after_probe(page)
    check(after["same"] and after["jawSame"] and after["probe"], "B · 다른 탭 저장 뒤에도 노드 그대로")
    check(after["active"] and after["value"] == "예약" and after["sel"] == 1, "B · 포커스·값·커서 유지 (%s %r %s)" % (after["active"], after["value"], after["sel"]))

    # ── C · 한글 조합 중 다시 그리기 ──────────────────────────────
    page.evaluate("""() => {
      const inp = document.querySelector('#jawInput');
      window.__comp = { start: 0, end: 0 };
      inp.addEventListener('compositionstart', () => { window.__comp.start++; });
      inp.addEventListener('compositionend', () => { window.__comp.end++; });
    }""")
    cdp = ctx.new_cdp_session(page)
    composed = True
    try:
        cdp.send("Input.imeSetComposition", {"text": "한", "selectionStart": 1, "selectionEnd": 1})
        page.wait_for_timeout(120)
        state = page.evaluate("() => ({ comp: window.__comp, active: document.activeElement && document.activeElement.id, value: document.querySelector('#jawInput').value })")
        composed = state["comp"]["start"] >= 1
        check(composed, "C · IME 조합 시작 감지 (compositionstart=%d, value=%r)" % (state["comp"]["start"], state["value"]))
        if composed:
            # 조합 도중 카드 다시 그리기 — 입력창을 건드리면 조합이 끊긴다
            page.evaluate("() => window.dispatchEvent(new StorageEvent('storage', { key: 'showcase.memos.v1' }))")
            page.wait_for_timeout(150)
            mid = page.evaluate("() => ({ comp: window.__comp, active: document.activeElement && document.activeElement.id, value: document.querySelector('#jawInput').value, same: window.__jaw === document.querySelector('#jawInput') })")
            check(mid["comp"]["end"] == 0, "C · 조합이 끊기지 않았다(compositionend 0회)")
            check(mid["active"] == "jawInput" and mid["same"], "C · 조합 중에도 포커스·노드 유지")
            cdp.send("Input.imeSetComposition", {"text": "한글", "selectionStart": 2, "selectionEnd": 2})
            page.wait_for_timeout(100)
            cdp.send("Input.insertText", {"text": "한글"})
            page.wait_for_timeout(250)
            done = page.evaluate("() => ({ comp: window.__comp, value: document.querySelector('#jawInput').value, probe: window.__jawNode.__probe === 1 })")
            check("한글" in done["value"], "C · 조합이 끝까지 이어졌다 (value=%r, start=%d/end=%d)" % (done["value"], done["comp"]["start"], done["comp"]["end"]))
            check(done["probe"], "C · 조합 중에도 #jaw 노드 그대로")
    except Exception as e:  # IME 를 흉내 낼 수 없는 환경이면 합성 이벤트로 보류 경로를 확인한다
        composed = False
        notes.append("SKIP C · CDP IME 미지원(%s) — 합성 이벤트로 대체" % str(e)[:80])
    if not composed:
        page.focus("#jawInput")
        page.fill("#jawInput", "예약")
        page.evaluate("""() => {
          const inp = document.querySelector('#jawInput');
          inp.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
        }""")
        page.evaluate("() => window.dispatchEvent(new StorageEvent('storage', { key: 'showcase.memos.v1' }))")
        page.wait_for_timeout(200)
        mid = page.evaluate("() => ({ probe: window.__jawNode.__probe === 1, same: window.__jaw === document.querySelector('#jawInput') })")
        check(mid["probe"] and mid["same"], "C' · 조합 중(합성 이벤트) 노드·입력창 그대로")
        page.evaluate("""() => document.querySelector('#jawInput').dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))""")
        page.wait_for_timeout(300)
        check(page.evaluate("() => window.__jaw === document.querySelector('#jawInput')"), "C' · 조합 종료 뒤 보류된 그리기 반영에도 입력창 유지")

    # ── D · 답 저장(제출) — 예전처럼 PPR 카드로, 중복 저장 없음 ──────
    page.fill("#jawInput", "예약한 손님과의 약속을 먼저 지킨다고 봤다")
    page.click("#jawGo")
    page.wait_for_timeout(600)
    check(page.locator("#jaw .jp-rule").count() == 1, "D · 제출 → PPR 확정 카드")
    stored = page.evaluate("JSON.parse(localStorage.getItem('showcase.ppr.v1')||'[]')")
    check(len(stored) == 1, "D · 저장 1건(리스너 중복 없음) — %d건" % len(stored))
    check(page.locator("#jawForm").count() == 0, "D · 확정 뒤에는 입력창이 사라진다")
    check(len(errs) == 0, "A~D 콘솔/페이지 에러 0 (%s)" % errs[:2])
    ctx.close()

    # ── E · 로컬 분석 질문이 메모 내용을 반영 ─────────────────────
    CASES = {
        "ko": [
            ("오늘 카페에서 원두 2잔이 남았는데 단체 예약 손님이 와서 예약 손님을 먼저 받았다", ["카페", "식사"]),
            ("노트북을 살까 말까 고민하다가 결국 결제했다", ["구매", "결제"]),
            ("팀 회의 준비를 밤늦게까지 했다. 발표 자료를 다시 정리했다", ["업무", "회의"]),
            ("하노이로 가는 비행기 표를 하루 앞당겼다", ["여행", "이동"]),
        ],
        "en": [
            ("Left two coffees at the cafe and took the group booking guests first", ["cafe", "meal"]),
            ("Kept thinking about buying a laptop and finally paid for it", ["purchase", "buy"]),
        ],
        "vi": [
            ("Ở quán cà phê còn hai ly, tôi đón khách đặt bàn trước", ["cà phê", "ăn"]),
        ],
    }
    for lang, cases in CASES.items():
        ctx, page, errs, held, seen = new_page(b, 390, lang)
        _pw_page[0] = page
        page.evaluate("() => localStorage.removeItem('showcase.memos.v1')")
        for text, words in cases:
            page.fill("#memoText", text)
            page.click("#goBtn")
            page.wait_for_selector(".jcard", timeout=8000)
            page.wait_for_timeout(500)
            q = page.inner_text("#jaw .jaw-q").strip()
            generic = {
                "ko": "그때 그렇게 판단한 가장 중요한 이유",
                "en": "In one line, what was the main reason",
                "vi": "Một dòng thôi",
            }[lang]
            check(q and generic not in q, "[%s] 기억적 기본 질문이 아니다: %s" % (lang, q[:70]))
            check(any(w in q for w in words), "[%s] 메모 내용이 질문에 드러난다(%s): %s" % (lang, "/".join(words), q[:70]))
            # AI 실패/오프라인에서도 안내 문구가 남는다
            check(page.locator("#jawForm #jawInput").count() == 1, "[%s] 한 줄 입력창 그대로" % lang)
        # 공개 AI 분석이 기본이 된 만큼, 미로그인 안내 문구가 '서버로 보내지 않는다'고 하면 안 된다
        note = page.inner_text("#memoNoteTx") if page.locator("#memoNoteTx").count() else ""
        drawer = page.evaluate("() => (document.querySelector('#drawerNote')||{}).textContent || ''")
        bad = {"ko": "서버로 보내지", "en": "not sent to a server", "vi": "không gửi lên máy chủ", "ja": "サーバーに送信しません", "zh": "不会发送到服务器"}[lang]
        check(bad not in note, "[%s] 메모창 안내가 사실과 맞다: %s" % (lang, note[:60]))
        check(bad not in drawer, "[%s] 드로어 안내가 사실과 맞다: %s" % (lang, drawer[:60]))
        check(len(errs) == 0, "[%s] E 콘솔 에러 0 (%s)" % (lang, errs[:2]))
        page.screenshot(path=os.path.join(OUT, "e-question-%s.png" % lang), full_page=False)
        ctx.close()

    b.close()

print("\n".join(notes))
if fails:
    print("\n".join(fails))
    print("\n%d FAIL / %d PASS" % (len(fails), len(notes)))
    raise SystemExit(1)
print("\nALL PASS (%d checks)" % len(notes))
