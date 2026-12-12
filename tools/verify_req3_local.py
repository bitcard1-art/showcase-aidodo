#!/usr/bin/env python3
"""필수 기본정보 3종(생년월일·지역·성별) 카드 — 로컬(정적 서버) 검증.

사용: python3 tools/verify_req3_local.py  (레포 루트에서 8811 포트 정적 서버를 전제)
LD_LIBRARY_PATH=/workspace/.tools/chromelibs/usr/lib/x86_64-linux-gnu 필요.
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://127.0.0.1:8811/")
SHOTS = "/workspace/work/showcase-aidodo/screenshots/req3-local"
os.makedirs(SHOTS, exist_ok=True)
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def ov(page):
    return page.evaluate("() => ({doc: document.documentElement.scrollWidth, win: window.innerWidth})")


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
        page = ctx.new_page()
        errs = []
        page.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        page.on("requestfailed", lambda r: errs.append("reqfail " + r.url))
        page.goto(BASE + "#profile", wait_until="load")
        page.wait_for_selector("#reqCard", timeout=8000)
        page.wait_for_timeout(400)

        # 1) 카드가 기초정보 화면 맨 위
        first = page.evaluate("() => document.querySelector('#view-profile .wrap').firstElementChild.id")
        check(first == "reqCard", "기초정보 화면 첫 요소 = 필수 카드 (%s)" % first)
        badge = page.inner_text("#reqBadge")
        check("미입력 3" in badge, "초기 배지: " + badge)
        check(page.locator("#reqBirth").count() == 1 and page.locator("#reqRegion").count() == 1, "생년월일·지역 입력칸 각 1개")
        check(page.eval_on_selector("#reqBirth", "el => el.type") == "date", "생년월일 input type=date")
        check(page.eval_on_selector("#reqBirth", "el => el.required") is True, "생년월일 required")
        check(page.eval_on_selector("#reqRegion", "el => el.required") is True, "지역 required")
        check(page.locator("input[name='reqGender']").count() == 2, "성별 버튼 2개(남/여)")
        # 칩 목록에서 생년월일·지역·성별 제거
        chips = page.eval_on_selector_all("#profForm .kind span", "els => els.map(e => e.textContent.trim())")
        check(all(c not in chips for c in ("생년월일", "지역", "성별")), "추가 칩에서 3종 제거: " + str(chips))

        for w in (390, 1440):
            page.set_viewport_size({"width": w, "height": 900})
            page.wait_for_timeout(150)
            o = ov(page)
            check(o["doc"] <= o["win"], "가로 넘침 없음 @%d (%d<=%d)" % (w, o["doc"], o["win"]))
            page.screenshot(path=os.path.join(SHOTS, "01-empty-%d.png" % w), full_page=(w == 390))

        # 2) 빈 값 저장 → 차단
        page.set_viewport_size({"width": 1440, "height": 900})
        page.click("#reqSave")
        page.wait_for_timeout(200)
        err = page.inner_text("#reqErr")
        check("생년월일" in err, "빈 값 저장 차단 문구: " + err)
        check(page.eval_on_selector("#reqErr", "el => !el.hidden"), "오류 문구 노출")
        stored = page.evaluate("JSON.parse(localStorage.getItem('showcase.profile.v1')||'[]')")
        check(len(stored) == 0, "빈 값 저장 시 로컬 저장 없음 (%d건)" % len(stored))
        page.screenshot(path=os.path.join(SHOTS, "02-blocked-1440.png"))

        # 3) 3종 저장
        page.fill("#reqBirth", "1969-06-13")
        page.fill("#reqRegion", "경기 광명시")
        page.check("input[name='reqGender'][value='male']")
        page.click("#reqSave")
        page.wait_for_timeout(500)
        badge = page.inner_text("#reqBadge")
        check("3/3 완료" in badge, "저장 후 배지: " + badge)
        stored = page.evaluate("JSON.parse(localStorage.getItem('showcase.profile.v1')||'[]')")
        kinds = sorted([x["kind"] for x in stored])
        check(kinds == ["birth", "gender", "region"], "로컬 저장 3건: " + json.dumps(kinds, ensure_ascii=False))
        vals = {x["kind"]: x["title"] for x in stored}
        check(vals.get("birth") == "1969-06-13" and vals.get("region") == "경기 광명시" and vals.get("gender") == "male",
              "저장 값: " + json.dumps(vals, ensure_ascii=False))
        rows = page.eval_on_selector_all("#profList li", "els => els.length")
        check(rows == 3, "등록 목록에 3행 표시 (%d)" % rows)
        req_badges = page.eval_on_selector_all("#profList .pi-req", "els => els.length")
        check(req_badges == 3, "목록 행에 '필수' 표시 3개 (%d)" % req_badges)
        page.screenshot(path=os.path.join(SHOTS, "03-saved-1440.png"), full_page=True)

        # 4) 중복 저장 방지
        page.click("#reqSave")
        page.wait_for_timeout(300)
        page.click("#reqSave")
        page.wait_for_timeout(300)
        stored2 = page.evaluate("JSON.parse(localStorage.getItem('showcase.profile.v1')||'[]')")
        check(len(stored2) == 3, "재저장해도 3건 유지 (%d)" % len(stored2))

        # 5) 새로고침 후 유지
        page.reload(wait_until="load")
        page.wait_for_timeout(600)
        badge = page.inner_text("#reqBadge")
        check("3/3 완료" in badge, "재방문 배지 유지: " + badge)
        check(page.input_value("#reqBirth") == "1969-06-13", "재방문 생년월일 채움: " + page.input_value("#reqBirth"))
        check(page.input_value("#reqRegion") == "경기 광명시", "재방문 지역 채움: " + page.input_value("#reqRegion"))
        check(page.eval_on_selector("input[name='reqGender'][value='male']", "el => el.checked") is True, "재방문 성별 선택 유지")

        # 6) 3종 완료 → 일기·지갑 안내 숨김
        check(page.eval_on_selector("#memoGate", "el => el.hidden") is True, "3종 완료 시 일기 상단 안내 숨김")
        check(page.eval_on_selector("#walletGate", "el => el.hidden") is True, "3종 완료 시 지갑 상단 안내 숨김")

        # 7) 목록에서 필수 행 삭제 → 카드·안내 동기화
        page.evaluate("() => { window.confirm = () => true; }")
        page.eval_on_selector_all("#profList li", """els => {
          const li = els.find(e => /지역/.test(e.querySelector('.pi-k').textContent));
          li.querySelector('.pi-del').click();
        }""")
        page.wait_for_timeout(400)
        badge = page.inner_text("#reqBadge")
        check("미입력 1" in badge, "지역 삭제 후 배지: " + badge)
        check(page.eval_on_selector("#memoGate", "el => el.hidden") is False, "지역 비면 일기 상단 안내 표시")
        check(page.input_value("#reqRegion") == "", "카드 지역칸 비워짐")
        gate_txt = page.inner_text("#memoGate")
        check("필수 3종" in gate_txt and "필수 정보 입력하기" in gate_txt, "안내 문구·버튼: " + gate_txt.replace("\n", " / "))

        # 8) 안내 버튼 → 기초정보 이동
        page.eval_on_selector("#memoGate .rg-cta", "el => el.click()")
        page.wait_for_timeout(500)
        check(page.evaluate("() => location.hash") == "#profile", "안내 버튼 → #profile")

        # 9) 지역 다시 채워 3/3
        page.fill("#reqRegion", "경기 광명시")
        page.click("#reqSave")
        page.wait_for_timeout(400)
        check("3/3 완료" in page.inner_text("#reqBadge"), "지역 재입력 후 3/3")

        # 10) 다국어
        for lang, expect in (("en", "Required basics"), ("vi", "Thông tin bắt buộc"), ("ja", "必須の基本情報"), ("zh", "必填基本信息")):
            page.eval_on_selector(".lang-btn[data-lang='%s']" % lang, "el => el.click()")
            page.wait_for_timeout(300)
            title = page.inner_text("#reqTitle")
            gate = page.inner_text("#memoGate")
            gate = page.eval_on_selector("#memoGate", "el => el.hidden") is True
            check(expect in title, "%s 카드 제목: %s" % (lang, title))
            page.screenshot(path=os.path.join(SHOTS, "04-lang-%s.png" % lang), full_page=False)
        page.eval_on_selector(".lang-btn[data-lang='ko']", "el => el.click()")
        page.wait_for_timeout(200)

        # 11) 콘솔 에러 — 로컬에서는 api/widget(외부 오리진) 실패만 걸러 낸다(라이브에서 별도 확인)
        real = [e for e in errs if "favicon" not in e and "api.aidodo.kr" not in e and "cloud.aidodo.kr" not in e
                and "net::ERR_FAILED" not in e and "Failed to fetch" not in e]
        check(not real, "콘솔 에러 0: " + str(real[:4]))
        print("외부 요청 실패(로컬 CORS 예상):", [e for e in errs if "reqfail" in e][:6])

        ctx.close()
        b.close()

    print("\n".join(notes))
    print("\n".join(fails) if fails else "\nALL PASS (%d checks)" % len(notes))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
