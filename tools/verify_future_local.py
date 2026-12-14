#!/usr/bin/env python3
"""💎 나의 미래자산 (기업가치 분석 · DCF + 멀티플) — 로컬 검증.

사용:
  cd work/showcase-aidodo
  python3 -m http.server 8811 --bind 127.0.0.1 &
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_future_local.py

검증 항목
  A. 서랍(☰) 메뉴 — 첫 항목이 「💎 나의 미래자산」, 5개국어 라벨, 누르면 #future로 이동
  B. 첫 화면 칩 — 「나의 미래자산 · {금액}」, 누르면 #future, 금액이 계산식과 일치
  C. 기업가치 계산 — FCF·DCF 현재가치·멀티플·현재 평가가치·6개월/1년/3년 값·레버 3종을
     파이썬으로 같은 식을 계산해 화면 숫자와 하나씩 대조
  D. 리포트 4부 — ① 두 방법 ② 지표 4개(연간 창출가치·멀티플·할인율·CAGR) ③ 막대 4개 ④ 레버 3개
  E. 투명성 — 산출 가정과 "추정 시뮬레이션·보장 아님" 안내가 화면에 있다
  F. PRO 연결 — 클립보드에 확정 규칙·결정, pro.aidodo.kr?from=showcase&learn=1 링크, 반영 상태
  G. 5개국어 × 390/1440 — 가로 넘침 0 · 콘솔 에러 0 · 번역 키 누락(futXxx) 0
  H. 기록 0건 — 빈 상태 카드 + 첫 화면 칩은 "첫 평가 보기"
"""
import json
import os
import re
import sys
import time

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
OUT = "/workspace/work/showcase-aidodo/screenshots/future-2026-12-14"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
os.makedirs(OUT, exist_ok=True)

DAY = 24 * 3600 * 1000
NOW = int(time.time() * 1000)


def ts(days_ago):
    return time.strftime("%Y-%m-%dT%H:%M:%S.000+00:00", time.gmtime((NOW - days_ago * DAY) / 1000))


ROWS = [
    {"id": "fx-1", "localId": "fx-ai-1", "kind": "memo", "day": "2026-12-14", "ts": ts(0.2),
     "source": "ai-assistant", "meta": {"via": "pickle", "pinned": 1}, "deletedAt": None,
     "text": "[매장 운영 규칙 확정]\n사용자 확정: 예약 손님 몫을 먼저 떼어 두고, 대기 손님에게는 대체 메뉴를 먼저 제안한다."},
    {"id": "fx-2", "localId": "fx-ai-2", "kind": "memo", "day": "2026-12-14", "ts": ts(0.4),
     "source": "ai-assistant", "meta": {"via": "pickle", "pinned": 1}, "deletedAt": None,
     "text": "[2차 진단 방향]\n2차는 단순 모니터링이 아니라 현장에서 바로 쓸 수 있는 확인 절차여야 한다."},
    {"id": "fx-3", "localId": "fx-ai-3", "kind": "memo", "day": "2026-12-14", "ts": ts(0.6),
     "source": "ai-assistant", "meta": {"via": "pickle"}, "deletedAt": None,
     "text": "[피클 연동 확인] AI 비서와 쇼케이스가 정상 연결되었습니다."},
    {"id": "fx-4", "localId": "fx-ppr-1", "kind": "memo", "day": "2026-12-14", "ts": ts(2),
     "source": "showcase",
     "meta": {"ppr": {"lang": "ko", "rule": "예약 확인이 안 됨 · 확인이 되지 않음 — 기준: 원인 확인",
                      "action": "예약 확인이 안됨", "trigger": "예약 확인이 안됨", "answer": "원인 확인",
                      "sourceId": "fx-5"}},
     "deletedAt": None, "text": "예약 확인이 안 됨 · 확인이 되지 않음 — 기준: 원인 확인"},
    {"id": "fx-5", "localId": "fx-5", "kind": "memo", "day": "2026-12-14", "ts": ts(2.1),
     "source": "showcase", "meta": {}, "deletedAt": None, "text": "예약 확인이 안 됨"},
    {"id": "fx-6", "localId": "fx-6", "kind": "memo", "day": "2026-12-14", "ts": ts(3),
     "source": "showcase", "meta": {}, "deletedAt": None, "text": "오늘도 아침 운동 다녀옴"},
    {"id": "fx-7", "localId": "fx-ppr-2", "kind": "memo", "day": "2026-12-13", "ts": ts(9),
     "source": "showcase",
     "meta": {"ppr": {"lang": "ko", "rule": "바쁜 상황 · 일하는 중 — 기준: 손님 응대 먼저",
                      "action": "일한다", "trigger": "일하는 중", "answer": "손님 응대 먼저",
                      "sourceId": "fx-8"}},
     "deletedAt": None, "text": "바쁜 상황 · 일하는 중 — 기준: 손님 응대 먼저"},
    {"id": "fx-8", "localId": "fx-8", "kind": "memo", "day": "2026-12-13", "ts": ts(9.1),
     "source": "showcase", "meta": {}, "deletedAt": None, "text": "일하는 중이었음"},
]

