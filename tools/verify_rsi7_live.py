#!/usr/bin/env python3
"""♻️ RSI 7단계 — 일기 분류 고치기 · 「나의 미래자산」 분류 학습 — 라이브 검증 (showcase.aidodo.kr)

흐름
  1) 임시 SSO 회원 생성 → 통합 로그인 → QA 기록 1건 저장(화면에서)
  2) 기록 줄 「분류 고치기」 → 8범주 칩 → '가족'
     배지 즉시 변경 · PATCH 200 · DB meta.category · 토스트
  3) 같은 문장을 두 번 더 고쳐 서버 학습이 실제로 붙는지(판독 '가족 · 학습 반영' 100%) 확인
  4) 「나의 미래자산」 분류 학습(확정 1건 · AI 판독 · 학습 반영 추정 금액) · 달력 하루 카드 배지
  5) 1440×900 KO · 390×844 EN — 가로 넘침 0 · 콘솔/페이지 에러 0 · 스크린샷
  6) 정리 — QA 기록·임시 회원·이 테스트가 만든 학습 원장 행(토큰·cat 쌍)과
     QA 기록 POST 가 남긴 cat|daily>ambiguous 증가분까지 되돌려 운영 데이터에 테스트 행을 남기지 않는다

환경: SUPABASE_SERVICE_ROLE_KEY, PLATFORM_ADMIN_KEY
  LD_LIBRARY_PATH=/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu python3 tools/verify_rsi7_live.py
"""
import json
import os
import secrets
import random
import string
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

BASE = "https://showcase.aidodo.kr/"
API = "https://api.aidodo.kr"
SB = "https://gpuqbakwiktozqaidzck.supabase.co"
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
ADMIN_KEY = os.environ["PLATFORM_ADMIN_KEY"]
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
SHOTS = "/workspace/downloads"
LOG = "/workspace/work/showcase-aidodo/.qa-rsi7"
os.makedirs(SHOTS, exist_ok=True)
os.makedirs(LOG, exist_ok=True)

STAMP = time.strftime("%Y%m%d%H%M%S")
EMAIL = "rsi7-qa-%s@sso-qa.net" % STAMP
PASSWORD = os.environ.get("QA_TEMP_PASSWORD") or secrets.token_urlsafe(18)
NAME = "분류고치기검증"
# 기본 사전에 걸리지 않고(모호=일상) 사람이 쓴 낱말과 겹치지 않는 라틴 문자 토큰만
_rnd = "".join(random.choice(string.ascii_lowercase) for _ in range(10))
TOKS = ["qa" + _rnd, "zz" + _rnd[:8], "vv" + _rnd[2:]]
QA_TEXT = " ".join(TOKS)
CAT_FAMILY = "가족"
CAT_DAILY = "일상 · 기록"
RUN_START = time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime())

fails, notes = [], []


def check(cond, msg):
    (notes if cond else fails).append(("PASS " if cond else "FAIL ") + msg)


def _req(url, method="GET", body=None, headers=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read().decode()
            try:
                return r.status, json.loads(raw) if raw.strip() else {}
            except Exception:
                return r.status, raw
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw) if raw.strip() else {}
        except Exception:
            return e.code, raw[:300]


SBH = {"apikey": SERVICE_KEY, "Authorization": "Bearer " + SERVICE_KEY,
       "Content-Type": "application/json", "Prefer": "return=representation"}


def sb(path, method="GET", body=None):
    return _req(SB + path, method, body, SBH)


def admin(path, method="GET", body=None):
    return _req(API + path, method, body, {"X-Admin-Key": ADMIN_KEY, "Content-Type": "application/json"})


def ledger():
    st, d = admin("/v1/admin/showcase/learning?limit=200&refresh=1")
    return st, (d.get("rows") if isinstance(d, dict) else []) or []


