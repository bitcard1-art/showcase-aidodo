#!/usr/bin/env python3
"""💎 나의 미래자산 — 라이브(https://showcase.aidodo.kr) 검증.

사용:
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_future_live.py

· 로그인하지 않고(localStorage 에만) 표본 기록·규칙을 넣어 화면을 확인한다 — 계정에는 아무것도 쓰지 않는다.
· 확인: 배포 자산 버전, 서랍 첫 메뉴, 첫 화면 칩, ①~④ 값(같은 식으로 계산해 대조), 5개국어, 넘침·콘솔 에러, 빈 상태.
"""
import os
import re
import sys
import time

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "https://showcase.aidodo.kr/")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT = "/workspace/work/showcase-aidodo/screenshots/future-2026-12-14"
os.makedirs(OUT, exist_ok=True)

DAY = 24 * 3600 * 1000
NOW = int(time.time() * 1000)
LANGS = ["ko", "en", "vi", "ja", "zh"]
DRAWER = {"ko": "나의 미래자산", "en": "My future assets", "vi": "Tài sản tương lai của tôi",
          "ja": "私の未来資産", "zh": "我的未来资产"}
HERO = {"ko": "현재 추정 기업가치", "en": "Estimated worth now", "vi": "Giá trị ước tính hiện tại",
        "ja": "現在の推計企業価値", "zh": "当前估算企业价值"}

MEMOS = [
    {"id": "lv-1", "text": "[매장 운영 규칙 확정]\n사용자 확정: 예약 손님 몫을 먼저 떼어 두고, 대기 손님에게는 대체 메뉴를 먼저 제안한다.",
     "ts": NOW - int(0.2 * DAY), "day": "2026-12-14", "via": "pickle", "pinned": 1},
    {"id": "lv-2", "text": "[2차 진단 방향]\n사용자 판단: 2차는 현장에서 바로 쓸 수 있는 확인 절차여야 한다.",
     "ts": NOW - int(0.4 * DAY), "day": "2026-12-14", "via": "pickle", "pinned": 1},
    {"id": "lv-3", "text": "[피클 연동 확인] AI 비서와 쇼케이스가 정상 연결되었습니다.",
     "ts": NOW - int(0.6 * DAY), "day": "2026-12-14", "via": "pickle"},
    {"id": "lv-4", "text": "예약 확인이 안 됨", "ts": NOW - int(2.1 * DAY), "day": "2026-12-14"},
    {"id": "lv-5", "text": "오늘도 아침 운동 다녀옴", "ts": NOW - int(3 * DAY), "day": "2026-12-14"},
    {"id": "lv-6", "text": "일하는 중이었음", "ts": NOW - int(9.1 * DAY), "day": "2026-12-13"},
]
PPR = [
    {"id": "lv-p1", "rule": "예약 확인이 안 됨 · 확인이 되지 않음 — 기준: 원인 확인",
     "answer": "원인 확인", "trigger": "예약 확인이 안 됨", "action": "예약 확인이 안됨",
     "question": "예약 확인이 안 될 때 무엇을 먼저 보나요?", "ts": NOW - int(2 * DAY),
     "sourceId": "lv-4", "state": "local", "competencies": ["고객 응대"]},
    {"id": "lv-p2", "rule": "바쁜 상황 · 일하는 중 — 기준: 손님 응대 먼저",
     "answer": "손님 응대 먼저", "trigger": "일하는 중", "action": "일한다",
     "question": "바쁠 때 무엇을 먼저 보나요?", "ts": NOW - int(9 * DAY),
     "sourceId": "lv-6", "state": "local", "competencies": ["고객 응대"]},
]

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def nfmt(v):
    return f"{round(v):,}"