SESSION = {"ok": True, "authenticated": True,
           "user": {"id": "ee08565e-69ae-49c4-b1d3-3e61cd73a618", "email": "bitcard1@gmail.com"}}
LANGS = ["ko", "en", "vi", "ja", "zh"]
DRAWER = {"ko": "나의 미래자산", "en": "My future assets", "vi": "Tài sản tương lai của tôi",
          "ja": "私の未来資産", "zh": "我的未来资产"}
HERO = {"ko": "현재 추정 기업가치", "en": "Estimated worth now", "vi": "Giá trị ước tính hiện tại",
        "ja": "現在の推計企業価値", "zh": "当前估算企业价值"}
PRO_BTN = {"ko": "내 PRO 분신에 자산 반영하기", "en": "Feed this into my PRO twin",
           "vi": "Đưa vào bản sao PRO của tôi", "ja": "私のPRO分身に資産を反映する",
           "zh": "反映到我的 PRO 分身"}
LVER = {"ko": "확정 PPR 규칙 1건 추가", "en": "Add one confirmed PPR rule",
        "vi": "Thêm 1 quy tắc PPR đã chốt", "ja": "確定PPRルールを1件追加", "zh": "新增 1 条已确认 PPR 规则"}
ASSUM = {"ko": "산출 가정", "en": "Assumptions", "vi": "Giả định tính toán", "ja": "算出の前提", "zh": "计算假设"}
HONEST = {"ko": "추정 기업가치 분석 시뮬레이션", "en": "estimated-valuation simulation",
          "vi": "mô phỏng định giá doanh nghiệp", "ja": "推計企業価値のシミュレーション",
          "zh": "估算企业价值模拟"}

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def nfmt(v):
    return f"{round(v):,}"