def storage_rows(kind):
    """storage 모드 원장 객체 목록(삭제·복구에 쓴다)."""
    st, lst = _req(SB + "/storage/v1/object/list/suite-state", "POST",
                   {"prefix": "showcase-learning/rows/v1/live/" + kind, "limit": 100},
                   {"apikey": SERVICE_KEY, "Authorization": "Bearer " + SERVICE_KEY, "Content-Type": "application/json"})
    return lst if isinstance(lst, list) else []


def storage_get(name):
    return _req(SB + "/storage/v1/object/suite-state/showcase-learning/rows/v1/live/" + name,
                headers={"apikey": SERVICE_KEY, "Authorization": "Bearer " + SERVICE_KEY})


def storage_put(name, obj):
    data = json.dumps(obj, ensure_ascii=False).encode()
    req = urllib.request.Request(SB + "/storage/v1/object/suite-state/showcase-learning/rows/v1/live/" + name, data=data, method="PUT")
    req.add_header("apikey", SERVICE_KEY)
    req.add_header("Authorization", "Bearer " + SERVICE_KEY)
    req.add_header("Content-Type", "application/json")
    req.add_header("x-upsert", "true")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code


def page_overlay(page):
    return page.evaluate("() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")


def real_errors(errs):
    return [e for e in errs if "favicon" not in e and "Failed to load resource" not in e]


def expand_first(page, tries=8):
    for _ in range(tries):
        hidden = page.eval_on_selector("#memoList li:first-child .mexp", "e => e ? e.hidden : true")
        if not hidden:
            return True
        try:
            page.click("#memoList li:first-child .mrow", timeout=6000)
        except Exception:
            pass
        page.wait_for_timeout(450)
    return not page.eval_on_selector("#memoList li:first-child .mexp", "e => e ? e.hidden : true")


def open_picker(page, tries=8):
    for _ in range(tries):
        hidden = page.eval_on_selector("#memoList li:first-child .catpick", "e => e ? e.hidden : true")
        if not hidden:
            return True
        if not expand_first(page):
            page.wait_for_timeout(600)
            continue
        try:
            page.click("#memoList li:first-child .mcatbtn", timeout=6000)
        except Exception:
            pass
        page.wait_for_timeout(350)
    return not page.eval_on_selector("#memoList li:first-child .catpick", "e => e ? e.hidden : true")


def pick(page, label):
    ok = open_picker(page)
    if not ok:
        return False
    page.eval_on_selector_all("#memoList li:first-child .catb",
                              "(els, c) => { const b = els.find(e => e.textContent.trim() === c); if (b) b.click(); }",
                              label)
    page.wait_for_timeout(1600)
    return True


def login(page):
    target = BASE + "#memo"
    page.goto("https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(target, safe=""),
              wait_until="load", timeout=45000)
    page.wait_for_selector("#loginEmail", timeout=25000)
    page.fill("#loginEmail", EMAIL)
    page.fill("#loginPassword", PASSWORD)
    page.click("#loginSubmit")
    page.wait_for_url(lambda u: u.startswith("https://showcase.aidodo.kr"), timeout=45000)
    page.wait_for_selector("#memoForm", timeout=20000)
    page.wait_for_timeout(2500)


