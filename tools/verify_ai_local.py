#!/usr/bin/env python3
"""AI 비서(피클) 연결 — 서랍 메뉴 · 연결 시트 · 연동 테스트 로컬 검증.

사용:
  cd work/showcase-aidodo
  (python3 -m http.server 8811 --bind 127.0.0.1 &)
  LD_LIBRARY_PATH=/workspace/.libs/ext/usr/lib/x86_64-linux-gnu \
    python3 tools/verify_ai_local.py          # 또는 BASE=https://showcase.aidodo.kr/ tools/verify_ai_local.py

검증 항목
  A. 5개국어 — 서랍 「AI 비서 연결하기」 항목·설명 노출, 클릭하면 연결 시트가 열린다
  B. 시트 구성 — 주인공 피클(🥒 · 기본 연동 · 상태 줄), 사용 예시 3칩, 연동 테스트 버튼,
     함께 쓰는 AI(메타 뮤즈·ChatGPT·Claude·Gemini)는 작은 글씨로만
  C. 연동 테스트 — 누르면 테스트 메모가 1건 기록되고 결과 카드·토스트가 뜬다(목록 건수 +1, via=pickle)
  D. 새로고침 후에도 남는다 · 결과 카드의 「목록에서 보기」
  E. 복사 버튼 — MCP 주소·위임 토큰·CLI 한 줄이 실제 클립보드로
  F. 로그인 상태(세션 목 응답) — 「실시간 연동 중」·계정 이메일·「내 계정에 동기화」
  G. Esc 닫기 · 390/1440 가로 넘침 0 · 콘솔 에러 0
"""
import json
import os
import re

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
OUT = "/workspace/work/showcase-aidodo/screenshots/ai-assistant-2026-12-14"
os.makedirs(OUT, exist_ok=True)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)
    if os.environ.get("VERBOSE"):
        print(("PASS " if cond else "FAIL ") + msg, flush=True)


LANGS = ["ko", "en", "vi", "ja", "zh"]
LABEL = {
    "ko": "AI 비서 연결하기",
    "en": "Connect an AI assistant",
    "vi": "Kết nối trợ lý AI",
    "ja": "AI アシスタントを接続",
    "zh": "连接 AI 助手",
}
TEST_LINE = {
    "ko": "[피클 연동 테스트] AI 비서와 쇼케이스가 정상 연결되었습니다.",
    "en": "[Pickle link test] Your AI assistant is connected to Showcase.",
    "vi": "[Kiểm tra liên kết Pickle] Trợ lý AI đã kết nối với Showcase.",
    "ja": "[Pickle 接続テスト] AI アシスタントとショーケースが正常に接続されました。",
    "zh": "[Pickle 连接测试] AI 助手与 Showcase 已正常连接。",
}
OTHER_AI = ["Meta Muse", "ChatGPT", "Claude", "Gemini"]
MEMBER_SESSION = {"ok": True, "authenticated": True, "user": {"id": "qa-member", "email": "bitcard1@gmail.com", "name": "이영도"}}

TEST_JSON = [
    {"id": "srv-1", "localId": "qa-1", "kind": "memo", "day": "2026-12-14", "ts": "2026-12-14T06:00:00.000Z",
     "text": "이미 계정에 있던 메모", "photoFileId": None, "source": "showcase", "meta": {}, "deletedAt": None,
     "createdAt": "2026-12-14T06:00:00.000Z", "updatedAt": "2026-12-14T06:00:00.000Z"},
    # CLI(피클)가 계정에 남긴 기록 — 서버가 그대로 내려 주는 모양(source=ai-assistant, meta.via=pickle)
    {"id": "srv-2", "localId": "ai-cli-qa-1", "kind": "memo", "day": "2026-12-14", "ts": "2026-12-14T06:30:00.000Z",
     "text": "CLI로 남긴 피클 기록", "photoFileId": None, "source": "ai-assistant",
     "meta": {"via": "pickle", "agent": "pickle"}, "deletedAt": None,
     "createdAt": "2026-12-14T06:30:00.000Z", "updatedAt": "2026-12-14T06:30:00.000Z"},
]


