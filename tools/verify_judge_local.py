#!/usr/bin/env python3
"""AI 판단 카드(6칸) · 추가 질문 1개 · PPR 확정 — 로컬(정적 서버) 검증.

사용:
  cd work/showcase-aidodo
  (python3 -m http.server 8811 --bind 127.0.0.1 &)
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_judge_local.py

검증 항목
  A. 미로그인 5개국어 × 예시 4종 — 6칸·질문 1개가 모두 채워지고, 공개 AI 분석이 기본으로 켜져 요청이 나간다(404 → 로컬 폴백)
  B. 390·1440 가로 넘침 0, 콘솔 에러 0
  C. 답변 → PPR 확정(로컬 저장)·새로고침 유지·다시 쓰기·삭제
  D. 회원 + analyze 200 — AI 칩, 6칸이 AI 문장으로, payload {text, lang, context}
  E. analyze 404 / 500 / 깨진 응답 — 로컬 카드로 안전하게 폴백, 예외 없음
  F. 회원 PPR 저장 — POST /v1/showcase/entries(meta.ppr) 로 전송, 칩 '내 계정에 동기화'
"""
import json
import os
import urllib.parse

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
OUT = "/workspace/work/showcase-aidodo/screenshots/judge-local"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


MEMBER_SESSION = {"ok": True, "authenticated": True, "user": {"id": "qa-judge-member", "email": "qa@example.test"}}
AI_CARD = {
    "ok": True,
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


def new_page(b, w, lang, member=False, analyze=None, lang_q=""):
    ctx = b.new_context(viewport={"width": w, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.on("requestfailed", lambda r: errs.append("reqfail " + r.url))
    seen = []

    def handler(route, request):
        url = request.url
        seen.append(request)
        if "/v1/account/session" in url:
            body = MEMBER_SESSION if member else {"ok": False, "authenticated": False}
            route.fulfill(status=200, content_type="application/json", body=json.dumps(body))
        elif "/v1/showcase/sync" in url:
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps({"ok": True, "entries": {"upserted": [], "deleted": []},
                                           "profile": {"upserted": [], "deleted": []}, "hasMore": False}))
        elif "/v1/wallet" in url:
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps({"ok": True, "wallet": {"balance": 0, "log": []}}))
        elif "/v1/showcase/analyze" in url and analyze is not None:
            kind = analyze
            if kind == "200":
                route.fulfill(status=200, content_type="application/json", body=json.dumps(AI_CARD))
            elif kind == "500":
                route.fulfill(status=500, content_type="application/json", body=json.dumps({"ok": False, "error": "boom"}))
            elif kind == "broken":
                route.fulfill(status=200, content_type="application/json", body="{not json at all")
            elif kind == "shape":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "analysis": {"situation": "only one"}}))
            elif kind == "serverfallback":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({
                    "ok": True, "source": "fallback", "situation": "서버 폴백", "core_problem": "서버 폴백",
                    "chosen_action": "서버 폴백", "decision_rule": "", "outcome": "", "competencies": [],
                    "ppr_candidate": {}, "follow_up_question": "서버 폴백 질문?"}))
            elif kind == "slow":
                # 회수하지 않고 끊는다(시간 초과 경로)
                route.fulfill(status=504, content_type="application/json", body=json.dumps({"ok": False}))
            else:
                route.fulfill(status=404, content_type="application/json", body=json.dumps({"ok": False, "error": "not_found"}))
        elif "/v1/showcase/entries" in url:
            route.fulfill(status=201, content_type="application/json", body=json.dumps({"ok": True, "count": 1, "entries": []}))
        elif "/v1/showcase/profile" in url:
            route.fulfill(status=201, content_type="application/json", body=json.dumps({"ok": True, "items": []}))
        else:
            route.fulfill(status=404, content_type="application/json", body=json.dumps({"ok": False}))

    page.route("https://api.aidodo.kr/**", handler)
    page.goto(BASE + "?lang=" + lang + lang_q, wait_until="load")
    page.wait_for_timeout(900)
    return ctx, page, errs, seen


def cells(page):
    return page.eval_on_selector_all(".jcell", "els => els.map(e => e.innerText.replace(/\\n/g,' '))")