uid = None
amb_snapshot = None
ok = False
try:
    st, body = sb("/auth/v1/admin/users", "POST", {
        "email": EMAIL, "password": PASSWORD, "email_confirm": True, "user_metadata": {"name": NAME}})
    uid = body.get("id") if isinstance(body, dict) else None
    check(bool(uid), "임시 회원 생성 %s (%s)" % (EMAIL, st))
    if not uid:
        raise SystemExit(1)

    st, before_rows = ledger()
    check(st == 200, "학습 원장 읽기 (%s)" % st)
    before_keys = {r.get("learning_key") for r in before_rows}
    check("cat|daily>family" not in before_keys, "테스트 전 원장에 cat|daily>family 없음")
    check(not any(t in (k or "") for k in before_keys for t in TOKS), "테스트 전 원장에 QA 토큰 없음")
    amb_before = [r for r in before_rows if r.get("learning_key") == "cat|daily>ambiguous"]

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)

        # ── 1440×900 KO ─────────────────────────────────────────
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
        page = ctx.new_page()
        errs = []
        page.on("console", lambda m: errs.append(m.type + ": " + m.text) if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
        page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        patched = []
        page.on("response", lambda r: patched.append({"status": r.status, "body": r.request.post_data})
                if ("/v1/showcase/entries/" in r.url and r.request.method == "PATCH") else None)

        login(page)
        ver = page.evaluate("() => (document.querySelector('script[src*=app\\\\.js]') || {}).src || ''")
        check("rsi7" in ver, "라이브 셸이 새 자산(%s)" % ver)
        member = False
        for _ in range(4):
            member = page.evaluate("""async () => {
              const r = await fetch('https://api.aidodo.kr/v1/account/session?probe=1', {credentials: 'include'});
              const d = await r.json().catch(() => ({}));
              return Boolean(d.authenticated);
            }""")
            if member:
                break
            page.wait_for_timeout(1500)
        check(member, "통합 로그인 세션 유효")

        # QA 기록 1건
        page.fill("#memoText", QA_TEXT)
        page.click("#goBtn")
        page.wait_for_selector("#memoList > li", timeout=30000)
        page.wait_for_timeout(3500)
        nrow = page.eval_on_selector_all("#memoList > li", "els => els.length")
        check(nrow >= 1, "화면에서 QA 기록 저장 (%d줄)" % nrow)
        time.sleep(2)
        st, ent = sb("/rest/v1/showcase_entries?member_id=eq.%s&select=local_id,text,meta,deleted_at" % uid)
        qa = [r for r in (ent or []) if isinstance(r.get("meta"), dict) and (r["meta"].get("learned") or {}).get("category")] if isinstance(ent, list) else []
        check(st == 200 and len(qa) == 1, "서버 QA 기록 1건 + meta.learned (%s, %d)" % (st, len(qa)))

        # 배지·버튼·칩
        badges = page.eval_on_selector_all("#memoList .mcat", "els => els.map(e => e.textContent.trim())")
        check(bool(badges) and "✎" in badges[0], "목록 분류 배지 + ✎ (%s)" % badges[:1])
        check(open_picker(page), "펼친 줄에서 「분류 고치기」로 선택 UI 열림")
        btns = page.eval_on_selector_all("#memoList li:first-child .mcatbtn", "els => els.map(e => e.textContent.trim())")
        check(btns == ["분류 고치기"], "「분류 고치기」 버튼 (%s)" % btns)
        chips = page.eval_on_selector_all("#memoList li:first-child .catb", "els => els.map(e => e.textContent.trim())")
        check(len(chips) == 8 and CAT_FAMILY in chips, "8범주 칩 (%d)" % len(chips))

        # ① 가족 — PATCH 응답까지 기다렸다가 화면·토스트·DB 를 본다
        page.eval_on_selector_all("#memoList li:first-child .catb",
                                  "(els, c) => { const b = els.find(e => e.textContent.trim() === c); if (b) b.click(); }",
                                  CAT_FAMILY)
        for _ in range(30):
            if patched:
                break
            page.wait_for_timeout(500)
        page.wait_for_timeout(800)
        badges = page.eval_on_selector_all("#memoList .mcat", "els => els.map(e => e.textContent.trim())")
        check(badges and badges[0].startswith(CAT_FAMILY), "배지 즉시 '가족' (%s)" % (badges[:1]))
        toast = page.eval_on_selector("#toast", "e => e.textContent")
        check("AI 학습에 반영" in toast, "토스트 '%s'" % toast)
        check(bool(patched) and patched[0]["status"] == 200, "PATCH 200 (%s)" % (patched[0]["status"] if patched else None))
        if patched:
            pb = json.loads(patched[0]["body"] or "{}")
            check((pb.get("meta") or {}).get("category") == "family", "PATCH meta.category=family")
        saved = []
        for _ in range(12):
            st, ent = sb("/rest/v1/showcase_entries?member_id=eq.%s&select=local_id,meta" % uid)
            saved = [r for r in (ent or []) if str((r.get("meta") or {}).get("category")) == "family"] if isinstance(ent, list) else []
            if saved:
                break
            time.sleep(1)
        check(len(saved) == 1, "DB meta.category='family' 저장 (%d행)" % len(saved))

        # ② 일상 → ③ 다시 가족 (두 번째 수정이면 학습 사전이 붙는다)
        check(pick(page, CAT_DAILY), "② '일상 · 기록'으로 되돌리기")
        page.wait_for_timeout(800)
        check(pick(page, CAT_FAMILY), "③ 다시 '가족'으로 고치기")
        time.sleep(2)
        st, rows = ledger()
        kw = [r for r in rows if (r.get("learning_key") or "").startswith("kw|") and any(t in r["learning_key"] for t in TOKS)]
        cat_row = [r for r in rows if r.get("learning_key") == "cat|daily>family"]
        check(len(kw) >= 2, "원장에 QA 토큰 학습 행 %d개 (%s)" % (len(kw), [r.get("learning_key") for r in kw]))
        check(len(cat_row) == 1, "원장에 cat|daily>family 1행 (weight %s)" % (cat_row[0].get("sample_weight") if cat_row else None))

        # 미래자산 — 분류 학습 수치
        page.goto(BASE + "?lang=ko#future", wait_until="load")
        page.wait_for_selector("#futBody .fut-hero, #futBody .fut-empty", timeout=30000)
        page.wait_for_timeout(4000)
        fut = page.inner_text("#futBody")
        with open(os.path.join(LOG, "future-ko.txt"), "w") as f:
            f.write(fut)
        check("분류 학습" in fut, "「나의 미래자산」 분류 학습 칸")
        check("1건" in fut, "확정한 분류 1건")
        check(CAT_FAMILY + " · 학습 반영" in fut, "AI 판독 '가족 · 학습 반영'")
        check("100%" in fut, "AI 판독 신뢰도 100%")
        check("학습 반영 추정" in fut, "학습 반영 추정 금액 줄")
        check(page_overlay(page) == 0, "1440 미래자산 가로 넘침 0 (%dpx)" % page_overlay(page))
        page.eval_on_selector("#futBody .fut-learn", "e => e && e.scrollIntoView({block:'center'})")
        page.wait_for_timeout(600)
        page.screenshot(path=os.path.join(SHOTS, "showcase-rsi7-future-1440.png"))

        # 스크린샷 1440 — 고친 배지 + 선택 UI
        page.goto(BASE + "?lang=ko#memo", wait_until="load")
        page.wait_for_selector("#memoList > li", timeout=25000)
        page.wait_for_timeout(3000)
        check(open_picker(page), "재접속 후에도 분류 고치기 UI 열림")
        page.eval_on_selector("#memoList li:first-child", "e => e.scrollIntoView({block:'center'})")
        page.wait_for_timeout(500)
        page.screenshot(path=os.path.join(SHOTS, "showcase-rsi7-1440.png"))
        check(page_overlay(page) == 0, "1440 메모 화면 가로 넘침 0 (%dpx)" % page_overlay(page))

        # 달력 하루 카드
        page.goto(BASE + "?lang=ko#calendar", wait_until="load")
        page.wait_for_timeout(3500)
        page.eval_on_selector_all("#calGrid .cal-day.is-has", "els => els[els.length - 1].click()")
        page.wait_for_timeout(800)
        dpcat = page.eval_on_selector_all(".dp-cat", "els => els.map(e => e.textContent.trim())")
        check(CAT_FAMILY in dpcat, "달력 하루 카드에 고친 분류 배지 (%s)" % dpcat)
        page.eval_on_selector_all("[data-dm-x]", "els => els[0] && els[0].click()")
        page.wait_for_timeout(300)

        # 기존 기능 — ☰ 300px · 메뉴 · 미래자산 ①~④
        page.goto(BASE + "?lang=ko#memo", wait_until="load")
        page.wait_for_timeout(3000)
        page.click("#menuBtn")
        page.wait_for_timeout(700)
        railw = page.evaluate("() => { const el = document.querySelector('#drawer .sc-rail') || document.querySelector('#drawer'); return el ? Math.round(el.getBoundingClientRect().width) : -1; }")
        check(railw == 300, "☰ 접힘형 좌측 레일 300px (%s)" % railw)
        nav = page.eval_on_selector_all("#drawer .dnav b", "els => els.length")
        check(nav >= 8, "드로어 메뉴 항목 유지 (%d)" % nav)
        page.keyboard.press("Escape")
        page.wait_for_timeout(400)
        page.goto(BASE + "?lang=ko#future", wait_until="load")
        page.wait_for_timeout(3000)
        fu2 = page.inner_text("#futBody")
        check(all(k in fu2 for k in ("①", "②", "③", "④")), "미래자산 ①~④ 구획 유지")
        page.goto(BASE + "?lang=ko#calendar", wait_until="load")
        page.wait_for_timeout(2500)
        check(bool(page.query_selector("#calGrid .cal-day")), "월간 일기 달력 유지")
        page.goto(BASE + "?lang=ja#memo", wait_until="load")
        page.wait_for_timeout(2500)
        ja = page.inner_text("#memoList")
        check("分類を直す" in page.inner_text("#memoList") or bool(page.query_selector("#memoList .mcatbtn")), "5개국어(JA) 화면 유지")
        check(not real_errors(errs), "1440 KO 콘솔/페이지 에러 0 %s" % (real_errors(errs)[:2],))
        ctx.close()

        # ── 390×844 EN ──────────────────────────────────────────
        ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="en-US")
        page = ctx.new_page()
        errs2 = []
        page.on("console", lambda m: errs2.append(m.type + ": " + m.text) if (m.type == "error" and not m.text.startswith("Failed to load resource")) else None)
        page.on("pageerror", lambda e: errs2.append("pageerror: " + str(e)))
        login(page)
        page.goto(BASE + "?lang=en#memo", wait_until="load")
        page.wait_for_selector("#memoList > li", timeout=30000)
        page.wait_for_timeout(3000)
        check(open_picker(page), "390 EN 선택 UI 열림")
        btns = page.eval_on_selector_all("#memoList li:first-child .mcatbtn", "els => els.map(e => e.textContent.trim())")
        check(btns == ["Fix category"], "EN 「Fix category」 (%s)" % btns)
        chips = page.eval_on_selector_all("#memoList li:first-child .catb", "els => els.map(e => e.textContent.trim())")
        check(len(chips) == 8 and "Family" in chips, "EN 8범주 칩 (%s)" % chips[:4])
        check(not page.query_selector("#memoList li:first-child .cp-note"), "EN 회원에게는 '로그인하면' 안내 없음")
        page.eval_on_selector("#memoList li:first-child", "e => e.scrollIntoView({block:'center'})")
        page.wait_for_timeout(400)
        page.screenshot(path=os.path.join(SHOTS, "showcase-rsi7-390.png"))
        check(page_overlay(page) == 0, "390 EN 메모 화면 가로 넘침 0 (%dpx)" % page_overlay(page))
        page.goto(BASE + "?lang=en#future", wait_until="load")
        page.wait_for_selector("#futBody .fut-hero, #futBody .fut-empty", timeout=30000)
        page.wait_for_timeout(3500)
        fut2 = page.inner_text("#futBody")
        check("Category learning" in fut2, "EN 「Category learning」")
        check(page_overlay(page) == 0, "390 EN 미래자산 가로 넘침 0 (%dpx)" % page_overlay(page))
        rawkeys = [k for k in ("catEditBtn", "catLearnH", "catSaved", "catGuestNote", "catPickAria") if k in page.inner_text("body")]
        check(not rawkeys, "EN 번역 키 노출 0 (%s)" % rawkeys)
        check(not real_errors(errs2), "390 EN 콘솔/페이지 에러 0 %s" % (real_errors(errs2)[:2],))
        page.screenshot(path=os.path.join(LOG, "future-en-390.png"))
        ctx.close()
        b.close()
    ok = True
