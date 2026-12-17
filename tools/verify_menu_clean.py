# Showcase 메뉴 정리(2026-12-17) 검증 — 로컬/라이브 겸용
#   BASE=http://127.0.0.1:8823/ python3 verify_menu.py local
#   BASE=https://showcase.aidodo.kr/ python3 verify_menu.py live
import os, sys, re, json, time
sys.path.insert(0, '/workspace/work/_menuqa_clean1')
os.environ['LD_LIBRARY_PATH'] = '/workspace/.pwlibs/root/usr/lib/x86_64-linux-gnu'
MODE = sys.argv[1] if len(sys.argv) > 1 else 'local'
BASE = os.environ.get('BASE', 'http://127.0.0.1:8823/' if MODE == 'local' else 'https://showcase.aidodo.kr/')
SHOT = os.environ.get('SHOTDIR', '/workspace/work/_menuqa_clean1/shots')
os.makedirs(SHOT, exist_ok=True)
if MODE == 'local':
    from srv import serve
    serve('/workspace/work/showcase-aidodo', 8823)
from playwright.sync_api import sync_playwright

fails = []; passes = []
def check(cond, label, detail=''):
    if cond: passes.append(label)
    else: fails.append(label + ((' :: ' + str(detail)) if detail else ''))

def hook(pg, errs):
    def on_console(m):
        if m.type != 'error': return
        t = m.text
        if MODE == 'local' and ('api.aidodo.kr' in t or 'ERR_FAILED' in t or 'CORS' in t or 'Failed to load resource' in t):
            return
        errs.append('CONSOLE ' + t)
    pg.on('console', on_console)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))

def overflow(pg):
    return pg.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")

LEAK = re.compile(r'\b(wearCh\d+t|drawerRecord|drawerRecordSub|drawerReward|drawerRewardSub|drawerAiSoon|drawerBenefitsSoon|gtMemo|gtDaily|gtReport|gtFuture|gtWalletSoon|gtMoney|gtRecordAria|gtRewardAria|futChip|futChipStart|footApply|footDelete|calCountMinePart|calCountSamplePart|calDayAriaSample|calDayAriaMix|drawerAiSub|drawerApply|drawerInstall)\b')

