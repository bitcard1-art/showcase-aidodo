from playwright.sync_api import sync_playwright
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    ctx = b.new_context(viewport={"width":1440,"height":1000}, locale="ko-KR")
    page = ctx.new_page()
    page.goto("https://showcase.aidodo.kr/?lang=ko", wait_until="load"); page.wait_for_timeout(900)
    page.evaluate("()=>localStorage.clear()"); page.reload(wait_until="load"); page.wait_for_timeout(1100)
    page.click(".fchip[data-cat='startup']"); page.wait_for_timeout(250)
    page.click(".fchip[data-cat='all']"); page.wait_for_timeout(250)
    print("y before scroll", page.evaluate("()=>window.scrollY"))
    y = page.evaluate("()=>document.getElementById('feed').getBoundingClientRect().top + window.scrollY - 78")
    print("target", y)
    page.evaluate("(t)=>window.scrollTo({top:t, behavior:'auto'})", y)
    page.wait_for_timeout(800)
    print("y after", page.evaluate("()=>window.scrollY"))
    page.screenshot(path="/workspace/work/showcase-aidodo/screenshots/feed-2026-12-13/_dbg.png")
    b.close()
