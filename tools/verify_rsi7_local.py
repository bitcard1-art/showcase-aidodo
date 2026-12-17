#!/usr/bin/env python3
"""♻️ RSI 7단계 — 내 일기 분류 고치기 + 「나의 미래자산」 분류 학습 (로컬 검증)

실행:
  cd work/showcase-aidodo
  python3 -m http.server 8899 --bind 127.0.0.1 -d . &
  LD_LIBRARY_PATH=/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu python3 tools/verify_rsi7_local.py

검증
  A. 목록 분류 배지 — 모든 기록 줄에 분류 + ✎ 힌트(확정 전에는 자동 분류)
  B. 분류 고치기 버튼 — 펼친 줄에 「분류 고치기」, 누르면 8범주 칩(aria-expanded)
  C. 동작(로그인) — '가족'을 고르면 ① 배지 즉시 ② PATCH meta.category='family'
     ③ 토스트 ④ localStorage 저장 ⑤ 서버 판독·가치 재조회
  D. 학습 판독 — POST /v1/showcase/learning/classify 가 이 문장으로 호출되고
     「나의 미래자산」의 AI 판독 칸이 100% · 가족 · 학습 반영 으로 갱신
  E. 미래자산 반영 수치 — 확정한 분류 1건 + 학습 반영 추정 금액 표시
  F. 게스트 — 이 기기에만 저장, 서버 PATCH 0회, '로그인하면' 안내
  G. 5개국어 × 390/1440 — 가로 넘침 0 · 콘솔/페이지 에러 0 · 번역 키 노출 0
  H. 기존 기능 유지 — 복사·핀·수정·삭제 버튼, 미래자산 ①~④, 달력 하루 카드 분류 배지
"""
import json
import os
import re
import sys

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8899/")
OUT = "/workspace/work/showcase-aidodo/screenshots/rsi7-2026-12-17"
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
os.makedirs(OUT, exist_ok=True)

SESSION = {"ok": True, "authenticated": True,
           "user": {"id": "ee08565e-69ae-49c4-b1d3-3e61cd73a618", "email": "bitcard1@gmail.com"}}
ROWS = [
    {"id": "r1", "localId": "rsi-1", "kind": "diary", "day": "2026-12-17",
     "ts": "2026-12-17T01:20:00.000Z", "source": "showcase", "meta": {"pinned": 1},
     "deletedAt": None, "text": "오늘 아침 약 먹고 병원 다녀옴"},
    {"id": "r2", "localId": "rsi-2", "kind": "diary", "day": "2026-12-17",
     "ts": "2026-12-17T00:40:00.000Z", "source": "showcase", "meta": {},
     "deletedAt": None, "text": "호텔 체크인 시간 확인함"},
    {"id": "r3", "localId": "rsi-3", "kind": "memo", "day": "2026-12-16",
     "ts": "2026-12-16T09:00:00.000Z", "source": "ai-assistant", "meta": {"via": "pickle"},
     "deletedAt": None, "text": "거래처 견적 회신 보냄"},
]
CATS = {"ko": ["생활 · 건강", "반려동물", "일 · 판단", "가족", "돈 · 생활", "일정 · 이동", "생각 · 감정", "일상 · 기록"],
        "en": ["Daily · health", "Pets", "Work · decisions", "Family", "Money · life", "Plans · places", "Thoughts", "Daily note"],
        "vi": ["Đời sống · sức khỏe", "Thú nuôi", "Việc · quyết định", "Gia đình", "Tiền · đời sống", "Lịch · di chuyển", "Suy nghĩ", "Ghi chép ngày"],
        "ja": ["生活 · 健康", "ペット", "仕事 · 判断", "家族", "お金 · 生活", "予定 · 移動", "考え · 気持ち", "日常 · 記録"],
        "zh": ["生活 · 健康", "宠物", "工作 · 判断", "家人", "钱 · 生活", "日程 · 出行", "想法 · 心情", "日常 · 记录"]}
