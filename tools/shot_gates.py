#!/usr/bin/env python3
"""필수 3종 안내(게이트) 스크린샷 — 로컬 정적 서버(8811) 전제."""
from playwright.sync_api import sync_playwright

CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
BASE = "http://127.0.0.1:8811/"
S = "/workspace/work/showcase-aidodo/screenshots/req3-local/"

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.goto(BASE + "#memo", wait_until="load")
    pg.wait_for_timeout(300)
    pg.evaluate("()=>{localStorage.setItem('showcase.profile.v1', JSON.stringify([{id:'t1',kind:'med',title:'혈압약',detail:'',ts:Date.now(),updatedAt:Date.now()}]))}")
    pg.reload(wait_until="load")
    pg.wait_for_timeout(700)
    pg.evaluate("()=>window.scrollTo(0,0)")
    pg.wait_for_timeout(250)
    print("memoGate hidden:", pg.eval_on_selector("#memoGate", "el=>el.hidden"))
    pg.screenshot(path=S + "05-gate-memo-390.png")
    pg.eval_on_selector("[data-view='wallet'].dnav", "el=>el.click()")
    pg.wait_for_timeout(600)
    pg.evaluate("()=>window.scrollTo(0,0)")
    pg.wait_for_timeout(200)
    print("walletGate hidden:", pg.eval_on_selector("#walletGate", "el=>el.hidden"))
    pg.screenshot(path=S + "06-gate-wallet-390.png")
    print("overflow:", pg.evaluate("()=>[document.documentElement.scrollWidth, window.innerWidth]"))
    b.close()
