#!/usr/bin/env python3
"""월간 일기 — 날짜를 누르면 그날 일기가 바로 뜨는지 검증 (로컬·라이브 공용).

사용:
    LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu \
    python3 tools/verify_day_modal.py --base https://showcase.aidodo.kr/ \
        --out screenshots/day-modal

확인 항목
  · 날짜 탭 → #dayModal 이 즉시 뜨고, 날짜·시간·본문·사진·태그·하루 일기·닫기가 화면 안에 있다
  · 닫기 버튼 / ESC / 배경 클릭 세 가지로 닫힌다
  · 달력 아래 #dayPanel 도 같은 날짜로 동기화된다
  · 기록 없는 날 → "기록이 없습니다" + 입력 화면(#memo) 버튼 → 실제로 메모 입력으로 이동·포커스
  · 1440px·390px, 5개국어에서 가로 넘침 0건, 콘솔 오류 0건
"""
import argparse
import os
import sys

from playwright.sync_api import sync_playwright

BASE = "https://showcase.aidodo.kr/"
LANGS = ["ko", "en", "vi", "ja", "zh"]
VIEWPORTS = [(1440, 900, "1440"), (390, 844, "390")]
EXT_OK = ("cdn.jsdelivr.net",)

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def new_page(browser, w, h):
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.on(
        "requestfailed",
        lambda r: errs.append("reqfail " + r.url)
        if not any(d in r.url for d in EXT_OK)
        else None,
    )
    return ctx, page, errs


def overflow(page, sel):
    return page.evaluate(
        """(sel) => {
          const el = document.querySelector(sel);
          return {
            doc: document.documentElement.scrollWidth,
            win: window.innerWidth,
            box: el ? el.scrollWidth : -1,
            cbox: el ? el.clientWidth : -1,
          };
        }""",
        sel,
    )


def modal_visible(page):
    return page.evaluate(
        """() => {
          const m = document.getElementById('dayModal');
          if (!m || m.hidden) return null;
          const s = document.getElementById('dmSheet');
          const r = s.getBoundingClientRect();
          return {
            top: r.top, bottom: r.bottom, left: r.left, right: r.right,
            h: window.innerHeight, w: window.innerWidth,
            text: s.innerText, hasClose: !!s.querySelector('[data-dm-x]'),
            items: s.querySelectorAll('.dp-item').length,
            diary: s.querySelectorAll('.dp-diary p').length,
            photos: s.querySelectorAll('.dp-thumbs img').length,
          };
        }"""
    )


def open_calendar(page, base, lang):
    page.goto(base + "?lang=" + lang + "#calendar", wait_until="load")
    page.wait_for_selector("#calGrid .cal-day", timeout=15000)
    try:
        page.evaluate("() => { localStorage.removeItem('showcase.lang'); }")
    except Exception:
        pass


def click_record_day(page):
    page.locator("#calGrid .cal-day.is-has").first.click()
    page.wait_for_timeout(320)


def close_state(page):
    return page.evaluate(
        "() => { const m = document.getElementById('dayModal'); return {hidden: !m || m.hidden, on: !!m && m.classList.contains('is-on')}; }"
    )


