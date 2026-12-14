#!/usr/bin/env python3
"""오늘의 내 판단 리포트 v2 (💎 판단 자산 · ① 결정 · ② 할 일 · ③ PRO 반영) — 로컬 검증.

사용:
  cd work/showcase-aidodo
  python3 -m http.server 8811 --bind 127.0.0.1 &
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_report_local.py

검증 항목
  A. 머리글 합계 — 서버 8건 = 기록 6 + 규칙 2 (+피클 3) 로 숫자가 맞아떨어진다
  B. 💎 판단 자산 — 지수·Lv·절감 시간·분신 자산·PRO 게이지·6개월/1년 시뮬레이션·성장 배지
     (계산식이 화면 문구와 일치하는지 파이썬으로 같은 식을 계산해 대조)
  C. ① 결정 — 메모 원문에서 뽑은 결정 문장이 그대로 보이고, 표지 없는 테스트 메모는 빠진다
  D. ② 할 일 — 체크 → 완료 수 반영 → 새로고침 유지
  E. ③ PRO 반영 — 클립보드에 확정 규칙·결정이 실제로 담기고 pro.aidodo.kr?from=showcase 링크가 열린다
  F. 5개국어 × 390/1440 — 가로 넘침 0 · 콘솔 에러 0 · 번역 키 누락(repXxx 노출) 0
  G. 빈 상태(기록 0건)는 기존 안내 카드 그대로
"""
import json
import math
import os
import re
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
OUT = "/workspace/work/showcase-aidodo/screenshots/report-2026-12-14"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
ROWS = FIXTURE = [
    {"id": "fixture-1", "localId": "ai-1797236504399-8v0o", "kind": "memo", "day": "2026-12-14",
     "ts": "2026-12-14T08:21:44.309+00:00", "photoFileId": None, "source": "ai-assistant",
     "meta": {"via": "pickle", "agent": "pickle", "pinned": 1}, "deletedAt": None,
     "createdAt": "2026-12-14T08:21:44.309+00:00", "updatedAt": "2026-12-14T08:21:45.000+00:00",
     "text": "[샘플 매장 운영 규칙 확정]\n사용자 확정: 예약 손님 몫을 먼저 떼어 두고, 대기 손님에게는 대체 메뉴를 먼저 제안한다. 다음 주부터 이 순서로 간다."},
    {"id": "fixture-2", "localId": "ai-1797235231250-mxgd", "kind": "memo", "day": "2026-12-14",
     "ts": "2026-12-14T08:00:31.158+00:00", "photoFileId": None, "source": "ai-assistant",
     "meta": {"via": "pickle", "agent": "pickle", "pinned": 1}, "deletedAt": None,
     "createdAt": "2026-12-14T08:00:31.158+00:00", "updatedAt": "2026-12-14T08:00:31.000+00:00",
     "text": "[샘플 2차 진단 방향]\n사용자 판단: 2차는 단순 모니터링이 아니라, 현장에서 바로 쓸 수 있는 확인 절차여야 한다."},
    {"id": "fixture-3", "localId": "ai-1797233921960-tfsh", "kind": "memo", "day": "2026-12-14",
     "ts": "2026-12-14T07:38:41.492+00:00", "photoFileId": None, "source": "ai-assistant",
     "meta": {"via": "pickle", "agent": "pickle"}, "deletedAt": None,
     "createdAt": "2026-12-14T07:38:41.492+00:00", "updatedAt": "2026-12-14T07:38:42.000+00:00",
     "text": "[피클 연동 테스트] AI 비서와 쇼케이스가 정상 연결되었습니다."},
    {"id": "fixture-4", "localId": "ppr-1797218287070-f84j", "kind": "memo", "day": "2026-12-14",
     "ts": "2026-12-14T03:19:12.038+00:00", "photoFileId": None, "source": "showcase",
     "meta": {"ppr": {"lang": "ko", "rule": "예약 확인이 안 됨 · 확인이 되지 않음 — 기준: 원인 확인",
                      "action": "예약 확인이 안됨", "trigger": "예약 확인이 안됨", "competencies": ["고객 응대"],
                      "answer": "원인 확인", "sourceId": "1797218287070-f84j"}},
     "deletedAt": None, "createdAt": "2026-12-14T03:19:12.038+00:00", "updatedAt": "2026-12-14T03:19:12.000+00:00",
     "text": "예약 확인이 안 됨 · 확인이 되지 않음 — 기준: 원인 확인"},
    {"id": "fixture-5", "localId": "1797218287070-f84j", "kind": "memo", "day": "2026-12-14",
     "ts": "2026-12-14T03:18:07.070+00:00", "photoFileId": None, "source": "showcase", "meta": {},
     "deletedAt": None, "createdAt": "2026-12-14T03:18:07.070+00:00", "updatedAt": "2026-12-14T03:18:09.000+00:00",
     "text": "예약 확인이 안 됨"},
    {"id": "fixture-6", "localId": "1797218180111-ttmw", "kind": "memo", "day": "2026-12-14",
     "ts": "2026-12-14T03:16:20.111+00:00", "photoFileId": None, "source": "showcase", "meta": {},
     "deletedAt": None, "createdAt": "2026-12-14T03:16:20.111+00:00", "updatedAt": "2026-12-14T03:16:23.000+00:00",
     "text": "오늘도 아침 운동 다녀옴"},
    {"id": "fixture-7", "localId": "ppr-1797139285383-01o1", "kind": "memo", "day": "2026-12-13",
     "ts": "2026-12-13T05:22:23.181+00:00", "photoFileId": None, "source": "showcase",
     "meta": {"ppr": {"lang": "ko", "rule": "바쁜 상황 · 일하는 중 — 기준: 손님 응대 먼저",
                      "action": "일한다", "trigger": "일하는 중", "competencies": ["고객 응대"],
                      "answer": "손님 응대 먼저", "sourceId": "1797139285383-01o1"}},
     "deletedAt": None, "createdAt": "2026-12-13T05:22:23.181+00:00", "updatedAt": "2026-12-13T05:22:23.000+00:00",
     "text": "바쁜 상황 · 일하는 중 — 기준: 손님 응대 먼저"},
    {"id": "fixture-8", "localId": "1797139285383-01o1", "kind": "memo", "day": "2026-12-13",
     "ts": "2026-12-13T05:21:25.383+00:00", "photoFileId": None, "source": "showcase", "meta": {},
     "deletedAt": None, "createdAt": "2026-12-13T05:21:25.383+00:00", "updatedAt": "2026-12-13T05:21:25.000+00:00",
     "text": "일하는 중이었음"},
]
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


