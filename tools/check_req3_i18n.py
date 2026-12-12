#!/usr/bin/env python3
"""필수 3종 문구 — 5개국어 키 누락/한국어 잔존 검사(라이브)."""
import sys
from playwright.sync_api import sync_playwright

CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
KEYS = ["reqTitle", "reqNote", "reqBirth", "reqRegion", "reqRegionPh", "reqGender", "reqSave", "reqPriv",
        "gateText", "gateCta", "reqBadgeDone", "reqBadgeMiss", "reqBadgeShort", "reqEditInCard", "reqNeed",
        "reqBirthBad", "reqBirthFuture", "reqRegionBad", "reqSaved", "reqSavedLocal", "reqSavedSync", "reqSavedQueued"]
bad = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    pg = b.new_context(viewport={"width": 1280, "height": 900}, locale="ko-KR").new_page()
    pg.goto("https://showcase.aidodo.kr/#profile", wait_until="load")
    pg.wait_for_selector("#reqCard", timeout=20000)
    for lang in ("ko", "en", "vi", "ja", "zh"):
        pg.eval_on_selector(".lang-btn[data-lang='%s']" % lang, "el => el.click()")
        pg.wait_for_timeout(200)
        vals = pg.evaluate("(keys) => keys.map(k => [k, I18N.t(k)])", KEYS)
        missing = [k for k, v in vals if v == k or v is None or v == ""]
        hangul = [k for k, v in vals if lang != "ko" and any("\uac00" <= ch <= "\ud7a3" for ch in str(v))]
        print(lang, "keys:", len(vals), "missing:", missing, "korean-left:", hangul)
        if missing or hangul:
            bad.append((lang, missing, hangul))
        # 실제 화면 문구
        print("  ", pg.inner_text("#reqTitle"), "|", pg.inner_text("#reqBadge"), "|", pg.inner_text("#reqSave"))
    b.close()
print("FAIL" if bad else "ALL PASS")
sys.exit(1 if bad else 0)