def run(browser, base, out):
    for w, h, tag in VIEWPORTS:
        ctx, page, errs = new_page(browser, w, h)
        open_calendar(page, base, "ko")

        days = page.locator("#calGrid .cal-day.is-has").count()
        check(days > 0, f"[{tag}] 기록 있는 날짜가 달력에 {days}개")

        # ── 1. 기록 있는 날짜 탭 → 일기가 바로 보인다
        click_record_day(page)
        m = modal_visible(page)
        check(m is not None, f"[{tag}] 날짜 탭 → 모달이 즉시 열림")
        if m:
            check("년" in m["text"] and "월" in m["text"], f"[{tag}] 모달에 날짜 표시: {m['text'].splitlines()[0][:40]}")
            check(m["items"] > 0, f"[{tag}] 모달에 그날 기록 {m['items']}건")
            check(m["diary"] > 0, f"[{tag}] 모달에 하루 일기 {m['diary']}문단")
            check(m["hasClose"], f"[{tag}] 모달에 닫기 버튼")
            check(
                m["top"] >= -1 and m["bottom"] <= m["h"] + 1 and m["left"] >= -1 and m["right"] <= m["w"] + 1,
                f"[{tag}] 모달이 스크롤 없이 화면 안: top={m['top']:.0f} bottom={m['bottom']:.0f} (h={m['h']})",
            )
        ov = overflow(page, "#dmSheet")
        check(ov["doc"] <= ov["win"] and ov["box"] <= ov["cbox"], f"[{tag}] 가로 넘침 없음 {ov}")
        panel = page.evaluate("() => document.getElementById('dayPanel').innerText.length")
        check(panel > 0, f"[{tag}] 달력 아래 #dayPanel 동기화 ({panel}자)")
        page.screenshot(path=os.path.join(out, f"modal-{tag}-ko-records.png"))

        # ── 2. ESC 로 닫기
        page.keyboard.press("Escape")
        page.wait_for_timeout(220)
        st = close_state(page)
        check(st["hidden"], f"[{tag}] ESC 로 닫힘 {st}")

        # ── 3. 배경 클릭으로 닫기
        click_record_day(page)
        page.locator("#dayModal .dm-backdrop").click(position={"x": 6, "y": 6})
        page.wait_for_timeout(220)
        st = close_state(page)
        check(st["hidden"], f"[{tag}] 배경 클릭으로 닫힘 {st}")

        # ── 4. 닫기 버튼으로 닫기
        click_record_day(page)
        page.locator("#dmSheet [data-dm-x]").click()
        page.wait_for_timeout(220)
        st = close_state(page)
        check(st["hidden"], f"[{tag}] 닫기 버튼으로 닫힘 {st}")

        # ── 6. 기록 없는 날 → 안내 + 입력 화면으로
        empty = page.locator("#calGrid .cal-day:not(.is-has)").first
        empty.click()
        page.wait_for_timeout(320)
        m = modal_visible(page)
        check(m is not None, f"[{tag}] 기록 없는 날 탭 → 모달이 열림")
        if m:
            check("이 날은 남긴 기록이 없습니다" in m["text"], f"[{tag}] 기록 없음 문구")
            check("오늘 기록 쓰러 가기" in m["text"], f"[{tag}] 입력 화면 버튼 문구")
        page.screenshot(path=os.path.join(out, f"modal-{tag}-ko-empty.png"))
        page.locator("#dmSheet [data-dm-go]").click()
        page.wait_for_timeout(420)
        st = close_state(page)
        memo_on = page.evaluate("() => document.getElementById('view-memo').classList.contains('is-on')")
        focused = page.evaluate("() => document.activeElement && document.activeElement.id")
        check(st["hidden"], f"[{tag}] 입력 버튼 → 모달 닫힘 {st}")
        check(memo_on, f"[{tag}] 입력 버튼 → 메모 화면으로 이동")
        check(focused == "memoText", f"[{tag}] 입력 버튼 → 메모 입력에 포커스 ({focused})")
        page.screenshot(path=os.path.join(out, f"modal-{tag}-ko-empty-cta.png"))

        # ── 7. 내 기록 + 반영한 기초정보 태그까지 모달에 나온다
        ctx2, page2, errs2 = new_page(browser, w, h)
        page2.goto(base + "?lang=ko#memo", wait_until="load")
        page2.evaluate(
            """() => {
              localStorage.setItem('showcase.profile.v1', JSON.stringify([
                {id: 'p1', kind: 'med', title: '혈압약', detail: '아침저녁', ts: Date.now()}
              ]));
              localStorage.setItem('showcase.memos.v1', JSON.stringify([
                {id: 't1', ts: Date.now(), text: '아침에 혈압약 먹고 천천히 산책했다. 왼쪽 엉덩이가 조금 덜 아팠다.', photo: null}
              ]));
            }"""
        )
        page2.reload(wait_until="load")
        page2.goto(base + "?lang=ko#calendar", wait_until="load")
        page2.wait_for_selector("#calGrid .cal-day.is-today", timeout=15000)
        page2.locator("#calGrid .cal-day.is-today").click()
        page2.wait_for_timeout(320)
        mm = modal_visible(page2)
        refs = page2.evaluate("() => (document.querySelector('#dmSheet .rref') || {}).innerText || ''")
        check(mm is not None and "혈압약" in mm["text"], f"[{tag}] 내 기록 날짜 탭 → 내 메모 본문이 모달에")
        check("반영" in refs and "혈압약" in refs, f"[{tag}] 모달에 반영한 기초정보 태그: {refs!r}")
        page2.screenshot(path=os.path.join(out, f"modal-{tag}-ko-myrecord.png"))
        real_errs2 = [e for e in errs2 if "favicon" not in e]
        check(not real_errs2, f"[{tag}] 내 기록 화면 콘솔 오류 0건 {real_errs2[:3]}")
        ctx2.close()

        # ── 8. 다섯 언어: 문구가 바뀌고 넘침이 없다
        for lang in LANGS:
            open_calendar(page, base, lang)
            click_record_day(page)
            mm = modal_visible(page)
            ov = overflow(page, "#dmSheet")
            check(
                mm is not None and len(mm["text"]) > 20,
                f"[{tag}/{lang}] 모달 문구 {len(mm['text']) if mm else 0}자",
            )
            check(
                ov["doc"] <= ov["win"] and ov["box"] <= ov["cbox"],
                f"[{tag}/{lang}] 가로 넘침 없음",
            )
            if mm:
                check(
                    mm["top"] >= -1 and mm["bottom"] <= mm["h"] + 1,
                    f"[{tag}/{lang}] 모달 화면 안",
                )
            page.screenshot(path=os.path.join(out, f"modal-{tag}-{lang}.png"))
            page.keyboard.press("Escape")
            page.wait_for_timeout(120)

        real_errs = [e for e in errs if "favicon" not in e]
        check(not real_errs, f"[{tag}] 콘솔 오류 0건 {real_errs[:3]}")
        ctx.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default=BASE)
    ap.add_argument("--out", default="screenshots/day-modal")
    args = ap.parse_args()
    base = args.base if args.base.endswith("/") else args.base + "/"
    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        run(browser, base, out)
        browser.close()

    for line in notes:
        print(line)
    for line in fails:
        print(line)
    print(f"\n{len(notes)} PASS / {len(fails)} FAIL  ·  base={base}  ·  shots={out}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