def expected(rows):
    """화면과 같은 식 — app.js futValue() 를 파이썬으로 옮긴 것."""
    memos = [r for r in rows if not (r.get("meta") or {}).get("ppr")]
    ppr = [r for r in rows if (r.get("meta") or {}).get("ppr")]
    n = len(memos)
    pins = sum(1 for m in memos if (m.get("meta") or {}).get("pinned"))
    rules = len(ppr)
    pickle = sum(1 for m in memos if (m.get("meta") or {}).get("via") == "pickle")
    import datetime
    recent = 0
    for p in ppr:
        t = datetime.datetime.strptime(p["ts"][:19], "%Y-%m-%dT%H:%M:%S").replace(
            tzinfo=datetime.timezone.utc).timestamp() * 1000
        if NOW - t < 28 * DAY:
            recent += 1
    weekly = recent / 4

    def model(rules_, pins_, memos_):
        mins = rules_ * 30 + pins_ * 5 + memos_ * 2
        fcf = mins * 12 * 1000 + rules_ * 120000 + memos_ * 6000
        ai = min(1.0, pickle / memos_) if memos_ else 0
        mult = min(8.0, 1.5 + min(3.0, rules_ * 0.25) + min(1.5, pins_ * 0.15) + min(2.0, ai * 2.0))
        g = min(0.60, weekly * 0.30)
        pv = sum(fcf * (1 + g) ** t / (1.10) ** t for t in (1, 2, 3))
        return {"fcf": fcf, "mult": mult, "g": g, "pv": pv, "value": fcf * mult,
                "mins": mins, "saveY": mins * 12 / 60, "saveVal": mins * 12 * 1000,
                "know": rules_ * 120000 + memos_ * 6000}

    m = model(rules, pins, n)
    d_rule = model(rules + 1, pins, n)["value"] - m["value"]
    d_pin = model(rules, pins + 1, n)["value"] - m["value"]
    d_pro = (min(8.0, m["mult"] + 0.5) - m["mult"]) * m["fcf"]
    m.update({
        "memos": n, "pins": pins, "rules": rules, "pickle": pickle, "weekly": weekly,
        "v6": m["value"] * (1 + m["g"]) ** 0.5,
        "v12": m["value"] * (1 + m["g"]),
        "v36": m["value"] * (1 + m["g"]) ** 3,
        "d_rule": d_rule, "d_pin": d_pin, "d_pro": d_pro,
    })
    return m


def new_page(browser, lang, width=390, empty=False):
    ctx = browser.new_context(viewport={"width": width, "height": 900},
                              permissions=["clipboard-read", "clipboard-write"], locale="ko-KR")
    page = ctx.new_page()
    ctx.add_init_script("try{localStorage.setItem('showcase.sync.v1',JSON.stringify({cursor:{},"
                        "migrated:{'ee08565e-69ae-49c4-b1d3-3e61cd73a618':'2026-12-14T00:00:00.000Z'},"
                        "queue:[],company:''}))}catch(e){}")
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.route(re.compile(r".*/v1/account/session.*"),
               lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(SESSION)))
    body = json.dumps({"ok": True, "serverTime": "2026-12-14T09:00:00.000Z",
                       "since": "1970-01-01T00:00:00.000Z", "limit": 500, "hasMore": False,
                       "entries": {"upserted": [] if empty else ROWS, "deleted": []},
                       "profile": {"upserted": [], "deleted": []}})
    page.route(re.compile(r".*/v1/showcase/sync.*"),
               lambda r: r.fulfill(status=200, content_type="application/json", body=body))
    page.route(re.compile(r".*/v1/showcase/entries$"),
               lambda r: r.fulfill(status=200, content_type="application/json",
                                   body=json.dumps({"ok": True, "entries": [{"localId": "qa"}]})))
    page.route(re.compile(r".*/v1/wallet.*"),
               lambda r: r.fulfill(status=200, content_type="application/json",
                                   body=json.dumps({"ok": True, "wallet": {"balance": 0, "log": []}})))
    page.goto(BASE + "?lang=" + lang + "#future", wait_until="load")
    page.wait_for_selector("#futBody .fut-hero, #futBody .fut-empty", timeout=9000)
    page.wait_for_timeout(700)
    return ctx, page, errs


def overflow(page):
    return page.evaluate("() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")


def real_errors(errs):
    return [e for e in errs if "favicon" not in e and "CORS" not in e and "api.aidodo.kr" not in e
            and "Failed to load resource" not in e]


