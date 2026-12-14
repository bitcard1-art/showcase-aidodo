#!/usr/bin/env python3
"""라이브 https://showcase.aidodo.kr/apk/ 검증 — 버튼 클릭이 실제 다운로드를 시작하는지 포함.

사용:
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_apk_live.py
"""
import os
import urllib.request

from playwright.sync_api import sync_playwright

URL = os.environ.get("URL", "https://showcase.aidodo.kr/apk/")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT = os.environ.get("OUT", "/workspace/work/showcase-aidodo/screenshots/apk-v1.0.4-2026-12-14")

ok = 0
fail = []


def check(cond, label):
    global ok
    if cond:
        ok += 1
    else:
        fail.append(label)
        print("FAIL:", label)


# /apk (no slash) → 301/302 → /apk/
req = urllib.request.Request("https://showcase.aidodo.kr/apk", method="HEAD")
try:
    with urllib.request.urlopen(req) as r:
        check(r.status == 200, f"/apk status {r.status} (redirected: {r.url})")
except Exception as e:  # noqa: BLE001
    check(False, f"/apk error {e}")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for w, h, tag in ((390, 844, "390"), (1440, 900, "1440")):
        page = b.new_page(viewport={"width": w, "height": h}, accept_downloads=True)
        errs = []
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(URL, wait_until="networkidle")
        check("내려받기" in page.title(), f"[{tag}] title")
        robots = page.get_attribute('meta[name="robots"]', "content") or ""
        check("noindex" in robots and "nofollow" in robots, f"[{tag}] robots {robots}")
        btns = page.eval_on_selector_all(
            "a.btn",
            "els => els.map(e => ({href: e.getAttribute('href'), dl: e.getAttribute('download'), txt: e.innerText.replace(/\\s+/g,' ').trim()}))",
        )
        check(len(btns) == 3, f"[{tag}] buttons {len(btns)}")
        ov = page.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1")
        check(ov, f"[{tag}] 가로 넘침")
        check(not errs, f"[{tag}] console errors {errs}")
        page.screenshot(path=f"{OUT}/live-apk-{tag}.png", full_page=True)
        print(f"  [{tag}]", btns)

    # 390 뷰포트에서 첫 버튼 클릭 → 다운로드 이벤트·파일 크기 확인
    page = b.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
    page.goto(URL, wait_until="networkidle")
    expect_href = page.get_attribute("a.btn >> nth=0", "href")
    expect_len = int(urllib.request.urlopen(urllib.request.Request(URL + expect_href, method="HEAD")).headers["Content-Length"])
    with page.expect_download(timeout=60000) as dl_info:
        page.click("a.btn >> nth=0")
    dl = dl_info.value
    path = dl.path()
    size = os.path.getsize(path)
    check(dl.suggested_filename == expect_href, f"download filename {dl.suggested_filename} (기대 {expect_href})")
    check(size == expect_len, f"download size {size} (서버 Content-Length {expect_len})")
    print(f"  click download: {dl.suggested_filename} {size} bytes")
    b.close()

print(f"\n{ok} passed, {len(fail)} failed")
if fail:
    raise SystemExit(1)