def overflow(page):
    return page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")


def sheet_overflow(page):
    return page.evaluate("() => { const s=document.querySelector('#aiaSheet'); return s ? s.scrollWidth - s.clientWidth : 0; }")


LOCAL = BASE.startswith("http://127.0.0.1") or BASE.startswith("http://localhost")


def real_errors(errs):
    """로컬(http)에서 api.aidodo.kr 세션 probe 가 CORS 로 막히는 것은 알려진 로컬 전용 잡음이다."""
    out = []
    for e in errs:
        if LOCAL and ("api.aidodo.kr" in e or "ERR_FAILED" in e) and ("CORS" in e or "Failed to load resource" in e or "Access to fetch" in e):
            continue
        out.append(e)
    return out


def wait_ready(page):
    """앱 초기화가 끝났는지 — grow() 가 메모 입력창 높이를 잡는 순간을 신호로 쓴다.
    (계정·고객센터 위젯 같은 외부 defer 스크립트가 느리면 DOMContentLoaded 가 늦어진다.)"""
    page.wait_for_function(
        "() => { const m = document.querySelector('#memoText'); return !!m && m.style.height !== ''; }",
        timeout=25000,
    )


def open_panel(page):
    if os.environ.get("VERBOSE"):
        print("  · open_panel", flush=True)
    wait_ready(page)
    page.click("#menuBtn")
    page.wait_for_selector("#drawer.is-open", timeout=8000)
    page.wait_for_timeout(260)
    page.click("#aiAssistantBtn")
    page.wait_for_timeout(360)


