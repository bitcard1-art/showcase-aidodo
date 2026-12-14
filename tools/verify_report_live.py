#!/usr/bin/env python3
"""오늘의 내 판단 리포트 v2 — 라이브(showcase.aidodo.kr) 검증.

계정 세션·동기화 응답만 실제 서버 데이터(8건: 메모 6 + PPR 규칙 2)로 채워
배포된 자산(app.js?v=20261214rep1)이 그대로 리포트를 그리는지 본다.

  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu \
    python3 tools/verify_report_live.py
"""
import json
import os
import re
import sys

from playwright.sync_api import sync_playwright

BASE = "https://showcase.aidodo.kr/"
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

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    for w in (390, 1440):
        ctx = b.new_context(viewport={"width": w, "height": 900}, locale="ko-KR")
        page = ctx.new_page()
        ctx.add_init_script("try{localStorage.setItem('showcase.sync.v1',JSON.stringify({cursor:{},migrated:{'ee08565e-69ae-49c4-b1d3-3e61cd73a618':'2026-12-14T00:00:00.000Z'},queue:[],company:''}))}catch(e){}")
        errs = []
        page.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        page.route(re.compile(r".*/v1/account/session.*"),
                   lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(SESSION)))
        page.route(re.compile(r".*/v1/showcase/sync.*"), lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps({
            "ok": True, "serverTime": "2026-12-14T10:00:00.000Z", "since": "1970-01-01T00:00:00.000Z",
            "limit": 500, "hasMore": False, "nextSince": "2026-12-14T10:00:00.000Z",
            "entries": {"upserted": ROWS, "deleted": []}, "profile": {"upserted": [], "deleted": []}})))
        page.route(re.compile(r".*/v1/showcase/entries$"),
                   lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "entries": []})))
        page.route(re.compile(r".*/v1/wallet.*"),
                   lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "wallet": {"balance": 0, "log": []}})))
        page.goto(BASE + "?lang=ko#digest", wait_until="load")
        page.wait_for_selector("#repCard .rep-wealth", timeout=15000)
        page.wait_for_timeout(900)
        card = page.inner_text("#repCard")
        head = page.inner_text("#repCount")
        check("8건 (기록 6 · 규칙 2 · 피클 3)" in head, f"[{w}] 라이브 머리글 = {head!r}")
        check("Lv.2 · 61점" in card, f"[{w}] 라이브 판단 자산 Lv·점")
        check("예약 손님 몫을 먼저 떼어" in card, f"[{w}] 라이브 ① 실제 결정")
        check(page.locator("[data-rep-check]").count() == 2, f"[{w}] 라이브 ② 체크 2개")
        check(page.locator("[data-rep-pro]").count() == 1, f"[{w}] 라이브 ③ PRO 버튼")
        o = page.evaluate("() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")
        check(o == 0, f"[{w}] 라이브 가로 넘침 0 ({o}px)")
        real = [e for e in errs if "api.aidodo.kr" not in e and "Failed to load resource" not in e and "favicon" not in e]
        check(not real, f"[{w}] 라이브 콘솔 에러 0 {real[:2]}")
        page.screenshot(path=f"{OUT}/live-report-{w}.png", full_page=(w == 390))
        ctx.close()

    # 게스트(로그인 없음) — 빈 상태 카드
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.route(re.compile(r".*/v1/account/session.*"),
               lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "authenticated": False})))
    page.goto(BASE + "?lang=ko#digest", wait_until="load")
    page.wait_for_timeout(1500)
    check(page.locator("#repCard.is-empty").count() == 1, "게스트 · 기록 0건 빈 상태 카드")
    check(not errs, f"게스트 · 페이지 에러 0 {errs[:2]}")
    page.screenshot(path=f"{OUT}/live-report-guest-390.png", full_page=True)
    ctx.close()
    b.close()

print("\n".join(notes))
print("\n".join(fails) if fails else "")
print(f"\n{len(notes)} passed, {len(fails)} failed")
sys.exit(1 if fails else 0)
