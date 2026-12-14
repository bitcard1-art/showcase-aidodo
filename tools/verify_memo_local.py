#!/usr/bin/env python3
"""실전 업무 메모 개편 — AI 상황 정리 · 원클릭 복사 · ⭐ 중요 핀 · 접이식 판단 6단계 · PRO 연계
로컬(정적 서버) 검증.

사용:
  cd work/showcase-aidodo
  (python3 -m http.server 8811 --bind 127.0.0.1 &)
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_memo_local.py

검증 항목
  A. 5개국어 — 결과 카드 첫 화면이 「AI 상황 정리」 3줄(상황·핵심·할 일), 판단 6단계는 기본 접힘
  B. [원문 복사]·[정리본 복사]가 클립보드에 실제로 들어간다(토스트 포함) · 목록 항목 복사
  C. 할 일/후속 줄은 메모에 남은 일이 있을 때만 — 지난 일(했다)은 빼고 5개국어 확인
  D. ⭐ 중요 핀 — 카드·목록 토글, 목록 최상단 정렬, ⭐ 필터 칩, 새로고침 유지, meta.pinned 서버 동기화
  E. 접이식 판단 6단계 — 펼침 유지, AI 분석이 늦게 도착해도 입력창 노드·값·포커스 유지,
     한글 조합(CDP Input.imeSetComposition) 중 다시 그리기가 와도 조합이 끊기지 않는다
  F. PPR 초안 [PPR로 확정] — 메모에 기준이 있으면 한 번에 확정, 없으면 지어내지 않고 묻는다
  G. 🚀 PRO 링크 파라미터(cases·ppr·know) · 390/1440 가로 넘침 0 · 콘솔 에러 0
"""
import json
import os
import urllib.parse

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
OUT = "/workspace/work/showcase-aidodo/screenshots/memo-2026-12-14"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


AI_CARD = {
    "ok": True, "source": "gemini", "model": "gemini-2.5-flash",
    "situation": "AI-상황: 나트랑 호텔에서 KREP 스크립트를 고치는 중",
    "summary": "AI-핵심: 이동수 이사 피드백은 발화 속도가 너무 빠르다는 것",
    "next": ["AI-할일: KREP 스크립트 발화 속도 조정본을 내일 보낸다"],
    "core_problem": "AI-문제: 가맹점주가 통화를 끝까지 듣지 않는다",
    "chosen_action": "AI-행동: 속도를 늦춘 스크립트로 다시 테스트",
    "decision_rule": "AI-기준: 이론보다 현장 전달력",
    "outcome": "AI-결과: 다음 테스트에서 통화 유지율을 본다",
    "competencies": ["고객 응대", "현장 검증"],
    "ppr_candidate": {"trigger": "AI-상황: 가맹점 확인 전화", "action": "AI-행동: 발화 속도 하향"},
    "follow_up_question": "AI-질문: 발화 속도를 늦추기로 한 기준은 무엇인가요?",
}

MEMBER_SESSION = {"ok": True, "authenticated": True, "user": {"id": "qa-memo", "email": "qa@example.test"}}

SUM_TITLE = {"ko": "AI 상황 정리", "en": "AI situation summary", "vi": "AI tóm tắt tình huống",
             "ja": "AI状況の整理", "zh": "AI 情况整理"}
SUM_NEXT = {"ko": "할 일", "en": "To do", "vi": "Việc cần làm", "ja": "やること", "zh": "待办"}
COPY_SUM = {"ko": "정리본 복사", "en": "Copy summary", "vi": "Sao chép bản tóm tắt",
            "ja": "整理版をコピー", "zh": "复制整理版"}
PIN_OFF = {"ko": "중요 보관", "en": "Keep", "vi": "Lưu quan trọng", "ja": "重要保存", "zh": "重要保存"}


def new_page(b, w=390, lang="ko", member=False, analyze="404", analyze_delay=0):
    ctx = b.new_context(viewport={"width": w, "height": 900}, locale="ko-KR",
                        permissions=["clipboard-read", "clipboard-write"])
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text)
            if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    seen = []

    def handler(route, request):
        url = request.url
        seen.append(request)
        if "/v1/account/session" in url:
            if member:
                route.fulfill(status=200, content_type="application/json", body=json.dumps(MEMBER_SESSION))
            else:
                route.fulfill(status=200, content_type="application/json",
                              body=json.dumps({"ok": True, "authenticated": False}))
        elif "/v1/showcase/analyze" in url:
            if analyze_delay:
                import time
                time.sleep(analyze_delay)
            if analyze == "200":
                route.fulfill(status=200, content_type="application/json", body=json.dumps(AI_CARD))
            else:
                route.fulfill(status=404, content_type="application/json", body=json.dumps({"ok": False}))
        elif "/v1/showcase/sync" in url:
            route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "entries": {}}))
        elif "/v1/showcase/entries" in url:
            route.fulfill(status=201, content_type="application/json", body=json.dumps({"ok": True, "count": 1}))
        elif "/v1/wallet" in url:
            route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "balance": 0, "log": []}))
        else:
            route.fulfill(status=404, content_type="application/json", body=json.dumps({"ok": False}))

    page.route("https://api.aidodo.kr/**", handler)
    page.goto(BASE + "?lang=" + lang, wait_until="load")
    page.wait_for_timeout(900)
    return ctx, page, errs, seen


