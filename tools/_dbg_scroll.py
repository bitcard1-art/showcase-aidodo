from playwright.sync_api import sync_playwright
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    ctx = b.new_context(viewport={"width":1440,"height":1000}, locale="ko-KR")
    page = ctx.new_page()
    page.goto("https://showcase.aidodo.kr/?lang=ko", wait_until="load"); page.wait_for_timeout(1200)
    print("scrollY0", page.evaluate("()=>window.scrollY"))
    page.evaluate("()=>window.scrollTo(0, 800)")
    page.wait_for_timeout(300); print("after800", page.evaluate("()=>window.scrollY"))
    page.wait_for_timeout(1500); print("later", page.evaluate("()=>window.scrollY"))
    print("body h", page.evaluate("()=>document.body.scrollHeight"), "inner", page.evaluate("()=>window.innerHeight"))
    b.close()