def run_all(browser):
    exp = expected(ROWS)
    for lang in LANGS:
        for w in (390, 1440):
            ctx, page, errs = new_page(browser, lang, w)
            body = page.inner_text("#futBody")
            head = page.inner_text(".fut-head")
            check(HERO[lang].lower() in body.lower(), f"[{lang}/{w}] 현재 추정 기업가치 제목")
            check(DRAWER[lang] in page.inner_text(".dnav.is-wealth b"), f"[{lang}/{w}] 서랍 메뉴 라벨")
            check(PRO_BTN[lang].lower() in body.lower(), f"[{lang}/{w}] PRO 반영 버튼 문구")
            check(LVER[lang].lower() in body.lower(), f"[{lang}/{w}] ④ 레버 문구")
            check(ASSUM[lang].lower() in body.lower(), f"[{lang}/{w}] 산출 가정 제목")
            check(HONEST[lang].lower() in body.lower(), f"[{lang}/{w}] 정직 안내 문구")
            check(not re.search(r"fut[A-Z][A-Za-z]+", body), f"[{lang}/{w}] 번역 키 누락 없음")
            check(len(re.findall(r"①", body)) and len(re.findall(r"④", body)), f"[{lang}/{w}] ①~④ 구획 표시")
            check("10%" in body, f"[{lang}/{w}] 할인율 10% 표시")
            check(f"{round(exp['g'] * 100)}%" in body, f"[{lang}/{w}] CAGR {round(exp['g'] * 100)}% 표시")
            check(nfmt(exp["value"]) in body, f"[{lang}/{w}] 현재 평가가치 {nfmt(exp['value'])}")
            check(nfmt(exp["pv"]) in body, f"[{lang}/{w}] DCF 현재가치 {nfmt(exp['pv'])}")
            check(nfmt(exp["fcf"]) in body, f"[{lang}/{w}] 연간 창출가치 {nfmt(exp['fcf'])}")
            check(nfmt(exp["v6"]) in body and nfmt(exp["v12"]) in body and nfmt(exp["v36"]) in body,
                  f"[{lang}/{w}] 6개월/1년/3년 값 {nfmt(exp['v6'])} / {nfmt(exp['v12'])} / {nfmt(exp['v36'])}")
            check(nfmt(exp["d_rule"]) in body and nfmt(exp["d_pin"]) in body and nfmt(exp["d_pro"]) in body,
                  f"[{lang}/{w}] 레버 3종 {nfmt(exp['d_rule'])} / {nfmt(exp['d_pin'])} / {nfmt(exp['d_pro'])}")
            check(f"{exp['mult']:.1f}x" in body, f"[{lang}/{w}] 멀티플 {exp['mult']:.1f}x")
            check(f"{exp['rules']}" in head and f"{exp['pins']}" in head, f"[{lang}/{w}] 머리글 합계 {head!r}")
            o = overflow(page)
            check(o == 0, f"[{lang}/{w}] 가로 넘침 0 ({o}px)")
            check(not real_errors(errs), f"[{lang}/{w}] 콘솔 에러 0 {real_errors(errs)[:2]}")
            # 막대 4개 — 높이가 지금 < 6개월 < 1년 < 3년 순으로 커진다
            hs = page.eval_on_selector_all("#futBody .fbar i",
                                           "els => els.map(e => Math.round(e.getBoundingClientRect().height))")
            check(len(hs) == 4 and hs[0] < hs[1] < hs[2] < hs[3], f"[{lang}/{w}] 막대 높이 증가 {hs}")
            page.screenshot(path=f"{OUT}/local-future-{lang}-{w}.png", full_page=(w == 390))
            ctx.close()

    # A. 서랍 첫 항목 + 클릭 이동
    ctx, page, errs = new_page(browser, "ko", 390)
    page.goto(BASE + "?lang=ko#memo", wait_until="load")
    page.wait_for_timeout(1200)
    first = page.eval_on_selector(".drawer-nav .dnav", "e => e.className")
    check("is-wealth" in first, f"서랍 첫 항목이 나의 미래자산 ({first})")
    page.click("#menuBtn")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/local-drawer-390.png", full_page=False)
    page.click(".dnav.is-wealth")
    page.wait_for_timeout(700)
    check(page.evaluate("() => location.hash") == "#future", "서랍 메뉴 → #future 이동")
    check(page.eval_on_selector("#view-future", "e => e.classList.contains('is-on')"), "서랍 메뉴 → 화면 표시")
    check(page.eval_on_selector("#drawer", "e => !e.classList.contains('is-open')"), "이동 뒤 서랍이 닫힌다")

    # B. 첫 화면 칩
    page.goto(BASE + "?lang=ko#memo", wait_until="load")
    page.wait_for_timeout(1400)
    chip = page.inner_text("#futureChip")
    check("나의 미래자산" in chip and nfmt(exp["value"]) in chip, f"첫 화면 칩 문구 = {chip!r}")
    page.screenshot(path=f"{OUT}/local-chip-390.png", full_page=False)
    page.click("#futureChip")
    page.wait_for_timeout(700)
    check(page.evaluate("() => location.hash") == "#future", "칩 → #future 이동")

    # F. PRO 반영
    popup = {}
    page.on("popup", lambda p: popup.setdefault("u", p.url))
    page.click("[data-fut-pro]")
    page.wait_for_timeout(900)
    clip = page.evaluate("() => navigator.clipboard.readText()")
    check("확정 규칙 2건" in clip, f"클립보드에 확정 규칙 2건 ({clip[:40]!r})")
    check("예약 손님 몫을 먼저 떼어" in clip, "클립보드에 대표 결정 문장")
    u = popup.get("u", "")
    check("pro.aidodo.kr" in u and "from=showcase" in u and "learn=1" in u, f"PRO 링크 = {u[:90]}")
    check("반영함" in page.inner_text(".fut-pro-st"), "PRO 반영 상태 문구")
    page.screenshot(path=f"{OUT}/local-pro-390.png", full_page=True)
    ctx.close()

    # H. 기록 0건 — 빈 상태
    ctx, page, errs = new_page(browser, "ko", 390, empty=True)
    check(page.locator("#futBody .fut-empty").count() == 1, "기록 0건 → 빈 상태 카드")
    check("아직 평가할 기록이 없습니다" in page.inner_text("#futBody"), "빈 상태 안내 문구")
    page.goto(BASE + "?lang=ko#memo", wait_until="load")
    page.wait_for_timeout(1000)
    check("첫 평가 보기" in page.inner_text("#futureChip"), f"빈 상태 칩 = {page.inner_text('#futureChip')!r}")
    ctx.close()

    # 새 메모를 남기면 값이 다시 계산된다
    ctx, page, errs = new_page(browser, "ko", 390)
    before = page.inner_text(".fut-hero .fh-v")
    page.goto(BASE + "?lang=ko#memo", wait_until="load")
    page.wait_for_timeout(1200)
    page.fill("#memoText", "[QA 배포 일정] 이번 주 금요일 배포를 월요일로 미루기로 확정: 금요일 배포 중단")
    page.click("#goBtn")
    page.wait_for_timeout(1600)
    chip2 = page.inner_text("#futureChip")
    check(nfmt(exp["value"]) not in chip2, f"새 메모 뒤 칩 금액이 갱신된다 = {chip2!r}")
    page.goto(BASE + "?lang=ko#future", wait_until="load")
    page.wait_for_timeout(1200)
    after = page.inner_text(".fut-hero .fh-v")
    check(after != before, f"새 기록 뒤 현재 평가가치 변화 {before} → {after}")
    check(overflow(page) == 0, "새 기록 뒤 390 넘침 0")
    ctx.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME)
    run_all(browser)
    browser.close()

print("\n".join(notes))
if fails:
    print("\n".join(fails))
    print(f"\n✗ 실패 {len(fails)} · 통과 {len(notes)}")
    sys.exit(1)
print(f"\n✓ 통과 {len(notes)} / 실패 0")
