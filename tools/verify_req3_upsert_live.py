#!/usr/bin/env python3
"""필수 3종 upsert(값 변경 시 중복 없이 갱신) — 라이브 집중 검증. 임시 회원은 끝나고 삭제."""
import json
import os
import secrets
import sys
import time
import urllib.parse
import urllib.request

from playwright.sync_api import sync_playwright

CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
BASE = "https://showcase.aidodo.kr/"
SUPABASE = "https://gpuqbakwiktozqaidzck.supabase.co"
KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
EMAIL = "req3-upsert-%s@sso-qa.net" % time.strftime("%Y%m%d%H%M%S")
PW = os.environ.get("QA_TEMP_PASSWORD") or secrets.token_urlsafe(18)
ok, bad = [], []


def rec(c, m):
    (ok if c else bad).append(("PASS " if c else "FAIL ") + m)


def sb(path, method="GET", body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(SUPABASE + path, data=data, method=method)
    r.add_header("apikey", KEY)
    r.add_header("Authorization", "Bearer " + KEY)
    r.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(r, timeout=25) as x:
            raw = x.read().decode()
            return x.status, (json.loads(raw) if raw.strip() else None)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:200]


st, u = sb("/auth/v1/admin/users", "POST", {"email": EMAIL, "password": PW, "email_confirm": True,
                                           "user_metadata": {"name": "필수3종갱신검증"}})
uid = (u or {}).get("id") if st in (200, 201) else None
rec(bool(uid), "임시 회원 %s 생성" % EMAIL)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    pg = ctx.new_page()
    start = "https://cloud.aidodo.kr/account/?next=" + urllib.parse.quote(BASE + "#profile", safe="")
    pg.goto(start, wait_until="load", timeout=45000)
    pg.wait_for_selector("#loginEmail -x" if False else "#loginEmail", timeout=20000)
    pg.fill("#loginEmail", EMAIL)
    pg.fill("#loginPassword", PW)
    pg.click("#loginSubmit")
    pg.wait_for_url(lambda u_: u_.startswith("https://showcase.aidodo.kr"), timeout=40000)
    pg.wait_for_selector("#reqCard", timeout=20000)
    pg.wait_for_timeout(2500)

    def sync_prof():
        return pg.evaluate("""async () => {
          const r = await fetch('https://api.aidodo.kr/v1/showcase/sync', {credentials: 'include'});
          const d = r.ok ? await r.json() : {};
          return ((d.profile || {}).upserted || []).filter(x => ['birth','region','gender'].includes(x.kind));
        }""")

    pg.fill("#reqBirth", "1969-06-13")
    pg.fill("#reqRegion", "서울 강남구")
    pg.check("input[name='reqGender'][value='female']")
    pg.click("#reqSave")
    pg.wait_for_timeout(2500)
    first = sync_prof()
    ids1 = {r["kind"]: r["id"] for r in first}
    rec(sorted(ids1) == ["birth", "gender", "region"], "1차 저장 서버 3종: " + json.dumps(ids1, ensure_ascii=False))

    # 값 변경 후 재저장 — 같은 행이 갱신되어야 한다
    pg.fill("#reqRegion", "부산 해운대구")
    pg.check("input[name='reqGender'][value='male']")
    pg.click("#reqSave")
    pg.wait_for_timeout(2500)
    second = sync_prof()
    ids2 = {r["kind"]: r["id"] for r in second}
    titles = {r["kind"]: r["title"] for r in second}
    rec(len(second) == 3, "재저장 후 서버 행 3건 (%d)" % len(second))
    rec(ids1 == ids2, "같은 행 id 유지(중복 생성 없음): %s" % json.dumps(ids2, ensure_ascii=False))
    rec(titles.get("region") == "부산 해운대구" and titles.get("gender") == "male",
        "서버 값 갱신: " + json.dumps(titles, ensure_ascii=False))
    rec("3/3 완료" in pg.inner_text("#reqBadge"), "배지 3/3 유지: " + pg.inner_text("#reqBadge"))

    # DB에서도 1건씩인지
    st2, rows = sb("/rest/v1/showcase_profile_items?member_id=eq.%s&select=kind,title,deleted_at" % uid)
    live = [r for r in (rows or []) if not r.get("deleted_at")] if isinstance(rows, list) else rows
    rec(isinstance(live, list) and len(live) == 3, "DB 활성 행 3건 (%s)" % (len(live) if isinstance(live, list) else live))

    ctx.close()
    b.close()

# 정리 — API 소프트 삭제 + DB 행 삭제 + 회원 삭제
st3, _ = sb("/rest/v1/showcase_profile_items?member_id=eq.%s" % uid, "DELETE") if uid else (0, None)
rec(st3 in (200, 204), "정리: DB 행 삭제 (%s)" % st3)
st4, _ = sb("/auth/v1/admin/users/" + uid, "DELETE") if uid else (0, None)
rec(st4 in (200, 204), "정리: 임시 회원 삭제 (%s)" % st4)

print("\n".join(ok))
print("\n".join(bad) if bad else "\nALL PASS")
sys.exit(1 if bad else 0)
