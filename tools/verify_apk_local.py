#!/usr/bin/env python3
"""apk/index.html — 로컬 정적 서버 검증 (레이아웃·버튼·다운로드 링크·용량 일치).

사용:
  cd work/showcase-aidodo
  (python3 -m http.server 8811 --bind 127.0.0.1 &)
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_apk_local.py
"""
import os
import re
import urllib.request

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/apk/")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT = "/workspace/work/showcase-aidodo/screenshots/apk-2026-12-14"
os.makedirs(OUT, exist_ok=True)

# 기대 파일·용량은 apk/ 폴더의 실제 파일에서 읽는다(버전이 올라가도 그대로 쓴다).
APK_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "apk")
FILES = {f: os.path.getsize(os.path.join(APK_DIR, f)) for f in sorted(os.listdir(APK_DIR)) if f.endswith(".apk")}

ok = 0
fail = []


def check(cond, label):
    global ok
    if cond:
        ok += 1
    else:
        fail.append(label)
        print("FAIL:", label)


def head(path):
    req = urllib.request.Request(BASE + path, method="HEAD")
    with urllib.request.urlopen(req) as r:
        return r.status, r.headers.get("Content-Length"), r.headers.get("Content-Type")


# 1) HTTP: index + 3 apk (HEAD)
status, clen, ctype = head("")
check(status == 200, f"index HTTP {status}")
for name, size in FILES.items():
    try:
        st, cl, ct = head(name)
        check(st == 200, f"{name} HTTP {st}")
        check(cl is not None and int(cl) == size, f"{name} length {cl} != {size}")
        print(f"  {name}: {st} {cl} {ct}")
    except Exception as e:  # noqa: BLE001
        check(False, f"{name} HEAD error {e}")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for w, h, tag in ((390, 844, "390"), (1440, 900, "1440")):
        page = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2 if w == 390 else 1)
        errs = []
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(BASE, wait_until="networkidle")

        title = page.title()
        check("내려받기" in title, f"[{tag}] title: {title}")
        robots = page.get_attribute('meta[name="robots"]', "content") or ""
        check("noindex" in robots and "nofollow" in robots, f"[{tag}] robots meta {robots}")

        links = page.eval_on_selector_all(
            "a.btn",
            "els => els.map(e => ({href: e.getAttribute('href'), dl: e.getAttribute('download'), txt: e.innerText.replace(/\\s+/g,' ').trim(), box: e.getBoundingClientRect().height}))",
        )
        check(len(links) == 3, f"[{tag}] download buttons {len(links)}")
        for l in links:
            check(l["href"] in FILES, f"[{tag}] href {l['href']}")
            check(l["dl"] == l["href"], f"[{tag}] download attr {l['dl']}")
            check(l["box"] >= 52, f"[{tag}] tap height {l['box']}")
            print(f"  [{tag}] button {l['txt']} h={l['box']:.0f}")

        # 해상 경고 문구·설치 안내
        body = page.inner_text("body")
        for phrase in ("출처를 알 수 없는 앱", "다운로드", "내 파일", "설치"):
            check(phrase in body, f"[{tag}] 문구 '{phrase}'")
        check("디버그 테스트 빌드" in body, f"[{tag}] debug notice")

        ov = page.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
        check(ov["sw"] <= ov["iw"] + 1, f"[{tag}] 가로 넘침 {ov}")
        check(len(errs) == 0, f"[{tag}] console errors {errs}")
        page.screenshot(path=f"{OUT}/apk-{tag}.png", full_page=True)
        page.close()
    b.close()

print(f"\n{ok} passed, {len(fail)} failed")
if fail:
    for f in fail:
        print(" -", f)
    raise SystemExit(1)