EDIT = {"ko": "분류 고치기", "en": "Fix category", "vi": "Sửa phân loại", "ja": "分類を直す", "zh": "改正分类"}
LEARN_H = {"ko": "분류 학습", "en": "Category learning", "vi": "Học phân loại", "ja": "分類の学習", "zh": "分类学习"}
LANGS = ["ko", "en", "vi", "ja", "zh"]

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def mock(browser, lang, width=390, member=True, height=900, seed=None):
    ctx = browser.new_context(viewport={"width": width, "height": height}, locale="ko-KR")
    seen = {"patch": [], "classify": [], "value": [], "post": [], "other": []}
    errs = []
    page = ctx.new_page()
    page.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))

    def reply(route, body, status=200):
        route.fulfill(status=status, content_type="application/json", body=json.dumps(body))

    def on_session(route):
        reply(route, SESSION if member else {"ok": True, "authenticated": False})

    def on_sync(route):
        reply(route, {"ok": True, "serverTime": "2026-12-17T02:00:00.000Z",
                      "since": "1970-01-01T00:00:00.000Z", "limit": 500, "hasMore": False,
                      "entries": {"upserted": ROWS, "deleted": []},
                      "profile": {"upserted": [], "deleted": []}})

    def on_entries(route):
        seen["post"].append(route.request.post_data)
        reply(route, {"ok": True, "count": 1, "entries": []}, 201)

    def on_patch(route):
        seen["patch"].append({"url": route.request.url, "body": route.request.post_data})
        try:
            body = json.loads(route.request.post_data or "{}")
        except Exception:
            body = {}
        reply(route, {"ok": True, "entry": {"localId": "rsi-1", "text": "x", "meta": body.get("meta") or {}}})

    def on_classify(route):
        try:
            body = json.loads(route.request.post_data or "{}")
        except Exception:
            body = {}
        seen["classify"].append(body.get("text"))
        reply(route, {"ok": True, "version": "1.0.0", "prediction": {
            "category": "family", "label": "가족", "confidence": 1, "ambiguous": False,
            "learned_applied": True, "learned_tokens": ["임시", "가족"], "tokens": ["임시", "가족"]}})

    def on_value(route):
        seen["value"].append(route.request.post_data)
        reply(route, {"ok": True, "derived": True, "inputs": {"memos": 3, "pins": 1, "rules": 0, "pickle": 1, "weekly": 0},
                      "estimate": {"value": 1234567, "dcf": 1000000, "fcf": 700000, "multiplier": 1.8, "growth": 0, "mins": 20},
                      "learning": {"applied": False, "sample_count": 0, "item_ratios": {"memo": 1, "pin": 1, "rule": 1},
                                   "adjustments_pct": {}}})

    def on_other(route):
        seen["other"].append(route.request.url)
        reply(route, {"ok": True, "wallet": {"balance": 0, "log": []}})

    page.route(re.compile(r".*/v1/account/session.*"), on_session)
    page.route(re.compile(r".*/v1/showcase/sync.*"), on_sync)
    page.route(re.compile(r".*/v1/showcase/learning/classify$"), on_classify)
    page.route(re.compile(r".*/v1/showcase/learning/value$"), on_value)
    page.route(re.compile(r".*/v1/showcase/entries/[^/]+$"), on_patch)
    page.route(re.compile(r".*/v1/showcase/entries$"), on_entries)
    page.route(re.compile(r".*/v1/wallet.*"), on_other)
    if member:
        ctx.add_init_script("try{localStorage.setItem('showcase.sync.v1',JSON.stringify({cursor:{},"
                            "migrated:{'ee08565e-69ae-49c4-b1d3-3e61cd73a618':'2026-12-17T00:00:00.000Z'},"
                            "queue:[],company:''}))}catch(e){}")
    elif seed:
        ctx.add_init_script("try{localStorage.setItem('showcase.memos.v1',%s)}catch(e){}"
                            % json.dumps(json.dumps(seed)))
    page.goto(BASE + "?lang=" + lang + "#memo", wait_until="load")
    page.wait_for_timeout(1400)
    return ctx, page, seen, errs


def real_errors(errs):
    return [e for e in errs if "favicon" not in e and "api.aidodo.kr" not in e
            and "Failed to load resource" not in e and "CORS" not in e]


def overflow(page):
    return page.evaluate("() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")


def open_row(page, idx=0):
    page.eval_on_selector_all("#memoList > li .mrow", "els => els[%d].click()" % idx)
    page.wait_for_timeout(150)