def expected():
    memos, ppr = MEMOS, PPR
    n = len(memos)
    pins = sum(1 for m in memos if m.get("pinned"))
    rules = len(ppr)
    pickle = sum(1 for m in memos if m.get("via") == "pickle")
    recent = sum(1 for p in ppr if NOW - p["ts"] < 28 * DAY)
    weekly = recent / 4

    def model(r, p, m):
        mins = r * 30 + p * 5 + m * 2
        fcf = mins * 12 * 1000 + r * 120000 + m * 6000
        ai = min(1.0, pickle / m) if m else 0
        mult = min(8.0, 1.5 + min(3.0, r * 0.25) + min(1.5, p * 0.15) + min(2.0, ai * 2.0))
        g = min(0.60, weekly * 0.30)
        pv = sum(fcf * (1 + g) ** t / 1.10 ** t for t in (1, 2, 3))
        return {"fcf": fcf, "mult": mult, "g": g, "pv": pv, "value": fcf * mult, "mins": mins}

    m = model(rules, pins, n)
    m.update({"d_rule": model(rules + 1, pins, n)["value"] - m["value"],
              "d_pin": model(rules, pins + 1, n)["value"] - m["value"],
              "d_pro": (min(8.0, m["mult"] + 0.5) - m["mult"]) * m["fcf"]})
    m.update({"v6": m["value"] * (1 + m["g"]) ** 0.5,
              "v12": m["value"] * (1 + m["g"]),
              "v36": m["value"] * (1 + m["g"]) ** 3})
    return m


def seed_js():
    import json as _j
    return ("try{localStorage.setItem('showcase.memos.v1',%s);"
            "localStorage.setItem('showcase.ppr.v1',%s);"
            "localStorage.removeItem('showcase.sync.v1');}catch(e){}"
            % (_j.dumps(_j.dumps(MEMOS)), _j.dumps(_j.dumps(PPR))))


def open_page(b, lang, width, seed=True):
    ctx = b.new_context(viewport={"width": width, "height": 900}, locale="ko-KR",
                        permissions=["clipboard-read", "clipboard-write"])
    page = ctx.new_page()
    if seed:
        ctx.add_init_script(seed_js())
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.goto(BASE + "?lang=" + lang + "#future", wait_until="load")
    page.wait_for_selector("#futBody .fut-hero, #futBody .fut-empty", timeout=15000)
    page.wait_for_timeout(900)
    return ctx, page, errs


def overflow(page):
    return page.evaluate("() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")


def real_errors(errs):
    return [e for e in errs if "favicon" not in e and "Failed to load resource" not in e]