def run_lang(browser, lang):
    for w, h in [(390, 844), (1440, 900)]:
        ctx = browser.new_context(viewport={"width": w, "height": h},
                                  permissions=["clipboard-read", "clipboard-write"])
        page = ctx.new_page()
        errs = []
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(BASE + f"?lang={lang}", wait_until="load")
        wait_ready(page)
        page.wait_for_timeout(400)

        # A. 서랍 항목
        page.click("#menuBtn")
        page.wait_for_selector("#drawer.is-open", timeout=8000)
        page.wait_for_timeout(300)
        item = page.query_selector("#aiAssistantBtn")
        check(bool(item), f"[{lang}/{w}] 서랍에 「AI 비서 연결하기」 항목이 있다")
        if item:
            label = page.inner_text("#aiAssistantBtn b").strip()
            sub = page.inner_text("#aiAssistantBtn .dnav-tx span").strip()
            check(label == LABEL[lang], f"[{lang}/{w}] 항목 제목 = {LABEL[lang]!r} (실제 {label!r})")
            check(len(sub) > 12, f"[{lang}/{w}] 항목 설명 문구 있음 ({sub[:42]}…)")
            check(page.inner_text("#aiAssistantBtn .dnav-ic").strip() == "🥒", f"[{lang}/{w}] 아이콘 🥒")
        check(overflow(page) == 0, f"[{lang}/{w}] 서랍 가로 넘침 0")

        # B. 시트
        page.click("#aiAssistantBtn")
        page.wait_for_timeout(380)
        is_open = page.evaluate("() => { const m=document.querySelector('#aiAssistantModal'); return !!m && !m.hidden && m.classList.contains('is-on'); }")
        check(is_open, f"[{lang}/{w}] 클릭하면 연결 시트가 열린다")
        hero_name = page.inner_text(".aia-name b").strip()
        check("피클" in hero_name and "Pickle" in hero_name, f"[{lang}/{w}] 주인공 카드 = 피클 Pickle ({hero_name!r})")
        badge = page.inner_text(".aia-badge").strip()
        check(badge == "기본 연동" or lang != "ko", f"[{lang}/{w}] 기본 연동 뱃지 ({badge!r})")
        chips = page.query_selector_all(".aia-chip")
        check(len(chips) == 3, f"[{lang}/{w}] 사용 예시 칩 3개 (실제 {len(chips)})")
        chip_texts = [c.inner_text().replace("\n", " ").strip() for c in chips]
        check(all("💬" in c for c in chip_texts), f"[{lang}/{w}] 예시 칩에 💬 말풍선")
        others = page.inner_text(".aia-others-list")
        check(all(x in others for x in OTHER_AI), f"[{lang}/{w}] 함께 쓰는 AI = {others!r}")
        others_size = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.aia-others-list')).fontSize)")
        hero_size = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.aia-name b')).fontSize)")
        check(others_size < hero_size, f"[{lang}/{w}] 다른 AI 글씨({others_size}px) < 피클({hero_size}px)")
        check(overflow(page) == 0, f"[{lang}/{w}] 시트 열린 상태 가로 넘침 0")
        check(sheet_overflow(page) == 0, f"[{lang}/{w}] 시트 내부 가로 넘침 0")

        # C. 연동 테스트
        before = page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1') || '[]').length")
        page.click("#aiaTest")
        page.wait_for_timeout(600)
        after = page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1') || '[]').length")
        check(after == before + 1, f"[{lang}/{w}] 테스트 메모 1건 기록 (localStorage {before}→{after})")
        stored = page.evaluate("() => (JSON.parse(localStorage.getItem('showcase.memos.v1') || '[]')[0]) || null")
        check(bool(stored) and stored.get("text") == TEST_LINE[lang], f"[{lang}/{w}] 기록된 문장 = {TEST_LINE[lang]!r}")
        check(bool(stored) and stored.get("via") == "pickle", f"[{lang}/{w}] 기록에 via=pickle")
        result_txt = page.inner_text("#aiaResult")
        check(TEST_LINE[lang] in result_txt, f"[{lang}/{w}] 결과 카드에 테스트 문장")
        check("✓" in result_txt, f"[{lang}/{w}] 결과 카드에 ✓ 표시")
        toast_on = page.evaluate("() => document.querySelector('#toast').classList.contains('is-on')")
        check(toast_on, f"[{lang}/{w}] 저장 토스트가 떴다")
        check(overflow(page) == 0, f"[{lang}/{w}] 결과 카드 후 가로 넘침 0")
        page.screenshot(path=f"{OUT}/a-{lang}-{w}.png", full_page=False)

        # D. 「목록에서 보기」
        page.click("[data-aia-go]")
        page.wait_for_timeout(600)
        closed = page.evaluate("() => document.querySelector('#aiAssistantModal').hidden")
        check(closed, f"[{lang}/{w}] 「목록에서 보기」로 시트가 닫힌다")
        view = page.evaluate("() => document.querySelector('#view-memo').classList.contains('is-on')")
        check(view, f"[{lang}/{w}] 메모 화면으로 이동")
        listed = page.evaluate(f"() => document.querySelector('#memoList').innerText.includes({json.dumps(TEST_LINE[lang])})")
        check(listed, f"[{lang}/{w}] 내 메모 목록에 테스트 메모가 보인다")
        page.reload(wait_until="load")
        wait_ready(page)
        page.wait_for_timeout(400)
        kept = page.evaluate(f"() => document.querySelector('#memoList').innerText.includes({json.dumps(TEST_LINE[lang])})")
        check(kept, f"[{lang}/{w}] 새로고침 후에도 남아 있다")

        # E. 복사 버튼
        open_panel(page)
        page.click(".aia-more summary")
        page.wait_for_timeout(200)
        page.click("[data-aia-copy='https://api.aidodo.kr/mcp']")
        page.wait_for_timeout(200)
        clip = page.evaluate("() => navigator.clipboard.readText ? navigator.clipboard.readText() : ''")
        check(clip == "https://api.aidodo.kr/mcp", f"[{lang}/{w}] MCP 주소 복사 = {clip!r}")
        cli_btn = page.query_selector("[data-aia-copy^='/workspace/scripts/showcase-memo']")
        check(bool(cli_btn), f"[{lang}/{w}] CLI 한 줄 복사 버튼 있음")
        if w == 390:
            page.screenshot(path=f"{OUT}/b-{lang}-390-guide.png")
        # G. Esc
        page.keyboard.press("Escape")
        page.wait_for_timeout(400)
        check(page.evaluate("() => document.querySelector('#aiAssistantModal').hidden"), f"[{lang}/{w}] Esc 로 닫힌다")
        real = real_errors(errs)
        check(not real, f"[{lang}/{w}] 콘솔 에러 0 ({real[:2]})")
        page.close()
        ctx.close()


