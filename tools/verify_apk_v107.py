#!/usr/bin/env python3
"""라이브 https://showcase.aidodo.kr/apk/ 검증 — PRO v1.0.7 배포분.

- 390px·1440px: 제목·robots·버튼 3개·가로 넘침·콘솔 오류·스크린샷
- PRO 카드: v1.0.7·파일 링크·용량
- 390px 에서 PRO 버튼 클릭 → 다운로드 파일명·크기·SHA-256 이 배포본과 일치하는지

사용:
  python3 tools/verify_apk_v107.py
"""
import hashlib
import os
import urllib.request

from playwright.sync_api import sync_playwright

URL = os.environ.get("URL", "https://showcase.aidodo.kr/apk/")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT = os.environ.get(
    "OUT", "/workspace/work/showcase-aidodo/screenshots/apk-v1.0.7-2026-12-14"
)
PRO_FILE = "AIDODO-pro-1.0.7-debug.apk"
PRO_BYTES = 22890435
PRO_SHA = "d44bfb58800fdb1f0f8b7e9d27ab868927cec35cccb8a4f79c80b00fe8c1f134"

ok = 0
fail = []


def check(cond, label):
    global ok
    if cond:
        ok += 1
        print("  ok:", label)
    else:
        fail.append(label)
        print("FAIL:", label)


os.makedirs(OUT, exist_ok=True)

# /apk (no slash) → 301/302 → /apk/
req = urllib.request.Request("https://showcase.aidodo.kr/apk", method="HEAD")
try:
    with urllib.request.urlopen(req) as r:
        check(r.status == 200, f"/apk status {r.status} (redirected: {r.url})")
except Exception as e:  # noqa: BLE001
    check(False, f"/apk error {e}")

# 배포 APK 그대로 받아 해시 대조
req = urllib.request.Request(URL + PRO_FILE, method="GET")
with urllib.request.urlopen(req) as r:
    body = r.read()
check(len(body) == PRO_BYTES, f"APK size {len(body)} = {PRO_BYTES}")
check(hashlib.sha256(body).hexdigest() == PRO_SHA, "APK SHA-256 = 배포본")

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
            "els => els.map(e => ({href: e.getAttribute('href'), "
            "dl: e.getAttribute('download'), "
            "txt: e.innerText.replace(/\\s+/g,' ').trim()}))",
        )
        check(len(btns) == 3, f"[{tag}] buttons {len(btns)}")
        check(
            any(x["href"] == PRO_FILE for x in btns),
            f"[{tag}] PRO 링크 {PRO_FILE}",
        )
        ov = page.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1")
        check(ov, f"[{tag}] 가로 넘침 없음")
        check(not errs, f"[{tag}] console errors {errs}")
        body_txt = page.inner_text("body")
        check("v1.0.7" in body_txt, f"[{tag}] 페이지에 v1.0.7 표기")
        for kw in ("탄이", "입점 자격", "자격증·증명서"):
            check(kw in body_txt, f"[{tag}] 변경사항 문구 '{kw}'")
        page.screenshot(path=f"{OUT}/live-apk-{tag}.png", full_page=True)

    # 390 뷰포트에서 PRO 버튼 클릭 → 다운로드 이벤트·해시 확인
    page = b.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
    page.goto(URL, wait_until="networkidle")
    with page.expect_download(timeout=60000) as dl_info:
        page.click(f'a.btn[href="{PRO_FILE}"]')
    dl = dl_info.value
    path = dl.path()
    size = os.path.getsize(path)
    sha = hashlib.sha256(open(path, "rb").read()).hexdigest()
    check(dl.suggested_filename == PRO_FILE, f"download filename {dl.suggested_filename}")
    check(size == PRO_BYTES, f"download size {size} = {PRO_BYTES}")
    check(sha == PRO_SHA, "download SHA-256 = 배포본")
    print(f"  click download: {dl.suggested_filename} {size} bytes {sha}")
    b.close()

print(f"\n{ok} passed, {len(fail)} failed")
if fail:
    raise SystemExit(1)