def run(browser):
    # ── A·B·C·D·E : 로그인 회원 — 고치기 전체 흐름 ─────────────────
    ctx, page, seen, errs = mock(browser, "ko", 390, True)
    cats = CATS["ko"]
    badges = page.eval_on_selector_all("#memoList .mcat", "els => els.map(e => e.textContent.trim())")
    check(len(badges) == 3, f"[A] 기록 3줄 모두 분류 배지 ({badges})")
    check(badges[0].startswith(cats[0]), f"[A] 자동 분류 표시 — 첫 줄 '{badges[0]}' = {cats[0]}")
    check(all("✎" in b for b in badges), f"[A] 배지에 고치기 힌트(✎) ({badges})")

    open_row(page, 0)
    btns = page.eval_on_selector_all("#memoList li:first-child .mcatbtn", "els => els.map(e => e.textContent.trim())")
    check(btns == [EDIT["ko"]], f"[B] 펼친 줄에 「{EDIT['ko']}」 버튼 ({btns})")
    page.click("#memoList li:first-child .mcatbtn")
    page.wait_for_timeout(150)
    chips = page.eval_on_selector_all("#memoList li:first-child .catb", "els => els.map(e => e.textContent.trim())")
    check(chips == cats, f"[B] 8범주 칩 {len(chips)}개 ({chips})")
    exp = page.eval_on_selector("#memoList li:first-child .mcatbtn", "e => e.getAttribute('aria-expanded')")
    check(exp == "true", f"[B] aria-expanded=true ({exp})")
    on_before = page.eval_on_selector_all("#memoList li:first-child .catb.is-on", "els => els.map(e => e.textContent.trim())")
    check(on_before == [cats[0]], f"[B] 현재 분류 칩이 선택 표시 ({on_before})")
    check(not page.query_selector("#memoList li:first-child .cp-note"), "[B] 회원에게는 '로그인하면' 안내 없음")

    page.click("#memoList li:first-child .catb[data-set-cat='family']")
    page.wait_for_timeout(700)
    badges2 = page.eval_on_selector_all("#memoList .mcat", "els => els.map(e => e.textContent.trim())")
    check(badges2[0].startswith("가족"), f"[C] 배지 즉시 변경 — '{badges2[0]}'")
    check(badges2[1].startswith(cats[5]) or badges2[1].startswith(cats[0]), f"[C] 다른 줄은 그대로 ('{badges2[1]}')")
    toast = page.eval_on_selector("#toast", "e => e.textContent")
    check("AI 학습에 반영" in toast, f"[C] 토스트 '{toast}'")
    check(len(seen["patch"]) == 1, f"[C] PATCH 1회 ({len(seen['patch'])})")
    if seen["patch"]:
        pb = json.loads(seen["patch"][0]["body"] or "{}")
        check(seen["patch"][0]["url"].endswith("/rsi-1"), f"[C] 대상 localId=rsi-1 ({seen['patch'][0]['url']})")
        check((pb.get("meta") or {}).get("category") == "family", f"[C] 본문 meta.category=family ({pb.get('meta')})")
        check(pb.get("text") == ROWS[0]["text"], f"[C] 본문에 기록 원문 유지")
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('showcase.memos.v1')).map(m => [m.id, m.cat || ''])")
    check(["rsi-1", "family"] in stored, f"[C] localStorage 에 확정 분류 저장 ({stored})")
    check(len(seen["classify"]) == 1 and seen["classify"][0] == ROWS[0]["text"],
          f"[D] 학습 판독 classify 호출 — {seen['classify']}")
    check(len(seen["value"]) == 1, f"[D] 학습 보정 가치 추정 호출 ({len(seen['value'])})")

    # 「나의 미래자산」 — 분류 학습 수치가 즉시 반영
    page.eval_on_selector("#railFuture", "e => e.click()") if page.query_selector("#railFuture") else None
    page.goto(BASE + "?lang=ko#future", wait_until="load")
    page.wait_for_timeout(1600)
    fut = page.inner_text("#futBody")
    check(LEARN_H["ko"] in fut, f"[E] 「나의 미래자산」에 분류 학습 칸")
    check("1건" in fut, f"[E] 확정한 분류 1건")
    check("100%" in fut, f"[E] AI 판독 신뢰도 100%")
    check("가족 · 학습 반영" in fut, f"[E] '가족 · 학습 반영' 표시")
    check("1,234,567" in fut, f"[E] 학습 반영 추정 금액 1,234,567")
    check("「오늘 아침 약 먹고 병원 다녀옴」" in fut.replace("\u00a0", " "), "[E] 학습한 문장 표시")
    check(overflow(page) == 0, f"[E] 미래자산 가로 넘침 0 ({overflow(page)}px)")
    check(not real_errors(errs), f"[G] 콘솔/페이지 에러 0 {real_errors(errs)[:2]}")
    page.screenshot(path=f"{OUT}/local-rsi7-future-ko-390.png", full_page=True)

    # ── H : 기존 기능 유지 ────────────────────────────────────────
    page.goto(BASE + "?lang=ko#memo", wait_until="load")
    page.wait_for_timeout(1400)
    open_row(page, 0)
    acts = page.eval_on_selector_all("#memoList li:first-child .mact-row button",
                                     "els => els.map(e => e.className)")
    joined = " ".join(acts)
    check(all(k in joined for k in ("mcopy", "mpinbtn", "medit", "mdel", "mcatbtn")),
          f"[H] 복사·핀·수정·삭제 + 분류 고치기 버튼 ({acts})")
    check(page.eval_on_selector_all("#memoList li:first-child .rrow", "e => e.length") >= 1,
          "[H] 분석 줄(있었던 일/한 일) 유지")
    # 달력 하루 카드에도 고친 분류가 보인다
    page.goto(BASE + "?lang=ko#calendar", wait_until="load")
    page.wait_for_timeout(1600)
    day = page.eval_on_selector_all("#calGrid .cal-day.is-has", "els => els.length")
    check(day > 0, f"[H] 달력 기록 있는 날 {day}일")
    page.eval_on_selector_all("#calGrid .cal-day.is-has", "els => els[els.length-1].click()")
    page.wait_for_timeout(500)
    dpcat = page.eval_on_selector_all(".dp-cat", "els => els.map(e => e.textContent.trim())")
    check("가족" in dpcat, f"[H] 하루 카드에 고친 분류 배지 ({dpcat})")
    page.eval_on_selector_all("[data-dm-x]", "els => els[0] && els[0].click()")
    page.wait_for_timeout(200)
    page.screenshot(path=f"{OUT}/local-rsi7-cal-ko-390.png", full_page=True)
    check(not real_errors(errs), f"[G] 세 화면 합계 콘솔/페이지 에러 0 {real_errors(errs)[:2]}")
    ctx.close()

    # ── F : 게스트 ────────────────────────────────────────────────
    ctx, page, seen, errs = mock(browser, "ko", 390, False, seed=[
        {"id": "g1", "ts": 1765939200000, "text": "오늘 아침 약 먹고 병원 다녀옴", "kind": "diary"}])
    open_row(page, 0)
    page.click("#memoList li:first-child .mcatbtn")
    page.wait_for_timeout(150)
    note = page.eval_on_selector("#memoList li:first-child .cp-note", "e => e.textContent.trim()")
    check("로그인하면" in note, f"[F] 게스트 안내 '{note}'")
    page.click("#memoList li:first-child .catb[data-set-cat='family']")
    page.wait_for_timeout(500)
    badges3 = page.eval_on_selector_all("#memoList .mcat", "els => els.map(e => e.textContent.trim())")
    check(badges3[0].startswith("가족"), f"[F] 게스트도 배지 즉시 변경 ('{badges3[0]}')")
    toast3 = page.eval_on_selector("#toast", "e => e.textContent")
    check("로그인하면" in toast3, f"[F] 게스트 토스트 '{toast3}'")
    check(len(seen["patch"]) == 0 and len(seen["classify"]) == 0, "[F] 게스트는 서버 저장 요청 0회")
    ctx.close()

    # ── G : 5개국어 × 390/1440 ───────────────────────────────────
    for lang in LANGS:
        for w, h in ((390, 844), (1440, 900)):
            ctx, page, seen, errs = mock(browser, lang, w, True, h)
            body = page.inner_text("body")
            badges_l = page.eval_on_selector_all("#memoList .mcat", "els => els.map(e => e.textContent.trim())")
            check(bool(badges_l) and any(b.startswith(c) for b in badges_l for c in CATS[lang]),
                  f"[G/{lang}/{w}] 기록 배지가 그 언어 분류 이름 ({badges_l[:2]})")
            open_row(page, 0)
            btns = page.eval_on_selector_all("#memoList li:first-child .mcatbtn", "els => els.map(e => e.textContent.trim())")
            check(btns == [EDIT[lang]], f"[G/{lang}/{w}] 「{EDIT[lang]}」 버튼")
            page.click("#memoList li:first-child .mcatbtn")
            page.wait_for_timeout(120)
            chips = page.eval_on_selector_all("#memoList li:first-child .catb", "els => els.map(e => e.textContent.trim())")
            check(chips == CATS[lang], f"[G/{lang}/{w}] 8범주 번역 ({len(chips)})")
            o = overflow(page)
            check(o == 0, f"[G/{lang}/{w}] 가로 넘침 0 ({o}px)")
            check(not real_errors(errs), f"[G/{lang}/{w}] 콘솔/페이지 에러 0 {real_errors(errs)[:2]}")
            raw = [k for k in ("catEditBtn", "catPickAria", "catLearnH", "catSaved", "catGuestNote") if k in body]
            check(not raw, f"[G/{lang}/{w}] 번역 키 노출 0 ({raw})")
            if lang == "ko" and w == 1440:
                page.screenshot(path=f"{OUT}/local-rsi7-ko-1440.png")
            if lang == "en" and w == 390:
                page.screenshot(path=f"{OUT}/local-rsi7-en-390.png", full_page=True)
            ctx.close()


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    run(b)
    b.close()

print("\n".join(notes))
print("\n".join(fails) if fails else "")
print(f"\n{len(notes)}/{len(notes) + len(fails)} PASS")
sys.exit(0 if not fails else 1)