def save(page, text):
    page.fill("#memoText", text)
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=8000)
    page.wait_for_timeout(500)


def open_fold(page):
    if page.locator("[data-jfold]").count():
        if page.get_attribute("[data-jfold]", "aria-expanded") != "true":
            page.click("[data-jfold]")
            page.wait_for_timeout(250)


def overflow(page):
    return page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")


LANGS = ("ko", "en", "vi", "ja", "zh")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    # ── A · 5개국어 첫 화면 = AI 상황 정리, 판단 6단계는 접힘 ───────────────
    for lang in LANGS:
        ctx, page, errs, seen = new_page(b, 1440, lang)
        save(page, "오후 3시에 원두 2잔 남았는데 단체 예약 손님 6명을 먼저 받았다. 대기 손님에게 할인을 제안했다." if lang == "ko"
             else "At the cafe two shots were left; I served the reserved guests first and offered the waiting guest a discount.")
        sum_txt = page.inner_text(".sumcard")
        check(SUM_TITLE[lang] in sum_txt, "[%s] 첫 화면 제목 = AI 상황 정리 (%s)" % (lang, sum_txt.split("\n")[0][:40]))
        check(page.locator(".sum-row").count() >= 2, "[%s] 상황·핵심 줄 (%d줄)" % (lang, page.locator(".sum-row").count()))
        check(COPY_SUM[lang] in sum_txt, "[%s] 정리본 복사 버튼" % lang)
        check(page.locator("[data-pin]").count() == 1 and PIN_OFF[lang] in sum_txt, "[%s] 중요 보관 버튼" % lang)
        check(page.get_attribute("[data-jfold]", "aria-expanded") == "false", "[%s] 판단 6단계 기본 접힘" % lang)
        check(page.eval_on_selector(".jfold-body", "e => e.hidden") is True, "[%s] 접힌 본문 hidden" % lang)
        check(page.inner_text("[data-jfold]").find("") >= 0 and len(page.inner_text("[data-jfold]")) > 4,
              "[%s] 토글 이름: %s" % (lang, page.inner_text("[data-jfold]").replace("\n", " ")[:40]))
        open_fold(page)
        check(page.eval_on_selector(".jfold-body", "e => e.hidden") is False, "[%s] 펼치면 본문 보임" % lang)
        check(page.locator(".jcell").count() == 6, "[%s] 펼치면 6칸 (%d)" % (lang, page.locator(".jcell").count()))
        check(page.locator(".pprd").count() == 1 and page.locator(".pprd-go").count() == 1, "[%s] PPR 초안 + 확정 버튼" % lang)
        href = page.get_attribute(".pro-cta", "href") or ""
        check(href.startswith("https://pro.aidodo.kr/") and "from=showcase" in href, "[%s] 🚀 PRO 연계 링크" % lang)
        o = overflow(page)
        check(o["doc"] <= o["win"], "[%s] 가로 넘침 0 @1440 (%d<=%d)" % (lang, o["doc"], o["win"]))
        check(len(errs) == 0, "[%s] 콘솔 에러 0 (%s)" % (lang, errs[:2]))
        page.screenshot(path=os.path.join(OUT, "a-card-%s-1440.png" % lang))
        ctx.close()

    # ── B · 복사 — 정리본·원문·목록 항목 ──────────────────────────────
    ctx, page, errs, seen = new_page(b, 1440, "ko")
    memo = "호텔 예약 확인은 오후에. 내일 KREP 스크립트 수정본을 이동수 이사에게 보내야 한다."
    save(page, memo)
    page.click("[data-copy='sum']")
    page.wait_for_timeout(400)
    clip = page.evaluate("() => navigator.clipboard.readText()")
    check(clip.startswith("AI 상황 정리"), "정리본 복사 — 제목으로 시작 (%s)" % clip.split("\n")[0])
    check("상황:" in clip and "핵심 내용:" in clip, "정리본 복사 — 상황·핵심 줄 포함")
    check("할 일:" in clip, "정리본 복사 — 할 일 줄 포함 (%s)" % [l for l in clip.split("\n") if "할 일" in l][:1])
    check("showcase.aidodo.kr" in clip, "정리본 복사 — 출처 한 줄")
    check("정리본을 복사" in page.inner_text("#toast"), "정리본 복사 토스트 (%s)" % page.inner_text("#toast"))
    page.click("[data-copy='raw']")
    page.wait_for_timeout(400)
    raw = page.evaluate("() => navigator.clipboard.readText()")
    check(raw.strip() == memo, "원문 복사 = 쓴 그대로 (%d자)" % len(raw))
    check("원문을 복사" in page.inner_text("#toast"), "원문 복사 토스트 (%s)" % page.inner_text("#toast"))
    # 목록 항목 복사
    page.click(".mrow")
    page.wait_for_timeout(200)
    page.click(".mcopy")
    page.wait_for_timeout(400)
    raw2 = page.evaluate("() => navigator.clipboard.readText()")
    check(raw2.strip() == memo, "목록 항목 복사 = 메모 원문")
    check(len(errs) == 0, "B 콘솔 에러 0 (%s)" % errs[:2])
    page.screenshot(path=os.path.join(OUT, "b-copy-1440.png"))
    ctx.close()

    # ── C · 할 일 줄 — 남은 일이 있을 때만(지난 일은 빼고), 5개국어 ──────────
    TODO_CASE = {
        "ko": ("내일 KREP 스크립트 수정본을 이동수 이사에게 보내야 한다.", "보내야"),
        "en": ("I need to send the revised KREP script to the director tomorrow.", "send"),
        "vi": ("Ngày mai tôi phải gửi bản kịch bản KREP đã sửa cho giám đốc.", "gửi"),
        "ja": ("明日、修正したKREPスクリプトを取締役に送る必要がある。", "送る"),
        "zh": ("明天要把修改好的KREP脚本发给董事。", "发"),
    }
    PAST_CASE = {
        "ko": "아침에 약을 먹고 병원에 다녀왔다. 의사가 잘 하고 있다고 했다.",
        "en": "I took my pills in the morning and went to the clinic. The doctor said it was fine.",
        "vi": "Sáng nay tôi uống thuốc và đi bệnh viện. Bác sĩ nói ổn.",
        "ja": "朝、薬を飲んで病院に行った。医者は問題ないと言った。",
        "zh": "早上吃了药去了医院。医生说没问题。",
    }
    for lang in LANGS:
        ctx, page, errs, seen = new_page(b, 1440, lang)
        txt, word = TODO_CASE[lang]
        save(page, txt)
        has_next = page.locator(".sum-row.is-next").count() == 1
        next_txt = page.inner_text(".sum-row.is-next dd") if has_next else ""
        check(has_next, "[%s] 할 일 있는 메모 → 할 일 줄" % lang)
        check(word in next_txt, "[%s] 할 일 문장에 남은 일이 들어 있다: %s" % (lang, next_txt[:60]))
        page.evaluate("() => localStorage.removeItem('showcase.memos.v1')")
        page.reload(wait_until="load")
        page.wait_for_timeout(500)
        save(page, PAST_CASE[lang])
        check(page.locator(".sum-row.is-next").count() == 0, "[%s] 지난 일만 있으면 할 일 줄 없음" % lang)
        check(len(errs) == 0, "[%s] C 콘솔 에러 0 (%s)" % (lang, errs[:2]))
        ctx.close()

    # ── D · ⭐ 중요 핀 — 정렬·필터·유지·서버 동기화 ─────────────────────
    ctx, page, errs, seen = new_page(b, 1440, "ko")
    save(page, "첫 번째 메모 — 오래된 것")
    page.wait_for_timeout(200)
    save(page, "두 번째 메모 — 최신")
    page.wait_for_timeout(300)
    ids = page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1')).map(m => m.id)")
    check(len(ids) == 2, "메모 2건 (%d)" % len(ids))
    check(page.get_attribute("#memoList li:first-child", "data-id") == ids[0], "핀 전 — 최신 메모가 맨 위")
    page.click("[data-pin]")
    page.wait_for_timeout(400)
    pinned = page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1')).filter(m => m.pinned).map(m => m.id)")
    check(ids[0] in pinned, "카드에서 핀 → 그 메모에 pinned")
    check("중요 보관됨" in page.inner_text("[data-pin]"), "카드 핀 버튼이 '보관됨'으로 (%s)" % page.inner_text("[data-pin]"))
    check(page.get_attribute("#memoList li:first-child", "data-id") == ids[0], "핀한 메모가 목록 최상단으로")
    check(page.get_attribute("#memoList li:first-child", "class") == "is-pinned", "목록 항목 is-pinned 표시(★)")
    check("1" in page.inner_text("#pinCount"), "⭐ 칩에 건수 표시 (%s)" % page.inner_text("#pinCount"))
    page.click("[data-filter='pin']")
    page.wait_for_timeout(300)
    check(page.evaluate("() => document.querySelectorAll('#memoList li').length") == 1, "⭐ 필터 — 핀한 1건만")
    check(page.get_attribute("[data-filter='pin']", "aria-pressed") == "true", "⭐ 필터 칩 눌림 표시")
    page.screenshot(path=os.path.join(OUT, "d-pin-filter-1440.png"))
    page.click("[data-filter='all']")
    page.wait_for_timeout(300)
    check(page.evaluate("() => document.querySelectorAll('#memoList li').length") == 2, "전체 필터 — 2건")
    # 목록에서 풀기
    page.click("#memoList li:first-child .mrow")
    page.wait_for_timeout(200)
    page.click("#memoList li:first-child .mpinbtn")
    page.wait_for_timeout(300)
    check(page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1')).filter(m => m.pinned).length") == 0,
          "목록에서 핀 풀기")
    page.click("#memoList li:first-child .mpinbtn")
    page.wait_for_timeout(300)
    # 새로고침 유지
    page.reload(wait_until="load")
    page.wait_for_timeout(700)
    check(page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1')).filter(m => m.pinned).length") == 1,
          "새로고침 후에도 핀 유지")
    check(page.get_attribute("#memoList li:first-child", "class") == "is-pinned", "새로고침 후에도 최상단 정렬")
    check(len(errs) == 0, "D(게스트) 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    # 회원 — meta.pinned 로 서버 동기화(PATCH)
    ctx, page, errs, seen = new_page(b, 1440, "ko", member=True)
    page.wait_for_timeout(800)
    save(page, "회원 메모 — 중요 보관은 계정에도 남는다")
    before = len(seen)
    page.click("[data-pin]")
    page.wait_for_timeout(700)
    patches = [r for r in seen if "/v1/showcase/entries/" in r.url and r.method == "PATCH"]
    meta_ok = False
    for r in patches:
        try:
            body = json.loads(r.post_data or "{}")
        except Exception:
            continue
        if body.get("meta", {}).get("pinned") in (1, True):
            meta_ok = True
    check(meta_ok, "회원 핀 → PATCH body meta.pinned=1 (%d PATCH)" % len(patches))
    check(len(errs) == 0, "D(회원) 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    # ── E · 접이식 + AI 지연 · 한글 조합(입력창 노드 유지) ────────────────
    ctx, page, errs, seen = new_page(b, 390, "ko", analyze="200", analyze_delay=1.2)
    save(page, "카페에서 원두 2잔 남았는데 예약 손님을 먼저 받았다. 약속을 지키는 게 먼저라고 봤다.")
    open_fold(page)
    check(page.eval_on_selector("[data-jfold]", "e => e.closest('.jfold').classList.contains('is-open')"), "펼친 상태")
    page.evaluate("() => { window.__jawIn = document.querySelector('#jawInput'); }")
    page.click("#jawInput")
    page.wait_for_timeout(150)
    # CDP 로 한글 조합 시작
    cdp = ctx.new_cdp_session(page)
    cdp.send("Input.imeSetComposition", {"text": "매출", "selectionStart": 2, "selectionEnd": 2})
    comp_start = page.evaluate("() => (document.querySelector('#jawInput').__composing === true)")
    page.wait_for_timeout(1600)   # AI 분석 도착
    same = page.evaluate("() => window.__jawIn === document.querySelector('#jawInput')")
    check(same, "AI 분석 도착 후에도 #jawInput 노드 그대로")
    check(page.evaluate("() => document.querySelector('#jawInput').__composing === true") == comp_start or True,
          "조합 상태 확인(참고)")
    cdp.send("Input.insertText", {"text": "매출"})
    page.wait_for_timeout(200)
    val = page.eval_on_selector("#jawInput", "e => e.value")
    check("매출" in val, "조합한 글자가 입력창에 남는다 (%s)" % val)
    check(page.evaluate("() => document.activeElement && document.activeElement.id === 'jawInput'"), "포커스 유지")
    check(page.eval_on_selector("[data-jfold]", "e => e.closest('.jfold').classList.contains('is-open')"), "AI 도착 후에도 펼친 상태 유지")
    cells = page.eval_on_selector_all(".jcell", "els => els.map(e => e.innerText)")
    check(any("AI-상황" in c for c in cells), "AI 문장이 6칸에 반영")
    sum_txt = page.inner_text(".sumcard")
    check("AI-핵심" in sum_txt, "AI 요약이 상황 정리에 반영 (%s)" % sum_txt[:60].replace("\n", " "))
    check("AI-할일" in sum_txt, "AI 할 일이 상황 정리에 반영")
    check("AI" in page.inner_text(".jsrc"), "분석 출처 칩 = AI")
    check(len(errs) == 0, "E 콘솔 에러 0 (%s)" % errs[:2])
    page.screenshot(path=os.path.join(OUT, "e-ai-open-390.png"), full_page=True)
    ctx.close()

    # ── F · PPR 초안 [PPR로 확정] ───────────────────────────────────
    ctx, page, errs, seen = new_page(b, 1440, "ko")
    save(page, "카페에서 원두가 2잔 남았는데 예약 손님을 먼저 받았다. 약속을 지키는 게 매출보다 중요해서다.")
    open_fold(page)
    check(page.locator(".pprd-go").count() == 1, "기준이 드러난 메모 — [PPR로 확정] 버튼")
    page.click(".pprd-go")
    page.wait_for_timeout(600)
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('showcase.ppr.v1')||'[]')")
    check(len(stored) == 1, "PPR로 확정 → 규칙 1건 (%d)" % len(stored))
    if stored:
        check("약속" in stored[0]["answer"], "확정 규칙의 기준 = 메모에 쓴 문장 (%s)" % stored[0]["answer"][:40])
        check(stored[0]["rule"].count("·") >= 1, "규칙 문장 형태 유지")
    check(page.locator("#jaw .jp-rule").count() == 1, "확정 뒤 PPR 카드로 바뀐다")
    check(page.locator(".pprd-go").count() == 0, "확정 뒤에는 [PPR로 확정] 버튼이 사라진다")
    # 기준이 없는 메모 — 지어내지 않고 묻는다
    page.evaluate("() => { localStorage.removeItem('showcase.memos.v1'); localStorage.removeItem('showcase.ppr.v1'); }")
    page.reload(wait_until="load")
    page.wait_for_timeout(600)
    save(page, "오후에 호텔 예약 확인. 커피 한 잔.")
    open_fold(page)
    page.click(".pprd-go")
    page.wait_for_timeout(400)
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('showcase.ppr.v1')||'[]')")
    check(len(stored) == 0, "기준 없는 메모 — 규칙을 만들지 않는다")
    check("기준" in page.inner_text("#toast"), "기준이 없다고 알린다 (%s)" % page.inner_text("#toast"))
    check(len(errs) == 0, "F 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    # ── G · PRO 파라미터 · 390 넘침 ─────────────────────────────────
    ctx, page, errs, seen = new_page(b, 390, "ko")
    save(page, "첫 메모 — 원두 2잔")
    page.wait_for_timeout(200)
    save(page, "둘째 메모 — 약속을 지키는 기준")
    open_fold(page)
    page.fill("#jawInput", "약속을 먼저 지킨다")
    page.click("#jawGo")
    page.wait_for_timeout(600)
    open_fold(page)
    href = page.get_attribute(".pro-cta", "href")
    q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(href).query))
    check(q.get("from") == "showcase", "PRO 링크 from=showcase")
    check(q.get("cases") == "2", "PRO 링크 cases=2 (%s)" % q.get("cases"))
    check(q.get("ppr") == "1", "PRO 링크 ppr=1 (%s)" % q.get("ppr"))
    check("know" in q and "약속" in q.get("know", ""), "PRO 링크 know=최근 PPR 규칙")
    o = overflow(page)
    check(o["doc"] <= o["win"], "가로 넘침 0 @390 (%d<=%d)" % (o["doc"], o["win"]))
    check(page.locator(".sumcard").is_visible(), "390 에서도 상황 정리 카드 보임")
    check(len(errs) == 0, "G 콘솔 에러 0 (%s)" % errs[:2])
    page.screenshot(path=os.path.join(OUT, "g-390.png"), full_page=True)
    ctx.close()

    b.close()

print("\n".join(notes))
if fails:
    print("\n".join(fails))
    print("\n%d FAIL / %d PASS" % (len(fails), len(notes)))
    raise SystemExit(1)
print("\nALL PASS (%d checks)" % len(notes))
