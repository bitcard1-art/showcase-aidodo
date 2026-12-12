/* SHOWCASE · AIDODO — KO/EN
   Korean lives in the HTML; this file swaps in English and carries the
   strings the app generates at runtime. */
(function () {
  'use strict';

  var EN = {
    skipMain: 'Skip to content',
    navMemo: 'Memo',
    navMoney: 'How it pays',
    navLater: 'Ten years on',

    memoKicker: 'MEMO FIRST',
    memoH1: 'I only write the memo.<br>What works behind it is <em>Showcase</em>.',
    memoLead: 'What you saw, what you did, why you did it. One line is enough.<br><b>The more precisely you write, the more Showcase can do.</b>',
    memoLabel: 'Today’s memo',
    voiceAria: 'Write by voice',
    photoAria: 'Attach one photo',
    examplesAria: 'Example memos',
    flowAria: 'Flow',
    memoPh: 'e.g. Took my pills this morning and my left hip hurt a little less. Check the hotel booking this afternoon.',
    photoClear: 'Remove',
    ex1: 'This morning · pills',
    ex2: 'Norwegian Forest cat vet bills',
    ex3: 'A decision at work',
    ex4: 'A thought today',
    goBtn: 'Leave it to Showcase',
    memoNote: 'Nothing you type is sent to a server · saved in this browser only',
    mineTitle: 'My memos',
    mineClear: 'Clear all',
    mineEmpty: 'Nothing yet. One line is enough.',

    moneyKicker: 'WHY IT PAYS',
    moneyH2: 'A memo alone earns nothing.<br><em>Together</em>, they do.',
    moneyLead: 'One person’s record is just a diary. When records from the same group pile up, they become the evidence a company will pay for. We don’t sell individuals — we build the evidence of a group.',

    flow1t: 'My memo',
    flow1d: 'One line a day · by voice, text or photo',
    flow2t: 'Showcase organises',
    flow2d: 'Tags · a timeline · the same group',
    flow3t: 'Where it is needed',
    flow3d: 'Companies · people who just reached that point',

    d1tag: 'Group data',
    d1h: 'Daily routines become<br>a group’s statistics',
    d1sub: 'What you eat and which pills you take — repeated, it becomes market research.',
    d1what: 'Breakfast · medication · supplements · sleep · condition',
    d1who: 'Early research by pharma, supplement and household brands',
    d1how: 'Only consented records, aggregated without names → group statistics and targeted surveys',
    d1mine: 'A participation reward + my routine report',
    d1no: 'Individual records and contact details are never handed over.',

    d2tag: 'Lived experience',
    d2h: 'A ten-year record reaches<br>the person in year two',
    d2sub: 'What worries me now is something someone has already been through.',
    d2what: 'Pet medical costs and treatment choices · parenting · caregiving · moving and job changes',
    d2who: 'People in the same group who just reached that point',
    d2how: 'Records threaded on a timeline, opened from the earliest year',
    d2mine: 'My experience becomes an asset — and I can read the records ahead of me',
    d2yes: 'It connects only people who have been through the same thing.',

    d3tag: 'Decisions',
    d3h: 'Not credentials —<br>how you decided',
    d3sub: 'When AI knows everything, what a company looks at is the process.',
    d3what: 'Decisions from part-time jobs, projects and internships (situation · decision · reason · result)',
    d3who: 'Companies that are hiring',
    d3how: 'They see records matching their own criteria first, then make an offer if you agree',
    d3mine: 'You become a candidate who was already seen before the interview',
    d3yes: 'Publishing is switched on by you, record by record.',

    dtWhat: 'What piles up',
    dtWho: 'Who sees it',
    dtHow: 'How',
    dtMine: 'What I get',

    prinTitle: 'There are lines even in how it earns',
    prinYesH: 'What we do',
    prinY1: 'We aggregate only consented records',
    prinY2: 'Group-level only — no names, no contact details',
    prinY3: 'Small groups stay out, because they can be re-identified',
    prinY4: 'Consent can be withdrawn at any time',
    prinNoH: 'What we never do',
    prinN1: 'Selling data about individuals',
    prinN2: 'Aggregating or sharing without consent',
    prinN3: 'Promising invented revenue figures or fixed sample sizes',
    prinN4: 'Claiming supplement efficacy or treatment effects',
    prinNote: 'Revenue share, pricing and the minimum sample threshold will be fixed before launch. This screen shows the structure of a prototype and promises no specific amount.',
    moneyNote: 'The more records, the clearer the group; the clearer the group, the sharper the question a company wants to ask. That is why collecting the first data matters most.',

    laterKicker: 'TEN YEARS ON',
    laterH2: 'Ten years on, <em>this memo</em>.',
    laterLead: 'A diary becomes a memoir. A medical record becomes a memory. A part-time job becomes a portfolio. That is what one line turns into.',
    u1k: 'Memoir · autobiography',
    u1h: 'The timeline of my life',
    u1p: 'Today’s line becomes a chapter years later. Read it by year, then take it straight into a manuscript. Not remembered — recorded.',
    u1ex: '<b>March 2019</b> first day · <b>Dec 2026</b> today’s line',
    u2k: 'Memory album',
    u2h: 'Pets · family',
    u2p: 'A worry about vet bills, the last three days together, one photo. Records of decisions turn into an album — things that vanish if you don’t keep them.',
    u2ex: '<b>10 years</b> together · <b>32 lines</b>',
    u3k: 'Career · showcase',
    u3h: 'A portfolio of judgement',
    u3p: 'Decisions from part-time jobs and projects pile into four decisions sent instead of three lines of credentials. Not what you know — how you decided.',
    u3ex: '<b>CV</b> 3 lines → <b>decisions</b> 4',
    tlSectionH: 'How the record of someone ahead of you reads',
    tlSectionD: 'Example · 10 years with a Norwegian Forest cat',
    tlName: 'Hodu · Norwegian Forest · 10 years',
    tlRole: 'Records of vet bills and treatment choices · 32 lines',
    tlBadge: 'Timeline',
    tlLead: 'What worries me now is something someone has already lived through. What started in year two becomes a timeline for a guardian in year three, and an album ten years on.',
    tlY1: 'Year 2', tlT1: 'The first seizure, choosing an emergency vet',
    tlP1: 'I compared two clinics that could see him at night and chose the one 40 minutes away. The closer one had its ultrasound machine off that night. I put what could be done now ahead of the cost.',
    tlY2: 'Year 4', tlT2: 'Kidney values, switching to a prescription diet',
    tlP2: 'I compared three products two weeks at a time and checked with blood tests. I kept the one he actually ate, not the expensive one, and wrote down the monthly cost as the basis for the next choice.',
    tlY3: 'Year 7', tlT3: 'Palliative care instead of surgery',
    tlP3: 'Three clinics disagreed. Reading the record of a guardian in year twelve, I chose palliative care and wrote the reason down that night. A guardian in year three reads this paragraph most.',
    tlY4: 'Year 10', tlT4: 'The last three days, at home',
    tlP4: 'Between hospital and home, I chose home. The last three days stayed as photos and short lines rather than decision logs, and now they open as Hodu’s album.',
    tlTag1: 'Pets', tlTag2: 'Cost decisions', tlTag3: 'Timeline · 10 years',
    myNoteEmpty: 'An example person and record. As your memos pile up, your own timeline takes this place.',
    laterNote: 'The timeline above is an example for explaining the structure, not a real person or record. Long-running concerns — pets, children, caregiving — pile up as a “timeline”, and the person following behind sees the earlier years first.',

    footProtoB: 'This is a screen prototype.',
    footProto: 'Memos are not sent to a server; they stay in this browser. What Showcase does here is a rule-based imitation; the real service has you confirm every record.',
    ecoSummary: 'Related sites · AIDODO'
  };

  var DYN = {
    ko: {
      thinking: '쇼케이스가 정리하고 있습니다',
      resultWho: '쇼케이스가 정리한 결과',
      fieldWhat: '있었던 일', fieldDid: '내가 한 것', fieldWhy: '왜 그랬나', fieldNext: '다음에 볼 것',
      doorLabel: '이 기록이 이어지는 곳',
      saved: '쇼케이스에 남겼습니다', deleted: '지웠습니다', cleared: '모두 지웠습니다',
      emptyWarn: '한 줄이면 됩니다. 무엇이든 적어 보세요.',
      voiceUnsupported: '이 브라우저는 음성 인식을 지원하지 않아 예시 문장을 채웠습니다.',
      voiceListening: '듣고 있습니다 · 다시 누르면 멈춥니다',
      voiceNoSpeech: '잘 들리지 않았습니다. 다시 해 보세요.',
      photoName: '사진 1장', photoDemo: '1장 (데모 · 업로드되지 않음)',
      mineCount: '{n}개 · {date}부터',
      clearConfirm: '이 브라우저에 저장된 메모를 모두 지울까요?',
      myNote: '지금까지 {n}줄 · 첫 줄 {date}',
      periods: { morning: '아침', afternoon: '낮', evening: '저녁', night: '밤' },
      cats: {
        health: '생활 · 건강', pet: '반려동물', work: '일 · 판단', family: '가족',
        money: '돈 · 생활', travel: '일정 · 이동', thought: '생각 · 감정', daily: '일상 · 기록'
      },
      tags: {
        meds: '#복약', clinic: '#병원', sleep: '#수면', morning: '#아침', cat: '#반려묘',
        dog: '#반려견', cost: '#비용', parttime: '#알바', customer: '#고객', team: '#협업',
        decision: '#판단', family: '#가족', money: '#돈', schedule: '#일정', thought: '#생각',
        health: '#건강', pet: '#반려동물', work: '#일', travel: '#이동', daily: '#기록'
      },
      doors: {
        d1: '무리 데이터 · 시장조사',
        d2: '먼저 겪은 사람의 기록',
        d3: '판단 기록 · 우선 채용',
        later: '내 삶의 시간축'
      },
      resultNote: '태그와 분류는 적은 문장에서 뽑은 규칙 기반 데모입니다. 실제 서비스에서는 기록마다 본인이 확인해 확정합니다.',
      timelineAxis: '시간축',
      dateLong: '{m}월 {d}일 ({w})',
      weekdays: ['일', '월', '화', '수', '목', '금', '토']
    },
    en: {
      thinking: 'Showcase is organising',
      resultWho: 'What Showcase made of it',
      fieldWhat: 'What happened', fieldDid: 'What I did', fieldWhy: 'Why', fieldNext: 'Next',
      doorLabel: 'Where this record goes',
      saved: 'Saved to Showcase', deleted: 'Deleted', cleared: 'All cleared',
      emptyWarn: 'One line is enough. Type anything.',
      voiceUnsupported: 'This browser has no speech recognition, so an example sentence was filled in.',
      voiceListening: 'Listening · tap again to stop',
      voiceNoSpeech: 'I didn’t catch that. Try again.',
      photoName: '1 photo', photoDemo: '1 (demo · not uploaded)',
      mineCount: '{n} memos · since {date}',
      clearConfirm: 'Delete every memo saved in this browser?',
      myNote: '{n} lines so far · first on {date}',
      periods: { morning: 'morning', afternoon: 'afternoon', evening: 'evening', night: 'night' },
      cats: {
        health: 'Daily · health', pet: 'Pets', work: 'Work · decisions', family: 'Family',
        money: 'Money · life', travel: 'Plans · places', thought: 'Thoughts', daily: 'Daily note'
      },
      tags: {
        meds: '#meds', clinic: '#clinic', sleep: '#sleep', morning: '#morning', cat: '#cat',
        dog: '#dog', cost: '#cost', parttime: '#parttime', customer: '#customer', team: '#team',
        decision: '#decision', family: '#family', money: '#money', schedule: '#schedule', thought: '#thought',
        health: '#health', pet: '#pets', work: '#work', travel: '#places', daily: '#note'
      },
      doors: {
        d1: 'Group data · market research',
        d2: 'Someone who has been there',
        d3: 'Decision record · hiring',
        later: 'My life timeline'
      },
      resultNote: 'Tags and categories are a rule-based demo drawn from your sentence. In the real service you confirm every record yourself.',
      timelineAxis: 'Timeline',
      dateLong: '{w}, {mon} {d}',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    }
  };

  var KO = {};
  var nodes, lang = 'ko';

  function cacheKo() {
    nodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
    nodes.forEach(function (el) {
      if (el.dataset.ko === undefined) el.dataset.ko = el.innerHTML;
    });
  }

  function t(key, vars) {
    var pack = DYN[lang] || DYN.ko;
    var v = pack[key];
    if (v === undefined) v = DYN.ko[key];
    if (v === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        v = String(v).replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return v;
  }

  function apply(l) {
    lang = (l === 'en') ? 'en' : 'ko';
    document.documentElement.lang = lang;
    nodes.forEach(function (el) {
      var key = el.dataset.i18n;
      var val = (lang === 'en' && EN[key] !== undefined) ? EN[key] : el.dataset.ko;
      if (val !== undefined && el.innerHTML !== val) el.innerHTML = val;
      var ph = el.dataset.i18nPh;
      if (ph) {
        var pv = (lang === 'en' && EN[ph] !== undefined) ? EN[ph] : el.dataset.koPh;
        if (pv !== undefined) el.setAttribute('placeholder', pv);
      }
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var k = el.dataset.i18nAria;
      if (el.dataset.koAria === undefined) el.dataset.koAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', (lang === 'en' && EN[k] !== undefined) ? EN[k] : el.dataset.koAria);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var k = el.dataset.i18nTitle;
      if (el.dataset.koTitle === undefined) el.dataset.koTitle = el.getAttribute('title') || '';
      el.setAttribute('title', (lang === 'en' && EN[k] !== undefined) ? EN[k] : el.dataset.koTitle);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var ph = el.dataset.i18nPh;
      if (el.dataset.koPh === undefined) el.dataset.koPh = el.getAttribute('placeholder') || '';
      var pv = (lang === 'en' && EN[ph] !== undefined) ? EN[ph] : el.dataset.koPh;
      el.setAttribute('placeholder', pv);
    });
    document.title = (lang === 'en')
      ? 'SHOWCASE · AIDODO — I only write the memo. Showcase works behind it.'
      : 'SHOWCASE · AIDODO — 나는 메모만 한다. 뒤에서 일하는 건 쇼케이스가 한다.';
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('showcase.lang', lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('showcase:lang', { detail: { lang: lang } }));
  }

  function init() {
    cacheKo();
    var q = new URLSearchParams(location.search).get('lang');
    var saved = null;
    try { saved = localStorage.getItem('showcase.lang'); } catch (e) {}
    apply(q || saved || 'ko');
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { apply(b.dataset.lang); });
    });
  }

  window.I18N = { t: t, apply: apply, get lang() { return lang; } };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