SESSION = {"ok": True, "authenticated": True,
           "user": {"id": "ee08565e-69ae-49c4-b1d3-3e61cd73a618", "email": "bitcard1@gmail.com"}}
LANGS = ["ko", "en", "vi", "ja", "zh"]
WEALTH_K = {"ko": "내 판단 자산 가치", "en": "My judgment asset value",
            "vi": "tài sản phán đoán", "ja": "私の判断資産価値", "zh": "我的判断资产价值"}
ACT_H = {"ko": "내일 바로 할 일", "en": "Do tomorrow", "vi": "Việc làm ngay mai",
         "ja": "明日すぐやること", "zh": "明天就做的事"}
PRO_BTN = {"ko": "내 PRO 분신에 학습 반영하기", "en": "Feed it into my PRO twin",
           "vi": "Đưa vào bản sao PRO", "ja": "私のPRO分身に学習として反映する",
           "zh": "反映到我的 PRO 分身"}


def sync_body():
    return json.dumps({
        "ok": True, "serverTime": "2026-12-14T09:00:00.000Z", "since": "1970-01-01T00:00:00.000Z",
        "limit": 500, "hasMore": False, "nextSince": "2026-12-14T09:00:00.000Z",
        "entries": {"upserted": ROWS, "deleted": []},
        "profile": {"upserted": [], "deleted": []},
    })


