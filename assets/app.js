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

  /* ─────────── classification (KO · EN · VI · JA · ZH) ─────────── */
  var GROUPS = [
    { id: 'pet', re: /고양이|강아지|반려|병원비|사료|접종|노르웨이|호두|산책|동물|cat|dog|vet|pet|kitten|puppy|mèo|chó|thú nuôi|thú cưng|viện phí|猫|犬|ペット|ノルウェージャン|ホドゥ|病院代|餌|散歩|宠物|狗粮|核桃|医药费/i,
      strong: /고양이|강아지|반려묘|반려견|노르웨이|호두|cat|dog|kitten|puppy|vet|mèo|猫|犬|ペット|ホドゥ|宠物|核桃/i },
    { id: 'health', re: /복용|복약|영양제|병원|아팠|아프|통증|수면|잠|컨디션|식사|아침|점심|저녁|밥|커피|혈압|당뇨|유산균|오메가|건강기능식|건기식|검사|처방|엉덩이|관절|몸이|신장|약을|약이|약 먹|약 챙|medic|pill|sleep|clinic|doctor|supplement|vitamin|hospital|pain|thuốc|giấc ngủ|bệnh viện|đau|sức khỏe|khám|xét nghiệm|薬|病院|睡眠|痛|体調|食事|朝食|検査|健康|医院|睡眠|疼|药|吃药|身体|检查|保健/i },
    { id: 'work', re: /알바|아르바이트|손님|매출|팀|프로젝트|회의|인턴|고객|클레임|상사|동료|결정|판단|면접|회사|업무|work|shift|customer|client|guest|team|project|meeting|boss|interview|job|làm thêm|ca làm|khách|dự án|họp|đồng nghiệp|công ty|phỏng vấn|アルバイト|バイト|シフト|お客|プロジェクト|会議|同僚|会社|面接|仕事|打工|顾客|客户|客人|团体|项目|会议|同事|公司|面试|工作/i },
    { id: 'family', re: /엄마|어머니|아버지|아빠|아내|남편|아이|아들|딸|가족|시골|안부|부모|family|mom|dad|mother|father|wife|husband|son|daughter|parents|mẹ|bố|vợ|chồng|con|gia đình|quê|母|父|家族|妻|夫|息子|娘|実家|妈妈|爸爸|母亲|父亲|妻子|丈夫|孩子|家人|老家/i },
    { id: 'money', re: /돈|결제|카드|환불|구독|월급|비용|가격|세금|수입|지출|money|pay|refund|subscription|salary|cost|price|tax|invoice|tiền|thanh toán|hoàn|đăng ký|lương|giá|thuế|お金|支払|返金|給料|費用|価格|税金|钱|支付|退款|订阅|工资|费用|价格|税/i },
    { id: 'travel', re: /여행|호텔|비행기|숙소|공항|출국|입국|체크인|일정|숙박|travel|hotel|flight|airport|trip|du lịch|khách sạn|máy bay|sân bay|đặt phòng|chuyến đi|旅行|ホテル|飛行機|空港|宿泊|チェックイン|旅游|酒店|飞机|机场|行程|入住/i },
    { id: 'thought', re: /생각|고민|느꼈|후회|다짐|마음|기분|외로|감사|불안|기대|think|thought|feel|regret|worry|hope|idea|nghĩ|lo lắng|buồn|vui|hy vọng|cảm thấy|考え|思う|思っ|考|悩|後悔|気持|不安|楽しみ|想法|觉得|后悔|心情|担心|希望/i,
      strong: /생각|고민|느꼈|후회|다짐|think|thought|felt|regret|nghĩ|考え|思っ|想法|觉得/i }
  ];

  var TAGS = [
    { id: 'meds', re: /복용|복약|약을|약 먹|약이|영양제|처방(?!식)|medic|pill|prescription|supplement|thuốc|薬|服薬|サプリ|药|吃药/i },
    { id: 'clinic', re: /병원|검사|진료|clinic|doctor|hospital|test|bệnh viện|khám|xét nghiệm|病院|診察|検査|医院|检查|看病/i },
    { id: 'sleep', re: /수면|잠|sleep|giấc ngủ|睡眠|睡觉/i },
    { id: 'morning', re: /아침|morning|sáng|朝|今早|早上|早晨|上午/i },
    { id: 'cat', re: /고양이|반려묘|노르웨이|호두|cat|kitten|mèo|ホドゥ|猫|核桃/i },
    { id: 'dog', re: /강아지|반려견|dog|puppy|chó|犬|狗/i },
    { id: 'cost', re: /병원비|비용|가격|cost|price|bill|chi phí|viện phí|giá|費用|価格|病院代|费用|价格/i },
    { id: 'parttime', re: /알바|아르바이트|part.?time|shift|làm thêm|ca làm|バイト|アルバイト|打工/i },
    { id: 'customer', re: /손님|고객|클레임|customer|client|guest|khách|お客|顾客|客户/i },
    { id: 'team', re: /팀|프로젝트|회의|team|project|meeting|nhóm|dự án|họp|チーム|会議|团队|项目|会议/i },
    { id: 'decision', re: /결정|판단|골랐|택했|바꾸|미뤘|decid|chose|switch|postpon|quyết định|chọn|đổi|hoãn|決め|選ん|変え|延ば|决定|选择|换成|推迟/i },
    { id: 'family', re: /엄마|어머니|아버지|가족|시골|family|mother|father|mẹ|bố|gia đình|quê|家族|母|父|家人|妈妈|爸爸/i },
    { id: 'money', re: /돈|결제|환불|구독|월급|money|pay|refund|subscription|tiền|thanh toán|hoàn|lương|お金|支払|給料|钱|支付|退款|工资/i },
    { id: 'schedule', re: /호텔|여행|비행기|숙소|체크인|일정|hotel|flight|trip|airport|khách sạn|máy bay|đặt phòng|lịch|ホテル|飛行機|宿泊|旅行|予定|酒店|飞机|行程|入住/i },
    { id: 'thought', re: /생각|고민|느꼈|후회|다짐|think|thought|feel|regret|nghĩ|cảm thấy|考え|思っ|後悔|想法|觉得|后悔/i }
  ];

  var RE = {
    did: /했|하기로|결정|바꾸|바꾼|바꿨|골랐|고른|택했|택한|미뤘|미루|먼저|대신|시켰|샀|사기로|취소|확인했|물어봤|정리했|적었|보냈|말했|찾았|챙겼|줄였|늘렸|제안|설득|거절|수락|추가했|뺐|넣었|decided|chose|switch|postpon|asked|called|sent|made|told|checked|offered|refused|moved|đã|quyết định|chọn|đổi|hoãn|hỏi|gửi|kiểm tra|đặt|mua|bỏ|thêm|giảm|tăng|đề nghị|từ chối|nhận|lấy|した|決め|選ん|変え|延ばし|延期|確認した|問い合わせ|送っ|買っ|頼ん|見送|やめ|増や|減ら|断っ|受け|提案|了|决定|选了|换了|推迟|确认|问|发了|买了|取消|改成|加了|减了|提议|拒绝|接受/i,
    next: /해야|예정|내일|다음 주|다음주|나중|확인할|볼 것|물어볼|준비|할 것|갈 것|보자|체크|계획|하려고|해 볼|해볼|tomorrow|next week|plan|need to|will |going to|should|phải|cần|ngày mai|tuần sau|sẽ|định|kế hoạch|chuẩn bị|必要|予定|明日|来週|あとで|つもり|準備|しよう|べき|需要|明天|下周|准备|计划|应该|ないと|なければ/i,
    why: /왜냐|때문|라서|니까|더라|생각|느꼈|같아서|같다|것 같|듯|판단|걱정|불안|후회|아쉬|다행|좋겠|싫|기분|마음|because|since|so that|worried|felt|think|glad|sad|reason|vì|nên|cảm thấy|lo lắng|do đó|lý do|tiếc|sợ|から|ので|だから|と思っ|気が|心配|不安|後悔|うれし|よかっ|良かっ|安心|理由|感じ|因为|所以|觉得|担心|后悔|开心|高兴|理由|感觉/i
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
      var parts = line.match(/[^.!?。]+[.!?。！？]?/g) || [line];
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
      /* a reason reads as a reason; a plan reads as a plan; what is left is what I did */
      if (RE.why.test(s)) out.why.push(s);
      else if (RE.next.test(s)) out.next.push(s);
      else if (RE.did.test(s)) out.did.push(s);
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
    en: { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
    vi: { wd: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] },
    ja: { wd: ['日', '月', '火', '水', '木', '金', '土'] },
    zh: { wd: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] }
  };
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function periodKey(h) {
    if (h < 5) return 'night';
    if (h < 11) return 'morning';
    if (h < 17) return 'afternoon';
    if (h < 22) return 'evening';
    return 'night';
  }

  function dateLabel(L, d) {
    var c = CAL[L] || CAL.ko;
    var w = c.wd[d.getDay()];
    if (L === 'en') return w + ', ' + c.months[d.getMonth()] + ' ' + d.getDate();
    if (L === 'vi') return w + ', ' + d.getDate() + '/' + (d.getMonth() + 1);
    if (L === 'ja') return (d.getMonth() + 1) + '月' + d.getDate() + '日(' + w + ')';
    if (L === 'zh') return (d.getMonth() + 1) + '月' + d.getDate() + '日 (' + w + ')';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + w + ')';
  }

  function fmtWhen(ts, L) {
    L = L || lang();
    var d = new Date(ts);
    var date = dateLabel(L, d);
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
            '<button type="button" class="mdel">' + esc(t('delMemo')) + '</button>' +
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
      el.textContent = t('myNoteEmpty');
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
    ],
    vi: [
      'Sáng nay uống thuốc xong, hông trái đỡ đau hơn một chút. Tuần này đỡ hơn tuần trước nên cũng yên tâm. Mai tôi phải gọi bệnh viện để hỏi ngày xét nghiệm lần tới.',
      'Hodu đã mười tuổi, từ năm thứ hai thận đã yếu nên viện phí nhiều. Tháng này tôi hoãn xét nghiệm lại ba tuần. Đổi sang loại thức ăn nó thực sự ăn hóa ra lại tốt hơn loại đắt tiền.',
      'Ba giờ chiều chỉ còn hai phần cà phê hạt mà có đoàn sáu khách đặt trước. Tôi để riêng phần đã đặt và đề nghị khách đang chờ đổi sang cold brew kèm giảm hai nghìn won. Hôm đó doanh thu giảm nhưng đánh giá lại tốt.',
      'Dạo này tôi hay nghĩ chuyện kiếm tiền khó quá. Nhưng nếu ghi lại những ngày của mình thì có lẽ sau này ai đó dùng được. Mai tôi sẽ thử sắp xếp xem làm gì từ chuyện này.'
    ],
    ja: [
      '今朝、薬を飲んでから左のお尻の痛みが少しやわらいだ。先週より痛みが減ってよかった。明日は病院に電話して次の検査の日を確認しないと。',
      'ホドゥは10年目で、2年目から腎臓が悪くて病院代がかかる。今月の検査は3週間延ばした。高い処方食より、実際によく食べるものに変えたほうが結果的に良かった。',
      '午後3時に豆が2杯分しか残っていないのに、6人の団体予約が入っていた。予約分を先に取っておき、待っているお客さんにはコールドブリューと2,000ウォン引きを提案した。その日の売上は減ったが、レビューは良かった。',
      '最近、お金を稼ぐのがとても大変だと思うことが多い。それでも自分の日々を記録しておけば、後で誰かの役に立つ気がする。明日はこれをどう作るか整理してみよう。'
    ],
    zh: [
      '今早吃了药，左边胯部没那么疼了。比上周轻一些，挺好的。明天要给医院打电话确认下次检查的日期。',
      '核桃已经十岁了，从第二年起肾就不好，医药费花了不少。这个月的检查我推迟了三周。换成它真的肯吃的粮，结果比贵的处方粮更好。',
      '下午三点豆子只剩两杯的量，却有六个人的团体预订。我先把预订的部分留出来，给等位的客人换成冷萃并减两千韩元。那天营业额少了，但评价很好。',
      '最近常觉得赚钱太难了。不过把自己每天的事记下来，也许以后对谁有用。明天该整理一下，从这个想法能做点什么。'
    ]
  };

  function fillExample(i) {
    memoEl.value = (EX[lang()] || EX.ko)[i] || '';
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
      recorder.lang = ({ ko: 'ko-KR', en: 'en-US', vi: 'vi-VN', ja: 'ja-JP', zh: 'zh-CN' }[lang()]) || 'ko-KR';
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