def run(b):
    exp = expected()

    # 배포 자산 — 새 화면 코드가 라이브에 있다
    ctx = b.new_context()
    page = ctx.new_page()
    app = page.goto(BASE + "assets/app.js?v=20261214fut1").text()
    check("futValue" in app and "FUT_DISC" in app, "라이브 app.js 에 기업가치 계산식이 있다")
    html = page.goto(BASE).text()
    check('data-view="future"' in html and "drawerFuture" in html, "라이브 index.html 에 화면·메뉴가 있다")
    i18n = page.goto(BASE + "assets/i18n.js?v=20261214fut1").text()
    check("drawerFuture" in i18n and "futHonest" in i18n, "라이브 i18n.js 에 5개국어 키가 있다")
    ctx.close()

    for lang in LANGS:
        for w in (390, 1440):
            ctx, page, errs = open_page(b, lang, w)
            body = page.inner_text("#futBody")
            check(HERO[lang].lower() in body.lower(), f"[{lang}/{w}] 현재 추정 기업가치 제목")
            check(DRAWER[lang] in page.inner_text(".dnav.is-wealth b"), f"[{lang}/{w}] 서랍 메뉴 라벨")
            check(not re.search(r"fut[A-Z][A-Za-z]+", body), f"[{lang}/{w}] 번역 키 누락 없음")
            check(nfmt(exp["value"]) in body, f"[{lang}/{w}] 현재 평가가치 {nfmt(exp['value'])}")
            check(nfmt(exp["pv"]) in body, f"[{lang}/{w}] DCF 현재가치 {nfmt(exp['pv'])}")
            check(nfmt(exp["fcf"]) in body, f"[{lang}/{w}] 연간 창출가치 {nfmt(exp['fcf'])}")
            check(nfmt(exp["v6"]) in body and nfmt(exp["v12"]) in body and nfmt(exp["v36"]) in body,
                  f"[{lang}/{w}] 6개월/1년/3년 {nfmt(exp['v6'])} / {nfmt(exp['v12'])} / {nfmt(exp['v36'])}")
            check(nfmt(exp["d_rule"]) in body and nfmt(exp["d_pin"]) in body and nfmt(exp["d_pro"]) in body,
                  f"[{lang}/{w}] 레버 3종 {nfmt(exp['d_rule'])} / {nfmt(exp['d_pin'])} / {nfmt(exp['d_pro'])}")
            check(f"{exp['mult']:.1f}x" in body, f"[{lang}/{w}] 멀티플 {exp['mult']:.1f}x")
            o = overflow(page)
            check(o == 0, f"[{lang}/{w}] 가로 넘침 0 ({o}px)")
            check(not real_errors(errs), f"[{lang}/{w}] 콘솔 에러 0 {real_errors(errs)[:2]}")
            hs = page.eval_on_selector_all("#futBody .fbar i",
                                           "els => els.map(e => Math.round(e.getBoundingClientRect().height))")
            check(len(hs) == 4 and hs[0] < hs[1] < hs[2] < hs[3], f"[{lang}/{w}] 막대 높이 증가 {hs}")
            if w == 390:
                page.screenshot(path=f"{OUT}/live-future-{lang}-390.png", full_page=True)
            else:
                page.screenshot(path=f"{OUT}/live-future-{lang}-1440.png", full_page=False)
            ctx.close()

    # 서랍 첫 항목 → 이동 / 첫 화면 칩
    ctx, page, errs = open_page(b, "ko", 390)
    first = page.eval_on_selector(".drawer-nav .dnav", "e => e.className")
    check("is-wealth" in first, f"라이브 서랍 첫 항목이 나의 미래자산 ({first})")
    page.click("#menuBtn")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/live-drawer-390.png", full_page=False)
    page.click(".dnav.is-wealth")
    page.wait_for_timeout(700)
    check(page.evaluate("() => location.hash") == "#future", "라이브 서랍 메뉴 → #future")
    page.goto(BASE + "?lang=ko#memo", wait_until="load")
    page.wait_for_timeout(1500)
    chip = page.inner_text("#futureChip")
    check("나의 미래자산" in chip and nfmt(exp["value"]) in chip, f"라이브 첫 화면 칩 = {chip!r}")
    page.screenshot(path=f"{OUT}/live-chip-390.png", full_page=False)
    page.click("#futureChip")
    page.wait_for_timeout(700)
    check(page.evaluate("() => location.hash") == "#future", "라이브 칩 → #future")

    # PRO 반영 — 클립보드·새 탭
    popup = {}
    page.on("popup", lambda p: popup.setdefault("u", p.url))
    page.click("[data-fut-pro]")
    page.wait_for_timeout(1000)
    clip = page.evaluate("() => navigator.clipboard.readText()")
    check("확정 규칙 2건" in clip, f"라이브 클립보드에 확정 규칙 2건 ({clip[:40]!r})")
    u = popup.get("u", "")
    check("pro.aidodo.kr" in u and "from=showcase" in u, f"라이브 PRO 링크 = {u[:90]}")
    ctx.close()

    # 빈 상태(기록 0건)
    ctx, page, errs = open_page(b, "ko", 390, seed=False)
    check(page.locator("#futBody .fut-empty").count() == 1, "라이브 기록 0건 → 빈 상태 카드")
    page.screenshot(path=f"{OUT}/live-future-empty-390.png", full_page=True)
    ctx.close()


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    run(b)
    b.close()

print("\n".join(notes))
if fails:
    print("\n".join(fails))
    print(f"\n✗ 실패 {len(fails)} · 통과 {len(notes)}")
    sys.exit(1)
print(f"\n✓ 통과 {len(notes)} / 실패 0")
