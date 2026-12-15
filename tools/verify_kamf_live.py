#!/usr/bin/env python3
"""KAMF → 오늘 일기 수신 — 라이브(showcase.aidodo.kr) 검증.

LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu 필요.
"""
import sys
import urllib.parse

from playwright.sync_api import sync_playwright

BASE = "https://showcase.aidodo.kr/"
STORE = "국밥"   # 테스트 매장(서울식당) 데이터 제거에 따라 일반 검색어로 바꿈
SUMMARY = "삼겹살 방문 후기"
Q = "?from=kamf&store={}&summary={}".format(
    urllib.parse.quote(STORE), urllib.parse.quote_plus(SUMMARY)
)
EXT_OK = ("cdn.jsdelivr.net",)  # 서체 CDN 만 외부

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def new_page(browser, w=390, h=844):
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.on("requestfailed", lambda r: errs.append("reqfail " + r.url) if not any(d in r.url for d in EXT_OK) else None)
    return ctx, page, errs


def ov(page):
    return page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()

        ctx, page, errs = new_page(browser)
        page.goto(BASE + Q, wait_until="load")
        page.wait_for_selector("#kamfIn:not([hidden])", timeout=15000)
        box = page.inner_text("#kamfIn")
        prefill = page.input_value("#memoText")
        check("KAMF에서 가져온 기록입니다" in box, "라이브 배너 문구: " + box.split("\n")[0])
        check(STORE in box and SUMMARY in box, "라이브 배너에 매장명·요약")
        check(prefill == f"KAMF · {STORE} — {SUMMARY}", f"라이브 프리필: {prefill!r}")
        sw = page.evaluate("""async () => {
          const r = await navigator.serviceWorker.getRegistration();
          for (let i = 0; i < 20; i++) {
            const keys = await caches.keys();
            if (keys.some(k => /kamf/.test(k)) && r && r.active && r.active.state === 'activated') return keys;
            await new Promise(res => setTimeout(res, 300));
          }
          return await caches.keys();
        }""")
        check(any("kamf" in str(k) for k in sw), "서비스워커 새 캐시(…kamf) 활성")

        for w in (360, 390, 768, 1440):
            page.set_viewport_size({"width": w, "height": 900})
            page.wait_for_timeout(150)
            o = ov(page)
            check(o["doc"] <= o["win"], f"라이브 가로 넘침 없음 @{w} ({o['doc']}<={o['win']})")
        page.set_viewport_size({"width": 390, "height": 844})
        page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/live-kamf-01-390.png")

        page.click("#kamfSaveBtn")
        page.wait_for_selector("#result:not([hidden]) .rday", timeout=8000)
        page.wait_for_timeout(1000)
        res = page.inner_text("#result")
        check("쇼케이스가 쓴 하루 일기" in res, "라이브 저장 후 하루 일기 카드")
        check("KAMF" in res, "라이브 하루 일기에 KAMF 기록 문구")
        url_now = page.evaluate("location.pathname + location.search + location.hash")
        check(url_now in ("/", "/#memo"), f"라이브 저장 후 URL 정리: {url_now!r}")
        memos = page.evaluate("JSON.parse(localStorage.getItem('showcase.memos.v1')||'[]')")
        check(len(memos) == 1 and memos[0]["text"] == prefill, f"라이브 localStorage 1건: {memos[0]['text']!r}")
        page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/live-kamf-02-saved-390.png")

        page.click("#kamfDone a")
        page.wait_for_timeout(600)
        cell = page.evaluate(
            "() => { const b=[...document.querySelectorAll('#calGrid .cal-day')].find(x=>x.getAttribute('aria-current')); return b? b.getAttribute('aria-label')+' | '+b.innerText.replace(/\\n/g,' '):''; }"
        )
        check("기록 1건" in (cell or ""), "라이브 달력 오늘 셀: " + (cell or "(없음)"))
        check("2026년 12월 12일" in page.inner_text("#calMonth") or "12월" in page.inner_text("#calMonth"), "라이브 달력 12월")
        o = ov(page)
        check(o["doc"] <= o["win"], f"라이브 달력 가로 넘침 없음 ({o['doc']}<={o['win']})")
        page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/live-kamf-03-calendar-390.png", full_page=True)
        check(not errs, "라이브 콘솔 에러 0 (ko 수신→저장→달력)" + ("" if not errs else ": " + " | ".join(errs[:5])))
        ctx.close()

        for lg, needle in (("en", "Brought over from KAMF"), ("vi", "mang từ KAMF"),
                           ("ja", "KAMFから持ち込んだ記録"), ("zh", "從 KAMF 帶過來的記錄")):
            ctx, page, errs = new_page(browser)
            page.goto(f"{BASE}{Q}&lang={lg}", wait_until="load")
            page.wait_for_selector("#kamfIn:not([hidden])", timeout=15000)
            check(needle in page.inner_text("#kamfIn"), f"라이브 [{lg}] 현지화")
            o = ov(page)
            check(o["doc"] <= o["win"], f"라이브 [{lg}] 가로 넘침 없음")
            check(not errs, f"라이브 [{lg}] 콘솔 에러 0" + ("" if not errs else ": " + " | ".join(errs[:3])))
            page.screenshot(path=f"/workspace/work/showcase-aidodo/screenshots/live-kamf-04-{lg}.png")
            ctx.close()

        ctx, page, errs = new_page(browser)
        page.goto(BASE, wait_until="load")
        page.wait_for_timeout(600)
        check(page.is_hidden("#kamfIn"), "라이브 일반 방문 → 배너 숨김")
        o = ov(page)
        check(o["doc"] <= o["win"], f"라이브 일반 방문 가로 넘침 없음 ({o['doc']}<={o['win']})")
        check(not errs, "라이브 일반 방문 콘솔 에러 0" + ("" if not errs else ": " + " | ".join(errs[:3])))
        ctx.close()

        browser.close()

    print("\n".join(notes))
    if fails:
        print("\n".join(fails))
        print(f"\n{len(fails)} FAIL")
        sys.exit(1)
    print(f"\nALL PASS ({len(notes)} checks)")


if __name__ == "__main__":
    main()
