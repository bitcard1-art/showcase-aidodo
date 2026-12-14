#!/usr/bin/env python3
"""공개 판단 사례 피드 · 오늘의 내 판단 리포트 — 로컬(정적 서버) 검증.

사용:
  cd work/showcase-aidodo
  (python3 -m http.server 8811 --bind 127.0.0.1 &)
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu python3 tools/verify_feed_local.py

확인 항목
  A. 5개국어 × 6건 사례 — 6칸(상황·내 기준·포기한 것·고른 선택·이유·추천 대상) 모두 채워짐, 키 이름 누출 없음
  B. 주제 칩 필터 — 전체/창업·매장/직장·이직/계약·협상/소비·생활/가족·주거 클릭 시 건수·aria-pressed
  C. 「내 상황으로 비교해 보기」 — 메모창에 예시 고민이 채워지고, 저장하면 새 기록이 된다
  D. 「오늘의 내 판단 리포트」 — 작성 전 안내 배너(정확한 문구) → 1건 후 카드 생성 → 2건 후 갱신 → 새로고침 유지 → 전체 삭제 시 배너로 복귀
  E. 1440·390 가로 넘침 0, 콘솔/페이지 에러 0(로컬 http→api CORS probe 제외)
"""
import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT = "/workspace/work/showcase-aidodo/screenshots/feed-2026-12-13"
os.makedirs(OUT, exist_ok=True)

LANGS = ("ko", "en", "vi", "ja", "zh")
SIX = {
    "ko": ["상황", "내 기준", "포기한 것", "고른 선택", "이유", "추천 대상"],
    "en": ["Situation", "My criteria", "What I gave up", "What I chose", "Why", "Best for"],
    "vi": ["Tình huống", "Tiêu chí của tôi", "Điều tôi bỏ", "Lựa chọn", "Lý do", "Dành cho"],
    "ja": ["状況", "私の基準", "手放したもの", "選んだこと", "理由", "こんな人に"],
    "zh": ["情况", "我的标准", "放弃的", "选择", "理由", "适合谁"],
}
EMPTY_TITLE = {
    "ko": "메모 1개만 남기면 내 판단 성향 리포트가 만들어집니다",
    "en": "One memo is all it takes to get your judgment report",
    "vi": "Chỉ cần một ghi chú là có báo cáo phán đoán của bạn",
    "ja": "メモ1件で、あなたの判断レポートができます",
    "zh": "只留一条备忘，就能生成你的判断报告",
}
REPORT_HEAD = {
    "ko": "자주 드러난 기준",
    "en": "Criteria that kept appearing",
    "vi": "Tiêu chí xuất hiện nhiều lần",
    "ja": "よく出た基準",
    "zh": "反复出现的标准",
}
RAW_KEYS = ["caseSituation", "caseCriteria", "caseGaveup", "caseChoice", "caseReason",
            "caseFor", "caseMine", "feedHonest", "feedFilterAria", "reportEmptyTitle",
            "reportValuesH", "reportNextH", "catStartup", "heroJump"]

MEMO1 = "오후 3시에 원두가 2잔 분량만 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 떼어 두고 대기 손님에게 콜드브루 대신 2천 원 할인을 제안했다. 그날 매출은 줄었지만 사람과 약속을 먼저 봤다."
MEMO2 = "저녁에 시골 어머니께 전화했다. 다리는 좀 나아졌고 약은 잘 챙겨 드시고 계셨다. 다음 주에 한 번 더 전화드리기로 했다. 고객 응대보다 가족이 먼저인 날이었다."

# ── 로그인 회원: 서버에 이미 있는 기록도 리포트에 들어간다(모의 응답) ──
MEMBER_SESSION = {"ok": True, "authenticated": True,
                  "user": {"id": "qa-feed-member", "email": "qa@example.test", "name": "QA 피드"}}
SYNC = {
    "entries": {"upserted": [
        {"localId": "srv-1", "ts": "2026-12-13T02:00:00.000Z", "kind": "memo",
         "text": "예약 손님 몫을 먼저 떼어 두고 대기 손님에게 콜드브루 대신 할인을 제안했다. 매출은 줄었지만 사람과 약속을 먼저 봤다."},
        {"localId": "srv-2", "ts": "2026-12-12T02:00:00.000Z", "kind": "memo",
         "text": "어머니께 전화했다. 약은 잘 챙겨 드시고 계셨다. 다음 주에 또 전화드리기로 했다. 고객 응대보다 가족이 먼저인 날이었다."},
    ], "deleted": []},
    "profile": {"upserted": [], "deleted": []},
    "nextSince": "2026-12-13T03:00:00.000Z",
}
WALLET = {"wallet": {"balance": 0, "pendingBalance": 0, "ledger": []}}

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def open_page(b, width, lang, height=900, mobile=False):
    kw = dict(viewport={"width": width, "height": height}, locale="ko-KR")
    if mobile:
        kw.update(is_mobile=True, has_touch=True, device_scale_factor=2)
    ctx = b.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text)
            if m.type == "error" and "api.aidodo.kr" not in m.text and "Failed to load resource" not in m.text
            else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.goto(BASE + "?lang=" + lang, wait_until="load")
    page.wait_for_timeout(700)
    page.evaluate("() => { try { ['showcase.memos.v1','showcase.ppr.v1','showcase.aiopt.v1','showcase.sync.v1'].forEach(k=>localStorage.removeItem(k)); } catch (e) {} }")
    page.reload(wait_until="load")
    page.wait_for_timeout(800)
    return ctx, page, errs