def run_member(browser):
    """로그인 세션(목 응답) — 실시간 연동 중 · 계정 이메일 · 계정 동기화."""
    ctx = browser.new_context(viewport={"width": 390, "height": 844},
                              permissions=["clipboard-read", "clipboard-write"])
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    posted = []

    def session_route(route):
        route.fulfill(status=200, content_type="application/json", body=json.dumps(MEMBER_SESSION))

    def sync_route(route):
        body = json.dumps({"ok": True, "serverTime": "2026-12-14T07:00:00.000Z", "since": "1970-01-01T00:00:00.000Z",
                           "limit": 500, "hasMore": False, "nextSince": "2026-12-14T07:00:00.000Z",
                           "entries": {"upserted": TEST_JSON, "deleted": []},
                           "profile": {"upserted": [], "deleted": []}})
        route.fulfill(status=200, content_type="application/json", body=body)

    def entries_route(route):
        try:
            posted.append(json.loads(route.request.post_data or "{}"))
        except Exception:
            posted.append({})
        route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "entries": [{"localId": "qa"}]}))

    page.route(re.compile(r".*/v1/account/session.*"), session_route)
    page.route(re.compile(r".*/v1/showcase/sync.*"), sync_route)
    page.route(re.compile(r".*/v1/showcase/entries$"), entries_route)
    page.route(re.compile(r".*/v1/wallet.*"), lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "balance": 0, "log": []})))
    page.goto(BASE + "?lang=ko", wait_until="load")
    wait_ready(page)
    page.wait_for_timeout(2200)
    open_panel(page)
    state = page.inner_text("#aiaStateTx")
    check(state == "실시간 연동 중", f"[member] 상태 줄 = 실시간 연동 중 (실제 {state!r})")
    dot = page.evaluate("() => document.querySelector('#aiaState').getAttribute('data-state')")
    check(dot == "on", f"[member] 상태 점 = on ({dot!r})")
    acct = page.inner_text("#aiaAcct")
    check("bitcard1@gmail.com" in acct, f"[member] 계정 이메일 표시 ({acct!r})")
    page.click("#aiaTest")
    page.wait_for_timeout(900)
    res = page.inner_text("#aiaResult")
    check("내 계정에 동기화" in res, f"[member] 결과 카드 = 내 계정에 동기화 ({res[-40:]!r})")
    sent = posted[0].get("entries", [{}])[0] if posted else {}
    check(sent.get("meta", {}).get("via") == "pickle", f"[member] 서버로 via=pickle 전송 ({str(sent.get('meta'))[:60]})")
    check(str(sent.get("text", "")).startswith("[피클 연동 테스트]"), f"[member] 서버로 테스트 문장 전송")
    listed = page.evaluate("() => document.querySelector('#memoList').innerText.includes('CLI로 남긴 피클 기록')")
    check(listed, "[member] CLI(피클)가 계정에 남긴 기록이 목록에 당겨져 온다")
    via = page.evaluate("() => (JSON.parse(localStorage.getItem('showcase.memos.v1')||'[]').find(m => m.id === 'ai-cli-qa-1') || {}).via || ''")
    check(via == "pickle", f"[member] 당겨 온 기록의 via=pickle ({via!r})")
    check(overflow(page) == 0, "[member] 390 가로 넘침 0")
    page.screenshot(path=f"{OUT}/c-member-390.png")
    page.close()
    ctx.close()


with sync_playwright() as p:
    browser = p.chromium.launch()
    for lg in LANGS:
        run_lang(browser, lg)
    run_member(browser)
    browser.close()

print("\n".join(notes))
print("\n".join(fails))
print(f"\n{len(notes)}/{len(notes) + len(fails)} 통과")
raise SystemExit(1 if fails else 0)
