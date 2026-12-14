#!/usr/bin/env python3
"""공개 판단 사례 피드 · 오늘의 내 판단 리포트 — 라이브(showcase.aidodo.kr) 검증.

사용:
  LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu \
    python3 tools/verify_feed_live.py

확인 항목
  A. 배포 확인 — index.html에 피드·리포트 섹션과 cases.js 자산이 실려 있다
  B. 5개국어 — 사례 6건·6칸 라벨·정직 표기·번역 키 누출 없음·가로 넘침 0·콘솔 에러 0
  C. 1440 — 주제 칩 필터(창업·매장 2건 → 전체 6건), 「내 상황으로 비교해 보기」 → 메모창 채움 → 저장
  D. 390 — 카드 6건·필터·비교 버튼·저장 후 리포트, 가로 넘침 0
  E. 리포트 — 작성 전 안내 문구 → 1건 후 카드 → 새 기준이 늘면 갱신
  F. 스크린샷 live-feed-1440.png · live-feed-390.png 저장
"""
import os
import sys
import urllib.request

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "https://showcase.aidodo.kr/")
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
HONEST = {
    "ko": "예시 · 큐레이션 사례",
    "en": "Example · curated case",
    "vi": "Ví dụ · tình huống tuyển chọn",
    "ja": "例 · キュレーションしたケース",
    "zh": "示例 · 精选案例",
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
MEMO2 = "저녁에 시골 어머니께 전화했다. 다리는 좀 나아졌고 약은 잘 챙겨 드시고 계셨다. 다음 주에 한 번 더 전화드리기로 했다. 어머니 약 챙기는 일이 먼저인 날이었다."

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def get(path):
    req = urllib.request.Request(BASE.rstrip("/") + path, headers={"User-Agent": "verify-feed-live/1.0", "Cache-Control": "no-cache"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.status, r.read().decode("utf-8", "replace")


def open_page(b, width, lang, height=900, mobile=False):
    kw = dict(viewport={"width": width, "height": height}, locale="ko-KR")
    if mobile:
        kw.update(is_mobile=True, has_touch=True, device_scale_factor=2)
    ctx = b.new_context(**kw)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.type + ": " + m.text)
            if m.type == "error" and "Failed to load resource" not in m.text else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.goto(BASE + "?lang=" + lang, wait_until="load")
    page.wait_for_timeout(600)
    page.evaluate("() => { try { ['showcase.memos.v1','showcase.ppr.v1','showcase.aiopt.v1'].forEach(k=>localStorage.removeItem(k)); } catch (e) {} }")
    page.reload(wait_until="load")
    page.wait_for_timeout(1100)
    return ctx, page, errs


def overflow(page):
    return page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")


with sync_playwright() as p:
    # ── A · 배포 확인 ─────────────────────────────
    try:
        st, html = get("/")
        check(st == 200 and 'id="feed"' in html and 'id="repCard"' in html, "배포 · index.html에 피드·리포트 섹션 (HTTP %s)" % st)
        check("assets/cases.js?v=20261213f1" in html, "배포 · assets/cases.js 자산이 실려 있음")
        st2, js = get("/assets/cases.js?v=20261213f1")
        check(st2 == 200 and "SHOWCASE_CASES" in js, "배포 · /assets/cases.js 200 + 사례 데이터")
    except Exception as e:
        check(False, "배포 확인 실패: %s" % e)

    b = p.chromium.launch(executable_path=CHROME)

    # ── B · 5개국어 ─────────────────────────────
    for lang in LANGS:
        ctx, page, errs = open_page(b, 1440, lang)
        n = page.eval_on_selector_all(".fcard", "els => els.length")
        check(n == 6, "%s · 사례 카드 6건 (%d)" % (lang, n))
        cards = page.eval_on_selector_all(".fcard", "els => els.map(e => e.innerText)")
        check(all(all(lab in c for lab in SIX[lang]) for c in cards), "%s · 6칸 라벨 모두 표시" % lang)
        check(HONEST[lang] in page.inner_text("#feed"), "%s · 「%s」 정직 표기" % (lang, HONEST[lang]))
        body = page.inner_text("body")
        check(not [k for k in RAW_KEYS if k in body], "%s · 번역 키 이름 누출 없음" % lang)
        check(EMPTY_TITLE[lang] in page.inner_text("#repCard"), "%s · 작성 전 리포트 안내 문구" % lang)
        check(overflow(page) == 0, "%s · 1440 가로 넘침 0 (%d)" % (lang, overflow(page)))
        check(not errs, "%s · 콘솔 에러 0 %s" % (lang, errs[:3]))
        ctx.close()

    # ── C · 1440 상호작용 + 스크린샷 ─────────────
    ctx, page, errs = open_page(b, 1440, "ko", height=1000)
    page.click(".fchip[data-cat='startup']")
    page.wait_for_timeout(250)
    check(page.eval_on_selector_all(".fcard", "els => els.length") == 2, "1440 · 칩 '창업·매장' → 2건")
    chips = page.eval_on_selector_all(".fchip", "els => els.map(e => e.getAttribute('aria-pressed'))")
    check(chips.count("true") == 1, "1440 · 선택된 칩 1개만 aria-pressed=true %s" % chips)
    page.click(".fchip[data-cat='all']")
    page.wait_for_timeout(250)
    check(page.eval_on_selector_all(".fcard", "els => els.length") == 6, "1440 · 칩 '전체' → 6건")
    page.evaluate("() => window.scrollTo({top: document.getElementById('feed').getBoundingClientRect().top + window.scrollY - 78, behavior: 'auto'})")
    page.wait_for_timeout(700)
    page.evaluate("() => window.scrollTo({top: document.getElementById('feed').getBoundingClientRect().top + window.scrollY - 78, behavior: 'auto'})")
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, "live-feed-1440.png"))
    check(os.path.getsize(os.path.join(OUT, "live-feed-1440.png")) > 80000, "스크린샷 · live-feed-1440.png 저장")

    first = page.eval_on_selector(".fcard .fc-title", "e => e.innerText")
    page.click(".fcard:first-child .fc-mine")
    page.wait_for_timeout(800)
    val = page.eval_on_selector("#memoText", "e => e.value")
    check(len(val) > 40 and "?" in val, "1440 · 「내 상황으로 비교해 보기」 → 메모창에 고민 틀 (%s…)" % val[:34])
    page.click("#goBtn")
    page.wait_for_timeout(2200)
    check(page.eval_on_selector_all("#memoList li", "els => els.length") == 1, "1440 · 채운 고민을 저장하면 새 기록 1건")
    rep = page.inner_text("#repCard")
    check(REPORT_HEAD["ko"].lower() in rep.lower(), "1440 · 저장 직후 「오늘의 내 판단 리포트」 카드 생성")
    check("성향 진단이나 평가가 아닙니다" in rep, "1440 · 리포트가 진단이 아님을 밝힘")
    page.fill("#memoText", MEMO2)
    page.click("#goBtn")
    page.wait_for_timeout(2200)
    check("2건 (기록 2" in page.inner_text("#repCard"), "1440 · 두 번째 메모로 리포트 갱신 (기록 2건)")
    check(not errs, "1440 · 콘솔 에러 0 %s" % (errs[:3]))
    ctx.close()

    # ── D · 390 + 스크린샷 ───────────────────────
    ctx, page, errs = open_page(b, 390, "ko", height=844, mobile=True)
    check(page.eval_on_selector_all(".fcard", "els => els.length") == 6, "390 · 사례 카드 6건")
    check(overflow(page) == 0, "390 · 가로 넘침 0 (%d)" % overflow(page))
    page.click(".fchip[data-cat='home']")
    page.wait_for_timeout(300)
    check(page.eval_on_selector_all(".fcard", "els => els.length") == 1, "390 · 칩 '가족·주거' → 1건")
    page.click(".fchip[data-cat='all']")
    page.wait_for_timeout(300)
    page.evaluate("() => window.scrollTo({top: document.getElementById('feed').getBoundingClientRect().top + window.scrollY - 66, behavior: 'auto'})")
    page.wait_for_timeout(700)
    page.evaluate("() => window.scrollTo({top: document.getElementById('feed').getBoundingClientRect().top + window.scrollY - 66, behavior: 'auto'})")
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, "live-feed-390.png"))
    check(os.path.getsize(os.path.join(OUT, "live-feed-390.png")) > 60000, "스크린샷 · live-feed-390.png 저장")
    page.click(".fcard:first-child .fc-mine")
    page.wait_for_timeout(800)
    check(page.eval_on_selector("#memoText", "e => e.value").strip() != "", "390 · 비교 버튼 → 메모창 채움")
    page.click("#goBtn")
    page.wait_for_timeout(2200)
    check(REPORT_HEAD["ko"].lower() in page.inner_text("#repCard").lower(), "390 · 저장 후 리포트 노출")
    check(overflow(page) == 0, "390 · 리포트 후 가로 넘침 0 (%d)" % overflow(page))
    check(not errs, "390 · 콘솔 에러 0 %s" % (errs[:3]))
    ctx.close()
    b.close()

print("\n".join(notes))
print("\n".join(fails) if fails else "")
print("\n%d passed, %d failed" % (len(notes), len(fails)))
sys.exit(1 if fails else 0)
