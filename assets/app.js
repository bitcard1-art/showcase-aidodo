/* SHOWCASE · AIDODO — memo first
   One input at the front. Showcase does the rest. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var STORE = 'showcase.memos.v1';
  var MAX = 60;

  var memoEl = $('#memoText');
  var form = $('#memoForm');
  var resultEl = $('#result');
  var listEl = $('#memoList');
  var emptyEl = $('#mineEmpty');
  var countEl = $('#mineCount');
  var clearBtn = $('#mineClear');
  var voiceBtn = $('#voiceBtn');
  var photoBtn = $('#photoBtn');
  var photoInput = $('#photoInput');
  var photoChip = $('#photoChip');
  var photoThumb = $('#photoThumb');
  var photoName = $('#photoName');
  var photoClear = $('#photoClear');
  var toastEl = $('#toast');

  var memos = [];
  var lastRecord = null;
  var photoData = null;
  var photoUrl = null;
  var recorder = null;
  var toastTimer = null;

  function lang() { return (window.I18N && I18N.lang) || 'ko'; }
  function t(k, v) { return window.I18N ? I18N.t(k, v) : k; }

  /* ─────────── storage ─────────── */
  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (m) { return m && typeof m.text === 'string'; });
    } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(memos.slice(0, MAX))); } catch (e) {}
  }

  /* ─────────── classification ─────────── */
  var GROUPS = [
    { id: 'pet', re: /고양이|강아지|반려|병원비|사료|접종|노르웨이|호두|산책|동물|cat|dog|vet|pet|kitten|puppy/i,
      strong: /고양이|강아지|반려묘|반려견|노르웨이|호두|cat|dog|kitten|puppy|vet/i },
    { id: 'health', re: /복용|복약|영양제|병원|아팠|아프|통증|수면|잠|컨디션|식사|아침|점심|저녁|밥|커피|혈압|당뇨|유산균|오메가|건강기능식|건기식|검사|처방|엉덩이|관절|몸이|신장|약을|약이|약 먹|약 챙|medic|pill|sleep|clinic|doctor|supplement|vitamin|hospital|pain/i },
    { id: 'work', re: /알바|아르바이트|손님|매출|팀|프로젝트|회의|인턴|고객|클레임|상사|동료|결정|판단|면접|회사|업무|work|shift|customer|team|project|meeting|client|boss|interview|job/i },
    { id: 'family', re: /엄마|어머니|아버지|아빠|아내|남편|아이|아들|딸|가족|시골|안부|부모|family|mom|dad|mother|father|wife|husband|son|daughter|parents/i },
    { id: 'money', re: /돈|결제|카드|환불|구독|월급|비용|가격|세금|수입|지출|money|pay|refund|subscription|salary|cost|price|tax|invoice/i },
    { id: 'travel', re: /여행|호텔|비행기|숙소|공항|출국|입국|체크인|일정|숙박|travel|hotel|flight|airport|trip|booking/i },
    { id: 'thought', re: /생각|고민|느꼈|후회|다짐|마음|기분|외로|감사|불안|기대|think|thought|feel|regret|worry|hope|idea/i,
      strong: /생각|고민|느꼈|후회|다짐|think|thought|felt|regret/i }
  ];

  var TAGS = [
    { id: 'meds', re: /복용|복약|약을|약 먹|약이|영양제|처방(?!식)|medic|pill|prescription|supplement/i },
    { id: 'clinic', re: /병원|검사|진료|clinic|doctor|hospital|test/i },
    { id: 'sleep', re: /수면|잠|sleep/i },
    { id: 'morning', re: /아침|morning/i },
    { id: 'cat', re: /고양이|반려묘|노르웨이|호두|cat|kitten/i },
    { id: 'dog', re: /강아지|반려견|dog|puppy/i },
    { id: 'cost', re: /병원비|비용|가격|cost|price|bill/i },
    { id: 'parttime', re: /알바|아르바이트|part.?time|shift/i },
    { id: 'customer', re: /손님|고객|클레임|customer|client|guest/i },
    { id: 'team', re: /팀|프로젝트|회의|team|project|meeting/i },
    { id: 'decision', re: /결정|판단|골랐|택했|바꾸|미뤘|decid|chose|switch|postpon/i },
    { id: 'family', re: /엄마|어머니|아버지|가족|시골|family|mother|father/i },
    { id: 'money', re: /돈|결제|환불|구독|월급|money|pay|refund|subscription/i },
    { id: 'schedule', re: /호텔|여행|비행기|숙소|체크인|일정|hotel|flight|booking|trip|airport/i },
    { id: 'thought', re: /생각|고민|느꼈|후회|다짐|think|thought|feel|regret/i }
  ];

  var RE = {
    did: /했|하기로|결정|바꾸|바꾼|바꿨|골랐|고른|택했|택한|미뤘|미루|먼저|대신|시켰|샀|사기로|취소|확인했|물어봤|정리했|적었|보냈|말했|찾았|챙겼|줄였|늘렸|제안|설득|거절|수락|추가했|뺐|넣었|decided|chose|switch|postpon|asked|called|sent|made|told|checked|offered|refused|moved/i,
    next: /해야|예정|내일|다음 주|다음주|나중|확인할|볼 것|물어볼|준비|할 것|갈 것|보자|체크|계획|하려고|해 볼|해볼|tomorrow|next week|plan|need to|will |going to|should/i,
    why: /왜냐|때문|라서|니까|더라|생각|느꼈|같아서|같다|것 같|듯|판단|걱정|불안|후회|아쉬|다행|좋겠|싫|기분|마음|because|since|so that|worried|felt|think|glad|sad|reason/i
  };

  var DOORS = {
    health: ['d1'], pet: ['d2', 'later'], work: ['d3'], family: ['d2', 'later'],
    money: ['d1'], travel: ['later'], thought: ['later'], daily: ['later']
  };

  function sentences(text) {
    var out = [];
    text.replace(/\r/g, '').split(/\n+/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      var parts = line.match(/[^.!?。]+[.!?。]?/g) || [line];
      parts.forEach(function (p) {
        p = p.trim();
        if (p) out.push(p);
      });
    });
    return out;
  }

  function countMatches(re, text) {
    var m = text.match(new RegExp(re.source, re.flags.indexOf('g') > -1 ? re.flags : re.flags + 'g'));
    return m ? m.length : 0;
  }

  function classify(text, ts, L) {
    L = L || lang();
    var scores = GROUPS.map(function (g) {
      var n = countMatches(g.re, text);
      if (g.strong && g.strong.test(text)) n += 2;
      return { id: g.id, n: n };
    }).sort(function (a, b) { return b.n - a.n; });
    var top = scores[0].n > 0 ? scores[0].id : 'daily';
    var second = scores[1] && scores[1].n > 0 ? scores[1].id : null;

    var cats = t('cats');
    var catLabel = cats[top] || top;
    if (second && second !== top) catLabel += ' / ' + (cats[second] || second);

    var tagMap = t('tags');
    var tags = [];
    TAGS.forEach(function (tg) {
      if (tags.length >= 4) return;
      if (tg.re.test(text) && tags.indexOf(tg.id) === -1) tags.push(tg.id);
    });
    if (tags.length < 2 && tags.indexOf(top) === -1) tags.push(top);
    if (!tags.length) tags.push('daily');

    var sents = sentences(text);
    var out = { what: [], did: [], why: [], next: [] };
    sents.forEach(function (s, i) {
      if (i === 0) { out.what.push(s); return; }
      if (RE.did.test(s)) out.did.push(s);
      else if (RE.why.test(s)) out.why.push(s);
      else if (RE.next.test(s)) out.next.push(s);
      else out.what.push(s);
    });

    var fields = [];
    if (out.what.length) fields.push({ k: 'fieldWhat', v: out.what.join(' ') });
    if (out.did.length) fields.push({ k: 'fieldDid', v: out.did.join(' ') });
    if (out.why.length) fields.push({ k: 'fieldWhy', v: out.why.join(' ') });
    if (out.next.length) fields.push({ k: 'fieldNext', v: out.next.join(' ') });

    var when = fmtWhen(ts, L);
    return {
      cat: catLabel,
      top: top,
      tags: tags.map(function (id) { return tagMap[id] || '#' + id; }),
      period: when.periodLabel,
      date: when.date,
      ymd: when.ymd,
      fields: fields,
      doors: DOORS[top] || ['later']
    };
  }

  /* ─────────── dates ─────────── */
  var CAL = {
    ko: { wd: ['일', '월', '화', '수', '목', '금', '토'] },
    en: { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] }
  };
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function periodKey(h) {
    if (h < 5) return 'night';
    if (h < 11) return 'morning';
    if (h < 17) return 'afternoon';
    if (h < 22) return 'evening';
    return 'night';
  }

  function fmtWhen(ts, L) {
    L = L || lang();
    var d = new Date(ts);
    var c = CAL[L] || CAL.ko;
    var date = (L === 'en')
      ? c.wd[d.getDay()] + ', ' + c.months[d.getMonth()] + ' ' + d.getDate()
      : (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + c.wd[d.getDay()] + ')';
    var pk = periodKey(d.getHours());
    var periods = t('periods');
    return {
      date: date,
      periodKey: pk,
      periodLabel: (periods && periods[pk]) || pk,
      clock: pad(d.getHours()) + ':' + pad(d.getMinutes()),
      ymd: d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate())
    };
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ─────────── rendering ─────────── */
  function resultHTML(rec) {
    var c = classify(rec.text, rec.ts, lang());
    var when = fmtWhen(rec.ts, lang());
    var rows = c.fields.map(function (f) {
      return '<div class="rrow"><span class="rl">' + esc(t(f.k)) + '</span><p class="rv">' + esc(f.v) + '</p></div>';
    })
      .join('');
    var tags = c.tags.map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('');
    var doors = c.doors.map(function (d) {
      var target = (d === 'later') ? 'later' : 'money';
      var label = (t('doors') || {})[d] || d;
      return '<button type="button" data-go="' + target + '">' + esc(label) + '</button>';
    }).join('');

    return '' +
      '<div class="rcard">' +
        '<div class="rcard-head">' +
          '<span class="rcard-who"><span class="dot"></span>' + esc(t('resultWho')) + '</span>' +
          '<span class="rcard-time">' + esc(when.date) + ' · ' + esc(when.clock) + '</span>' +
        '</div>' +
        '<div class="rcard-body">' +
          '<div class="rmeta">' +
            '<span>' + esc(c.cat) + '</span>' +
            '<span class="is-gold">' + esc(c.period) + '</span>' +
            '<span>' + esc(t('timelineAxis')) + ' · ' + esc(c.ymd) + '</span>' +
          '</div>' +
          '<div class="rrows">' + rows + '</div>' +
          '<div class="rtags">' + tags + '</div>' +
        '</div>' +
        '<div class="rdoor"><b>' + esc(t('doorLabel')) + '</b> ' + doors + '</div>' +
        '<p class="rfoot"><em>DEMO</em>' + esc(t('resultNote')) + '</p>' +
      '</div>';
  }

  function showThinking() {
    resultEl.hidden = false;
    resultEl.innerHTML = '<div class="rcard"><div class="rthinking"><i></i><i></i><i></i><span>' + esc(t('thinking')) + '</span></div></div>';
  }

  function renderResult(rec) {
    if (!rec) { resultEl.hidden = true; resultEl.innerHTML = ''; return; }
    resultEl.hidden = false;
    resultEl.innerHTML = resultHTML(rec);
    bindGo(resultEl);
  }

  function bindGo(scope) {
    $$('[data-go]', scope).forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.go); });
    });
  }

  function renderList() {
    emptyEl.hidden = memos.length > 0;
    clearBtn.hidden = memos.length < 2;
    if (memos.length) {
      var oldest = memos[memos.length - 1].ts;
      countEl.textContent = t('mineCount', { n: memos.length, date: fmtWhen(oldest).ymd });
    } else {
      countEl.textContent = '';
    }

    listEl.innerHTML = memos.map(function (m) {
      var c = classify(m.text, m.ts, lang());
      var w = fmtWhen(m.ts, lang());
      var meta = [c.cat, c.period].concat(c.tags.slice(0, 2));
      return '' +
        '<li data-id="' + esc(m.id) + '">' +
          '<button type="button" class="mrow" aria-expanded="false">' +
            '<span class="mwhen">' + esc(w.ymd.slice(5)) + '<br>' + esc(w.clock) + '</span>' +
            '<span class="mbody">' +
              '<span class="mtext">' + esc(m.text) + '</span>' +
              '<span class="mmeta">' + meta.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span>' +
            '</span>' +
          '</button>' +
          '<div class="mexp" hidden>' +
            c.fields.map(function (f) {
              return '<div class="rrow"><span class="rl">' + esc(t(f.k)) + '</span><p class="rv">' + esc(f.v) + '</p></div>';
            }).join('') +
            '<div class="rtags">' + c.tags.map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') + '</div>' +
            '<button type="button" class="mdel">' + (lang() === 'en' ? 'Delete this memo' : '이 메모 지우기') + '</button>' +
          '</div>' +
        '</li>';
    }).join('');

    $$('.mrow', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.closest('li');
        var exp = $('.mexp', li);
        var open = exp.hidden;
        exp.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    $$('.mdel', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.closest('li');
        memos = memos.filter(function (m) { return String(m.id) !== String(li.dataset.id); });
        save();
        if (lastRecord && String(lastRecord.id) === String(li.dataset.id)) { lastRecord = null; renderResult(null); }
        renderList();
        renderMyNote();
        toast(t('deleted'));
      });
    });
  }

  function renderMyNote() {
    var el = $('#myNote');
    if (!el) return;
    if (!memos.length) {
      el.dataset.i18n = 'myNoteEmpty';
      el.textContent = lang() === 'en'
        ? 'An example person and record. As your memos pile up, your own timeline takes this place.'
        : '예시 인물과 기록입니다. 내 메모가 쌓이면 이 자리에 내 시간축이 놓입니다.';
    } else {
      var oldest = memos[memos.length - 1].ts;
      el.dataset.i18n = 'myNoteLive';
      el.textContent = t('myNote', { n: memos.length, date: fmtWhen(oldest).ymd });
    }
  }

  /* ─────────── toast ─────────── */
  function toast(msg) {
    if (!msg) { toastEl.classList.remove('is-on'); return; }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ─────────── views ─────────── */
  function setView(name) {
    if (['memo', 'money', 'later'].indexOf(name) === -1) name = 'memo';
    $$('.view').forEach(function (v) { v.classList.toggle('is-on', v.dataset.view === name); });
    $$('.tab').forEach(function (b) {
      var on = b.dataset.view === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (location.hash !== '#' + name) {
      try { history.replaceState(null, '', '#' + name); } catch (e) {}
    }
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
    if (name === 'later') renderMyNote();
  }

  /* ─────────── memo input ─────────── */
  function grow() {
    memoEl.style.height = 'auto';
    memoEl.style.height = Math.min(memoEl.scrollHeight, 460) + 'px';
  }

  var EX = {
    ko: [
      '오늘 아침에 약 먹고 나서 왼쪽 엉덩이가 좀 덜 아팠다. 지난주보다 통증이 줄어서 다행이다. 내일은 병원에 전화해서 다음 검사 날짜를 확인해야겠다.',
      '호두가 10년 차인데 2년 차부터 신장이 안 좋아서 병원비가 많이 나온다. 이번 달 검사는 3주 뒤로 미뤘다. 비싼 처방식보다 잘 먹는 걸로 바꾼 게 결과적으로 나았다.',
      '오후 3시에 원두가 2잔 분량만 남았는데 단체 예약 6명이 있었다. 예약 몫을 먼저 떼어 두고 대기 손님에게 콜드브루 대신 2천 원 할인을 제안했다. 그날 매출은 줄었지만 후기가 좋았다.',
      '요즘 돈 버는 게 너무 힘들다는 생각을 자주 한다. 그래도 내 일상을 기록해 두면 나중에 누군가에게 쓸모가 있을 것 같다. 내일은 이걸 어떻게 만들지 정리해 봐야겠다.'
    ],
    en: [
      'Took my pills this morning and my left hip hurt a little less. Glad the pain is down from last week. I need to call the clinic tomorrow and check the date of the next test.',
      'Hodu is ten now and his kidneys have been bad since year two, so the vet bills add up. I postponed this month’s test by three weeks. Switching to the food he actually eats turned out better than the expensive prescription.',
      'At 3pm we had two shots of beans left and a group booking of six. I set the booking portion aside and offered waiting guests a cold brew and 2,000 won off instead. Sales dropped that day but the reviews were good.',
      'I keep thinking that making money has become too hard. Still, if I write down my days, it might be useful to someone later. Tomorrow I should sort out what to build from this.'
    ]
  };

  function fillExample(i) {
    memoEl.value = EX[lang() === 'en' ? 'en' : 'ko'][i] || '';
    grow();
    memoEl.focus();
    memoEl.setSelectionRange(memoEl.value.length, memoEl.value.length);
  }

  /* voice */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function toggleVoice() {
    if (!SR) {
      fillExample(0);
      toast(t('voiceUnsupported'));
      return;
    }
    if (recorder) { try { recorder.stop(); } catch (e) {} return; }
    try {
      recorder = new SR();
      recorder.lang = lang() === 'en' ? 'en-US' : 'ko-KR';
      recorder.interimResults = true;
      recorder.continuous = false;
      var base = memoEl.value.trim();
      recorder.onresult = function (ev) {
        var txt = '';
        for (var i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        memoEl.value = (base ? base + ' ' : '') + txt;
        grow();
      };
      recorder.onerror = function () { stopVoice(); toast(t('voiceNoSpeech')); };
      recorder.onend = function () { stopVoice(); };
      recorder.start();
      voiceBtn.classList.add('is-rec');
      toast(t('voiceListening'));
    } catch (e) {
      stopVoice();
      fillExample(0);
      toast(t('voiceUnsupported'));
    }
  }
  function stopVoice() {
    recorder = null;
    voiceBtn.classList.remove('is-rec');
  }

  /* photo */
  function pickPhoto() { photoInput.click(); }
  function clearPhoto() {
    photoData = null;
    if (photoUrl) { URL.revokeObjectURL(photoUrl); photoUrl = null; }
    photoThumb.removeAttribute('src');
    photoChip.hidden = true;
    photoInput.value = '';
  }

  /* submit */
  var busy = false;
  function submitMemo() {
    var text = memoEl.value.trim();
    if (!text) { toast(t('emptyWarn')); memoEl.focus(); return; }
    if (busy) return;
    busy = true;

    var rec = {
      id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6),
      ts: Date.now(),
      text: text,
      photo: photoData ? 1 : 0
    };

    showThinking();
    scrollToResult();

    setTimeout(function () {
      memos.unshift(rec);
      memos = memos.slice(0, MAX);
      save();
      lastRecord = rec;
      renderResult(rec);
      renderList();
      renderMyNote();
      memoEl.value = '';
      grow();
      clearPhoto();
      scrollToResult();
      toast(t('saved'));
      busy = false;
    }, 680);
  }

  function scrollToResult() {
    window.requestAnimationFrame(function () {
      var top = resultEl.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top: top > 0 ? top : 0, behavior: 'smooth' });
    });
  }

  /* ─────────── wiring ─────────── */
  function init() {
    memos = load();
    renderList();
    renderMyNote();

    var start = (location.hash || '').replace('#', '');
    setView(['memo', 'money', 'later'].indexOf(start) > -1 ? start : 'memo');

    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.view); });
    });
    var brand = $('.brand');
    if (brand) {
      brand.addEventListener('click', function (e) {
        e.preventDefault();
        setView('memo');
      });
    }
    window.addEventListener('hashchange', function () {
      var h = (location.hash || '').replace('#', '');
      setView(['memo', 'money', 'later'].indexOf(h) > -1 ? h : 'memo');
    });

    memoEl.addEventListener('input', grow);
    memoEl.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); submitMemo(); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); submitMemo(); });

    $$('.ex').forEach(function (b) {
      b.addEventListener('click', function () { fillExample(Number(b.dataset.ex)); });
    });

    voiceBtn.addEventListener('click', toggleVoice);
    photoBtn.addEventListener('click', pickPhoto);
    photoInput.addEventListener('change', function () {
      var f = photoInput.files && photoInput.files[0];
      if (!f) return;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      photoUrl = URL.createObjectURL(f);
      photoThumb.src = photoUrl;
      photoThumb.alt = f.name;
      photoData = f.name;
      photoName.textContent = t('photoDemo');
      photoChip.hidden = false;
    });
    photoClear.addEventListener('click', clearPhoto);

    clearBtn.addEventListener('click', function () {
      if (!memos.length) return;
      if (!window.confirm(t('clearConfirm'))) return;
      memos = [];
      lastRecord = null;
      save();
      renderResult(null);
      renderList();
      renderMyNote();
      toast(t('cleared'));
    });

    document.addEventListener('showcase:lang', function () {
      renderList();
      renderMyNote();
      if (lastRecord) renderResult(lastRecord);
      if (photoData) photoName.textContent = t('photoDemo');
    });

    grow();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js').catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
