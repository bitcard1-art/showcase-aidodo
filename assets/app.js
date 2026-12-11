/* ============================================================
   showcase.aidodo.kr — 기록 체험기 · 기업 매칭 · 언어 연동
   프로토타입: 모든 계산·저장은 브라우저 안에서만 합니다.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function lang() {
    return (window.AIDODO_I18N && window.AIDODO_I18N.lang()) || 'ko';
  }
  function pair(ko, en) { return { ko: ko, en: en }; }
  function t(p) { return lang() === 'en' ? p.en : p.ko; }

  /* ---------------- 태그 사전 ---------------- */
  var TAGS = [
    { id: 'crisis', label: pair('위기 대응', 'Crisis response'),
      kw: ['위기', '사고', '장애', '지연', '긴급', '갈등', '항의', '마감', '미완성', 'crisis', 'incident', 'outage', 'delay', 'emergency', 'conflict', 'complaint', 'deadline'] },
    { id: 'customer', label: pair('고객 중심', 'Customer focus'),
      kw: ['손님', '고객', '예약', '후기', '리뷰', '환불', '불만', '응대', 'customer', 'guest', 'review', 'refund', 'client'] },
    { id: 'cost', label: pair('비용 최적화', 'Cost optimization'),
      kw: ['재고', '원가', '비용', '예산', '폐기', '할인', '매출', '재료', '가격', 'cost', 'budget', 'stock', 'inventory', 'discount', 'revenue', 'waste', 'price'] },
    { id: 'evidence', label: pair('근거 기반', 'Evidence-based'),
      kw: ['데이터', '지표', '로그', '테스트', '측정', '검증', '기록', '근거', '비교', '수치', 'data', 'metric', 'log', 'test', 'measure', 'evidence', 'compare', 'number'] },
    { id: 'collab', label: pair('협업 조율', 'Team coordination'),
      kw: ['팀', '동료', '합의', '설득', '역할', '회의', '같이', '공유', 'team', 'colleague', 'agree', 'persuade', 'role', 'meeting', 'share'] },
    { id: 'principle', label: pair('원칙 준수', 'Rule integrity'),
      kw: ['규정', '원칙', '정책', '기준', '절차', 'policy', 'rule', 'principle', 'procedure', 'compliance'] },
    { id: 'system', label: pair('시스템 개선', 'System improvement'),
      kw: ['시스템', '프로세스', '자동화', '개선', '표준', '구조', 'process', 'automate', 'standard', 'improve', 'system'] },
    { id: 'priority', label: pair('우선순위 판단', 'Prioritization'),
      kw: ['범위', '우선순위', '포기', '줄이', '자르', '미루', 'scope', 'priorit', 'trade-off', 'drop', 'cut'] },
    { id: 'transparency', label: pair('투명성', 'Transparency'),
      kw: ['알리', '투명', '공개', '먼저 보내', '안내', 'notify', 'transparent', 'disclose', 'announce'] }
  ];

  function tagLabel(id) {
    for (var i = 0; i < TAGS.length; i++) if (TAGS[i].id === id) return t(TAGS[i].label);
    return id;
  }
  function lookupTag(id) {
    for (var i = 0; i < TAGS.length; i++) if (TAGS[i].id === id) return TAGS[i];
    return null;
  }

  /* ---------------- 생활·건강 코호트 사전 ---------------- */
  var AGES = {
    '20s': pair('20대', '20s'), '30s': pair('30대', '30s'), '40s': pair('40대', '40s'),
    '50s': pair('50대', '50s'), '60s': pair('60대 이상', '60s and over')
  };
  var SEXES = { f: pair('여성', 'female'), m: pair('남성', 'male'), x: pair('밝히지 않음', 'undisclosed') };
  var ITEMS = [
    { id: 'omega', label: pair('오메가3', 'Omega-3'), kw: ['오메가', 'omega'] },
    { id: 'probio', label: pair('유산균', 'Probiotics'), kw: ['유산균', '프로바이오', 'probiotic'] },
    { id: 'vitd', label: pair('비타민D', 'Vitamin D'), kw: ['비타민', 'vitamin'] },
    { id: 'bp', label: pair('혈압약', 'BP medication'), kw: ['혈압', 'blood pressure'] },
    { id: 'dm', label: pair('당뇨약', 'Diabetes medication'), kw: ['당뇨', '혈당', 'diabet', 'glucose'] },
    { id: 'mg', label: pair('마그네슘', 'Magnesium'), kw: ['마그네슘', 'magnesium'] },
    { id: 'ginseng', label: pair('홍삼', 'Red ginseng'), kw: ['홍삼', 'ginseng'] },
    { id: 'protein', label: pair('단백질', 'Protein'), kw: ['단백질', 'protein'] },
    { id: 'breakfast', label: pair('아침 식사', 'Breakfast'), kw: ['아침', '식사', 'breakfast', 'meal'] }
  ];
  function itemLabel(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return t(ITEMS[i].label);
    return id;
  }

  /* ---------------- 시나리오 ---------------- */
  var SCEN = {
    parttime: {
      role: pair('알바 · 오늘', 'Part-time job · today'),
      name: pair('나의 판단 기록', 'My judgment record'),
      kicker: pair('TRACE 쇼케이스 카드', 'TRACE showcase card'),
      tagK: pair('PPR 판단 성향 태그', 'PPR tendency tags'),
      make: pair('TRACE 카드 만들기', 'Create TRACE card'),
      av: pair('나', 'Me'),
      fields: {
        situation: pair('오후 3시, 원두가 2잔 분량만 남았습니다. 10분 뒤 단체 예약 6명, 옆 지점은 재고가 없고, 대기 손님은 12명입니다.',
          'At 3 p.m. only two shots of beans were left. A party of six was booked in 10 minutes, the neighbouring branch was out of stock, and 12 guests were waiting.'),
        decision: pair('예약 몫을 먼저 떼어 두고, 대기 손님에게는 콜드브루 대체와 2,000원 할인을 먼저 제안했습니다.',
          'I set aside the booking\u2019s share first, then offered waiting guests cold brew instead with a \u20a92,000 discount.'),
        reason: pair('예약이 끊기면 그날 매출보다 후기와 재방문 손실이 크다고 봤습니다. 대체 메뉴는 이미 많이 나가던 것이라 거절이 적을 거라 판단했습니다.',
          'Losing the booking would cost more in reviews and repeat visits than that day\u2019s sales. The alternative was already a popular order, so few would refuse.'),
        result: pair('예약 6명 유지, 5점 후기 2건. 그날 매출은 8% 줄었지만 주간 재방문은 11% 늘었습니다.',
          'Booking of six kept, two 5-star reviews. Sales down 8% that day, repeat visits up 11% that week.')
      }
    },
    project: {
      role: pair('대학생 프로젝트 · 8개월', 'Student project · 8 months'),
      name: pair('나의 판단 기록', 'My judgment record'),
      kicker: pair('TRACE 쇼케이스 카드', 'TRACE showcase card'),
      tagK: pair('PPR 판단 성향 태그', 'PPR tendency tags'),
      make: pair('TRACE 카드 만들기', 'Create TRACE card'),
      av: pair('나', 'Me'),
      fields: {
        situation: pair('발표 3일 전, API 승인이 늦어져 핵심 기능 4개 중 2개가 미완성입니다. 팀은 밤새 4개를 다 붙이자는 쪽이었습니다.',
          'Three days before the presentation, a delayed API approval left two of four core features unfinished. The team wanted to pull an all-nighter and ship all four.'),
        decision: pair('기능 2개를 포기하고, 남은 2개를 실제 사용자 5명 테스트로 다듬어 발표에 넣자고 팀을 설득했습니다.',
          'I dropped two features and persuaded the team to spend the remaining days testing the other two with five real users.'),
        reason: pair('심사는 완성 개수보다 왜 그렇게 만들었는지를 본다고 판단했습니다. 미완성 4개보다 근거 있는 2개가 설명하기 쉽다고 봤습니다.',
          'I judged the panel scores why it was built, not how many features shipped. Two features with evidence are easier to defend than four half-finished ones.'),
        result: pair('발표 A. “범위를 자른 판단이 설득력 있다”는 피드백을 받았고, 팀원 2명이 다음 과제에 같은 방식을 먼저 제안했습니다.',
          'Grade A, with feedback that cutting scope was the persuasive call. Two teammates proposed the same approach on the next project.')
      }
    },
    junior: {
      role: pair('주니어 실무 · 운영', 'Junior role · operations'),
      name: pair('나의 판단 기록', 'My judgment record'),
      kicker: pair('TRACE 쇼케이스 카드', 'TRACE showcase card'),
      tagK: pair('PPR 판단 성향 태그', 'PPR tendency tags'),
      make: pair('TRACE 카드 만들기', 'Create TRACE card'),
      av: pair('나', 'Me'),
      fields: {
        situation: pair('금요일 오후 4시, 시스템 장애로 320건 배송 지연이 확정됐습니다. 영업팀은 주말이 지나 월요일에 알리자는 입장이었습니다.',
          'Friday 4 p.m.: an outage confirmed delays on 320 shipments. Sales wanted to tell customers on Monday, after the weekend.'),
        decision: pair('18시 전에 지연 안내와 대체 수령일 선택 링크를 먼저 보내고, 사내에는 원인과 복구 예정 시간을 공유했습니다.',
          'I sent delay notices with a pick-a-new-date link before 6 p.m., and shared the cause and expected recovery time internally.'),
        reason: pair('주말 내내 기다리는 손님의 시간이 회사 이미지보다 비싸다고 봤습니다. 늦게 알릴수록 문의 전화가 늘어난다는 지난 로그가 있었습니다.',
          'I judged a customer waiting all weekend costs more than the company\u2019s image. Past logs showed calls climb the later we notify.'),
        result: pair('클레임 190건 중 취소 12건, CS 인바운드 38% 감소. 영업팀이 이후 같은 방식을 표준으로 삼았습니다.',
          '12 cancellations out of 190 complaints, inbound CS down 38%. Sales made it the standard afterwards.')
      }
    },
    life: {
      role: pair('생활·건기식 루틴 · 오늘', 'Daily & supplement routine · today'),
      name: pair('나의 생활 기록', 'My routine record'),
      kicker: pair('비식별 코호트 카드', 'De-identified cohort card'),
      tagK: pair('비식별 코호트 태그', 'De-identified cohort tags'),
      make: pair('코호트 카드 만들기', 'Create cohort card'),
      av: pair('나', 'Me'),
      fields: {
        situation: pair('아침 7시, 혈압약을 먹었는지 헷갈렸고 속이 조금 불편했습니다. 오메가3와 유산균은 냉장고에 그대로 있었습니다. 오후에 중요한 약속이 있습니다.',
          'At 7 a.m. I could not remember whether I had taken my blood pressure medication, and my stomach was slightly unsettled. Omega-3 and probiotics were still in the fridge. I had an important appointment in the afternoon.'),
        decision: pair('혈압약은 약통을 확인해 먹은 것으로 기록하고, 오메가3와 유산균은 아침 식사 후로 옮겨 함께 먹었습니다. 커피는 한 잔만 마셨습니다.',
          'I checked the pill organiser and recorded the blood pressure medication as taken, moved Omega-3 and probiotics to after breakfast, and had only one coffee.'),
        reason: pair('속이 불편한 날에 여러 개를 한꺼번에 먹으면 버티기 어려웠던 적이 있었습니다. 약속이 있는 날이라 컨디션을 먼저 봤습니다.',
          'On unsettled days, taking several at once has been hard on me before. With an appointment that day, I put how I felt first.'),
        result: pair('오후 컨디션 4/5, 속 불편함 없음. 다음 날도 같은 순서로 먹어 봤고, 메모에 순서를 적어 두었습니다.',
          'Afternoon condition 4/5, no stomach discomfort. I repeated the same order the next day and wrote the order in my note.')
      }
    }
  };

  var state = {
    scenario: 'parttime',
    sealed: false,
    texts: {},
    dirty: {},
    cohort: { age: '50s', sex: 'f', items: {} }
  };

  /* ---------------- 해시 (데모용) ---------------- */
  function fnv(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8).toUpperCase();
  }
  function makeHash(seed) {
    var a = fnv(seed + '|a');
    var b = fnv(seed + '|b');
    var c = fnv(seed + '|c');
    return 'TRC-' + a.slice(0, 4) + '-' + a.slice(4, 8) + '-' + b.slice(0, 4);
  }

  /* ---------------- 토스트 ---------------- */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 3200);
  }

  /* ---------------- 기록 체험기 ---------------- */
  var fSituation = $('#fSituation');
  var fDecision = $('#fDecision');
  var fReason = $('#fReason');
  var fResult = $('#fResult');
  var pSituation = $('#pSituation');
  var pDecision = $('#pDecision');
  var pReason = $('#pReason');
  var pResult = $('#pResult');
  var pTags = $('#pTags');
  var pHash = $('#pHash');
  var pState = $('#pState');
  var pSeal = $('#pSeal');
  var pRole = $('#pRole');
  var pName = $('#pName');
  var pKicker = $('#pKicker');
  var pTagK = $('#pTagK');
  var makeBtnLabel = $('#makeBtnLabel');
  var coatNote = $('#pCohortNote');
  var cohortPanel = $('#cohortPanel');

  function fieldEls(sc) {
    var s = state.texts[sc] || {};
    return [s.situation || '', s.decision || '', s.reason || '', s.result || ''];
  }

  function currentText() {
    return [fSituation.value, fDecision.value, fReason.value, fResult.value].join(' ').trim();
  }

  function selectedCohortItems() {
    var out = [];
    for (var i = 0; i < ITEMS.length; i++) if (state.cohort.items[ITEMS[i].id]) out.push(ITEMS[i].id);
    return out;
  }

  function detectItems(text) {
    var low = text.toLowerCase();
    var out = [];
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (state.cohort.items[it.id]) continue;
      for (var k = 0; k < it.kw.length; k++) {
        if (low.indexOf(it.kw[k].toLowerCase()) !== -1) { out.push(it.id); break; }
      }
    }
    return out;
  }

  function careerTags(text) {
    var low = text.toLowerCase();
    var scored = [];
    for (var i = 0; i < TAGS.length; i++) {
      var tg = TAGS[i], n = 0;
      for (var k = 0; k < tg.kw.length; k++) {
        if (low.indexOf(tg.kw[k].toLowerCase()) !== -1) n++;
      }
      if (n > 0) scored.push({ id: tg.id, n: n, order: i });
    }
    scored.sort(function (a, b) { return b.n - a.n || a.order - b.order; });
    return scored.slice(0, 3).map(function (o) { return o.id; });
  }

  function cohortTags(text) {
    var tags = [];
    var age = state.cohort.age, sex = state.cohort.sex;
    var ageL = age ? t(AGES[age]) : '';
    var sexL = sex ? t(SEXES[sex]) : '';
    if (ageL || sexL) tags.push([ageL, sexL].filter(Boolean).join(' · '));
    var items = selectedCohortItems().concat(detectItems(text));
    // 중복 제거, 최대 5개
    var seen = {};
    var picked = [];
    for (var i = 0; i < items.length; i++) {
      if (seen[items[i]]) continue;
      seen[items[i]] = 1;
      picked.push(items[i]);
    }
    picked = picked.slice(0, 5);
    for (var j = 0; j < picked.length; j++) tags.push(itemLabel(picked[j]));
    if (picked.length >= 2) tags.push(t(pair('병용군', 'combination group')));
    return tags;
  }

  function renderTags(text) {
    if (!pTags) return;
    var labels;
    if (state.scenario === 'life') {
      labels = cohortTags(text);
      if (!text) labels = labels.length ? labels : [];
    } else {
      labels = careerTags(text).map(tagLabel);
    }
    pTags.innerHTML = '';
    if (!labels.length) {
      var hint = document.createElement('li');
      hint.className = 'ptag-hint';
      hint.textContent = t(pair('문장을 입력하면 태그가 붙습니다', 'Tags appear as you write'));
      pTags.appendChild(hint);
      return;
    }
    for (var i = 0; i < labels.length; i++) {
      var li = document.createElement('li');
      li.textContent = labels[i];
      if (i > 0) li.className = 'is-new';
      pTags.appendChild(li);
    }
  }

  function setP(el, val) {
    el.textContent = val || '';
    el.classList.toggle('is-empty', !val);
  }

  function updateHash() {
    var text = currentText();
    var seed = state.scenario + '|' + text;
    if (state.scenario === 'life') seed += '|' + cohortTags(text).join('/');
    if (state.sealed) seed += '|sealed';
    pHash.textContent = makeHash(seed);
  }

  function renderPreview(force) {
    var text = currentText();
    if (state.sealed && !force) {
      /* 봉인 상태에서는 입력이 바뀌면 다시 봉인이 필요하다 */
    }
    setP(pSituation, fSituation.value);
    setP(pDecision, fDecision.value);
    setP(pReason, fReason.value);
    setP(pResult, fResult.value);
    renderTags(text);
    updateHash();
  }

  function renderScenarioChrome() {
    var sc = SCEN[state.scenario];
    pRole.textContent = t(sc.role);
    if (pName) pName.textContent = t(sc.name);
    if (pKicker) pKicker.textContent = t(sc.kicker);
    if (pTagK) pTagK.textContent = t(sc.tagK);
    if (makeBtnLabel) makeBtnLabel.textContent = t(sc.make);
    if (coatNote) coatNote.hidden = state.scenario !== 'life';
    if (cohortPanel) cohortPanel.hidden = state.scenario !== 'life';
    if (pState) {
      pState.textContent = state.sealed
        ? t(pair('TRACE 봉인', 'Sealed'))
        : (state.dirty[state.scenario] ? t(pair('다시 봉인 필요', 'Needs re-seal')) : t(pair('작성 중', 'Draft')));
      pState.classList.toggle('is-sealed', state.sealed);
    }
    if (pSeal) {
      pSeal.textContent = state.sealed
        ? (state.scenario === 'life' ? t(pair('비식별 · 동의 기반', 'De-identified · consent-based')) : t(pair('원문 봉인 · 시각 포함', 'Sealed · timestamped')))
        : t(pair('미봉인', 'Unsealed'));
      pSeal.classList.toggle('is-sealed', state.sealed);
    }
  }

  function loadScenario(sc, restore) {
    state.scenario = sc;
    if (!state.texts[sc]) {
      var f = SCEN[sc].fields;
      state.texts[sc] = {
        situation: t(f.situation), decision: t(f.decision),
        reason: t(f.reason), result: t(f.result)
      };
    }
    state.sealed = false;
    fSituation.value = state.texts[sc].situation || '';
    fDecision.value = state.texts[sc].decision || '';
    fReason.value = state.texts[sc].reason || '';
    fResult.value = state.texts[sc].result || '';
    $$('.tab').forEach(function (b) {
      var on = b.getAttribute('data-scenario') === sc;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    renderScenarioChrome();
    renderPreview(true);
    if (!restore) {
      var pcard = $('#pcard');
      if (pcard) pcard.classList.remove('is-made');
    }
  }

  function syncTexts() {
    state.texts[state.scenario] = {
      situation: fSituation.value, decision: fDecision.value,
      reason: fReason.value, result: fResult.value
    };
    if (state.sealed) {
      state.sealed = false;
      state.dirty[state.scenario] = true;
      renderScenarioChrome();
    }
    renderPreview();
  }

  if (fSituation) {
    [fSituation, fDecision, fReason, fResult].forEach(function (el) {
      el.addEventListener('input', syncTexts);
    });
    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () {
        var sc = this.getAttribute('data-scenario');
        if (sc === state.scenario) return;
        loadScenario(sc);
      });
    });

    /* 코호트 칩 */
    var cpAge = $('#cpAge'), cpSex = $('#cpSex'), cpItems = $('#cpItems');
    function syncCohortChips() {
      if (cpAge) $$('.chip', cpAge).forEach(function (c) {
        var on = c.getAttribute('data-age') === state.cohort.age;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (cpSex) $$('.chip', cpSex).forEach(function (c) {
        var on = c.getAttribute('data-sex') === state.cohort.sex;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (cpItems) $$('.chip', cpItems).forEach(function (c) {
        var on = !!state.cohort.items[c.getAttribute('data-item')];
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if (cpAge) $$('.chip', cpAge).forEach(function (c) {
      c.addEventListener('click', function () {
        var v = this.getAttribute('data-age');
        state.cohort.age = (state.cohort.age === v) ? '' : v;
        syncCohortChips(); renderPreview();
      });
    });
    if (cpSex) $$('.chip', cpSex).forEach(function (c) {
      c.addEventListener('click', function () {
        var v = this.getAttribute('data-sex');
        state.cohort.sex = (state.cohort.sex === v) ? '' : v;
        syncCohortChips(); renderPreview();
      });
    });
    if (cpItems) $$('.chip', cpItems).forEach(function (c) {
      c.addEventListener('click', function () {
        var v = this.getAttribute('data-item');
        if (state.cohort.items[v]) delete state.cohort.items[v];
        else state.cohort.items[v] = true;
        syncCohortChips(); renderPreview();
      });
    });
    syncCohortChips();

    /* 카드 만들기 */
    var makeBtn = $('#makeBtn');
    if (makeBtn) makeBtn.addEventListener('click', function () {
      var text = currentText();
      if (text.replace(/\s/g, '').length < 8) {
        toast(t(pair('상황부터 한 줄 적어 주세요.', 'Start with one line about the situation.')));
        fSituation.focus();
        return;
      }
      state.sealed = true;
      state.dirty[state.scenario] = false;
      renderScenarioChrome();
      renderPreview(true);
      var pcard = $('#pcard');
      if (pcard) {
        pcard.classList.remove('is-made');
        void pcard.offsetWidth;
        pcard.classList.add('is-made');
        if (window.innerWidth < 960) pcard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      toast(state.scenario === 'life'
        ? t(pair('코호트 카드가 만들어졌습니다 — 이 브라우저에만 있습니다.', 'Cohort card created — it stays in this browser.'))
        : t(pair('TRACE 카드가 만들어졌습니다 — 이 브라우저에만 있습니다.', 'TRACE card created — it stays in this browser.')));
    });

    /* 복사 */
    var copyBtn = $('#copyBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var sc = SCEN[state.scenario];
      var lines = [];
      lines.push('[SHOWCASE · AIDODO] ' + t(sc.kicker));
      lines.push(t(pair('상황', 'Situation')) + ': ' + fSituation.value.trim());
      lines.push(t(pair('결정', 'Decision')) + ': ' + fDecision.value.trim());
      lines.push(t(pair('이유', 'Reason')) + ': ' + fReason.value.trim());
      lines.push(t(pair('결과', 'Result')) + ': ' + fResult.value.trim());
      var tags = state.scenario === 'life' ? cohortTags(currentText()) : careerTags(currentText()).map(tagLabel);
      if (tags.length) lines.push(t(pair('태그', 'Tags')) + ': ' + tags.join(' · '));
      lines.push('TRACE: ' + pHash.textContent + (state.sealed ? '' : ' (' + t(pair('미봉인 예시', 'unsealed example')) + ')'));
      var text = lines.join('\n');
      function done(ok) {
        toast(ok
          ? t(pair('복사했습니다. 이 문장 그대로 정식 오픈 때 붙여 넣으면 됩니다.', 'Copied. Paste it back when the service opens.'))
          : t(pair('복사가 막혔습니다. 문장을 직접 선택해 주세요.', 'Copy was blocked. Please select the text manually.')));
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        done(ok);
      }
    });

    loadScenario('parttime', true);
  }

  /* ---------------- 기업 매칭 ---------------- */
  var mChips = $('#mChips');
  var mList = $('#mList');
  var mCount = $('#mCount');
  var mEmpty = $('#mEmpty');
  var mReset = $('#mReset');
  var selected = {};

  function cards() {
    return $$('.scard').map(function (el) {
      var nameEl = $('.scard-who b', el);
      var roleEl = $('.scard-who span', el);
      var tags = (el.getAttribute('data-tags') || '').split(',').filter(Boolean);
      return {
        id: el.id, el: el, name: nameEl ? nameEl.textContent : el.id,
        role: roleEl ? roleEl.textContent : '', tags: tags
      };
    });
  }

  function selectedTagIds() {
    return Object.keys(selected).filter(function (k) { return selected[k] && lookupTag(k); });
  }

  function renderMatch() {
    if (!mList) return;
    var sel = selectedTagIds();
    mList.innerHTML = '';
    if (!sel.length) {
      mCount.textContent = '0';
      mEmpty.hidden = false;
      return;
    }
    var rows = cards().map(function (c) {
      var hit = c.tags.filter(function (tg) { return sel.indexOf(tg) !== -1; });
      return { c: c, hit: hit, ratio: hit.length / sel.length };
    }).filter(function (r) { return r.hit.length > 0; });

    rows.sort(function (a, b) {
      return b.ratio - a.ratio || b.hit.length - a.hit.length || a.c.name.localeCompare(b.c.name);
    });

    mCount.textContent = String(rows.length);
    mEmpty.hidden = rows.length > 0;

    rows.forEach(function (r, i) {
      var li = document.createElement('li');
      li.className = 'mrow';

      var rank = document.createElement('span');
      rank.className = 'mrank';
      rank.textContent = String(i + 1);

      var who = document.createElement('div');
      who.className = 'mwho';
      var b = document.createElement('b');
      b.textContent = r.c.name;
      var sp = document.createElement('span');
      sp.textContent = r.c.role + (r.hit.length ? ' · ' + r.hit.map(tagLabel).join(' · ') : '');
      who.appendChild(b); who.appendChild(sp);

      var bar = document.createElement('div');
      bar.className = 'mbar';
      var track = document.createElement('i');
      var fill = document.createElement('em');
      fill.style.width = Math.round(r.ratio * 100) + '%';
      track.appendChild(fill);
      var num = document.createElement('b');
      num.textContent = r.hit.length + '/' + sel.length;
      bar.appendChild(track); bar.appendChild(num);

      var go = document.createElement('a');
      go.className = 'mgo';
      go.href = '#' + r.c.id;
      go.textContent = t(pair('보기', 'View'));
      go.addEventListener('click', function (ev) {
        ev.preventDefault();
        var target = document.getElementById(r.c.id);
        if (!target) return;
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('is-flash');
        void target.offsetWidth;
        target.classList.add('is-flash');
        setTimeout(function () { target.classList.remove('is-flash'); }, 1800);
      });

      li.appendChild(rank); li.appendChild(who); li.appendChild(bar); li.appendChild(go);
      mList.appendChild(li);
    });
  }

  function syncChips() {
    if (!mChips) return;
    $$('.chip', mChips).forEach(function (c) {
      var on = !!selected[c.getAttribute('data-tag')];
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  if (mChips) {
    $$('.chip', mChips).forEach(function (c) {
      c.addEventListener('click', function () {
        var id = this.getAttribute('data-tag');
        if (selected[id]) delete selected[id]; else selected[id] = true;
        syncChips(); renderMatch();
      });
    });
  }
  if (mReset) mReset.addEventListener('click', function () {
    selected = {};
    var q = $('#mQuery');
    if (q) q.value = '';
    syncChips(); renderMatch();
  });

  var mQueryBtn = $('#mQueryBtn');
  if (mQueryBtn) mQueryBtn.addEventListener('click', function () {
    var q = $('#mQuery');
    var v = q ? q.value.trim() : '';
    if (!v) { toast(t(pair('공고 문장을 한 줄 적어 주세요.', 'Write one line from a job posting.'))); if (q) q.focus(); return; }
    var ids = careerTags(v);
    if (!ids.length) {
      toast(t(pair('문장에서 역량을 찾지 못했습니다. 칩에서 직접 골라 보세요.', 'No competencies found in that sentence. Pick a chip instead.')));
      return;
    }
    selected = {};
    ids.forEach(function (id) { selected[id] = true; });
    syncChips(); renderMatch();
    toast(t(pair('문장에서 역량 ' + ids.length + '개를 찾았습니다.', 'Found ' + ids.length + ' competencies in the sentence.')));
  });
  var mQuery = $('#mQuery');
  if (mQuery) mQuery.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); if (mQueryBtn) mQueryBtn.click(); }
  });

  /* ---------------- 언어 전환 시 다시 그리기 ---------------- */
  if (window.AIDODO_I18N) {
    window.AIDODO_I18N.onChange(function () {
      if (fSituation) {
        renderScenarioChrome();
        var s = state.texts[state.scenario];
        /* 아직 손대지 않은 예시 문장은 새 언어 예시로 바꿔 준다 */
        if (s && !state.dirty[state.scenario]) {
          var f = SCEN[state.scenario].fields;
          var same = s.situation === SCEN[state.scenario].fields.situation.ko || s.situation === SCEN[state.scenario].fields.situation.en;
          if (same) {
            state.texts[state.scenario] = {
              situation: t(f.situation), decision: t(f.decision),
              reason: t(f.reason), result: t(f.result)
            };
            fSituation.value = state.texts[state.scenario].situation;
            fDecision.value = state.texts[state.scenario].decision;
            fReason.value = state.texts[state.scenario].reason;
            fResult.value = state.texts[state.scenario].result;
            state.sealed = false;
          }
        }
        renderScenarioChrome();
        renderPreview();
      }
      renderMatch();
    });
  }

  /* ---------------- 등장 애니메이션 ---------------- */
  var revealTargets = $$('.shift-card, .tcard, .scard, .steps li, .join-card, .rcardx, .give-col');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealTargets.forEach(function (el) { el.classList.add('rv'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }
})();

/* ============================================================
   코호트 맞춤 설문 데모 (기업이 검증된 집단에 수요조사)
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function lang() { return (window.AIDODO_I18N && window.AIDODO_I18N.lang()) || 'ko'; }
  function pair(ko, en) { return { ko: ko, en: en }; }
  function t(p) { return lang() === 'en' ? p.en : p.ko; }

  var TYPES = {
    demand: {
      q: pair('새로 나올 오메가3·유산균 복합 제품을 한 달 써 볼 의향이 있으신가요?',
        'Would you try a new combined Omega-3 and probiotic product for a month?'),
      opts: [pair('꼭 사 볼 것 같다', 'Very likely to buy'), pair('한 번쯤 사 볼 것 같다', 'Might buy once'),
        pair('잘 모르겠다', 'Not sure'), pair('사지 않을 것 같다', 'Unlikely to buy')]
    },
    satis: {
      q: pair('지금 드시는 제품의 섭취 편의성에 얼마나 만족하시나요?',
        'How satisfied are you with how easy your current product is to take?'),
      opts: [pair('매우 만족', 'Very satisfied'), pair('만족', 'Satisfied'), pair('보통', 'Neutral'), pair('불만족', 'Dissatisfied')]
    },
    price: {
      q: pair('이 제품 한 달분에 얼마까지 지불하실 수 있나요?',
        'How much would you pay for a one-month supply of this product?'),
      opts: [pair('지금 가격이면 산다', 'At the current price'), pair('10% 할인하면 산다', 'At 10% off'),
        pair('20% 할인해야 산다', 'Only at 20% off'), pair('이 가격이면 사지 않는다', 'Would not buy')]
    },
    habit: {
      q: pair('오메가3를 일주일에 며칠 드시나요?',
        'How many days a week do you take Omega-3?'),
      opts: [pair('매일', 'Every day'), pair('주 3~4회', '3–4 days a week'), pair('주 1~2회', '1–2 days a week'), pair('거의 안 먹는다', 'Rarely')]
    }
  };

  var sv = { cohort: 0, type: 'demand', q: {}, sent: false };
  var svQ = $('#svQ');
  var svPrevQ = $('#svPrevQ');
  var svPrevCohort = $('#svPrevCohort');
  var svPrevOpts = $('#svPrevOpts');
  var svFlow = $('#svFlow');
  var svDemo = $('#svDemo');

  function cohortButtons() { return $$('#svCohorts .chip'); }
  function typeButtons() { return $$('#svTypes .chip'); }

  function currentCohortText() {
    var b = cohortButtons()[sv.cohort];
    return b ? b.textContent.trim() : '';
  }

  function typePreset(type) {
    return t(TYPES[type].q);
  }

  function renderSurvey() {
    if (!svPrevQ) return;
    svPrevCohort.textContent = currentCohortText();
    var q = svQ.value.trim() || typePreset(sv.type);
    svPrevQ.textContent = q;
    svPrevOpts.innerHTML = '';
    TYPES[sv.type].opts.forEach(function (o) {
      var li = document.createElement('li');
      li.textContent = t(o);
      svPrevOpts.appendChild(li);
    });
  }

  if (svQ) {
    svQ.value = typePreset('demand');

    cohortButtons().forEach(function (b) {
      b.addEventListener('click', function () {
        sv.cohort = parseInt(this.getAttribute('data-cohort'), 10) || 0;
        cohortButtons().forEach(function (x) {
          var on = x === this;
          x.classList.toggle('is-on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        }, this);
        renderSurvey();
      });
    });

    typeButtons().forEach(function (b) {
      b.addEventListener('click', function () {
        var type = this.getAttribute('data-type');
        var prev = typePreset(sv.type);
        sv.type = type;
        typeButtons().forEach(function (x) {
          var on = x === this;
          x.classList.toggle('is-on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        }, this);
        /* 손대지 않은 질문이면 새 목적의 예시로 바꿔 준다 */
        if (!svQ.value.trim() || svQ.value.trim() === prev) svQ.value = typePreset(type);
        renderSurvey();
      });
    });

    svQ.addEventListener('input', renderSurvey);

    var send = $('#svSend');
    if (send) send.addEventListener('click', function () {
      svFlow.hidden = false;
      svDemo.hidden = false;
      svFlow.classList.remove('is-in');
      void svFlow.offsetWidth;
      svFlow.classList.add('is-in');
      if (window.innerWidth < 960) svFlow.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var toast = document.getElementById('toast');
      if (toast) {
        toast.textContent = t(pair('발송 흐름을 펼쳤습니다 — 데모이며 실제 발송은 없습니다.', 'Here is the send flow — a demo, nothing was sent.'));
        toast.classList.add('on');
        clearTimeout(window.__svToast);
        window.__svToast = setTimeout(function () { toast.classList.remove('on'); }, 3200);
      }
    });

    renderSurvey();
  }

  if (window.AIDODO_I18N) {
    window.AIDODO_I18N.onChange(function () {
      if (!svQ) return;
      /* 예시 질문이 그대로면 언어에 맞춰 바꾼다 */
      var wasPreset = Object.keys(TYPES).some(function (k) {
        return svQ.value.trim() === TYPES[k].q.ko || svQ.value.trim() === TYPES[k].q.en;
      });
      if (wasPreset) svQ.value = typePreset(sv.type);
      renderSurvey();
    });
  }
})();