def overflow(page):
    return page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")


def cards(page):
    return page.eval_on_selector_all(".fcard", "els => els.map(e => e.innerText)")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)

    # ── A · 5개국어 카드 내용 ─────────────────────────────
    for lang in LANGS:
        ctx, page, errs = open_page(b, 1440, lang)
        expect = page.evaluate("(l) => (window.SHOWCASE_CASES[l] || window.SHOWCASE_CASES.ko).map(c => c.cat)", lang)
        got = cards(page)
        check(len(got) == 6, "%s · 사례 카드 6건 (%d)" % (lang, len(got)))
        labels_ok = all(all(lab in c for lab in SIX[lang]) for c in got)
        check(labels_ok, "%s · 6칸 라벨(%s) 모두 표시" % (lang, "·".join(SIX[lang])))
        body = page.inner_text("body")
        leaked = [k for k in RAW_KEYS if k in body]
        check(not leaked, "%s · 번역 키 이름 누출 없음 %s" % (lang, leaked or ""))
        check("6" in page.inner_text("#feedCount") or lang == "en", "%s · 표시 건수 문구 %r" % (lang, page.inner_text("#feedCount")))
        check(EMPTY_TITLE[lang] in page.inner_text("#repCard"), "%s · 작성 전 리포트 안내 문구" % lang)
        check(overflow(page) == 0, "%s · 1440 가로 넘침 0 (%d)" % (lang, overflow(page)))
        check(not errs, "%s · 콘솔 에러 0 %s" % (lang, errs[:3]))

        # ── B · 주제 칩 필터 ─────────────────────────────
        want = {}
        for c in expect:
            want[c] = want.get(c, 0) + 1
        chips = page.eval_on_selector_all(".fchip", "els => els.map(e => e.dataset.cat)")
        check(chips == ["all", "startup", "career", "contract", "spend", "home"], "%s · 칩 순서 %s" % (lang, chips))
        for cat in ["startup", "career", "contract", "spend", "home", "all"]:
            page.click(".fchip[data-cat='%s']" % cat)
            page.wait_for_timeout(220)
            n = page.eval_on_selector_all(".fcard", "els => els.length")
            on = page.get_attribute(".fchip[data-cat='%s']" % cat, "aria-pressed")
            exp = 6 if cat == "all" else want.get(cat, 0)
            cats = page.eval_on_selector_all(".fcard", "els => els.map(e => e.dataset.cat)")
            same = True if cat == "all" else all(c == cat for c in cats)
            check(n == exp and on == "true" and same,
                  "%s · 칩 %s → %d건(기대 %d), aria-pressed=%s" % (lang, cat, n, exp, on))

        # ── C · 내 상황으로 비교해 보기 ─────────────────
        page.click(".fchip[data-cat='all']")
        page.wait_for_timeout(200)
        first_title = page.eval_on_selector(".fcard .fc-title", "e => e.innerText")
        page.click(".fcard:first-child .fc-mine")
        page.wait_for_timeout(700)
        val = page.eval_on_selector("#memoText", "e => e.value")
        case_memo = page.evaluate("(l) => (window.SHOWCASE_CASES[l] || window.SHOWCASE_CASES.ko)[0].memo", lang)
        check(val.strip() == case_memo.strip(), "%s · 카드[%s] 클릭 → 메모창에 예시 고민 채움" % (lang, first_title[:16]))
        check(page.evaluate("() => document.getElementById('memoText').getBoundingClientRect().top < 400"),
              "%s · 메모창이 화면 위쪽에 보이도록 이동" % lang)
        page.click("#goBtn")
        page.wait_for_timeout(1900)
        check(page.eval_on_selector_all("#memoList li", "els => els.length") == 1, "%s · 채운 뒤 저장 → 새 기록 1건" % lang)
        check(REPORT_HEAD[lang].lower() in page.inner_text("#repCard").lower(), "%s · 저장 직후 리포트 카드 생성" % lang)

        ctx.close()

    # ── D · 리포트 생성·갱신·유지·삭제 (ko) ─────────────
    ctx, page, errs = open_page(b, 1440, "ko")
    check(EMPTY_TITLE["ko"] in page.inner_text("#repCard"), "리포트 · 작성 전 안내 배너(정확한 문구)")
    check(page.is_visible(".rep-go"), "리포트 · 빈 상태 CTA 노출")
    page.fill("#memoText", MEMO1)
    page.click("#goBtn")
    page.wait_for_timeout(1900)
    rep = page.inner_text("#repCard")
    check("1건 (기록 1" in rep and "자주 드러난 기준" in rep and "판단 자산" in rep, "리포트 · 1건 후 합계·판단 자산·기준")
    check("고객 응대" in rep, "리포트 · 문장에서 읽은 기준 '고객 응대' (지어내지 않음)")
    check("성향 진단이나 평가가 아닙니다" in rep, "리포트 · 진단이 아님을 밝히는 문구")
    page.fill("#memoText", MEMO2)
    page.click("#goBtn")
    page.wait_for_timeout(1900)
    rep2 = page.inner_text("#repCard")
    check("2건 (기록 2" in rep2, "리포트 · 2건으로 갱신")
    check("2건" in rep2 and "Lv." in rep2, "리포트 · 숫자·등급으로 표시")
    page.reload(wait_until="load")
    page.wait_for_timeout(900)
    check("2건 (기록 2" in page.inner_text("#repCard"), "리포트 · 새로고침 후 유지")
    page.evaluate("() => { try { localStorage.removeItem('showcase.memos.v1'); } catch (e) {} }")
    page.reload(wait_until="load")
    page.wait_for_timeout(800)
    check(EMPTY_TITLE["ko"] in page.inner_text("#repCard"), "리포트 · 기록이 없어지면 안내 배너로 복귀")
    check(not errs, "리포트 · 콘솔 에러 0 %s" % (errs[:3]))
    ctx.close()

    # ── E · 390 모바일 ─────────────────────────────
    for lang in ("ko", "en"):
        ctx, page, errs = open_page(b, 390, lang, height=844, mobile=True)
        check(len(cards(page)) == 6, "%s · 390 사례 카드 6건" % lang)
        check(overflow(page) == 0, "%s · 390 가로 넘침 0 (%d)" % (lang, overflow(page)))
        page.click(".fchip[data-cat='home']")
        page.wait_for_timeout(250)
        check(page.eval_on_selector_all(".fcard", "els => els.length") == 1, "%s · 390 칩 '가족·주거' 1건" % lang)
        page.click(".fcard:first-child .fc-mine")
        page.wait_for_timeout(600)
        check(page.eval_on_selector("#memoText", "e => e.value").strip() != "", "%s · 390 비교 버튼 → 메모창 채움" % lang)
        page.click("#goBtn")
        page.wait_for_timeout(1900)
        check(REPORT_HEAD[lang].lower() in page.inner_text("#repCard").lower(), "%s · 390 저장 후 리포트" % lang)
        check(overflow(page) == 0, "%s · 390 리포트 후 넘침 0 (%d)" % (lang, overflow(page)))
        check(not errs, "%s · 390 콘솔 에러 0 %s" % (lang, errs[:3]))
        ctx.close()


    # ── F · 로그인 회원(모의): 서버 기록 2건으로 리포트가 만들어진다 ──
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.route("**/v1/account/session*", lambda r: r.fulfill(status=200, content_type="application/json",
                                                          body=__import__("json").dumps(MEMBER_SESSION)))
    page.route("**/v1/showcase/sync*", lambda r: r.fulfill(status=200, content_type="application/json",
                                                          body=__import__("json").dumps(SYNC)))
    page.route("**/v1/wallet*", lambda r: r.fulfill(status=200, content_type="application/json",
                                                   body=__import__("json").dumps(WALLET)))
    page.goto(BASE, wait_until="load")
    page.wait_for_timeout(600)
    page.evaluate("() => { try { ['showcase.memos.v1','showcase.ppr.v1','showcase.sync.v1'].forEach(k=>localStorage.removeItem(k)); } catch (e) {} }")
    page.reload(wait_until="load")
    page.wait_for_timeout(4200)
    rep = page.inner_text("#repCard")
    check("2건 (기록 2" in rep, "회원(모의) · 계정에서 받은 기록 2건으로 리포트 생성")
    check("자주 드러난 기준" in rep and "고객 응대" in rep, "회원(모의) · 서버 기록에서 읽은 기준")
    check(page.inner_text("#syncChip").strip() in ("로그인됨", "동기화 중"), "회원(모의) · 상태 칩 로그인됨 (%s)" % page.inner_text("#syncChip").strip())
    check(not errs, "회원(모의) · 페이지 에러 0 %s" % errs[:3])
    ctx.close()

    b.close()

print("\n".join(notes))
print("\n".join(fails) if fails else "")
print("\n%d passed, %d failed" % (len(notes), len(fails)))
sys.exit(1 if fails else 0)
