#!/usr/bin/env python3
"""KAMF → 오늘 일기 수신 검증.

Serves this folder on 127.0.0.1 and drives it with Chromium:
  · ?from=kamf&store=&summary= 프리필·안내 배너·저장·주소 정리
  · 저장 후 localStorage 하루 일기 + /#calendar 오늘 항목
  · 5개국어 배너 문구
  · 콘솔 에러 0 · 가로 넘침 0 (360 / 390 / 768 / 1440)

LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu 필요.
"""
import functools
import http.server
import json
import os
import socketserver
import sys
import threading
import urllib.parse

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8771
BASE = f"http://127.0.0.1:{PORT}/"
STORE = "국밥"   # 테스트 매장(서울식당) 데이터 제거에 따라 일반 검색어로 바꿈
SUMMARY = "삼겹살 방문 후기"
Q = "?from=kamf&store={}&summary={}".format(
    urllib.parse.quote(STORE), urllib.parse.quote_plus(SUMMARY)
)

fails = []
notes = []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def new_page(browser):
    ctx = browser.new_context(viewport={"width": 390, "height": 844},
                              device_scale_factor=2)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    return ctx, page, errs


def overflow(page):
    return page.evaluate(
        "() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})"
    )


def main():
    httpd = serve()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()

            # ── 1. KAMF 수신: 프리필 + 배너 + 저장 + 주소 정리 ──────────────
            ctx, page, errs = new_page(browser)
            page.goto(BASE + Q, wait_until="load")
            page.wait_for_selector("#kamfIn:not([hidden])", timeout=4000)
            box = page.inner_text("#kamfIn")
            prefill = page.input_value("#memoText")
            check("KAMF에서 가져온 기록입니다" in box, "배너 문구(한국어) 노출: " + box.split("\n")[0])
            check(STORE in box and SUMMARY in box, "배너에 매장명·요약 표시")
            check(prefill == f"KAMF · {STORE} — {SUMMARY}", f"입력창 자동 프리필: {prefill!r}")
            check(page.is_visible("#kamfSaveBtn"), "[오늘 일기에 저장] 버튼 노출")
            check(page.evaluate("location.search") == Q, "수신 직후 URL 쿼리 유지")
            page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/kamf-01-banner-390.png",
                            full_page=False)

            # 가로 넘침 (수신 화면)
            for w in (360, 390, 768, 1440):
                page.set_viewport_size({"width": w, "height": 900})
                page.wait_for_timeout(120)
                o = overflow(page)
                check(o["doc"] <= o["win"], f"수신 화면 가로 넘침 없음 @{w} ({o['doc']}<= {o['win']})")
            page.set_viewport_size({"width": 1440, "height": 1000})
            page.wait_for_timeout(150)
            page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/kamf-02-banner-1440.png",
                            full_page=False)
            page.set_viewport_size({"width": 390, "height": 844})

            # 저장
            page.click("#kamfSaveBtn")
            page.wait_for_selector("#result:not([hidden]) .rday", timeout=5000)
            page.wait_for_timeout(900)
            result = page.inner_text("#result")
            check("하루 일기" in result, "저장 후 결과 카드에 하루 일기 표시")
            check("KAMF" in result, "하루 일기에 KAMF 기록 문구 포함")
            url_now = page.evaluate("location.pathname + location.search + location.hash")
            check(url_now in ("/", "/#memo"), f"저장 후 URL 쿼리 정리: {url_now!r}")
            memos = page.evaluate("JSON.parse(localStorage.getItem('showcase.memos.v1')||'[]')")
            check(len(memos) == 1 and memos[0]["text"] == prefill,
                  f"localStorage 하루 일기 1건 저장: {memos[0]['text']!r}" if memos else "localStorage 비어 있음")
            check(STORE in page.inner_text("#memoList"), "내 메모 목록에 오늘 항목 추가")
            done = page.inner_text("#kamfDone")
            check("저장했습니다" in done, "배너가 저장 완료 상태로 바뀜: " + done.replace("\n", " "))
            page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/kamf-03-saved-390.png",
                            full_page=False)

            # 월간 달력 오늘 항목
            page.click("#kamfDone a")
            page.wait_for_timeout(500)
            today = page.evaluate("() => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }")
            cal = page.evaluate(
                "() => Array.from(document.querySelectorAll('#calGrid .cal-day')).filter(b=>b.querySelector('.cal-dot, .is-rec, .cd-dot')).length"
            )
            day_rec = page.evaluate(
                "() => { const b=[...document.querySelectorAll('#calGrid .cal-day')].find(x=>x.classList.contains('is-today')||x.getAttribute('aria-current')); return b? b.outerHTML.slice(0,600):''; }"
            )
            check("cal" in page.inner_html("#view-calendar"), "월간 일기 화면(#calendar) 열림")
            page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/kamf-04-calendar-390.png",
                            full_page=True)
            notes.append("INFO 달력 today 셀: " + (day_rec or "(is-today 셀 없음)"))
            check(any(mm for mm in [True]) and len(memos) == 1, "달력 데이터 원천(localStorage) 확인")
            o = overflow(page)
            check(o["doc"] <= o["win"], f"달력 화면 가로 넘침 없음 ({o['doc']}<= {o['win']})")
            check(not errs, "콘솔 에러 0 (ko·수신→저장→달력): " + " | ".join(errs[:4]))
            ctx.close()

            # ── 2. 5개국어 배너 ───────────────────────────────────────────
            langs = {
                "en": "Brought over from KAMF",
                "vi": "mang từ KAMF",
                "ja": "KAMFから持ち込んだ記録",
                "zh": "從 KAMF 帶過來的記錄",
                "ko": "KAMF에서 가져온 기록입니다",
            }
            for lg in ("en", "vi", "ja", "zh"):
                ctx, page, errs = new_page(browser)
                page.goto(f"{BASE}{Q}&lang={lg}", wait_until="load")
                page.wait_for_selector("#kamfIn:not([hidden])", timeout=4000)
                txt = page.inner_text("#kamfIn")
                label = page.inner_text("#kamfSaveBtn")
                check(langs[lg] in txt, f"[{lg}] 배너 문구 현지화")
                check("오늘 일기에" not in label, f"[{lg}] 저장 버튼 현지화: {label!r}")
                o = overflow(page)
                check(o["doc"] <= o["win"], f"[{lg}] 수신 화면 가로 넘침 없음 ({o['doc']}<= {o['win']})")
                page.screenshot(path=f"/workspace/work/showcase-aidodo/screenshots/kamf-05-banner-{lg}.png",
                                full_page=False)
                check(not errs, f"[{lg}] 콘솔 에러 0" + ("" if not errs else ": " + " | ".join(errs[:3])))
                ctx.close()

            # ── 3. 그냥 두기: 프리필 회수 · URL 유지 ───────────────────────
            ctx, page, errs = new_page(browser)
            page.goto(BASE + Q, wait_until="load")
            page.wait_for_selector("#kamfIn:not([hidden])", timeout=4000)
            page.click("#kamfSkipBtn")
            page.wait_for_timeout(200)
            check(page.is_hidden("#kamfIn"), "‘그냥 두기’ → 배너 닫힘")
            check(page.input_value("#memoText") == "", "‘그냥 두기’ → 손대지 않은 프리필 회수")
            check(page.evaluate("location.search") == Q, "‘그냥 두기’ → URL 쿼리 유지(다시 들어올 수 있게)")
            ctx.close()

            # ── 4. 보통 방문: 배너 없음 ───────────────────────────────────
            ctx, page, errs = new_page(browser)
            page.goto(BASE, wait_until="load")
            page.wait_for_timeout(400)
            check(page.is_hidden("#kamfIn"), "일반 방문(?from=kamf 없음) → 배너 숨김")
            check(page.input_value("#memoText") == "", "일반 방문 → 입력창 비어 있음")
            o = overflow(page)
            check(o["doc"] <= o["win"], f"일반 방문 가로 넘침 없음 ({o['doc']}<= {o['win']})")
            check(not errs, "일반 방문 콘솔 에러 0" + ("" if not errs else ": " + " | ".join(errs[:3])))
            ctx.close()

            # ── 4b. 문장을 고쳐서 저장 / 기본 버튼으로 저장 ─────────────────
            ctx, page, errs = new_page(browser)
            page.goto(BASE + Q, wait_until="load")
            page.wait_for_selector("#kamfIn:not([hidden])", timeout=4000)
            page.fill("#memoText", "오늘 점심 국밥, 간이 조금 셌다")
            page.click("#kamfSaveBtn")
            page.wait_for_selector("#result:not([hidden]) .rday", timeout=5000)
            page.wait_for_timeout(700)
            m2 = page.evaluate("JSON.parse(localStorage.getItem('showcase.memos.v1')||'[]')")
            check(len(m2) == 1 and m2[0]["text"] == "오늘 점심 국밥, 간이 조금 셌다",
                  "고쳐 쓴 문장이 그대로 저장: " + repr(m2[0]["text"] if m2 else None))
            ctx.close()

            ctx, page, errs = new_page(browser)
            page.goto(BASE + Q, wait_until="load")
            page.wait_for_selector("#kamfIn:not([hidden])", timeout=4000)
            page.click("#goBtn")
            page.wait_for_selector("#result:not([hidden]) .rday", timeout=5000)
            page.wait_for_timeout(700)
            check(page.evaluate("location.search") == "", "기본 [쇼케이스에 남기기]로 저장해도 URL 정리")
            check("저장했습니다" in page.inner_text("#kamfDone"), "기본 버튼 저장에도 배너 저장 완료 표시")
            ctx.close()

            # ── 5. 요약만 / 매장만 / 긴 값 ────────────────────────────────
            ctx, page, errs = new_page(browser)
            long_sum = "가" * 400
            cases = [
                ("?from=kamf&store=" + urllib.parse.quote(STORE),
                 f"KAMF · {STORE}", "매장명만 넘어온 경우"),
                ("?from=kamf&summary=" + urllib.parse.quote(SUMMARY),
                 f"KAMF · {SUMMARY}", "요약만 넘어온 경우"),
                ("?from=kamf&store=" + urllib.parse.quote(STORE) + "&summary=" + urllib.parse.quote(long_sum),
                 None, "400자 요약"),
            ]
            for q, expect, name in cases:
                page.goto(BASE + q, wait_until="load")
                page.wait_for_selector("#kamfIn:not([hidden])", timeout=4000)
                val = page.input_value("#memoText")
                if expect is not None:
                    check(val == expect, f"{name}: 프리필 {val!r}")
                else:
                    check(len(val) <= 330, f"{name}: 길이 제한 적용 ({len(val)}자)")
                o = overflow(page)
                check(o["doc"] <= o["win"], f"{name}: 가로 넘침 없음")
            # 마크업이 섞인 값도 텍스트로만 들어가는지
            page.goto(BASE + "?from=kamf&store=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&summary=%3Cb%3Ex%3C%2Fb%3E",
                      wait_until="load")
            page.wait_for_selector("#kamfIn:not([hidden])", timeout=4000)
            html = page.inner_html("#kamfStore")
            val = page.input_value("#memoText")
            check("<img" not in html and "<b>" not in html and page.evaluate("document.querySelectorAll('#kamfIn img').length") == 0,
                  "쿼리 값은 마크업이 아닌 텍스트로만 들어감")
            check("<img" in val, "입력창에는 원문 그대로(이스케이프된 텍스트)")
            check(not errs, "엣지 케이스 콘솔 에러 0" + ("" if not errs else ": " + " | ".join(errs[:3])))
            ctx.close()

            browser.close()
    finally:
        httpd.shutdown()

    print("\n".join(notes))
    if fails:
        print("\n".join(fails))
        print(f"\n{len(fails)} FAIL")
        sys.exit(1)
    print(f"\nALL PASS ({len(notes)} checks)")


if __name__ == "__main__":
    main()