finally:
    # ── 정리 — 테스트가 남긴 것만 되돌린다 ─────────────────────
    if uid:
        st1, _ = sb("/rest/v1/showcase_entries?member_id=eq.%s" % uid, "DELETE")
        sb("/rest/v1/delegation_grants?member_id=eq.%s" % uid, "DELETE")
        st3, _ = sb("/auth/v1/admin/users/" + uid, "DELETE")
        check(st1 in (200, 204) and st3 in (200, 204), "정리: QA 기록·임시 회원 삭제 (%s/%s)" % (st1, st3))
        st, res = admin("/v1/admin/showcase/learning/reset", "POST", {"tokens": TOKS})
        st2, res2 = admin("/v1/admin/showcase/learning/reset", "POST", {"keys": ["cat|daily>family"]})
        check(st == 200 and st2 == 200, "정리: 학습 원장에서 QA 토큰·cat|daily>family 삭제 (%s %s / %s %s)"
              % (st, json.dumps(res, ensure_ascii=False)[:70], st2, json.dumps(res2, ensure_ascii=False)[:60]))
        # QA 기록 POST 가 올린 cat|daily>ambiguous 증가분 되돌리기(그 사이 실제 사용자 증가분은 보존)
        for meta in storage_rows("category"):
            name = meta.get("name")
            if not name:
                continue
            stg, row = storage_get("category/" + name)
            if stg != 200 or not isinstance(row, dict) or row.get("learning_key") != "cat|daily>ambiguous":
                continue
            hist = row.get("history") or []
            drop = [h for h in hist if str(h.get("at", "")) >= RUN_START]
            if not drop:
                continue
            row["history"] = [h for h in hist if str(h.get("at", "")) < RUN_START]
            row["sample_count"] = max(0, int(row.get("sample_count") or 0) - len(drop))
            row["sample_weight"] = max(0, int(row.get("sample_weight") or 0) - len(drop))
            row["predicted_counts"] = {"daily": row["sample_count"]}
            last = row["history"][-1]["at"] if row["history"] else row.get("first_seen_at")
            row["last_seen_at"] = last
            row["updated_at"] = last
            stp = storage_put("category/" + name, row)
            check(stp in (200, 204), "정리: cat|daily>ambiguous 증가분 %d건 되돌림 (%s)" % (len(drop), stp))
        time.sleep(2)
        st, rows = ledger()
        left = [r.get("learning_key") for r in rows
                if any(t in (r.get("learning_key") or "") for t in TOKS) or r.get("learning_key") == "cat|daily>family"]
        check(not left, "정리 후 QA 학습 행 잔여 0 (%s)" % left)
        check(len(rows) == len(before_rows), "원장 행 수 테스트 전과 같음 (%d → %d)" % (len(before_rows), len(rows)))
        amb_after = [r for r in rows if r.get("learning_key") == "cat|daily>ambiguous"]
        check([r.get("sample_weight") for r in amb_after] == [r.get("sample_weight") for r in amb_before],
              "cat|daily>ambiguous 가중치 복구 (%s → %s)"
              % ([r.get("sample_weight") for r in amb_before], [r.get("sample_weight") for r in amb_after]))
        st, ent = sb("/rest/v1/showcase_entries?member_id=eq.%s&select=local_id" % uid)
        check(isinstance(ent, list) and not ent, "정리 후 QA 기록 잔여 0")

    print("\n".join(notes))
    print("\n".join(fails) if fails else "")
    print("\n%d checks · %d failed" % (len(notes) + len(fails), len(fails)))

sys.exit(0 if ok and not fails else 1)
