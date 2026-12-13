import os
from playwright.sync_api import sync_playwright
BASE="http://127.0.0.1:8811/"
OUT="/workspace/work/showcase-aidodo/screenshots/judge-local"
CHROME="/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    for w in (1440,390):
        ctx=b.new_context(viewport={"width":w,"height":1000}, locale="ko-KR")
        page=ctx.new_page()
        page.goto(BASE, wait_until="load"); page.wait_for_timeout(600)
        page.click("button.ex[data-ex='2']"); page.click("#goBtn")
        page.wait_for_selector(".jcard"); page.wait_for_timeout(500)
        page.locator(".jcard").screenshot(path=os.path.join(OUT,"card-full-%d.png"%w))
        page.fill("#jawInput","매출보다 예약한 손님과의 약속이 먼저라고 판단했다")
        page.click("#jawGo"); page.wait_for_timeout(900)
        page.locator("#jaw").screenshot(path=os.path.join(OUT,"jaw-done-%d.png"%w))
        page.locator("#pprSection").screenshot(path=os.path.join(OUT,"pprlist-%d.png"%w))
        ctx.close()
    b.close()