def new_page(browser, lang, width=390, empty=False, clipboard=True):
    ctx = browser.new_context(viewport={"width": width, "height": 900},
                              permissions=(["clipboard-read", "clipboard-write"] if clipboard else []),
                              locale="ko-KR")
    page = ctx.new_page()
    # 이미 이관을 마친 계정 상태로 시작한다(안내 토스트가 화면을 가리지 않게).
    ctx.add_init_script("try{localStorage.setItem('showcase.sync.v1',JSON.stringify({cursor:{},migrated:{'ee08565e-69ae-49c4-b1d3-3e61cd73a618':'2026-12-14T00:00:00.000Z'},queue:[],company:''}))}catch(e){}")
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.route(re.compile(r".*/v1/account/session.*"),
               lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(SESSION)))
    body = json.dumps({"ok": True, "serverTime": "2026-12-14T09:00:00.000Z", "since": "1970-01-01T00:00:00.000Z",
                       "limit": 500, "hasMore": False, "nextSince": "2026-12-14T09:00:00.000Z",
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
    page.goto(BASE + "?lang=" + lang + "#digest", wait_until="load")
    page.wait_for_selector("#repCard .rep-wealth, #repCard.is-empty", timeout=9000)
    page.wait_for_timeout(700)
    return ctx, page, errs


def overflow(page):
    return page.evaluate("() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")


def real_errors(errs):
    return [e for e in errs if "favicon" not in e and "CORS" not in e and "api.aidodo.kr" not in e
            and "Failed to load resource" not in e]


def expected_numbers():
    """화면과 같은 식 — 확정 규칙 2 · ⭐핀 2 · 기록 6."""
    memos = [r for r in ROWS if not (r.get("meta") or {}).get("ppr")]
    ppr = [r for r in ROWS if (r.get("meta") or {}).get("ppr")]
    rules, pins, n = len(ppr), sum(1 for m in memos if (m.get("meta") or {}).get("pinned")), len(memos)
    score = round(rules * 12 + pins * 4 + n * 1.5 + 20)
    lv = max(1, min(20, int(math.sqrt(score / 12))))
    return {"rules": rules, "pins": pins, "memos": n, "score": score, "lv": lv,
            "mins": rules * 30 + pins * 5, "total": rules + n}


def run_all(browser):
    exp = expected_numbers()
    for lang in LANGS:
        for w in (390, 1440):
            ctx, page, errs = new_page(browser, lang, w)
            head = page.inner_text("#repCount")
            card = page.inner_text("#repCard")
            if lang == "ko":
                check("8건" in head and "기록 6" in head and "규칙 2" in head, f"[{lang}/{w}] 머리글 합계 = {head!r}")
                check("피클 3" in head, f"[{lang}/{w}] 피클에서 온 기록 수 표시 = {head!r}")
                check(f"Lv.{exp['lv']} · {exp['score']}점" in card, f"[{lang}/{w}] 지수 Lv/점 = {exp['lv']}/{exp['score']}")
                check("1시간 10분" in card, f"[{lang}/{w}] 절감 시간 = 1시간 10분 (규칙2×30+핀2×5)")
                check("규칙 2건" in card, f"[{lang}/{w}] 분신 학습 자산 = 규칙 2건")
                check("PRO 분신 자산" in card and "%" in card, f"[{lang}/{w}] PRO 게이지 %")
                check("6개월 후" in card and "1년 후" in card, f"[{lang}/{w}] 6개월·1년 시뮬레이션")
                check("🚀" in card or "이번 주 기록을" in card, f"[{lang}/{w}] 성장 배지 (시작/성장 표시)")
                check("매출·수익이 아니며" in card, f"[{lang}/{w}] 정직 표기(매출 아님)")
                check("예약 손님 몫을 먼저 떼어" in card, f"[{lang}/{w}] ① 결정에 실제 메모 문장")
                check("현장에서 바로 쓸 수 있는 확인 절차" in card, f"[{lang}/{w}] ① 결정에 두 번째 판단 문장")
                check(page.locator(".rep-dec-li").count() == 2, f"[{lang}/{w}] ① 결정 2건 (테스트 메모 제외)")
                check("AI 비서와 쇼케이스가 정상 연결" not in card, f"[{lang}/{w}] 연동 테스트 메모는 결정으로 올리지 않음")
                check(card.count("놓친 점") >= 1 or card.count("할 일") >= 1, f"[{lang}/{w}] ② 항목 라벨")
                check(page.locator("[data-rep-check]").count() == 2, f"[{lang}/{w}] ② 체크 항목 2개")
                check(page.locator("[data-rep-pro]").count() == 1, f"[{lang}/{w}] ③ PRO 버튼")
            check(WEALTH_K[lang].lower() in card.lower(), f"[{lang}/{w}] 💎 판단 자산 제목 번역")
            check(ACT_H[lang].lower() in card.lower(), f"[{lang}/{w}] ② 할 일 제목 번역")
            check(PRO_BTN[lang].lower() in card.lower(), f"[{lang}/{w}] ③ PRO 버튼 번역")
            check("Lv." in card and "%" in card, f"[{lang}/{w}] Lv·게이지 숫자")
            check(not re.search(r"rep[A-Z][A-Za-z]+", card), f"[{lang}/{w}] 번역 키 누락 없음")
            o = overflow(page)
            check(o == 0, f"[{lang}/{w}] 가로 넘침 0 ({o}px)")
            check(not real_errors(errs), f"[{lang}/{w}] 콘솔 에러 0 {real_errors(errs)[:2]}")
            if w == 390:
                page.screenshot(path=f"{OUT}/report-{lang}-390.png", full_page=True)
            else:
                page.screenshot(path=f"{OUT}/report-{lang}-1440.png", full_page=False)
            ctx.close()

    # D. 체크 → 완료 수 → 새로고침 유지
    ctx, page, errs = new_page(browser, "ko", 390)
    page.click("[data-rep-check]")
    page.wait_for_timeout(250)
    txt = page.inner_text("#repCard")
    check("완료 1/2" in txt, f"체크 후 완료 수 = {re.findall(r'완료 [0-9]/[0-9]', txt)}")
    check(page.eval_on_selector("[data-rep-check]", "el => el.getAttribute('aria-pressed')") == "true",
          "체크 상태 aria-pressed=true")
    page.reload(wait_until="load")
    page.wait_for_timeout(1800)
    check("완료 1/2" in page.inner_text("#repCard"), "새로고침 후에도 완료 1/2 유지")
    page.screenshot(path=f"{OUT}/report-checked-390.png", full_page=True)

    # E. PRO 반영 — 클립보드 · 새 탭
    popup_url = {}
    page.on("popup", lambda p: popup_url.setdefault("u", p.url))
    page.click("[data-rep-pro]")
    page.wait_for_timeout(900)
    clip = page.evaluate("() => navigator.clipboard.readText()")
    check("확정 규칙 2건" in clip, f"클립보드에 확정 규칙 2건 ({clip[:40]!r})")
    check("예약 손님 몫을 먼저 떼어" in clip, "클립보드에 대표 결정 문장")
    check("— 쇼케이스" in clip or "PRO 분신 학습용" in clip, "클립보드 꼬리말")
    st = page.inner_text(".rep-pro-st")
    check("반영함" in st, f"반영 상태 문구 = {st!r}")
    u = popup_url.get("u", "")
    check("pro.aidodo.kr" in u and "from=showcase" in u and "learn=1" in u, f"PRO 링크 = {u[:90]}")
    page.screenshot(path=f"{OUT}/report-pro-390.png", full_page=True)
    ctx.close()

    # G. 빈 상태
    ctx, page, errs = new_page(browser, "ko", 390, empty=True)
    check(page.locator("#repCard.is-empty").count() == 1, "기록 0건 → 빈 상태 카드")
    check("판단 성향 리포트" in page.inner_text("#repCard"), "빈 상태 안내 문구 유지")
    ctx.close()

    # H. 새 메모를 남기면 리포트가 바로 따라온다 (결정 문장 추가)
    ctx, page, errs = new_page(browser, "ko", 390)
    page.goto(BASE + "?lang=ko#memo", wait_until="load")
    page.wait_for_timeout(1200)
    page.fill("#memoText", "[QA 배포 일정] 이번 주 금요일 배포를 월요일로 미루기로 확정: 금요일 배포 중단, 월요일 재개")
    page.click("#goBtn")
    page.wait_for_timeout(1600)
    card = page.inner_text("#repCard")
    check("금요일 배포 중단" in card, "새 결정이 ①에 바로 올라온다")
    check("9건 (기록 7" in page.inner_text("#repCount"), f"머리글 합계 갱신(기록 7+규칙 2) = {page.inner_text('#repCount')!r}")
    check(overflow(page) == 0, "메모 추가 후 390 넘침 0")
    page.screenshot(path=f"{OUT}/report-after-new-memo-390.png", full_page=True)
    page.set_viewport_size({"width": 360, "height": 800})
    page.wait_for_timeout(200)
    check(overflow(page) == 0, "360px 넘침 0")
    ctx.close()
    return


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    run_all(b)
    b.close()

print("\n".join(notes))
if fails:
    print("\n".join(fails))
    print(f"\n✗ 실패 {len(fails)} · 통과 {len(notes)}")
    sys.exit(1)
print(f"\n✓ 통과 {len(notes)} / 실패 0")