with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------- KO / EN full check at 1440 & 390 ----------
    for lang in ('ko', 'en'):
        for w in (1440, 390):
            ctx = b.new_context(viewport={'width': w, 'height': 900})
            pg = ctx.new_page(); errs = []; hook(pg, errs)
            pg.goto(BASE + f'?lang={lang}', wait_until='load'); pg.wait_for_timeout(1800)
            tag = f'[{lang}/{w}]'

            # 1) drawer
            items = pg.evaluate("Array.from(document.querySelectorAll('#drawer .dnav')).map(e=>({t:e.innerText.replace(/\\s+/g,' ').trim(), b:(e.querySelector('b')||{}).innerText||''}))")
            check(len(items) == 10, tag + ' 서랍 메뉴 10개', len(items))
            check(pg.locator('#drawer .drawer-acct').count() == 0, tag + ' 서랍 내 계정 중복 제거')
            check(not any('내 계정' in i['t'] or 'My account' in i['t'] for i in items), tag + ' 서랍에 내 계정 없음')
            btxt = [i['b'] for i in items]
            if lang == 'ko':
                check('기록' in btxt and '보상 설명' in btxt, tag + ' 기록·보상 설명 메뉴', btxt)
                check(sum(1 for x in btxt if '(준비 중)' in x) == 2 and any('AI 비서 연결하기 (준비 중)' == x for x in btxt) and any('오늘의 연결 · 혜택 (준비 중)' == x for x in btxt), tag + ' 준비 중 표기 2개', btxt)
                check('메모하기' not in btxt and '월간 일기' not in btxt and '오늘의 내 판단 리포트' not in btxt and '내 포인트 지갑 · 정산' not in btxt and '어떻게 돈이 되나?' not in btxt and '나의 미래자산' not in btxt, tag + ' 옛 중복 메뉴 제거', btxt)
                check('기업 파일럿 신청' in btxt and '앱 설치' in btxt, tag + ' 기업 파일럿 신청·앱 설치 유지', btxt)
            else:
                check('Records' in btxt and 'Rewards explained' in btxt, tag + ' Records·Rewards explained', btxt)
                check(sum(1 for x in btxt if '(coming soon)' in x) == 2, tag + ' coming soon x2', btxt)
            # drawer text
            dtxt = pg.evaluate("document.getElementById('drawer').innerText")
            check(not LEAK.search(dtxt), tag + ' 서랍 키 노출 0', LEAK.search(dtxt) and LEAK.search(dtxt).group(0))

            # 2) footer
            foot = pg.evaluate("Array.from(document.querySelectorAll('.foot-links a')).map(e=>e.innerText.trim())")
            if lang == 'ko':
                check('내 계정' not in foot and '앱 설치' not in foot, tag + ' 푸터 중복(내 계정·앱 설치) 제거', foot)
                check('계정 삭제 요청' in foot, tag + ' 푸터 계정 삭제 요청', foot)
                check('기업 파일럿 신청' in foot and not any('도입' in f and '체험' in f for f in foot), tag + ' 푸터 기업 파일럿 신청 통일', foot)
            else:
                check('Request account deletion' in foot, tag + ' footer Request account deletion', foot)
                check('Enterprise pilot' in foot and not any('Trial' in f for f in foot), tag + ' footer Enterprise pilot', foot)
            check(pg.locator('#footInstall').count() == 0 and pg.locator('#footAccount').count() == 0, tag + ' 푸터 중복 id 없음')

            # header
            check(pg.locator('#aidodoAccount').count() == 1, tag + ' 상단 계정 위젯 1개')
            if w == 1440:
                check(pg.locator('#hdrApplyBtn').is_visible() and '기업 파일럿 신청' in pg.inner_text('#hdrApplyBtn') if lang == 'ko' else 'Enterprise pilot' in pg.inner_text('#hdrApplyBtn'), tag + ' 상단 신청 CTA')

            # 3) first screen order: path-strip → gtabs → memoForm; and for a returning visitor: path-strip before memoGate
            order = pg.evaluate("""(() => {
              const q = s => document.querySelector(s);
              const pos = (a, b2) => !!(a.compareDocumentPosition(b2) & Node.DOCUMENT_POSITION_FOLLOWING);
              const ps = q('#view-memo .path-strip'), gt = q('#view-memo .gtabs'), mf = q('#memoForm'), gate = q('#memoGate');
              return { psGt: pos(ps, gt), gtMf: pos(gt, mf), psGate: pos(ps, gate), gateMf: pos(gate, mf),
                       firstEl: document.querySelector('#view-memo .wrap').firstElementChild.className };
            })()""")
            check(order['psGt'] and order['gtMf'], tag + ' 첫 화면 순서 역할설명→탭→메모', order)
            check(order['psGate'] and order['gateMf'], tag + ' 역할설명→개인정보 게이트→메모 순서', order)
            check('path-strip' in order['firstEl'], tag + ' 첫 화면 첫 요소가 역할 설명', order['firstEl'])

            # role text content present
            if lang == 'ko':
                check('경험 메모 → PANC 명함 → PRO 상담' in pg.inner_text('#view-memo .path-strip'), tag + ' 역할 문구')
            else:
                check('Experience memo' in pg.inner_text('#view-memo .path-strip'), tag + ' role text en')

            # 4) gtabs: record tabs
            tabs = pg.evaluate("Array.from(document.querySelectorAll('#view-memo .gtab')).map(e=>e.innerText.trim())")
            check(len(tabs) == 3, tag + ' 기록 탭 3개', tabs)
            pg.click('#view-memo .gtab[data-goto=calendar]'); pg.wait_for_timeout(400)
            check(pg.evaluate("document.getElementById('view-calendar').classList.contains('is-on')"), tag + ' 탭→월간 일기')
            check(pg.evaluate("document.querySelector('#view-calendar .gtab[data-goto=calendar]').classList.contains('is-on')"), tag + ' 월간 일기 탭 active')
            check(pg.evaluate("document.querySelector('.dnav[data-group=record]').classList.contains('is-on')"), tag + ' 서랍 기록 item active')
            pg.click('#view-calendar .gtab[data-goto=digest]'); pg.wait_for_timeout(400)
            check(pg.evaluate("document.getElementById('view-digest').classList.contains('is-on')"), tag + ' 탭→오늘의 판단 리포트')
            pg.click('#view-digest .gtab[data-goto=memo]'); pg.wait_for_timeout(300)
            check(pg.evaluate("document.getElementById('view-memo').classList.contains('is-on')"), tag + ' 탭→메모')
            # reward tabs via drawer item
            pg.evaluate("document.querySelector('.dnav[data-group=reward]').click()"); pg.wait_for_timeout(500)
            check(pg.evaluate("document.getElementById('view-future').classList.contains('is-on')"), tag + ' 보상 설명→미래자산')
            rtabs = pg.evaluate("Array.from(document.querySelectorAll('#view-future .gtab')).map(e=>e.innerText.trim())")
            check(len(rtabs) == 3, tag + ' 보상 설명 탭 3개', rtabs)
            if lang == 'ko':
                check(rtabs == ['나의 미래자산', '포인트 지갑 (준비 중)', '어떻게 돈이 되나'], tag + ' 보상 설명 탭 라벨', rtabs)
            pg.click('#view-future .gtab[data-goto=wallet]'); pg.wait_for_timeout(450)
            check(pg.evaluate("document.getElementById('view-wallet').classList.contains('is-on')"), tag + ' 탭→포인트 지갑')
            pg.click('#view-wallet .gtab[data-goto=money]'); pg.wait_for_timeout(450)
            check(pg.evaluate("document.getElementById('view-money').classList.contains('is-on')"), tag + ' 탭→어떻게 돈이 되나')
            check(pg.evaluate("document.querySelector('.dnav[data-group=reward]').classList.contains('is-on')"), tag + ' 서랍 보상 설명 active')

            # 5) profile order: page-head before reqCard
            pg.evaluate("document.querySelector('.dnav[data-view=profile]').click()"); pg.wait_for_timeout(400)
            po = pg.evaluate("""(() => { const h=document.querySelector('#view-profile .page-head'); const c=document.querySelector('#reqCard'); return !!(h.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING); })()""")
            check(po, tag + ' 기초정보: 설명이 생년월일·지역·성별 요청보다 먼저')

            # 6) wearable buttons — internal code gone
            pg.evaluate("document.querySelector('.dnav[data-view=wearable]').click()"); pg.wait_for_timeout(350)
            wt = pg.evaluate("Array.from(document.querySelectorAll('.wwatch-btn')).map(e=>e.innerText.trim())")
            check(not any(re.search(r'wearCh\d', x) for x in wt), tag + ' AI 안경 버튼 내부 코드 0', wt)
            if lang == 'ko':
                check(wt == ['관심 등록 · AI 안경', '관심 등록 · 스마트워치', '관심 등록 · 헬스 앱'], tag + ' AI 안경 버튼 정상 라벨', wt)
            else:
                check(wt == ['Register interest · AI glasses', 'Register interest · Smartwatch', 'Register interest · Health app'], tag + ' wearable labels en', wt)

            # 7) all views: overflow 0 + no key leak
            allviews = ['memo', 'future', 'digest', 'benefits', 'cases', 'calendar', 'profile', 'wallet', 'wearable', 'money', 'later']
            bad_over = {}
            leaked = []
            for v in allviews:
                pg.evaluate("(v)=>document.querySelector('.view[data-view=\"'+v+'\"] .gtab, .dnav[data-view=\"'+v+'\"]') && null", v)
                pg.evaluate("""(v) => { const el = document.querySelector('.dnav[data-view="'+v+'"]'); if (el) el.click(); else { const t=document.querySelector('.gtab[data-goto="'+v+'"]'); if(t) t.click(); } }""", v)
                pg.wait_for_timeout(280)
                ov = overflow(pg)
                if ov > 0: bad_over[v] = ov
                body = pg.evaluate("document.body.innerText")
                m = LEAK.search(body)
                if m: leaked.append((v, m.group(0)))
            check(not bad_over, tag + ' 전 화면 가로 넘침 0px', bad_over)
            check(not leaked, tag + ' 전 화면 i18n 키 노출 0', leaked)

            # 8) future chip after 1 example memo (fresh context state was not polluted: use new context)
            ctx.close()

            ctx = b.new_context(viewport={'width': w, 'height': 900}); pg = ctx.new_page(); errs2 = []; hook(pg, errs2)
            pg.goto(BASE + f'?lang={lang}', wait_until='load'); pg.wait_for_timeout(1200)
            pg.click('.ex[data-ex="0"]'); pg.wait_for_timeout(150)
            pg.click('#goBtn'); pg.wait_for_timeout(800)
            chip = pg.inner_text('#futureChipTx')
            if lang == 'ko':
                check('45,000원' in chip and '(예시 기준 · 참고치)' in chip, tag + ' 첫 화면 금액 옆 (예시 기준 · 참고치)', chip)
            else:
                check('45,000' in chip and '(example basis · reference only)' in chip, tag + ' chip label en', chip)
            check(overflow(pg) == 0, tag + ' 1건 후 가로 넘침 0px')

            # 9) calendar sample vs mine
            pg.click('#view-memo .gtab[data-goto=calendar]'); pg.wait_for_timeout(500)
            cc = pg.inner_text('#calCount')
            if lang == 'ko':
                check('내 기록' in cc and '예시 기록' in cc, tag + ' 달력 집계 내 기록/예시 기록 구분', cc)
                arias = pg.evaluate("Array.from(document.querySelectorAll('#calGrid .cal-day.is-has')).map(e=>e.getAttribute('aria-label'))")
                sample_today = [a for a in arias if '예시 기록' in a]
                check(len(sample_today) >= 3, tag + ' 예시 날짜 aria에 예시 기록', arias[:4])
            else:
                check('My records' in cc and 'Sample records' in cc, tag + ' cal count en', cc)
            dp = pg.evaluate("Array.from(document.querySelectorAll('#dayPanel .dp-item')).map(e=>e.innerText)")
            # pick a sample day explicitly
            pg.evaluate("""() => { const b = Array.from(document.querySelectorAll('#calGrid .cal-day')).find(x => /예시|sample/i.test(x.getAttribute('aria-label')||'') && !x.querySelector('.cd-dots i.mine')); if (b) b.click(); }""")
            pg.wait_for_timeout(300)
            # close modal if opened
            pg.evaluate("(() => { const m=document.getElementById('dayModal'); if (m && !m.hidden) { const x=m.querySelector('[data-dm-x]'); if (x) x.click(); } })()")
            dp = pg.evaluate("Array.from(document.querySelectorAll('#dayPanel .dp-item')).map(e=>e.innerText)")
            if dp:
                if lang == 'ko':
                    check(any('예시' in x for x in dp), tag + ' 예시 기록 항목에 예시 표시', dp[0][:60])
                else:
                    check(any('Sample' in x for x in dp), tag + ' sample item marked en', dp[0][:60])
            check(not errs2, tag + ' 콘솔·페이지 에러 0 (2차)', errs2)

            ctx.close()
            if lang == 'ko':
                # screenshots for final report names are taken in a dedicated pass later
                pass

    # ---------- 5 language dictionary integrity ----------
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page()
    pg.goto(BASE + '?lang=ko', wait_until='load'); pg.wait_for_timeout(1200)
    keys = ['drawerRecord','drawerRecordSub','drawerReward','drawerRewardSub','drawerAiSoon','drawerBenefitsSoon','gtRecordAria','gtRewardAria','gtMemo','gtDaily','gtReport','gtFuture','gtWalletSoon','gtMoney','futChip','footApply','footDelete','calCountMinePart','calCountSamplePart','calDayAriaSample','calDayAriaMix','wearCh3t','wearCh4t','wearCh5t']
    for lang in ('ko','en','vi','ja','zh'):
        res = pg.evaluate("""({lang, keys}) => { window.I18N.apply(lang); const out={}; keys.forEach(k=>out[k]=window.I18N.t(k,{v:'1',d:1,n:1,m:1,s:1,date:'D'})); return out; }""", {'lang': lang, 'keys': keys})
        missing = [k for k,v in res.items() if not v or v == k]
        check(not missing, f'[{lang}] 5개국어 키 24개 존재', missing)
        if lang != 'ko':
            # no raw Korean in new drawer labels
            pass
    # spot check VI/JA/ZH rendered drawer + tabs
    for lang, exp_rec, exp_gt in (('vi','Ghi chép','Ghi chú'), ('ja','記録','メモ'), ('zh','记录','备忘')):
        ctx2 = b.new_context(viewport={'width': 390, 'height': 900}); p2 = ctx2.new_page()
        p2.goto(BASE + f'?lang={lang}', wait_until='load'); p2.wait_for_timeout(1300)
        rec = p2.inner_text('.dnav[data-group=record] b')
        gt = p2.inner_text('#view-memo .gtab[data-goto=memo]')
        check(exp_rec in rec and exp_gt in gt, f'[{lang}/390] 기록 메뉴·탭 번역', (rec, gt))
        check(overflow(p2) == 0, f'[{lang}/390] 가로 넘침 0px')
        check(p2.locator('#drawer .drawer-acct').count() == 0, f'[{lang}] 서랍 내 계정 없음')
        # walk drawer items for Korean leak in other languages? (spot only new labels)
        ctx2.close()
    ctx.close()

    # ---------- EN drawer screenshot + language names in drawer ----------
    b.close()

print('PASS', len(passes), 'FAIL', len(fails))
for f in fails: print('FAIL ::', f)
json.dump({'pass': len(passes), 'fail': fails}, open(f'{SHOT}/result_{MODE}.json','w'), ensure_ascii=False)
sys.exit(1 if fails else 0)
