#!/usr/bin/env python3
"""실전 업무 메모 개편 — 라이브(showcase.aidodo.kr) 검증.

사용:
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_memo_live.py
  (로컬 검증은 tools/verify_memo_local.py)

검증 항목
  A. 배포 자산 — index 가 ?v=20261214memo, sw.js 캐시 showcase-shell-v2026-12-14memo
  B. 실제 Gemini 분석 — 로그인 없이 메모를 남기면 출처 칩이 AI 로 바뀌고 상황 정리·6칸이 AI 문장
  C. 첫 화면 = AI 상황 정리(상황·핵심) · 판단 6단계 기본 접힘 · 펼치면 6칸·PPR 초안·PRO 링크
  D. 정리본 복사 → 클립보드, ⭐ 중요 핀 → 새로고침 후에도 최상단
  E. 390 가로 넘침 0 · 콘솔 에러 0
"""
import json
import os

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "https://showcase.aidodo.kr/")
OUT = "/workspace/work/showcase-aidodo/screenshots/memo-2026-12-14"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    ctx = b.new_context(viewport={"width": 390, "height": 900}, locale="ko-KR",
                        permissions=["clipboard-read", "clipboard-write"])
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text)
            if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.goto(BASE, wait_until="load")
    page.wait_for_timeout(1200)

    # A · 배포 자산
    html = page.content()
    check("app.js?v=20261214memo2" in html, "A · index 가 app.js?v=20261214memo2 를 가리킨다")
    check("styles.css?v=20261214memo2" in html and "i18n.js?v=20261214memo2" in html, "A · styles·i18n 도 같은 버전")
    sw = page.evaluate("""() => fetch('/sw.js').then(r => r.text()).then(t => t.split('\\n')[0] + '|' + (t.match(/var CACHE = '([^']+)'/)||[])[1])""")
    check("showcase-shell-v2026-12-14memo2" in (sw or ""), "A · sw.js 캐시 = showcase-shell-v2026-12-14memo2")

    # B · 실제 Gemini 분석
    page.evaluate("() => { localStorage.removeItem('showcase.memos.v1'); localStorage.removeItem('showcase.ppr.v1'); }")
    page.reload(wait_until="load")
    page.wait_for_timeout(1000)
    page.fill("#memoText", "이동수 이사랑 KREP 모의 전화 테스트를 했다. 발음이 너무 빠르다고 해서 속도를 늦추기로 했다. 내일 수정본을 보내야 한다.")
    page.click("#goBtn")
    page.wait_for_selector(".jcard", timeout=8000)
    ai = False
    for _ in range(40):
        if page.locator("#result .jsrc[data-src='ai']").count() > 0:
            ai = True
            break
        page.wait_for_timeout(400)
    check(ai, "B · 실제 Gemini 분석 도착 — 출처 칩 AI (%s)" % page.inner_text(".jsrc"))
    sum_txt = page.inner_text(".sumcard")
    check("AI 상황 정리" in sum_txt and "상황" in sum_txt, "B · 첫 화면이 AI 상황 정리")
    check(page.locator(".sum-row").count() >= 2, "B · 상황·핵심 줄 (%d줄)" % page.locator(".sum-row").count())
    page.screenshot(path=os.path.join(OUT, "live-ai-390.png"), full_page=True)

    # C · 접힘 → 펼침
    check(page.get_attribute("[data-jfold]", "aria-expanded") == "false", "C · 판단 6단계 기본 접힘")
    page.click("[data-jfold]")
    page.wait_for_timeout(400)
    check(page.locator(".jcell").count() == 6, "C · 펼치면 6칸 (%d)" % page.locator(".jcell").count())
    check(page.locator(".pprd").count() == 1, "C · PPR 초안")
    href = page.get_attribute(".pro-cta", "href") or ""
    check(href.startswith("https://pro.aidodo.kr/?") and "from=showcase" in href, "C · PRO 연결 링크 (%s)" % href[:70])

    # D · 복사 · 핀
    page.click("[data-copy='sum']")
    page.wait_for_timeout(500)
    clip = page.evaluate("() => navigator.clipboard.readText()")
    check(clip.startswith("AI 상황 정리") and "상황:" in clip, "D · 정리본 복사 (live https)")
    page.click("[data-pin]")
    page.wait_for_timeout(500)
    check(page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1')).filter(m => m.pinned).length") == 1,
          "D · ⭐ 중요 핀 켜짐")
    page.reload(wait_until="load")
    page.wait_for_timeout(1200)
    check(page.get_attribute("#memoList li:first-child", "class") == "is-pinned", "D · 새로고침 후에도 핀 최상단")

    # E · 넘침·콘솔
    o = page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")
    check(o["doc"] <= o["win"], "E · 390 가로 넘침 0 (%d<=%d)" % (o["doc"], o["win"]))
    check(len(errs) == 0, "E · 콘솔 에러 0 (%s)" % errs[:3])

    ctx.close()
    b.close()

print("\n".join(notes))
if fails:
    print("\n".join(fails))
    print("\n%d FAIL / %d PASS" % (len(fails), len(notes)))
    raise SystemExit(1)
print("\nALL PASS (%d checks)" % len(notes))