def open_fold(page):
    """판단 6단계는 기본 접힘 — 6칸·추가 질문을 읽거나 입력하려면 먼저 펼친다."""
    if page.locator("[data-jfold]").count() and page.get_attribute("[data-jfold]", "aria-expanded") != "true":
        page.click("[data-jfold]")
        page.wait_for_timeout(250)


def run_example(page, ex):
    page.evaluate("() => localStorage.removeItem('showcase.memos.v1')")
    page.reload(wait_until="load")
    page.wait_for_timeout(600)
    page.click("button.ex[data-ex='%d']" % ex)
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=8000)
    page.wait_for_timeout(450)
    open_fold(page)


LANGS = ("ko", "en", "vi", "ja", "zh")
PPR_HEAD = {"ko": "내 PPR 규칙", "en": "My PPR rules", "vi": "Quy tắc PPR của tôi", "ja": "私のPPRルール", "zh": "我的 PPR 规则"}

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    # ── A · 미로그인 5개국어 × 예시 4종 ────────────────────────────
    for lang in LANGS:
        ctx, page, errs, seen = new_page(b, 1440, lang, analyze="404")
        labels = {}
        for ex in range(4):
            run_example(page, ex)
            cs = cells(page)
            check(len(cs) == 6, "[%s ex%d] 6칸 카드 (%d칸)" % (lang, ex, len(cs)))
            check(all(c.strip() for c in cs), "[%s ex%d] 빈 칸 없음" % (lang, ex))
            q = page.inner_text("#jaw .jaw-q")
            check(len(q.strip()) > 8, "[%s ex%d] 추가 질문 1개: %s" % (lang, ex, q[:60]))
            check(page.locator("#jawForm #jawInput").count() == 1, "[%s ex%d] 한 줄 입력 + 버튼" % (lang, ex))
            check(page.locator(".jai [data-ai-opt='1']").count() == 1, "[%s ex%d] 미로그인 'AI로 분석' 버튼" % (lang, ex))
            check(page.inner_text(".jsrc").strip() != "", "[%s ex%d] 분석 출처 칩" % (lang, ex))
            if ex == 0:
                check("전송 없음" in page.inner_text(".jsrc") or lang != "ko", "[%s] 미로그인 = 브라우저 분석 칩" % lang)
            labels[ex] = cs
        # 공개 AI 분석이 기본 — 미로그인도 analyze 를 시도한다(여기서는 404 → 브라우저 분석으로 폴백)
        analyze_calls = [r for r in seen if "/showcase/analyze" in r.url]
        check(len(analyze_calls) >= 1, "[%s] 미로그인도 analyze 시도(%d건)" % (lang, len(analyze_calls)))
        check(page.inner_text("#pprTitleEl") == PPR_HEAD[lang], "[%s] PPR 목록 제목 번역: %s" % (lang, page.inner_text("#pprTitleEl")))
        check(len(errs) == 0, "[%s] 콘솔 에러 0 (%s)" % (lang, errs[:2]))
        page.screenshot(path=os.path.join(OUT, "a-%s-1440.png" % lang))
        if lang == "ko":
            print("KO 카드:", json.dumps(labels, ensure_ascii=False, indent=1)[:1400])
        ctx.close()

    # ── B · 390 / 1440 넘침 ─────────────────────────────────────
    for w in (390, 1440):
        ctx, page, errs, seen = new_page(b, w, "ko")
        run_example(page, 2)
        o = page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")
        check(o["doc"] <= o["win"], "가로 넘침 0 @%d (%d<=%d)" % (w, o["doc"], o["win"]))
        page.fill("#jawInput", "약속이 먼저라고 봤다")
        page.click("#jawGo")
        page.wait_for_timeout(500)
        o2 = page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")
        check(o2["doc"] <= o2["win"], "PPR 확정 후 넘침 0 @%d" % w)
        check(len(errs) == 0, "콘솔 에러 0 @%d (%s)" % (w, errs[:2]))
        page.screenshot(path=os.path.join(OUT, "b-card-%d.png" % w), full_page=(w == 390))
        ctx.close()

    # ── C · 답변 → PPR 확정 · 유지 · 다시 쓰기 · 삭제 ──────────────
    ctx, page, errs, seen = new_page(b, 1440, "ko")
    run_example(page, 2)
    qtext = page.inner_text("#jaw .jaw-q").strip('“”')
    page.click("#jawGo")
    page.wait_for_timeout(300)
    check(page.locator("#jawErr").is_visible(), "빈 답변 → 안내 문구")
    page.fill("#jawInput", "매출보다 예약한 손님과의 약속이 먼저라고 판단했다")
    page.click("#jawGo")
    page.wait_for_timeout(600)
    check(page.locator("#jaw .jp-rule").count() == 1, "답변 → PPR 확정 카드")
    rule = page.inner_text("#jaw .jp-rule")
    check("기준:" in rule and "매출보다" in rule, "PPR 규칙 문장: " + rule[:90])
    check(page.inner_text("#jaw .jp-state") == "이 기기에 저장", "저장 위치 표시(미로그인)")
    stored = page.evaluate("JSON.parse(localStorage.getItem('showcase.ppr.v1')||'[]')")
    check(len(stored) == 1 and stored[0]["answer"].startswith("매출보다"), "로컬 PPR 1건(%d건)" % len(stored))
    check(stored[0]["question"] == qtext, "질문도 함께 저장")
    check(page.eval_on_selector_all("#pprList li", "e => e.length") == 1, "내 PPR 규칙 목록 1건")
    basis = page.inner_text(".jppr-mini dd.is-set")
    check("매출보다" in basis, "⑥ PPR 후보의 기준 칸이 확정 답으로 채워짐")
    page.screenshot(path=os.path.join(OUT, "c-ppr-1440.png"), full_page=False)
    # 다시 쓰기 → 입력창 복원 → 수정 저장(중복 없음)
    page.click("[data-ppr-edit]")
    page.wait_for_timeout(300)
    check(page.eval_on_selector("#jawInput", "e => e.value").startswith("매출보다"), "다시 쓰기 → 기존 답 복원")
    page.fill("#jawInput", "약속을 지키면 다시 온다고 봤다")
    page.click("#jawGo")
    page.wait_for_timeout(500)
    stored = page.evaluate("JSON.parse(localStorage.getItem('showcase.ppr.v1')||'[]')")
    check(len(stored) == 1 and "다시 온다" in stored[0]["answer"], "수정해도 1건(중복 없음)")
    # 새로고침 후에도 PPR 규칙이 남는다
    page.reload(wait_until="load")
    page.wait_for_timeout(600)
    check(page.eval_on_selector_all("#pprList li", "e => e.length") == 1, "새로고침 후에도 PPR 1건")
    # 삭제 — PPR 목록은 ☰ 메뉴의 '오늘의 정리' 화면에 있으므로 그 화면을 연다
    page.evaluate("() => { location.hash = '#digest'; }")
    page.wait_for_timeout(500)
    page.once("dialog", lambda d: d.accept())
    page.click("[data-ppr-del]")
    page.wait_for_timeout(400)
    stored = page.evaluate("JSON.parse(localStorage.getItem('showcase.ppr.v1')||'[]')")
    check(len(stored) == 0, "삭제 후 0건")
    check(page.locator("#pprEmpty").is_visible(), "빈 목록 안내")
    check(len(errs) == 0, "PPR 흐름 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    # ── D · 회원 + analyze 200 ──────────────────────────────────
    ctx, page, errs, seen = new_page(b, 1440, "ko", member=True, analyze="200")
    page.wait_for_timeout(900)
    run_example(page, 2)
    page.wait_for_timeout(900)
    src = page.inner_text(".jsrc")
    check("AI" in src, "analyze 200 → AI 칩 (%s)" % src)
    check(page.locator(".jai").count() == 0, "회원은 AI 토글 줄이 없다")
    cs = cells(page)
    check(any("AI-상황" in c for c in cs) and any("AI-기준" in c for c in cs), "AI 문장이 카드에 반영")
    q = page.inner_text("#jaw .jaw-q")
    check("AI-질문" in q, "AI 추가 질문 반영 (%s)" % q[:50])
    calls = [r for r in seen if "/showcase/analyze" in r.url]
    check(len(calls) == 1, "analyze 호출 1회 (%d)" % len(calls))
    if calls:
        body = json.loads(calls[0].post_data or "{}")
        check(body.get("text", "").startswith("오후 3시"), "payload.text = 메모 원문")
        check(body.get("lang") == "ko", "payload.lang = ko")
        check(isinstance(body.get("context"), dict) and "profileKinds" in body["context"], "payload.context 포함")
    page.screenshot(path=os.path.join(OUT, "d-ai-1440.png"))
    # 회원 PPR 저장 → meta.ppr 전송 · 칩
    page.fill("#jawInput", "약속이 먼저라고 봤다")
    page.click("#jawGo")
    page.wait_for_timeout(700)
    check(page.inner_text("#jaw .jp-state") == "내 계정에 동기화", "회원 저장 → '내 계정에 동기화'")
    posts = [r for r in seen if "/showcase/entries" in r.url and r.method == "POST"]
    meta_ok = False
    for r in posts:
        try:
            body = json.loads(r.post_data or "{}")
        except Exception:
            continue
        for e in body.get("entries", []):
            if e.get("meta", {}).get("ppr", {}).get("answer") == "약속이 먼저라고 봤다":
                meta_ok = True
                check(e["localId"].startswith("ppr-"), "PPR localId = ppr-…")
                check(e["kind"] == "memo" and "기준:" in e["text"], "서버 행: kind=memo, text=규칙 문장")
    check(meta_ok, "POST /v1/showcase/entries 에 meta.ppr 포함")
    check(len(errs) == 0, "회원 흐름 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    # ── E · analyze 404 / 500 / 깨짐 / 모양 부족 / 서버 폴백 → 로컬 폴백 ────
    for kind in ("404", "500", "broken", "shape", "serverfallback"):
        ctx, page, errs, seen = new_page(b, 1440, "ko", member=True, analyze=kind)
        run_example(page, 2)
        page.wait_for_timeout(900)
        cs = cells(page)
        check(len(cs) == 6 and all(c.strip() for c in cs), "[analyze %s] 6칸 그대로 (%d칸)" % (kind, len(cs)))
        check("브라우저" in page.inner_text(".jsrc"), "[analyze %s] 로컬 칩으로 폴백" % kind)
        check(len(errs) == 0, "[analyze %s] 콘솔/페이지 에러 0 (%s)" % (kind, errs[:2]))
        page.screenshot(path=os.path.join(OUT, "e-fallback-%s.png" % kind))
        ctx.close()

    # ── G · 공개 AI 분석이 기본 — 미로그인 방문자가 끄고/다시 켠다 ──────
    ctx, page, errs, seen = new_page(b, 1440, "ko", member=False, analyze="200")
    page.click("button.ex[data-ex='2']")
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=8000)
    page.wait_for_timeout(900)
    check(page.locator(".jai [data-ai-opt='0']").count() == 1, "기본: 미로그인도 AI 분석(끄는 버튼이 보인다)")
    calls = [r for r in seen if "/showcase/analyze" in r.url]
    check(len(calls) >= 1, "기본: analyze 요청 나감 (%d회)" % len(calls))
    check("AI" in page.inner_text(".jsrc"), "기본: AI 칩 (%s)" % page.inner_text(".jsrc"))
    page.click(".jai [data-ai-opt='0']")
    page.wait_for_timeout(600)
    check("브라우저" in page.inner_text(".jsrc"), "'브라우저에서만'으로 끔 (%s)" % page.inner_text(".jsrc"))
    check(page.evaluate("localStorage.getItem('showcase.aiopt.v1')") == "false", "끈 선택을 이 브라우저에 저장")
    page.screenshot(path=os.path.join(OUT, "g-ai-opt-out-1440.png"))
    off_calls = len([r for r in seen if "/showcase/analyze" in r.url])
    page.click(".jai [data-ai-opt='1']")
    page.wait_for_timeout(1200)
    check("AI" in page.inner_text(".jsrc"), "다시 켜면 AI 칩 (%s)" % page.inner_text(".jsrc"))
    check(len([r for r in seen if "/showcase/analyze" in r.url]) > off_calls, "다시 켜면 analyze 호출")
    check(page.evaluate("localStorage.getItem('showcase.aiopt.v1')") == "true", "켠 선택도 저장")
    check(len(errs) == 0, "AI 토글 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    # ── H · Showcase → PRO 연결 링크에 실데이터 파라미터 ─────────
    ctx, page, errs, seen = new_page(b, 1440, "ko")
    page.evaluate("""() => {
      localStorage.setItem('showcase.memos.v1', JSON.stringify([
        { id: 'm-pro-1', ts: Date.now() - 60000, text: '오후 3시에 원두가 2잔 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 떼어 두고 대기 손님에게 할인을 제안했다. 그날 매출은 줄었지만 후기가 좋았다.' },
        { id: 'm-pro-2', ts: Date.now() - 30000, text: '아침에 약 먹고 엉덩이가 덜 아팠다. 내일은 병원에 전화해야겠다.' }
      ]));
      localStorage.setItem('showcase.ppr.v1', JSON.stringify([
        { id: 'ppr-m-pro-1', sourceId: 'm-pro-1', ts: Date.now(), question: '왜?', answer: '약속이 먼저라고 봤다', rule: '원두가 2잔·예약 6명 — 예약 몫을 먼저 떼어 둔다 · 기준: 약속이 먼저라고 봤다', state: 'local' }
      ]));
      localStorage.setItem('showcase.profile.v1', JSON.stringify([
        { id: 'p-work', kind: 'work', title: 'IT · 클라우드 아키텍처 컨설팅', detail: 'SI 20년' }
      ]));
    }""")
    page.reload(wait_until="load")
    page.wait_for_timeout(900)
    page.evaluate("() => { location.hash = '#digest'; }")
    page.wait_for_timeout(500)
    page.wait_for_selector("#pprPro:not([hidden])", timeout=8000)
    href = page.eval_on_selector("#pprPro a", "el => el.getAttribute('href')")
    dec = urllib.parse.unquote(href)
    check(href.startswith("https://pro.aidodo.kr/?"), "PRO 링크 기본 형식")
    check("from=showcase" in href, "from=showcase")
    check("cases=2" in href, "cases=2 (메모 2건)")
    check("ppr=1" in href, "ppr=1")
    check("IT · 아키텍처" in dec, "field=IT · 아키텍처")
    check("know=" in href and "약속이" in dec, "know= 최근 PPR 한 줄")
    hint = page.inner_text("#pprProHint")
    check("2" in hint and "1" in hint, "안내 문구에 건수: " + hint)
    wl = page.eval_on_selector_all("a[href^='https://pro.aidodo.kr/']", "els => els.map(e => e.getAttribute('href'))")
    check(len(wl) >= 2 and all("from=showcase" in h for h in wl), "지갑·푸터 PRO 링크도 파라미터 적용 (%d개)" % len(wl))
    check(len(errs) == 0, "PRO 링크 콘솔 에러 0 (%s)" % errs[:2])
    page.screenshot(path=os.path.join(OUT, "h-pro-link-1440.png"), full_page=False)
    ctx.close()

    # ── I · 전체 삭제·내보내기가 PPR 까지 함께 다룬다 ─────────────
    ctx, page, errs, seen = new_page(b, 1440, "ko")
    page.click("button.ex[data-ex='2']")
    page.click("#goBtn")
    page.wait_for_selector(".jcard")
    page.wait_for_timeout(500)
    open_fold(page)
    page.fill("#jawInput", "약속이 먼저")
    page.click("#jawGo")
    page.wait_for_timeout(500)
    check(page.eval_on_selector_all("#pprList li", "e => e.length") == 1, "삭제 전 PPR 1건")
    page.evaluate("() => { location.hash = '#profile'; }")
    page.wait_for_timeout(700)
    page.once("dialog", lambda d: d.accept())
    page.click("#dataDeleteAll")
    page.wait_for_timeout(600)
    check(page.evaluate("localStorage.getItem('showcase.ppr.v1')") in (None, "[]"), "전체 삭제 → PPR 저장도 비움")
    check(page.eval_on_selector_all("#pprList li", "e => e.length") == 0, "전체 삭제 → PPR 목록 0")
    check(page.eval_on_selector("#pprPro", "el => el.hidden") is True, "전체 삭제 → PRO CTA 숨김")
    check(len(errs) == 0, "전체 삭제 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    b.close()

print("\n".join(notes))
print("\n".join(fails))
print("\n%d checks · %d failed" % (len(notes) + len(fails), len(fails)))