/* ============================================================
   초간편 입력 — 키워드 / 음성 → 상황·결정·이유·결과 자동 정리
   (규칙 기반 데모: 서버·외부 AI로 아무것도 보내지 않습니다)
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function lang() { return (window.AIDODO_I18N && window.AIDODO_I18N.lang()) || 'ko'; }
  function pair(ko, en) { return { ko: ko, en: en }; }
  function t(p) { return lang() === 'en' ? p.en : p.ko; }

  var MODES = { write: { kw: false, voice: false }, keyword: { kw: true, voice: false }, voice: { kw: false, voice: true } };
  var mode = 'write';

  var quickPanel = $('#quickPanel');
  var qKeywordRow = $('#qKeywordRow');
  var qVoiceRow = $('#qVoiceRow');
  var kwInput = $('#kwInput');
  var kwMake = $('#kwMake');
  var voiceBtn = $('#voiceBtn');
  var voiceBtnText = $('#voiceBtnText');
  var voiceState = $('#voiceState');
  var voiceText = $('#voiceText');
  var voiceMake = $('#voiceMake');
  var pTime = $('#pTime');
  var pEmotionTag = $('#pEmotionTag');
  var emotion = '';

  var EMO = {
    fluster: pair('당황', 'flustered'),
    anxious: pair('불안', 'anxious'),
    calm: pair('차분', 'calm'),
    proud: pair('뿌듯', 'proud'),
    regret: pair('아쉬움', 'regretful')
  };

  function stampTime() {
    if (!pTime) return;
    var d = new Date();
    var hh = ('0' + d.getHours()).slice(-2);
    var mm = ('0' + d.getMinutes()).slice(-2);
    pTime.textContent = t(pair('오늘 ' + hh + ':' + mm, 'Today ' + hh + ':' + mm));
  }

  function renderEmotion() {
    if (!pEmotionTag) return;
    if (!emotion || !EMO[emotion]) { pEmotionTag.hidden = true; pEmotionTag.textContent = ''; return; }
    pEmotionTag.hidden = false;
    pEmotionTag.textContent = t(pair('감정 · ', 'felt ')) + t(EMO[emotion]);
  }

  /* ---- 문장 분류 ---- */
  var RE_TIME = /(새벽|아침|점심|오후|저녁|밤|낮|오전|자정|\d{1,2}\s*시|morning|afternoon|evening|night|\d{1,2}\s*(am|pm))/i;
  var RE_EMO = /(당황|불안|초조|차분|뿌듯|아쉬|피곤|걱정|속상|화가|기뻤|flustered|anxious|calm|proud|regret|tired|worried)/i;
  var RE_RESULT = /(후기|리뷰|매출|취소|클레임|응답|만족|늘었|줄었|증가|감소|재방문|칭찬|report|review|sales|cancel|increased|decreased|satisf)/i;
  var RE_REASON = /(때문|보다|판단|생각|우선|위험|비용|기준|원칙|불편|아까|손해|because|rather|judged|priority|risk|cost|rule)/i;
  var RE_ACTION = /(먼저|대신|제안|포기|줄이|자르|알리|공유|확인|바꾸|옮기|택했|결정|보냈|말했|부탁|설득|체크|정리했|먹었|드렸|asked|offered|changed|checked|sent|decided|moved|took)/i;

  function sentences(text) {
    return text.replace(/\s+/g, ' ').split(/(?<=[.!?。]|요\.?|다\.?|습니다\.?|니다\.?)\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function tokens(text) {
    var parts = text.split(/[,，、\n·•\/]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length < 2) {
      parts = text.split(/\s{1,}/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return parts;
  }

  function fill(fields) {
    [['#fSituation', fields.situation], ['#fDecision', fields.decision], ['#fReason', fields.reason], ['#fResult', fields.result]].forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      el.value = p[1] || '';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    stampTime();
  }

  function composeFromKeywords(text) {
    var tk = tokens(text);
    var time = '', details = [], actions = [], reasons = [], results = [];
    tk.forEach(function (x) {
      if (!time && RE_TIME.test(x)) { time = x; return; }
      if (RE_RESULT.test(x)) { results.push(x); return; }
      if (RE_ACTION.test(x)) { actions.push(x); return; }
      if (RE_REASON.test(x)) { reasons.push(x); return; }
      details.push(x);
    });
    var out = { situation: '', decision: '', reason: '', result: '' };
    var head = [time].concat(details).filter(Boolean).join(', ');
    if (head) out.situation = head + '.';
    if (actions.length) out.decision = actions.join(', ') + ' \u2014 ' + t(pair('이렇게 했습니다.', 'that was the call.'));
    if (reasons.length) out.reason = reasons.join(', ') + '.';
    if (results.length) out.result = results.join(', ') + '.';
    return out;
  }

  function composeFromSentences(text) {
    var ss = sentences(text);
    var out = { situation: '', decision: '', reason: '', result: '' };
    if (!ss.length) return out;
    out.situation = ss[0];
    if (ss.length > 1) out.decision = ss[1];
    ss.slice(2).forEach(function (s) {
      if (!out.result && RE_RESULT.test(s)) { out.result = s; return; }
      if (!out.reason && RE_REASON.test(s)) { out.reason = s; return; }
      if (!out.result) { out.result = s; return; }
      if (!out.reason) { out.reason = s; }
    });
    /* 문장이 둘뿐이면 결과 칸은 비워 둔다 — 지어내지 않는다 */
    return out;
  }

  function applyText(text, fromVoice) {
    var clean = (text || '').trim();
    if (clean.length < 6) {
      toast(t(pair('한 마디만 더 말해 주세요.', 'Just a little more, please.')));
      return false;
    }
    var fields;
    if (/[.!?。]|요\b|다\b/.test(clean) && !/,/.test(clean)) {
      fields = composeFromSentences(clean);
    } else {
      fields = composeFromKeywords(clean);
    }
    fill(fields);
    var m = clean.match(RE_EMO);
    if (m) {
      var key = { 'flustered': 'fluster', 'confused': 'fluster', 'anxious': 'anxious', 'calm': 'calm', 'proud': 'proud', 'regret': 'regret' }[m[0].toLowerCase()];
      if (!key) {
        if (/당황|헷갈|혼란|급해/.test(m[0])) key = 'fluster';
        else if (/불안|초조|걱정/.test(m[0])) key = 'anxious';
        else if (/차분/.test(m[0])) key = 'calm';
        else if (/뿌듯/.test(m[0])) key = 'proud';
        else if (/아쉬/.test(m[0])) key = 'regret';
      }
      if (key) { emotion = key; syncEmotion(); }
    }
    toast(fromVoice
      ? t(pair('말한 내용을 네 칸으로 나눠 담았습니다. 문장은 직접 고치세요.', 'What you said is sorted into the four fields. Edit the wording freely.'))
      : t(pair('키워드를 네 칸으로 나눠 담았습니다. 문장은 직접 고치세요.', 'Keywords sorted into four fields. Edit the wording freely.')));
    return true;
  }

  function setMode(next) {
    mode = next;
    $$('.mode').forEach(function (b) {
      var on = b.getAttribute('data-mode') === next;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var cfg = MODES[next] || MODES.write;
    if (quickPanel) quickPanel.hidden = (next === 'write');
    if (qKeywordRow) qKeywordRow.hidden = !cfg.kw;
    if (qVoiceRow) qVoiceRow.hidden = !cfg.voice;
    if (cfg.kw && kwInput) kwInput.focus();
  }

  $$('.mode').forEach(function (b) {
    b.addEventListener('click', function () { setMode(this.getAttribute('data-mode')); });
  });

  if (kwMake) kwMake.addEventListener('click', function () {
    var v = kwInput ? kwInput.value : '';
    if (!v.trim()) { toast(t(pair('키워드를 몇 개만 적어 보세요.', 'Type a few keywords first.'))); if (kwInput) kwInput.focus(); return; }
    applyText(v, false);
  });
  if (kwInput) kwInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); if (kwMake) kwMake.click(); }
  });

  /* ---- 음성 ---- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null;
  var recording = false;
  var unsupported = !SR;

  var VOICE_SAMPLE = {
    career: pair('오늘 오후 세 시에 원두가 두 잔밖에 없었는데 예약 손님이 여섯 명이었어요. 예약 몫은 먼저 남겨 두고 대기 손님한테는 콜드브루로 바꿔서 할인해 드렸어요. 후기가 좋게 두 개 올라왔고 매출은 조금 줄었어요.',
      'At three this afternoon I had only two shots of beans left and a party of six booked. I set their share aside first and offered the waiting guests cold brew with a discount. Two good reviews came in and sales dipped a little.'),
    life: pair('아침에 혈압약 먹었는지 헷갈렸고 속이 좀 불편했어요. 약통을 확인하고 오메가3랑 유산균은 아침 먹고 나서 같이 먹었어요. 오후에는 컨디션이 괜찮았고 속도 편했어요.',
      'This morning I could not remember if I had taken my blood pressure medication and my stomach felt off. I checked the pill organiser and took the Omega-3 and probiotics after breakfast. In the afternoon I felt fine and my stomach settled.')
  };

  function setRecording(on) {
    recording = on;
    if (voiceBtn) voiceBtn.classList.toggle('is-rec', on);
    if (voiceBtnText) voiceBtnText.textContent = on ? t(pair('듣는 중 · 멈추기', 'Listening · stop')) : t(pair('녹음 시작', 'Start recording'));
    if (voiceState) voiceState.textContent = on ? t(pair('말해 주세요', 'Speak now')) : t(pair('대기 중', 'Ready'));
  }

  function playExample() {
    setRecording(true);
    if (voiceState) voiceState.textContent = t(pair('듣는 중… (예시)', 'Listening… (example)'));
    setTimeout(function () {
      setRecording(false);
      if (!voiceText) return;
      var life = document.querySelector('.tab[data-scenario="life"]');
      var isLife = life && life.classList.contains('is-on');
      voiceText.textContent = t(isLife ? VOICE_SAMPLE.life : VOICE_SAMPLE.career);
      if (voiceState) voiceState.textContent = t(pair('예시 문장으로 대체했습니다', 'Used an example line'));
    }, 1500);
  }

  if (voiceBtn) voiceBtn.addEventListener('click', function () {
    if (recording) {
      if (rec) { try { rec.stop(); } catch (e) {} }
      setRecording(false);
      return;
    }
    if (unsupported) {
      playExample();
      return;
    }
    try {
      rec = new SR();
      rec.lang = lang() === 'en' ? 'en-US' : 'ko-KR';
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = function (ev) {
        var txt = '';
        for (var i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        if (voiceText) voiceText.textContent = txt;
        clearTimeout(window.__voiceWatch);
      };
      rec.onerror = function () {
        setRecording(false);
        if (voiceState) voiceState.textContent = t(pair('마이크를 쓸 수 없습니다', 'Microphone unavailable'));
        if (voiceText && !voiceText.textContent) playExample();
      };
      rec.onend = function () { setRecording(false); };
      rec.start();
      setRecording(true);
      /* 인식 결과가 오지 않으면(권한·네트워크) 예시로 넘어간다 */
      clearTimeout(window.__voiceWatch);
      window.__voiceWatch = setTimeout(function () {
        if (recording && !(voiceText && voiceText.textContent.trim())) {
          try { rec.stop(); } catch (e2) { /* noop */ }
          playExample();
        }
      }, 2600);
    } catch (e) {
      unsupported = true;
      playExample();
    }
  });

  if (voiceMake) voiceMake.addEventListener('click', function () {
    applyText(voiceText ? voiceText.textContent : '', true);
  });

  /* ---- 감정 ---- */
  function syncEmotion() {
    $$('#emotionChips .chip').forEach(function (c) {
      var on = c.getAttribute('data-emotion') === emotion;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    renderEmotion();
  }
  $$('#emotionChips .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      var v = this.getAttribute('data-emotion');
      emotion = (emotion === v) ? '' : v;
      syncEmotion();
    });
  });

  /* ---- 언어 전환 ---- */
  if (window.AIDODO_I18N) window.AIDODO_I18N.onChange(function () {
    stampTime(); renderEmotion();
    if (voiceBtn) voiceBtnText.textContent = recording ? t(pair('듣는 중 · 멈추기', 'Listening · stop')) : t(pair('녹음 시작', 'Start recording'));
    if (voiceState && !recording) voiceState.textContent = t(pair('대기 중', 'Ready'));
  });

  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(window.__quickToast);
    window.__quickToast = setTimeout(function () { el.classList.remove('on'); }, 3000);
  }

  stampTime();
  setMode('write');
})();
