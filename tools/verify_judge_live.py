#!/usr/bin/env python3
"""AI 판단 카드 · PPR — 라이브(showcase.aidodo.kr) 검증.

사용:
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu \
    python3 tools/verify_judge_live.py

확인 항목
  A. 5개국어에서 6칸·질문·분석 출처 칩, 공개 AI 분석이 기본이라 analyze 요청이 나간다
  B. 1440·390 가로 넘침 0, 콘솔/페이지 에러 0
  C. 답변 → PPR 확정(이 기기) → 새로고침 유지 → 지우기
  D. 기본 AI 분석 → [브라우저에서만 분석]으로 끄면 로컬 칩, 다시 켜면 실제 POST → 'AI 분석 · Gemini' 칩과 6칸 갱신
"""
import json
import os

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "https://showcase.aidodo.kr/")
OUT = "/workspace/work/showcase-aidodo/screenshots/judge-live"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


LANGS = ("ko", "en", "vi", "ja", "zh")
PPR_HEAD = {"ko": "내 PPR 규칙", "en": "My PPR rules", "vi": "Quy tắc PPR của tôi", "ja": "私のPPRルール", "zh": "我的 PPR 规则"}


def open_page(b, w, lang):
    ctx = b.new_context(viewport={"width": w, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.on("requestfailed", lambda r: errs.append("reqfail " + r.url) if "/showcase/analyze" not in r.url else None)
    seen = []
    page.on("request", lambda r: seen.append(r) if "/v1/showcase/analyze" in r.url else None)
    page.goto(BASE + "?lang=" + lang, wait_until="load")
    page.wait_for_timeout(1200)
    page.evaluate("() => { try { localStorage.removeItem('showcase.memos.v1'); localStorage.removeItem('showcase.ppr.v1'); localStorage.removeItem('showcase.aiopt.v1'); } catch (e) {} }")
    page.reload(wait_until="load")
    page.wait_for_timeout(900)
    return ctx, page, errs, seen


def cells(page):
    return page.eval_on_selector_all(".jcell", "els => els.map(e => e.innerText.replace(/\\n/g,' '))")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    # A · 5개국어 (미로그인 기본 = 브라우저 분석, 전송 없음)
    for lang in LANGS:
        ctx, page, errs, seen = open_page(b, 1440, lang)
        page.click("button.ex[data-ex='2']")
        page.click("#goBtn")
        page.wait_for_selector(".jcard", timeout=15000)
        page.wait_for_timeout(700)
        cs = cells(page)
        check(len(cs) == 6 and all(c.strip() for c in cs), "[%s] 6칸 카드 채움 (%d칸)" % (lang, len(cs)))
        q = page.inner_text("#jaw .jaw-q")
        check(len(q.strip()) > 8, "[%s] 추가 질문: %s" % (lang, q[:50]))
        check(page.inner_text("#pprTitleEl") == PPR_HEAD[lang], "[%s] PPR 목록 제목" % lang)
        check(len(seen) >= 1, "[%s] 미로그인도 analyze 요청(공개 분석 기본, %d)" % (lang, len(seen)))
        check(len(errs) == 0, "[%s] 콘솔 에러 0 (%s)" % (lang, errs[:2]))
        page.screenshot(path=os.path.join(OUT, "a-%s-1440.png" % lang))
        ctx.close()

    # B · 390 / 1440 넘침
    for w in (390, 1440):
        ctx, page, errs, seen = open_page(b, w, "ko")
        page.click("button.ex[data-ex='2']")
        page.click("#goBtn")
        page.wait_for_selector(".jcard", timeout=15000)
        page.wait_for_timeout(600)
        o = page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")
        check(o["doc"] <= o["win"], "가로 넘침 0 @%d (%d<=%d)" % (w, o["doc"], o["win"]))
        page.fill("#jawInput", "약속을 먼저 지키는 게 맞다고 봤다")
        page.click("#jawGo")
        page.wait_for_timeout(600)
        o2 = page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")
        check(o2["doc"] <= o2["win"], "PPR 확정 후 넘침 0 @%d" % w)
        check(page.locator("#jaw .jp-rule").count() == 1, "답변 → PPR 확정 @%d" % w)
        page.screenshot(path=os.path.join(OUT, "b-card-%d.png" % w), full_page=(w == 390))
        ctx.close()

    # C · PPR 유지·삭제
    ctx, page, errs, seen = open_page(b, 1440, "ko")
    page.click("button.ex[data-ex='2']")
    page.click("#goBtn")
    page.wait_for_selector(".jcard")
    page.wait_for_timeout(500)
    page.fill("#jawInput", "매출보다 예약한 손님과의 약속이 먼저라고 판단했다")
    page.click("#jawGo")
    page.wait_for_timeout(600)
    stored = page.evaluate("JSON.parse(localStorage.getItem('showcase.ppr.v1')||'[]')")
    check(len(stored) == 1, "PPR 로컬 1건")
    page.reload(wait_until="load")
    page.wait_for_timeout(900)
    check(page.eval_on_selector_all("#pprList li", "e => e.length") == 1, "새로고침 후 PPR 유지")
    # PPR 목록은 ☰ 메뉴의 '오늘의 정리'(#digest) 화면에 있다(12-14 레이아웃)
    page.evaluate("() => { location.hash = '#digest'; }")
    page.wait_for_timeout(600)
    page.once("dialog", lambda d: d.accept())
    page.click("[data-ppr-del]")
    page.wait_for_timeout(500)
    check(page.eval_on_selector_all("#pprList li", "e => e.length") == 0, "PPR 삭제")
    check(len(errs) == 0, "PPR 흐름 콘솔 에러 0 (%s)" % errs[:2])
    ctx.close()

    # D · 기본 AI 분석 → 끄기(브라우저에서만) → 다시 켜기 → 실제 Gemini
    ctx, page, errs, seen = open_page(b, 1440, "ko")
    page.click("button.ex[data-ex='2']")
    page.click("#goBtn")
    page.wait_for_selector(".jcard")
    page.wait_for_timeout(3500)
    chip0 = page.inner_text(".jsrc")
    check("AI" in chip0, "기본(미로그인)도 AI 칩 (%s)" % chip0)
    check(len(seen) >= 1, "기본: analyze 실제 호출 (%d)" % len(seen))
    ai_cells = cells(page)
    page.click(".jai [data-ai-opt='0']")
    page.wait_for_timeout(900)
    chip_off = page.inner_text(".jsrc")
    check("브라우저" in chip_off, "[브라우저에서만] → 로컬 칩 (%s)" % chip_off)
    local_cells = cells(page)
    page.click(".jai [data-ai-opt='1']")
    page.wait_for_timeout(3500)
    after = cells(page)
    chip = page.inner_text(".jsrc")
    check("AI" in chip, "다시 켜면 AI 칩 (%s)" % chip)
    check(len(seen) >= 2, "다시 켜면 analyze 실제 호출 (%d)" % len(seen))
    check(local_cells != ai_cells or after != local_cells, "AI 결과로 6칸이 갱신됨")
    print("LIVE AI CHIP:", chip)
    print("LIVE AI CELLS:", json.dumps(after, ensure_ascii=False, indent=1)[:900])
    check(len(errs) == 0, "AI 흐름 콘솔 에러 0 (%s)" % errs[:2])
    page.screenshot(path=os.path.join(OUT, "d-live-ai-1440.png"))
    page.locator(".jcard").screenshot(path=os.path.join(OUT, "d-live-card-1440.png"))
    ctx.close()

    # E · 쇼케이스의 PRO 링크 → pro.aidodo.kr 배너·초안 채우기
    ctx, page, errs, seen = open_page(b, 1440, "ko")
    page.click("button.ex[data-ex='2']")
    page.click("#goBtn")
    page.wait_for_selector(".jcard")
    page.wait_for_timeout(500)
    page.fill("#jawInput", "약속을 먼저 지키는 게 좋아서")
    page.click("#jawGo")
    page.wait_for_timeout(800)
    # PRO CTA 도 '오늘의 정리'(#digest) 화면에 있다(12-14 레이아웃)
    page.evaluate("() => { location.hash = '#digest'; }")
    page.wait_for_timeout(600)
    page.wait_for_selector("#pprPro:not([hidden])", timeout=8000)
    href = page.eval_on_selector("#pprPro a", "el => el.getAttribute('href')")
    check(href.startswith("https://pro.aidodo.kr/?") and "from=showcase" in href, "라이브 PRO 링크: " + href[:90])
    ctx2 = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    p2 = ctx2.new_page()
    perrs = []
    p2.on("pageerror", lambda e: perrs.append(str(e)))
    p2.goto(href, wait_until="load", timeout=45000)
    p2.wait_for_timeout(1800)
    check(p2.eval_on_selector("#scIn", "el => el.hidden") is False, "PRO 상단 배너 표시")
    status = p2.inner_text("#scInStatus")
    check("쇼케이스에서" in status, "PRO 상태 문구: " + status[:60])
    p2.click("#scInFill")
    p2.wait_for_timeout(900)
    know = p2.eval_on_selector("#twinKnow", "el => el.value")
    check("약속" in know, "PRO 노하우 한 줄 채움: " + know[:40])
    check(len(perrs) == 0, "PRO 페이지 스크립트 에러 0")
    p2.screenshot(path=os.path.join(OUT, "e-pro-connect-1440.png"))
    ctx2.close()
    ctx.close()

    b.close()

print("\n".join(notes))
print("\n".join(fails))
print("\n%d checks · %d failed" % (len(notes) + len(fails), len(fails)))
