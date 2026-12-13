import os
from playwright.sync_api import sync_playwright
CHROME="/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
OUT="/workspace/work/showcase-aidodo/screenshots/judge-local"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    for w in (1440, 390):
        ctx=b.new_context(viewport={"width":w,"height":1000}, locale="ko-KR")
        pg=ctx.new_page()
        pg.goto("http://127.0.0.1:8881/", wait_until="load"); pg.wait_for_timeout(800)
        pg.evaluate("""() => {
          localStorage.setItem('showcase.memos.v1', JSON.stringify([{ id:'m1', ts: Date.now()-60000, text:'오후 3시에 원두가 2잔 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 떼어 두고 대기 손님에게 할인을 제안했다. 그날 매출은 줄었지만 후기가 좋았다.' }]));
          localStorage.setItem('showcase.ppr.v1', JSON.stringify([{ id:'ppr-m1', sourceId:'m1', ts: Date.now(), question:'왜?', answer:'약속이 먼저라고 봤다', rule:'원두가 2잔·예약 6명 — 예약 몫을 먼저 떼어 둔다 · 기준: 약속이 먼저라고 봤다', state:'local' }]));
          localStorage.setItem('showcase.profile.v1', JSON.stringify([{ id:'pw', kind:'work', title:'IT · 클라우드 아키텍처 컨설팅' }]));
        }""")
        pg.reload(wait_until="load"); pg.wait_for_timeout(900)
        pg.locator("#pprSection").scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        pg.locator("#pprSection").screenshot(path=os.path.join(OUT, "ppr-pro-%d.png"%w))
        ctx.close()
    b.close()
