/* SHOWCASE · AIDODO — memo first
   One input at the front. Showcase does the rest:
   photo + voice → situation note + day diary → monthly calendar → asset.
   Everything stays in this browser (localStorage). */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var STORE = 'showcase.memos.v1';
  var PROFILE_KEY = 'showcase.profile.v1';
  var WEAR_KEY = 'showcase.wear.v1';
  var JOIN_KEY = 'showcase.join.v1';
  var WALLET_KEY = 'showcase.wallet.v1';
  var MAX = 60;
  var VIEWS = ['memo', 'future', 'digest', 'benefits', 'cases', 'calendar', 'profile', 'wallet', 'wearable', 'money', 'later'];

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
  var drawerEl = $('#drawer');
  var menuBtn = $('#menuBtn');
  var scrimEl = $('#scrim');
  var drawerClose = $('#drawerClose');
  var dmEl = $('#dayModal');
  var dmSheet = $('#dmSheet');
  var dmReturnFocus = null;

  var memos = [];
  var ppr = [];
  var profile = [];
  var wearState = {};
  var joinState = {};
  var wallet = { balance: 0, log: [] };
  var lastRecord = null;
  var photoData = null;
  var photoUrl = null;
  var draftFile = null;
  var editingId = null;
  var editingMemoId = null;
  var recorder = null;
  var toastTimer = null;
  var drawerOpen = false;
  /* 내 메모 목록 — 전체 / ⭐ 중요만, 그리고 펼쳐 둔 목록 항목 */
  var listFilter = 'all';
  /* 내 메모 검색어 (2026-12-23) */
  var listQuery = '';
  var openRows = {};
  /* 펼쳐 둔 판단 6단계 접이식 — 다시 그려져도 같은 기록이면 펼친 채로 둔다 */
  var foldRec = '';

  function lang() { return (window.I18N && I18N.lang) || 'ko'; }
  function t(k, v) { return window.I18N ? I18N.t(k, v) : k; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function uid() { return String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6); }

  /* ─────────── storage ─────────── */
  function jget(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }
  function jset(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  function loadMemos() {
    var arr = jget(STORE, []);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (m) { return m && typeof m.text === 'string' && m.ts; });
  }
  function saveMemos() {
    if (jset(STORE, memos.slice(0, MAX))) return true;
    /* storage full: keep the newest photos, let the older ones go */
    var withPhoto = memos.filter(function (m) { return typeof m.photo === 'string' && m.photo; });
    if (withPhoto.length > 6) {
      var keep = {};
      withPhoto.slice(0, 6).forEach(function (m) { keep[m.id] = 1; });
      memos = memos.map(function (m) {
        if (typeof m.photo === 'string' && m.photo && !keep[m.id]) {
          var c = {}; for (var k in m) c[k] = m[k];
          c.photo = null; c.photoDropped = 1;
          return c;
        }
        return m;
      });
      if (jset(STORE, memos.slice(0, MAX))) { toast(t('photoDropped')); return true; }
    }
    toast(t('saveFull'));
    return false;
  }

  function loadProfile() {
    var arr = jget(PROFILE_KEY, []);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (p) { return p && typeof p.kind === 'string'; });
  }

  /* ═══════════ 로그인 · 서버 동기화 ═══════════
     API  https://api.aidodo.kr  (검증·로컬에서는 window.AIDODO_SHOWCASE_API 로 바꿔 끼운다)
       GET    /v1/account/session?probe=1   로그인 확인(쿠키 aidodo_sid)
       GET    /v1/showcase/sync?since=      서버의 일기·기초정보
       POST   /v1/showcase/entries         기록 upsert(멱등, localId 기준)
       PATCH  /v1/showcase/entries/:id     기록 수정
       DELETE /v1/showcase/entries/:id     기록 삭제(soft)
       POST   /v1/showcase/profile         기초정보 upsert
       DELETE /v1/showcase/profile/:id     기초정보 삭제(soft)
       POST   /v1/showcase/files           사진 업로드(base64) → {file:{id}}
       GET    /v1/showcase/files/:id/url   사진 5분 서명 URL
       GET    /v1/wallet                   포인트 지갑 잔액·원장
       POST   /v1/wallet/migrate           이 기기의 포인트 1회 이관
     원칙
       · 로컬 캐시를 먼저 쓰고(오프라인 포함), 로그인 상태면 서버 반영을 이어서 시도한다.
       · 실패한 쓰기는 큐에 쌓아 다음 로그인·동기화 때 다시 보낸다(localId 멱등). */
  var API = String(window.AIDODO_SHOWCASE_API || window.AIDODO_API_BASE || 'https://api.aidodo.kr').replace(/\/+$/, '');
  var SYNC_KEY = 'showcase.sync.v1';
  var TOMB_KEY = 'showcase.tomb.v1';

  var syncState = { memberId: null, status: 'guest', busy: false, lastAt: 0, error: '', serverWallet: null, email: '' };
  /* 세션 확인이 끝났는지 — 확인 전(status 'guest' 초기값)에 쓴 기록을 큐에 담아 두기 위한 구분 */
  var sessionKnown = false;
  var syncStore = { cursor: {}, migrated: {}, queue: [], company: '' };
  var fileUrls = {};
  var syncing = false;

  function loadSyncStore() {
    var st = jget(SYNC_KEY, null);
    if (!st || typeof st !== 'object') st = {};
    syncStore = {
      cursor: st.cursor && typeof st.cursor === 'object' ? st.cursor : {},
      migrated: st.migrated && typeof st.migrated === 'object' ? st.migrated : {},
      queue: Array.isArray(st.queue) ? st.queue : [],
      company: typeof st.company === 'string' ? st.company : ''
    };
  }
  function saveSyncStore() {
    jset(SYNC_KEY, {
      cursor: syncStore.cursor,
      migrated: syncStore.migrated,
      queue: syncStore.queue.slice(-200),
      company: syncStore.company
    });
  }
  function tombs() { return jget(TOMB_KEY, {}) || {}; }
  function tomb(id) {
    if (!id) return;
    var t = tombs();
    t[String(id)] = Date.now();
    var keys = Object.keys(t);
    if (keys.length > 400) { keys.slice(0, keys.length - 400).forEach(function (k) { delete t[k]; }); }
    jset(TOMB_KEY, t);
  }
  function isTomb(id) { return Boolean(tombs()[String(id)]); }

  function apiCall(path, opts) {
    opts = opts || {};
    var init = {
      method: opts.method || 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    };
    if (opts.body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(opts.body);
    }
    return fetch(API + path, init).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        return { ok: res.ok, status: res.status, data: data };
      });
    }, function (err) {
      return { ok: false, status: 0, data: null, error: err };
    });
  }

  function isMember() { return syncState.status === 'member' && Boolean(syncState.memberId); }
  function photoOf(m) { return (m && (m.photo || (m.photoFileId && fileUrls[m.photoFileId]))) || ''; }
  function signPhoto(fileId) {
    if (!fileId) return Promise.resolve('');
    if (fileUrls[fileId]) return Promise.resolve(fileUrls[fileId]);
    return apiCall('/v1/showcase/files/' + encodeURIComponent(fileId) + '/url').then(function (r) {
      if (r.ok && r.data && r.data.url) { fileUrls[fileId] = r.data.url; return r.data.url; }
      return '';
    });
  }

  function dayOfTs(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function entryPayload(m) {
    return {
      localId: String(m.id),
      kind: m.kind === 'diary' ? 'diary' : 'memo',
      day: dayOfTs(m.ts),
      ts: new Date(m.ts).toISOString(),
      text: String(m.text || '').trim() || t('photoOnlyShort'),
      photoFileId: m.photoFileId || null,
      source: 'showcase',
      /* 핀은 켤 때도 풀 때도 실어야 다른 기기가 풀린 것도 따른다 */
      meta: (function () {
        var meta = Object.assign({ pinned: m.pinned ? 1 : 0 }, m.photoDropped ? { photoDropped: 1 } : {});
        /* 어느 AI 비서가 남긴 기록인지 — 피클이 쓴 메모는 마지막 기기에서도 'via: pickle' 로 남는다 */
        if (m.via) meta.via = String(m.via).slice(0, 24);
        /* ♻️ 사용자가 직접 고른 분류 — 서버가 이 값을 '확정'으로 보고 학습한다 */
        if (m.cat && CAT_IDS.indexOf(String(m.cat)) > -1) meta.category = String(m.cat);
        return meta;
      })()
    };
  }
  function profilePayload(p) {
    return {
      localId: String(p.id),
      kind: String(p.kind || 'other'),
      title: String(p.title || '').slice(0, 120) || t('profOtherTitle'),
      detail: p.detail ? String(p.detail).slice(0, 2000) : null,
      fileId: p.fileId || null
    };
  }

  /* 이 기기의 사진(dataURL)을 서버에 올리고 fileId 를 받는다. */
  function uploadPhoto(dataUrl) {
    if (!dataUrl || dataUrl.indexOf('data:') !== 0) return Promise.resolve(null);
    return apiCall('/v1/showcase/files', { method: 'POST', body: { data: dataUrl } }).then(function (r) {
      if (r.ok && r.data && r.data.file && r.data.file.id) return r.data.file.id;
      return null;
    });
  }

  /* 로그인 상태면 서버에 기록·기초정보를 upsert 한다. 실패하면 큐에 넣어 둔다. */
  function pushMemo(m) {
    if (!isMember()) return Promise.resolve(false);
    var prep = (m.photo && !m.photoFileId) ? uploadPhoto(m.photo) : Promise.resolve(m.photoFileId || null);
    return prep.then(function (fileId) {
      if (fileId) { m.photoFileId = fileId; m.updatedAt = Date.now(); saveMemos(); }
      return apiCall('/v1/showcase/entries', { method: 'POST', body: { entries: [entryPayload(m)] } });
    }).then(function (r) {
      if (r.ok) { m.updatedAt = Date.now(); saveMemos(); return true; }
      queueOp({ op: 'memo', id: String(m.id) });
      return false;
    }).catch(function () { queueOp({ op: 'memo', id: String(m.id) }); return false; });
  }
  function patchMemo(m) {
    if (!isMember()) return Promise.resolve(false);
    return apiCall('/v1/showcase/entries/' + encodeURIComponent(String(m.id)), {
      method: 'PATCH',
      body: {
        text: String(m.text || '').trim() || t('photoOnlyShort'),
        kind: m.kind === 'diary' ? 'diary' : 'memo',
        ts: new Date(m.ts).toISOString(),
        day: dayOfTs(m.ts),
        photoFileId: m.photoFileId || null,
        meta: (function () {
          var meta = Object.assign({ pinned: m.pinned ? 1 : 0 }, m.photoDropped ? { photoDropped: 1 } : {});
          if (m.cat && CAT_IDS.indexOf(String(m.cat)) > -1) meta.category = String(m.cat);
          return meta;
        })()
      }
    }).then(function (r) { if (!r.ok) queueOp({ op: 'memo', id: String(m.id) }); return r.ok; });
  }
  function deleteMemoServer(id) {
    if (!isMember()) return Promise.resolve(false);
    return apiCall('/v1/showcase/entries/' + encodeURIComponent(String(id)), { method: 'DELETE' })
      .then(function (r) { return r.ok || r.status === 404; });
  }
  function pushProfileItem(p) {
    if (!isMember()) return Promise.resolve(false);
    var prep = (p.file && p.file.dataUrl && !p.fileId) ? uploadPhoto(p.file.dataUrl) : Promise.resolve(p.fileId || null);
    return prep.then(function (fileId) {
      if (fileId) { p.fileId = fileId; }
      return apiCall('/v1/showcase/profile', { method: 'POST', body: { items: [profilePayload(p)] } });
    }).then(function (r) {
      if (r.ok) { p.updatedAt = Date.now(); return true; }
      queueOp({ op: 'profile', id: String(p.id) });
      return false;
    }).catch(function () { queueOp({ op: 'profile', id: String(p.id) }); return false; });
  }
  function deleteProfileServer(id) {
    if (!isMember()) return Promise.resolve(false);
    return apiCall('/v1/showcase/profile/' + encodeURIComponent(String(id)), { method: 'DELETE' })
      .then(function (r) { return r.ok || r.status === 404; });
  }

  /* hold=1 은 "세션 확인 전에 쓴 것" — 로그인으로 확인되면 바로 올라가고,
     진짜 미로그인 게스트로 확인되면 이 기기에만 남긴다(dropHeldOps). */
  function queueOp(op, hold) {
    if (!op || !op.id) return;
    var dup = syncStore.queue.some(function (q) { return q.op === op.op && q.id === op.id; });
    if (!dup) syncStore.queue.push({ op: op.op, id: op.id, at: Date.now(), hold: hold ? 1 : 0 });
    saveSyncStore();
  }
  function dropHeldOps() {
    var before = syncStore.queue.length;
    syncStore.queue = syncStore.queue.filter(function (q) { return !q.hold; });
    if (syncStore.queue.length !== before) saveSyncStore();
  }

  /* 큐에 쌓인 실패 쓰기를 다시 보낸다. */
  function flushQueue() {
    if (!isMember() || !syncStore.queue.length) return Promise.resolve();
    var pending = syncStore.queue.slice();
    var chain = Promise.resolve();
    pending.forEach(function (q) {
      chain = chain.then(function () {
        if (q.op === 'memo') {
          var m = memos.filter(function (x) { return String(x.id) === String(q.id); })[0];
          if (m) return pushMemo(m).then(function (ok) { if (ok) dropQueue(q); });
          return deleteMemoServer(q.id).then(function () { dropQueue(q); });
        }
        if (q.op === 'profile') {
          var p = profile.filter(function (x) { return String(x.id) === String(q.id); })[0];
          if (p) return pushProfileItem(p).then(function (ok) { if (ok) dropQueue(q); });
          return deleteProfileServer(q.id).then(function () { dropQueue(q); });
        }
        if (q.op === 'ppr') {
          var pr = ppr.filter(function (x) { return String(x.id) === String(q.id); })[0];
          if (pr) return pushPpr(pr).then(function (st) {
            if (st === 'server') {
              var at = pprIndex(q.id);
              if (at > -1) { ppr[at].state = 'server'; savePpr(); renderPprList(); }
              if (lastRecord && String(lastRecord.id) === String(pr.sourceId)) renderResult(lastRecord);
              dropQueue(q);
            }
          });
          return apiCall('/v1/showcase/entries/' + encodeURIComponent(q.id), { method: 'DELETE' }).then(function () { dropQueue(q); });
        }
        dropQueue(q);
        return null;
      });
    });
    return chain;
  }
  function dropQueue(q) {
    syncStore.queue = syncStore.queue.filter(function (x) { return !(x.op === q.op && x.id === q.id); });
    saveSyncStore();
  }

  /* 서버 → 로컬 합치기(서버가 더 최신인 행만 적용) */
  function applyPull(data) {
    var changed = false;
    var e = (data && data.entries) || {};
    (e.upserted || []).forEach(function (row) {
      if (!row || !row.localId) return;
      /* PPR 규칙은 메모·일기가 아니라 PPR 목록으로 들어간다(meta.ppr 로 구분). */
      if (row.meta && row.meta.ppr && row.meta.ppr.rule) {
        var pmeta = row.meta.ppr;
        var pAt = pprIndex(row.localId);
        var pAt2 = -1;
        for (var pi = 0; pi < ppr.length; pi++) { if (String(ppr[pi].sourceId) === String(pmeta.sourceId || '')) { pAt2 = pi; break; } }
        if (pAt < 0 && pAt2 < 0 && !isTomb(row.localId)) {
          ppr.push({
            id: row.localId, sourceId: String(pmeta.sourceId || ''), ts: Date.parse(pmeta.ts) || Date.parse(row.ts) || Date.now(),
            question: pmeta.question || '', answer: pmeta.answer || '', rule: pmeta.rule, trigger: pmeta.trigger || '',
            action: pmeta.action || '', competencies: pmeta.competencies || [], lang: pmeta.lang || 'ko',
            state: 'server', updatedAt: Date.parse(row.updatedAt || row.ts) || Date.now(), fromServer: 1
          });
          changed = true;
        } else if (pAt > -1) {
          var prow = ppr[pAt];
          prow.state = 'server';
          if (pmeta.answer) prow.answer = pmeta.answer;
          if (pmeta.rule) prow.rule = pmeta.rule;
        }
        return;
      }
      var ts = Date.parse(row.ts) || Date.now();
      var serverAt = Date.parse(row.updatedAt || row.ts) || ts;
      var cur = null;
      for (var i = 0; i < memos.length; i++) { if (String(memos[i].id) === String(row.localId)) { cur = memos[i]; break; } }
      if (!cur) {
        if (isTomb(row.localId)) return;
        memos.push({ id: row.localId, ts: ts, text: row.text || '', photo: null, photoFileId: row.photoFileId || null, kind: row.kind, pinned: row.meta && row.meta.pinned ? 1 : 0, via: row.meta && row.meta.via ? row.meta.via : '', cat: row.meta && row.meta.category ? String(row.meta.category) : '', updatedAt: serverAt, fromServer: 1 });
        changed = true;
      } else if (serverAt > (cur.updatedAt || cur.ts)) {
        cur.text = row.text || '';
        cur.ts = ts;
        cur.photoFileId = row.photoFileId || null;
        cur.kind = row.kind || 'memo';
        /* 다른 기기에서 핀을 켜고 껐으면 그 상태를 따른다 — 서버가 모르면 이 기기 값을 지킨다 */
        if (row.meta && Object.prototype.hasOwnProperty.call(row.meta, 'pinned')) cur.pinned = row.meta.pinned ? 1 : 0;
        if (row.meta && row.meta.via) cur.via = row.meta.via;
        /* 다른 기기에서 고친 분류도 따라간다 */
        if (row.meta && typeof row.meta.category === 'string') cur.cat = String(row.meta.category);
        cur.updatedAt = serverAt;
        changed = true;
      } else if (row.photoFileId && !cur.photoFileId) {
        cur.photoFileId = row.photoFileId;
        changed = true;
      }
      if (row.photoFileId) signPhoto(row.photoFileId).then(function () { if (changed) renderList(); });
    });
    (e.deleted || []).forEach(function (d) {
      if (!d || !d.localId) return;
      var before = memos.length;
      memos = memos.filter(function (m) { return String(m.id) !== String(d.localId); });
      if (memos.length !== before) changed = true;
      var pbefore = ppr.length;
      ppr = ppr.filter(function (p) { return String(p.id) !== String(d.localId); });
      if (ppr.length !== pbefore) changed = true;
      tomb(d.localId);
    });

    var pr = (data && data.profile) || {};
    (pr.upserted || []).forEach(function (row) {
      if (!row || !row.localId) return;
      var serverAt = Date.parse(row.updatedAt || row.createdAt) || Date.now();
      var cur = null;
      for (var i = 0; i < profile.length; i++) { if (String(profile[i].id) === String(row.localId)) { cur = profile[i]; break; } }
      if (!cur) {
        if (isTomb(row.localId)) return;
        profile.push({ id: row.localId, kind: row.kind || 'other', title: row.title || '', detail: row.detail || '', file: null, fileId: row.fileId || null, ts: serverAt, updatedAt: serverAt, fromServer: 1 });
        changed = true;
      } else if (serverAt > (cur.updatedAt || cur.ts)) {
        cur.kind = row.kind || cur.kind;
        cur.title = row.title || cur.title;
        cur.detail = row.detail || '';
        cur.fileId = row.fileId || cur.fileId || null;
        cur.updatedAt = serverAt;
        changed = true;
      }
    });
    (pr.deleted || []).forEach(function (d) {
      if (!d || !d.localId) return;
      var before = profile.length;
      profile = profile.filter(function (p) { return String(p.id) !== String(d.localId); });
      if (profile.length !== before) changed = true;
      tomb(d.localId);
    });

    if (changed) {
      memos.sort(function (a, b) { return b.ts - a.ts; });
      saveMemos();
      jset(PPR_KEY, ppr.slice(0, 200));
      jset(PROFILE_KEY, profile);
      renderList();
      renderMyNote();
      renderProfile();
      renderPprList();
      if (lastRecord) renderResult(lastRecord);
      /* 다른 기기에서 온 기록·규칙이 이 화면의 상태줄·달력·리포트에도 바로 보이게 한다. */
      refreshSyncBar();
      if (calVisible()) renderCal();
    }
    return changed;
  }

  function pull(loopCount) {
    if (!isMember()) return Promise.resolve(0);
    var since = syncStore.cursor[syncState.memberId] || '';
    var url = '/v1/showcase/sync' + (since ? ('?since=' + encodeURIComponent(since)) : '');
    return apiCall(url).then(function (r) {
      if (!r.ok || !r.data) return 0;
      applyPull(r.data);
      var next = r.data.nextSince || r.data.serverTime || since;
      if (next) { syncStore.cursor[syncState.memberId] = next; saveSyncStore(); }
      var n = ((r.data.entries && r.data.entries.upserted) || []).length + ((r.data.profile && r.data.profile.upserted) || []).length;
      if (r.data.hasMore && (loopCount || 0) < 6) return pull((loopCount || 0) + 1).then(function (m) { return n + m; });
      return n;
    });
  }

  /* 최초 로그인 — 이 기기의 기록·포인트를 내 계정에 저장할지 물어본다. */
  function migrateOnce() {
    if (!isMember()) return Promise.resolve();
    var mid = syncState.memberId;
    if (syncStore.migrated[mid]) return Promise.resolve();
    var hasData = memos.length > 0 || profile.length > 0 || (wallet.log && wallet.log.length > 0);
    if (!hasData) { syncStore.migrated[mid] = new Date().toISOString(); saveSyncStore(); return Promise.resolve(); }
    var pts = Math.max(0, Number(wallet.balance) || 0);
    if (!window.confirm(t('migrateAsk', { n: memos.length + profile.length, p: fmtNum(pts) }))) {
      syncStore.migrated[mid] = new Date().toISOString();
      saveSyncStore();
      toast(t('migrateLater'));
      return Promise.resolve();
    }
    syncBar(t('migrateBusy'), 'sync');
    var chain = Promise.resolve();
    /* 1) 사진 먼저 업로드하고 fileId 를 붙인다. */
    memos.forEach(function (m) {
      chain = chain.then(function () {
        if (!m.photo || m.photoFileId) return null;
        return uploadPhoto(m.photo).then(function (id) { if (id) { m.photoFileId = id; m.updatedAt = Date.now(); } saveMemos(); });
      });
    });
    profile.forEach(function (p) {
      chain = chain.then(function () {
        if (!p.file || !p.file.dataUrl || p.fileId) return null;
        return uploadPhoto(p.file.dataUrl).then(function (id) { if (id) p.fileId = id; });
      });
    });
    /* 2) 기록 100건씩 업로드 */
    chain = chain.then(function () {
      var list = memos.slice(0, MAX).map(entryPayload);
      var batches = [];
      for (var i = 0; i < list.length; i += 100) batches.push(list.slice(i, i + 100));
      var c = Promise.resolve();
      batches.forEach(function (b) { c = c.then(function () { return apiCall('/v1/showcase/entries', { method: 'POST', body: { entries: b } }); }); });
      return c;
    });
    /* 2-1) 이 기기에서 확정한 PPR 규칙도 함께 올린다(meta.ppr 로 구분). */
    chain = chain.then(function () {
      if (!ppr.length) return null;
      return apiCall('/v1/showcase/entries', { method: 'POST', body: { entries: ppr.slice(0, 100).map(pprPayload) } }).then(function (r) {
        if (r.ok) { ppr.forEach(function (p) { p.state = 'server'; }); savePpr(); }
      });
    });
    /* 3) 기초정보 */
    chain = chain.then(function () {
      if (!profile.length) return null;
      return apiCall('/v1/showcase/profile', { method: 'POST', body: { items: profile.slice(0, 100).map(profilePayload) } });
    });
    /* 4) 포인트 지갑 1회 이관 */
    chain = chain.then(function () {
      if (!wallet.log || !wallet.log.length) return null;
      var entries = wallet.log.slice(0, 200).map(function (e) {
        return {
          localId: String(e.id),
          delta: Number(e.amount) || 0,
          reason: String(e.label || '').slice(0, 200) || '쇼케이스 지갑 이관',
          site: 'showcase',
          createdAt: new Date(e.ts || Date.now()).toISOString()
        };
      }).filter(function (e) { return e.delta !== 0; });
      if (!entries.length) return null;
      return apiCall('/v1/wallet/migrate', { method: 'POST', body: { entries: entries } });
    });
    return chain.then(function () {
      syncStore.migrated[mid] = new Date().toISOString();
      saveSyncStore();
      jset(PROFILE_KEY, profile);
      return refreshWallet().then(function () { return pull(0); });
    }).then(function () {
      toast(t('migrateDone'));
    }).catch(function () {
      syncBar(t('syncErr'), 'err');
    });
  }

  function refreshWallet() {
    if (!isMember()) return Promise.resolve(null);
    return apiCall('/v1/wallet').then(function (r) {
      if (r.ok && r.data && r.data.wallet) {
        syncState.serverWallet = r.data;
        renderWallet();
        return r.data;
      }
      return null;
    });
  }

  function syncBar(text, kind) {
    var line = $('#syncLine');
    var tx = $('#syncTx');
    var btn = $('#syncNow');
    if (!line || !tx) return;
    var cls = 'sync-line' + (kind === 'on' ? ' is-on' : kind === 'sync' ? ' is-on is-sync' : kind === 'err' ? ' is-err' : '');
    if (!text) {
      if (kind === 'on') {
        tx.textContent = t('syncMember', { n: memos.length });
        cls = 'sync-line is-on';
      } else if (kind === 'err') {
        tx.textContent = t('syncErr');
        cls = 'sync-line is-err';
      } else {
        tx.textContent = t('syncGuest');
        cls = 'sync-line';
      }
    } else {
      tx.textContent = text;
    }
    line.className = cls;
    if (btn) btn.hidden = !isMember();
  }

  /* 로그인 상태를 한눈에 — 상태 칩과 드로어 안내를 지금 상태에 맞춰 쓴다. */
  function setSyncStateUI() {
    var chip = $('#syncChip');
    if (chip) {
      chip.textContent = t(isMember() ? 'stateMember' : 'stateGuest');
      chip.setAttribute('data-state', isMember() ? 'member' : 'guest');
    }
    var dn = $('#drawerNote');
    if (dn) dn.textContent = t(isMember() ? 'drawerNoteMember' : 'drawerNote');
  }

  function refreshSyncBar() {
    var tx = $('#memoNoteTx');
    if (tx) tx.textContent = isMember() ? t('memoNoteMember') : t('memoNote');
    setSyncStateUI();
    updateValueTips();
    if (!isMember()) { syncBar('', 'guest'); return; }
    if (syncState.error) { syncBar('', 'err'); return; }
    syncBar('', 'on');
  }

  /* 로그인 확인 + 첫 동기화 */
  function startSync(force) {
    /* 잠금이 오래 걸린 채 남아 있으면(끊긴 요청) 풀고 다시 시작한다. */
    if (syncing && Date.now() - syncStartedAt < SYNC_LOCK_MS) return Promise.resolve();
    syncing = true;
    syncStartedAt = Date.now();
    syncState.lastProbe = syncStartedAt;
    return apiCall('/v1/account/session?probe=1').then(function (r) {
      var s = (r.ok && r.data && r.data.authenticated) ? r.data : null;
      if (!s) {
        syncState.status = 'guest';
        syncState.memberId = null;
        syncState.userName = '';
        syncState.email = '';
        syncState.serverWallet = null;
        sessionKnown = true;
        /* 세션 확인 전에 쓴 기록은 진짜 미로그인일 때 이 기기에만 남긴다. */
        dropHeldOps();
        syncing = false;
        refreshSyncBar();
        renderWallet();
        renderAssistant();
        return null;
      }
      syncState.status = 'member';
      syncState.memberId = s.user && s.user.id ? s.user.id : 'member';
      syncState.email = (s.user && s.user.email) || '';
      syncState.error = '';
      sessionKnown = true;
      /* 로그인 확인 즉시 연결 키를 조용히 준비 — 사용자는 '발급' 버튼을 누를 일이 없다 (2026-12-17). */
      scAutoIssue();
      syncBar(t('syncing'), 'sync');
      return flushQueue()
        .then(function () { return pull(0); })
        .then(function () { return migrateOnce(); })
        .then(function () { return refreshWallet(); })
        .then(function () {
          syncState.lastAt = Date.now();
          syncing = false;
          refreshSyncBar();
          renderMyNote();
          renderProfile();
          renderWallet();
          applyProLinks();
          renderAssistant();
        });
    }).catch(function () {
      syncing = false;
      syncState.status = 'guest';
      syncState.userName = '';
      syncState.email = '';
      refreshSyncBar();
      renderAssistant();
    });
  }

  /* ─────────── 가벼운 동기화 — 화면 복귀 · 15초 주기 · 같은 브라우저 탭 간 ───────────
     · 화면이 보이는 동안 15초마다 서버를 한 번 읽어, 폰 앱↔웹에서 쓴 글이 최대 15초 안에 뜨게 한다.
     · 탭·앱으로 돌아오면(visibilitychange·focus) 3초 쿨다운으로 바로 한 번 맞춘다.
     · 같은 브라우저의 다른 탭이 저장하면 storage 이벤트로 즉시 다시 읽는다.
     · 이 가벼운 동기화는 startSync 의 syncing 잠금에 막히지 않는다(읽기 + 멱등 쓰기만 한다). */
  var SYNC_LOCK_MS = 20000;
  var LIGHT_GAP = 3000;
  var PULL_MS = 15000;
  var lastLightAt = 0;
  var lightBusy = false;
  var pullTimer = null;
  var syncStartedAt = 0;
  var resultRecId = '';

  function calVisible() {
    var v = document.getElementById('view-calendar');
    return !!v && v.classList.contains('is-on');
  }

  function lightSync(gap) {
    if (!isMember()) return Promise.resolve(0);
    var now = Date.now();
    if (syncing && now - syncStartedAt < SYNC_LOCK_MS) return Promise.resolve(0);
    if (gap && lastLightAt && now - lastLightAt < gap) return Promise.resolve(0);
    if (lightBusy) return Promise.resolve(0);
    lightBusy = true;
    lastLightAt = now;
    return flushQueue()
      .then(function () { return pull(0); })
      .catch(function () { return 0; })
      .then(function (n) { lightBusy = false; return n; });
  }

  function startPullLoop() {
    if (pullTimer) return;
    pullTimer = setInterval(function () {
      if (document.hidden) return;
      if (!isMember()) return;
      lightSync(PULL_MS - LIGHT_GAP);
    }, PULL_MS);
  }

  /* 화면·탭으로 돌아왔을 때 — 로그인 상태면 바로, 아직 확인 전이면 세션을 다시 본다. */
  function onVisibleAgain() {
    if (document.hidden) return;
    if (isMember()) { lightSync(LIGHT_GAP); return; }
    if (syncing) return;
    if (Date.now() - (syncState.lastProbe || 0) < 8000) return;
    startSync(false);
  }

  /* 같은 브라우저의 다른 탭이 저장하면 이 탭도 그 자리에서 다시 읽는다. */
  function onStoreChange(ev) {
    if (!ev || !ev.key) return;
    var k = ev.key;
    if (k === STORE) {
      memos = loadMemos();
      if (lastRecord) {
        var again = null;
        for (var i = 0; i < memos.length; i++) { if (String(memos[i].id) === String(lastRecord.id)) { again = memos[i]; break; } }
        lastRecord = again;
        renderResult(again);
      }
      renderList();
      renderMyNote();
      renderPromo();
      refreshSyncBar();
      if (calVisible()) renderCal();
    } else if (k === PROFILE_KEY) {
      profile = loadProfile();
      renderProfile();
      updateValueTips();
      if (calVisible()) renderCal();
    } else if (k === PPR_KEY) {
      ppr = loadPpr();
      renderPprList();
      renderReport();
      if (lastRecord) renderResult(lastRecord);
    } else if (k === WALLET_KEY) {
      wallet = loadWallet();
      renderWallet();
    }
  }

  /* 로그인 상태에서 기초정보가 없으면 — 오늘 일기 화면 팁과 기초정보 탭 상단 안내를 보인다. */
  function updateValueTips() {
    var tip = $('#valueTip');
    if (tip) tip.hidden = !(isMember() && profile.length === 0);
    var pv = $('#profValue');
    if (pv) pv.hidden = !isMember();
    var pr = $('#profReward');
    if (pr) pr.hidden = !isMember();
    var ready = $('#matchReady');
    if (ready) {
      var n = profile.length;
      var level = n >= 6 ? t('matchHigh') : n >= 3 ? t('matchMid') : t('matchLow');
      ready.textContent = t('matchReady', { n: n, level: level });
      ready.hidden = !isMember();
    }
    renderReq();
  }

  /* 내보내기(JSON) · 전체 삭제 */
  function exportData() {
    var payload = {
      exportedAt: new Date().toISOString(),
      sync: isMember() ? 'member' : 'local',
      memos: memos.map(function (m) {
        return { id: m.id, ts: new Date(m.ts).toISOString(), text: m.text, photo: Boolean(m.photo || m.photoFileId), kind: m.kind || 'memo' };
      }),
      profile: profile.map(function (p) {
        return { id: p.id, kind: p.kind, title: p.title, detail: p.detail, file: p.file ? p.file.name : null };
      }),
      wallet: { balance: wallet.balance, log: wallet.log },
      ppr: ppr.map(function (p) {
        return { id: p.id, sourceId: p.sourceId, ts: new Date(p.ts).toISOString(), question: p.question, answer: p.answer, rule: p.rule, state: p.state || 'local' };
      })
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'showcase-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 1200);
    toast(t('dataExportDone'));
  }

  function deleteAllData() {
    if (!window.confirm(t('dataDeleteAsk'))) return;
    var ids = memos.map(function (m) { return String(m.id); });
    var pids = profile.map(function (p) { return String(p.id); });
    var rids = ppr.map(function (p) { return String(p.id); });
    memos = [];
    profile = [];
    ppr = [];
    ids.forEach(tomb);
    pids.forEach(tomb);
    rids.forEach(tomb);
    saveMemos();
    jset(PROFILE_KEY, profile);
    try { localStorage.removeItem(PPR_KEY); } catch (e) {}
    analysisCache = {};
    analyzeDownUntil = 0;
    jawDraft = '';
    lastRecord = null;
    renderResult(null);
    renderList();
    renderMyNote();
    renderProfile();
    renderPromo();
    renderPprList();
    if (isMember()) {
      var chain = Promise.resolve();
      ids.forEach(function (id) { chain = chain.then(function () { return deleteMemoServer(id); }); });
      pids.forEach(function (id) { chain = chain.then(function () { return deleteProfileServer(id); }); });
      rids.forEach(function (id) { chain = chain.then(function () { return apiCall('/v1/showcase/entries/' + encodeURIComponent(id), { method: 'DELETE' }); }); });
      chain.then(function () { toast(t('dataDeletedServer')); return refreshWallet(); });
    } else {
      toast(t('dataDeletedLocal'));
    }
  }

  /* ─────────── dates ─────────── */
  var CAL = {
    ko: {
      wd: ['일', '월', '화', '수', '목', '금', '토'],
      wdShort: ['일', '월', '화', '수', '목', '금', '토'],
      months: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월']
    },
    en: {
      wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      wdShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    },
    vi: {
      wd: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
      wdShort: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
      months: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12']
    },
    ja: {
      wd: ['日', '月', '火', '水', '木', '金', '土'],
      wdShort: ['日', '月', '火', '水', '木', '金', '土'],
      months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    zh: {
      wd: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
      wdShort: ['日', '一', '二', '三', '四', '五', '六'],
      months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    }
  };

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

  function fullDateLabel(L, d) {
    var c = CAL[L] || CAL.ko;
    if (L === 'en') return c.months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    if (L === 'vi') return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    if (L === 'ja') return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日(' + c.wd[d.getDay()] + ')';
    if (L === 'zh') return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 (' + c.wd[d.getDay()] + ')';
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + c.wd[d.getDay()] + ')';
  }

  function fmtWhen(ts, L) {
    L = L || lang();
    var d = new Date(ts);
    var pk = periodKey(d.getHours());
    var periods = t('periods');
    return {
      date: dateLabel(L, d),
      periodKey: pk,
      periodLabel: (periods && periods[pk]) || pk,
      clock: pad(d.getHours()) + ':' + pad(d.getMinutes()),
      ymd: d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate())
    };
  }

  function dayKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function keyOf(dateObj) {
    return dateObj.getFullYear() + '-' + pad(dateObj.getMonth() + 1) + '-' + pad(dateObj.getDate());
  }
  function recordsOfDay(key) {
    return memos.filter(function (m) { return dayKey(m.ts) === key; })
      .sort(function (a, b) { return a.ts - b.ts; });
  }

  /* Japanese and Chinese do not put a space between sentences */
  function sp() { var L = lang(); return (L === 'ja' || L === 'zh') ? '' : ' '; }

  /* English needs a singular form; the other four use the same words for one and many */
  function t1(key, n, vars) { return t(n === 1 ? key + '1' : key, vars); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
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
    String(text || '').replace(/\r/g, '').split(/\n+/).forEach(function (line) {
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
    text = String(text || '');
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

  /* ═══════════ ♻️ 분류 고치기 (RSI 7단계) ═══════════
     사용자가 잘못 분류된 일기를 한 번에 고치면
       ① 화면의 분류 배지와 「나의 미래자산」 분류 학습 수치가 바로 바뀌고
       ② PATCH /v1/showcase/entries/:id { meta.category } 로 서버 학습 원장에 '수정'이 남고
       ③ 학습이 반영된 서버 판독(POST /v1/showcase/learning/classify)을 그 자리에서 다시 읽어 보여 준다.
     게스트는 이 기기에만 남기고 '로그인하면 학습에 반영' 이라고 사실대로 알린다. */
  var CAT_IDS = ['health', 'pet', 'work', 'family', 'money', 'travel', 'thought', 'daily'];
  var learnState = { cat: '', server: null, value: null, at: 0, busy: false, memoId: '' };

  function catIdOf(m, c) {
    var cat = String((m && m.cat) || '');
    if (CAT_IDS.indexOf(cat) > -1) return cat;
    return (c && c.top) || 'daily';
  }
  function catLabelById(id) {
    var map = t('cats') || {};
    return map[id] || id;
  }
  function catLabelOf(m, c) { return catLabelById(catIdOf(m, c)); }
  function catConfirmedCount() {
    var n = 0;
    memos.forEach(function (m) { if (m.cat && CAT_IDS.indexOf(String(m.cat)) > -1) n++; });
    return n;
  }

  function correctCategory(m, id) {
    if (!m || CAT_IDS.indexOf(id) === -1) return;
    var label = catLabelById(id);
    if (String(m.cat || '') === id) {
      renderList();
      toast(t('catSame', { c: label }));
      return;
    }
    m.cat = id;
    m.updatedAt = Date.now();
    saveMemos();
    openRows[String(m.id)] = 1;
    /* 새 문장의 판독은 '지금 고른 분류'를 기준으로 다시 읽는다 */
    learnState.cat = id;
    learnState.at = 0;
    learnState.server = null;
    learnState.value = null;
    renderList();            /* 목록·배지와 칩이 한 번에 갱신된다 */
    try { refreshDayModal(); } catch (e) {}
    if (!isMember()) {
      toast(t('catGuestSaved', { c: label }));
      if ($('#view-future') && $('#view-future').classList.contains('is-on')) renderFuture();
      return;
    }
    patchMemo(m).then(function (ok) {
      if (!ok) { toast(t('catOffline')); return; }
      toast(t('catSaved', { c: label }));
      probeLearning(m);
    });
  }

  /* 서버가 이 문장을 지금 어떻게 읽는지 + 학습 보정이 적용된 가치 추정 — 한 번에 읽어 온다. */
  function probeLearning(m) {
    if (!isMember() || !m) return Promise.resolve(null);
    var text = String(m.text || '').trim();
    if (!text) return Promise.resolve(null);
    learnState.busy = true;
    learnState.at = Date.now();
    learnState.memoId = String(m.id);
    var o = futInputs();
    var pCat = apiCall('/v1/showcase/learning/classify', { method: 'POST', body: { text: text } });
    var pVal = apiCall('/v1/showcase/learning/value', {
      method: 'POST',
      body: { record: false, inputs: { memos: o.memos, pins: o.pins, rules: o.rules, pickle: o.pickle, weekly: o.weekly } }
    });
    return Promise.all([pCat, pVal]).then(function (out) {
      learnState.busy = false;
      var c = out[0] && out[0].ok && out[0].data && out[0].data.prediction;
      if (c) {
        learnState.server = {
          category: String(c.category || ''),
          label: String(c.label || catLabelById(c.category)),
          confidence: Number(c.confidence) || 0,
          learned: Boolean(c.learned_applied),
          tokens: (c.learned_tokens || []).length,
          text: text.slice(0, 80)
        };
      }
      var v = out[1] && out[1].ok && out[1].data;
      if (v && v.estimate) {
        var l = v.learning || {};
        learnState.value = { value: Number(v.estimate.value) || 0, applied: Boolean(l.applied) };
      }
      if ($('#view-future') && $('#view-future').classList.contains('is-on')) renderFuture();
      return learnState;
    }).catch(function () { learnState.busy = false; return null; });
  }

  /* 「나의 미래자산」 안의 분류 학습 두 칸 — 지금 상태를 문장으로 만든다. */
  function learnCells() {
    var s = learnState.server;
    var b = '—', em = t('catLearnIdle');
    if (!isMember()) em = t('catLearnGuest');
    else if (learnState.busy && !s) { b = '…'; em = t('catLearnBusy'); }
    else if (s) {
      b = Math.round(s.confidence * 100) + '%';
      em = s.label + ' · ' + t(s.learned ? 'catLearnApplied' : 'catLearnNotYet');
    }
    var line = '';
    if (s) line = t('catLearnLast', { text: s.text, c: s.label });
    if (s && learnState.value) {
      var vtx = futWon(learnState.value.value);
      line += (line ? ' ' : '') + t(learnState.value.applied ? 'catLearnValue' : 'catLearnValueNone', { v: vtx });
    }
    return { b: b, em: em, line: line };
  }

  /* ─────────── my baseline (기초정보) ─────────── */
  var KIND_RE = {
    med: /약을|약이|약 먹|약 챙|복용|복약|영양제|비타민|유산균|오메가|건기식|건강기능식|처방|medic|pill|prescription|supplement|vitamin|thuốc|薬|服薬|サプリ|药|吃药|保健品/i,
    pet: /고양이|강아지|반려|사료|병원비|접종|노령|cat|dog|kitten|puppy|vet|pet|mèo|chó|thú nuôi|猫|犬|ペット|宠物|狗/i,
    food: /식사|아침|점심|저녁|밥|먹었|식단|커피|끼니|meal|eat|ate|breakfast|lunch|dinner|diet|ăn|bữa|食事|朝食|食べ|食事|吃|饭|餐|饮食/i,
    allergy: /알레르|두드러|가려|allerg|dị ứng|アレルギ|过敏/i,
    work: /알바|회의|프로젝트|업무|회사|고객|일했|출근|work|project|meeting|job|office|client|làm|công việc|バイト|仕事|会議|打工|工作|项目|客户/i,
    other: null
  };

  function kindLabel(kind) {
    var map = t('profKinds') || {};
    return map[kind] || kind;
  }
  /* 성별은 언어와 무관한 코드(male/female/none)로 저장하고 화면에서만 번역한다. */
  function genderLabel(code) {
    var v = String(code || '').toLowerCase();
    if (v === 'male' || v === '남성') return t('genderMale');
    if (v === 'female' || v === '여성') return t('genderFemale');
    return t('genderNone');
  }
  function genderCode(value) {
    var v = String(value || '').toLowerCase();
    if (v === 'male' || v === 'm' || v === '남성') return 'male';
    if (v === 'female' || v === 'f' || v === '여성') return 'female';
    if (v === 'none' || v === '선택 안 함' || v === '') return 'none';
    return 'none';
  }
  function itemTitle(it) {
    if (!it) return '';
    if (it.kind === 'gender') return genderLabel(it.title);
    return it.title || kindLabel(it.kind);
  }
  function profileLabel(it) {
    return (itemTitle(it) || it.detail || kindLabel(it.kind) || '').slice(0, 40);
  }

  function matchedProfileItems(recs) {
    if (!profile.length) return [];
    var text = recs.map(function (r) { return r.text || ''; }).join(' ');
    if (!text.trim()) {
      /* a photo-only record still belongs to the baseline */
      return profile.filter(function (it) { return it.kind === 'pet' || it.kind === 'med'; }).slice(0, 2);
    }
    return profile.filter(function (it) {
      var title = String(it.title || '').trim();
      var detail = String(it.detail || '');
      if (title && text.toLowerCase().indexOf(title.toLowerCase()) >= 0) return true;
      var words = (title + ' ' + detail).split(/[\s,()\[\]\/·.:;!?]+/).filter(function (w) { return w.length > 1; });
      for (var i = 0; i < words.length; i++) {
        if (text.indexOf(words[i]) >= 0) return true;
      }
      var re = KIND_RE[it.kind];
      return re ? re.test(text) : false;
    });
  }

  /* ─────────── writing: situation note + day diary ─────────── */
  function composeSituation(rec) {
    var w = fmtWhen(rec.ts, lang());
    var hasText = !!String(rec.text || '').trim();
    var hasPhoto = !!rec.photo;
    var head = hasPhoto && hasText ? t('sitPhotoText', { p: w.periodLabel })
      : hasPhoto ? t('sitPhoto', { p: w.periodLabel })
        : t('sitText', { p: w.periodLabel });
    var core = sentences(rec.text || '').slice(0, 2).join(' ');
    var matched = matchedProfileItems([rec]);
    var tail = matched.length
      ? t('sitProfile', { items: matched.slice(0, 3).map(profileLabel).join(' · ') })
      : t('sitNoProfile');
    return { head: head, core: core, tail: tail, refs: matched.map(profileLabel) };
  }

  function composeDay(key, opts) {
    opts = opts || {};
    var recs = opts.records || recordsOfDay(key);
    if (!recs.length) return null;
    var L = lang();
    var first = fmtWhen(recs[0].ts, L);
    var last = fmtWhen(recs[recs.length - 1].ts, L);

    var p1;
    if (recs.length === 1) p1 = t('open1', { date: first.date });
    else if (first.clock === last.clock) p1 = t('openNsame', { date: first.date, n: recs.length });
    else p1 = t('openN', { date: first.date, from: first.clock, to: last.clock, n: recs.length });

    var catList = [];
    var tagList = [];
    var catsMap = t('cats') || {};
    recs.forEach(function (r) {
      var c = classify(r.text || '', r.ts, L);
      var one = catsMap[c.top] || c.top;
      if (catList.indexOf(one) < 0) catList.push(one);
      c.tags.forEach(function (g) { if (tagList.indexOf(g) < 0) tagList.push(g); });
    });
    if (catList.length) p1 += sp() + t('catsLine', { cats: catList.slice(0, 2).join(' · ') });
    if (tagList.length) p1 += sp() + t('tagsLine', { tags: tagList.slice(0, 4).join(' ') });

    var photos = recs.filter(function (r) { return r.photo; }).length;
    if (photos === 1) p1 += sp() + t('photo1');
    else if (photos > 1) p1 += sp() + t('photoN', { n: photos });

    var matched = matchedProfileItems(recs);
    var meds = matched.filter(function (it) { return it.kind === 'med'; });
    var pets = matched.filter(function (it) { return it.kind === 'pet'; });
    var p2 = '';
    if (meds.length) p2 = t('medLine', { items: meds.slice(0, 2).map(profileLabel).join(' · ') });
    if (pets.length) p2 += (p2 ? sp() : '') + t('petLine', { items: pets.slice(0, 2).map(profileLabel).join(' · ') });

    var nexts = [];
    recs.forEach(function (r) {
      var c = classify(r.text || '', r.ts, L);
      c.fields.forEach(function (f) {
        if (f.k === 'fieldNext' && nexts.length < 1) nexts.push(f.v);
      });
    });
    if (nexts.length) p2 += (p2 ? sp() : '') + t('nextLine', { v: nexts[0] });
    else p2 += (p2 ? sp() : '') + t('nextNone');
    if (!profile.length && !opts.sample) p2 += sp() + t('profNone');

    return {
      paras: [p1, p2],
      count: recs.length,
      photos: photos,
      refs: matched.map(profileLabel),
      sample: !!opts.sample
    };
  }

  /* ─────────── sample photos + records (first visit) ─────────── */
  function svgPhoto(inner) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">' + inner + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  var SAMPLE_PHOTOS = [
    svgPhoto('<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8EDD7"/><stop offset=".55" stop-color="#F0D9B2"/><stop offset="1" stop-color="#E3C595"/></linearGradient></defs><rect width="400" height="400" fill="url(#a)"/><circle cx="300" cy="92" r="46" fill="#FFFCF2" opacity=".9"/><rect y="268" width="400" height="132" fill="#D6BB94" opacity=".5"/><path d="M132 268h96l-12 74a20 20 0 01-20 18h-32a20 20 0 01-20-18z" fill="#FFFDF8"/><path d="M228 292h24a20 20 0 010 40h-20" fill="none" stroke="#FFFDF8" stroke-width="9"/>'),
    svgPhoto('<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EAF1EE"/><stop offset="1" stop-color="#C8DCD4"/></linearGradient></defs><rect width="400" height="400" fill="url(#b)"/><ellipse cx="200" cy="308" rx="120" ry="32" fill="#9DBBB0" opacity=".35"/><path d="M150 236c-6-46 22-86 50-86s56 40 50 86c-3 26-23 44-50 44s-47-18-50-44z" fill="#6E8E84"/><path d="M160 162l-10-38 34 16zM240 162l10-38-34 16z" fill="#6E8E84"/><circle cx="182" cy="210" r="6" fill="#31423D"/><circle cx="218" cy="210" r="6" fill="#31423D"/><path d="M196 226h8l-4 6z" fill="#31423D"/>'),
    svgPhoto('<rect width="400" height="400" fill="#F4EFE3"/><rect x="72" y="62" width="256" height="276" rx="14" fill="#FFFDF8" stroke="#E0D6C2"/><rect x="104" y="108" width="150" height="11" rx="5" fill="#C9BFA9"/><rect x="104" y="146" width="192" height="8" rx="4" fill="#DED5C4"/><rect x="104" y="176" width="176" height="8" rx="4" fill="#DED5C4"/><rect x="104" y="206" width="192" height="8" rx="4" fill="#DED5C4"/><rect x="104" y="236" width="120" height="8" rx="4" fill="#DED5C4"/><circle cx="292" cy="288" r="30" fill="#E9F2EF" stroke="#C6DCD4"/>')
  ];

  function sampleRecords() {
    var base = new Date();
    base.setHours(0, 0, 0, 0);
    function at(offset, h, mi) {
      var d = new Date(base);
      d.setDate(d.getDate() + offset);
      d.setHours(h, mi, 0, 0);
      return d.getTime();
    }
    var ex = EX[lang()] || EX.ko;
    return [
      { id: 'sample-1', ts: at(-1, 8, 10), text: ex[0], photo: SAMPLE_PHOTOS[0], sample: true },
      { id: 'sample-2', ts: at(-1, 21, 20), text: ex[3], photo: null, sample: true },
      { id: 'sample-3', ts: at(-3, 15, 40), text: ex[1], photo: SAMPLE_PHOTOS[1], sample: true },
      { id: 'sample-4', ts: at(-6, 16, 5), text: ex[2], photo: null, sample: true },
      { id: 'sample-5', ts: at(-9, 19, 30), text: ex[4] || ex[0], photo: SAMPLE_PHOTOS[2], sample: true }
    ];
  }

  /* ─────────── AI 판단 카드 · 6칸 + 추가 질문 1개 + PPR ───────────
     · 공개 AI 분석은 기본으로 켜 둔다(AIDODO_ANALYZE_PUBLIC !== false): 비로그인·첫 설치 기기에서도
       POST /v1/showcase/analyze (Gemini 2.5 Flash)를 먼저 불러, 메모 내용을 읽고 그 상황에 맞는
       질문(follow_up_question)을 받는다. 404·401·5xx·시간 초과면 아래 로컬 분석기로 그대로
       이어 간다(카드가 비거나 깨지지 않는다).
     · window.AIDODO_ANALYZE_PUBLIC = false 로 두면 서버 호출 없이 로컬 분석기만 쓴다.
     · 카드의 질문 1개에 한 줄 답하면 그 기록의 PPR 규칙(판단 기준)으로 확정되어 저장된다. */
  var PPR_KEY = 'showcase.ppr.v1';
  var ANALYZE_PATH = '/v1/showcase/analyze';
  var ANALYZE_TIMEOUT = 7000;
  var ANALYZE_PUBLIC = window.AIDODO_ANALYZE_PUBLIC !== false;
  var AIOPT_KEY = 'showcase.aiopt.v1';
  var analysisCache = {};
  var analyzeDownUntil = 0;
  var userAskedAi = '';
  var jawDraft = '';
  var editingPpr = '';

  function loadPpr() {
    var arr = jget(PPR_KEY, []);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (p) { return p && p.id && p.rule && p.answer; });
  }
  function savePpr() {
    if (!jset(PPR_KEY, ppr.slice(0, 200))) toast(t('saveFull'));
  }
  function pprOf(recId) {
    for (var i = 0; i < ppr.length; i++) {
      if (String(ppr[i].sourceId) === String(recId)) return ppr[i];
    }
    return null;
  }
  function pprIndex(id) {
    for (var i = 0; i < ppr.length; i++) if (String(ppr[i].id) === String(id)) return i;
    return -1;
  }
  function clip(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  }
  function compLabel(id) {
    var map = t('comps') || {};
    return (map && map[id]) || id;
  }

  /* 문장에서 읽는 신호 — 다섯 언어 */
  var JCUE = {
    out: /다행|좋았|좋겠|나았|나아|나은|괜찮|만족|후회|아쉬|잘 됐|잘됐|성공|줄었|줄어서|늘었|떨어졌|올랐|후기|리뷰|평가가|매출은|결과적|덕분|효과|도움이|웃었|기뻤|glad|better|improved|worked out|happy|satisf|regret|review|turned out|helped|mừng|tốt hơn|đỡ hơn|vui|hài lòng|tiếc|đánh giá|kết quả|giúp|よかっ|良かっ|減っ|増え|結果|満足|後悔|レビュー|評価|助か|うれし|好评|满意|后悔|评价|结果|减少|增加|好转/i,
    basis: /왜냐|때문|라서|해서|기 때문|덕분에|바람에|까닭|이유는|기준은|because|since|that’s why|reason|vì |do đó|lý do|から|ので|だから|理由|因为|所以|原因/i,
    prob: /부족|모자|남았는데|남지 않|밀렸|미뤘|미루|연기|안 좋|나빠|비싸|비싼|비용|병원비|힘들|아팠|아프|통증|실수|클레임|문제|걱정|고민|바빠|못 했|못했|실패|거절|인상|한정|부담|어려|short|ran out|low on|postpon|delay|expensive|cost|pain|hurt|worse|struggl|too much|not enough|problem|worried|difficult|thiếu|hết|hoãn|đắt|đau|tệ|khó|vấn đề|lo lắng|不足|残り|延ば|延期|高|痛|悪化|大変|難し|問題|心配|増え|足り|推迟|延期|贵|疼|痛|难|问题|担心|涨|不够/i,
    loss: /매출|판매|수익|이익|손해|매상|sales|revenue|profit|doanh thu|lợi nhuận|売上|利益|销售|销售额|营业额|营收|收入|利润/i,
    sacrifice: /줄었|줄어|떨어|포기|대신|양보|줄이고|미안|손해|drop|fell|gave up|instead|lower|giảm|thay vì|chịu|減|代わり|減ら|减少|下降|放弃|换成|让/i,
    postpone: /미뤘|미루|연기|늦춤|다음 달|postpon|delay|put off|next month|hoãn|để sau|延ば|延期|後回し|推迟|延后/i,
    cost: /비싼|비싸|병원비|비용|가격|원가|expensive|cost|price|bill|đắt|chi phí|viện phí|giá cao|giá tiền|高い|費用|価格|病院代|贵|费用|价格|医药费/i,
    health: /아팠|아프|통증|병원|약을|약이|약 먹|약 챙|복용|복약|영양제|수면|컨디션|검사|처방|관절|몸이|몸의|pain|hurt|pill|medic|sleep|clinic|doctor|hospital|test|đau|thuốc|ngủ|bệnh viện|khám|痛|薬を|薬が|服薬|病院|睡眠|検査|体調|疼|药|吃药|医院|睡眠|检查/i,
    pet: /고양이|강아지|반려|사료|호두|수의|노르웨이|cat|dog|kitten|puppy|vet|pet|mèo|chó|thú nuôi|猫|犬|ペット|ホドゥ|宠物|狗/i,
    family: /엄마|어머니|아버지|아빠|가족|시골|안부|부모|mother|mom|father|dad|family|parents|mẹ|bố|gia đình|quê|母|父|家族|実家|妈妈|爸爸|家人|老家/i,
    income: /돈|수입|벌|생계|money|income|earn|tiền|kiếm|お金|稼|钱|赚/i,
    effort: /그래도|계속|힘들|버티|꾸준|still|keep|continue|anyway|vẫn|cố gắng|tiếp tục|それでも|続け|頑張|还是|继续|坚持|不过|仍然/i,
    customer: /손님|고객|예약|응대|클레임|대기|customer|guest|client|booking|waiting|khách|đặt trước|đợi|お客|予約|待ち|顾客|客人|预约|排队/i,
    /* 무엇에 대한 판단인지 — 질문을 메모 내용에 맞추기 위한 주제 낱말 */
    cafe: /카페|커피|원두|라떼|아메리카노|음료|디저트|식사|점심|저녁|메뉴|음식|식당|배달|반찬|cafe|coffee|bean|latte|espresso|dessert|lunch|dinner|meal|food|restaurant|delivery|cà phê|đồ uống|ăn trưa|ăn tối|bữa ăn|nhà hàng|giao hàng|カフェ|コーヒー|珈琲|ラテ|ランチ|昼食|夕食|食事|メニュー|飲食|配達|咖啡|拿铁|午餐|晚餐|吃饭|餐厅|外卖/i,
    buy: /구매|결제|주문|샀|사려|살까|장바구|가격 비교|구입|반품|환불|buy|purchase|order|ordered|paid|checkout|refund|mua|thanh toán|đặt hàng|trả lại|購入|買った|支払|注文|返品|买|购买|支付|下单|退货/i,
    travel: /여행|이동|출장|비행|항공|숙소|호텔|택시|버스|지하철|공항|체크인|예약 변경|travel|trip|flight|hotel|stay|taxi|bus|subway|airport|check-in|du lịch|chuyến đi|máy bay|khách sạn|sân bay|旅行|移動|出張|飛行機|ホテル|空港|タクシー|旅游|出行|出差|航班|酒店|机场|出租/i,
    booked: /예약|booking|đặt trước|予約|预约|预订|预定/i,
    guest: /손님|고객|customer|guest|client|khách|お客|顾客|客人/i,
    mother: /엄마|어머니|mother|mom|mẹ|母|妈妈|母亲/i,
    allocation: /재고|분량|남았|떼어|배분|먼저|몫|stock|portion|left|set aside|allocation|first|hàng|phần|để riêng|在庫|残り|先に|库存|分|先/i,
    record: /기록|정리|적어|남기|메모|일기|record|write|note|diary|journal|ghi|viết|nhật ký|記録|整理|書い|记录|整理|写/i,
    collab: /팀|동료|회의|프로젝트|협업|team|colleague|meeting|project|nhóm|đồng nghiệp|họp|チーム|会議|同僚|团队|会议|同事/i,
    plan: /일정|계획|준비|체크|확인|schedule|plan|prepare|check|kế hoạch|lịch|chuẩn bị|予定|計画|準備|日程|计划|准备/i,
    decide: /결정|판단|골랐|고른|택했|바꿨|바꾼|정했|decid|chose|switch|picked|quyết định|chọn|đổi|決め|選ん|変え|决定|选择|换成|改成/i
  };

  function probKey(text) {
    if (JCUE.pet.test(text) && JCUE.cost.test(text)) return 'probPet';
    if (JCUE.family.test(text)) return 'probFamily';
    if (JCUE.health.test(text)) return 'probHealth';
    if (JCUE.customer.test(text)) return 'probCustomer';
    if (JCUE.cost.test(text)) return 'probCost';
    if (JCUE.postpone.test(text)) return 'probPostpone';
    if (JCUE.loss.test(text) || JCUE.income.test(text)) return 'probIncome';
    return 'probGeneric';
  }

  function targetWord(text) {
    if (JCUE.booked.test(text)) return t('jqTgtBooked');
    if (JCUE.mother.test(text)) return t('jqTgtMother');
    if (JCUE.pet.test(text)) return t('jqTgtPet');
    if (JCUE.guest.test(text)) return t('jqTgtGuest');
    if (JCUE.family.test(text)) return t('jqTgtFamily');
    return '';
  }

  /* 메모에 나온 낱말로 '무엇에 대한 판단인지'를 한 마디로 잡는다 — 질문을 내용에 맞추기 위해. */
  function topicWord(text) {
    if (JCUE.family.test(text)) return t('ctxFamily');
    if (JCUE.health.test(text)) return t('ctxHealth');
    if (JCUE.pet.test(text)) return t('ctxPet');
    if (JCUE.cafe.test(text)) return t('ctxCafe');
    if (JCUE.buy.test(text)) return t('ctxBuy');
    if (JCUE.travel.test(text)) return t('ctxTravel');
    if (JCUE.collab.test(text)) return t('ctxWork');
    if (JCUE.loss.test(text) || JCUE.income.test(text)) return t('ctxMoney');
    if (JCUE.record.test(text)) return t('ctxRecord');
    if (JCUE.plan.test(text)) return t('ctxPlan');
    return '';
  }

  /* 로컬 분석기 — 쓴 문장에서 여섯 칸과 질문 1개를 읽어 낸다. */
  function localAnalysis(text, ts, L) {
    var sents = sentences(text);
    var whole = String(text || '');
    var sit = sents.length ? sents[0] : clip(text, 160);
    var out = '', basis = '', prob = '', actDid = '', actNext = '', act = '';
    for (var i = 1; i < sents.length; i++) {
      var s = sents[i];
      if (!out && JCUE.out.test(s)) { out = s; continue; }
      if (!basis && JCUE.basis.test(s)) { basis = s; continue; }
      if (RE.did.test(s)) { actDid = s; continue; }
      if (RE.next.test(s)) { actNext = s; continue; }
      if (!prob && JCUE.prob.test(s)) { prob = s; continue; }
      if (!sit) sit = s;
    }
    act = actDid || actNext;
    var hasBasis = !!basis;
    if (!prob) prob = t(probKey(whole));
    if (!act) act = t('jcActionNone');
    if (!out) out = t('jcOutcomeNone');
    if (!basis) basis = t('jcRuleNone');

    var comps = [];
    function push(id) { if (comps.indexOf(id) < 0 && comps.length < 3) comps.push(id); }
    if (JCUE.customer.test(whole)) push('customer');
    if (JCUE.allocation.test(whole)) push('allocation');
    if (JCUE.cost.test(whole)) push('cost');
    if (JCUE.postpone.test(whole)) push('priority');
    if (JCUE.pet.test(whole) || JCUE.family.test(whole)) push('care');
    if (JCUE.health.test(whole)) push('observation');
    if (JCUE.record.test(whole)) push('record');
    if (JCUE.effort.test(whole)) push('persistence');
    if (JCUE.decide.test(whole)) push('framing');
    if (JCUE.collab.test(whole)) push('collab');
    if (JCUE.plan.test(whole)) push('plan');
    if (!comps.length) push('framing');

    var qid = 'generic';
    var qtext = '';
    if (JCUE.loss.test(whole) && JCUE.sacrifice.test(whole)) {
      qid = 'tradeoff';
      var lossW = JCUE.cost.test(whole) ? t('jqLossCost') : t('jqLossSales');
      var tgt = targetWord(whole);
      qtext = tgt ? t('qTradeoff', { loss: lossW, target: tgt }) : t('qTradeoffB');
    } else if (JCUE.cost.test(whole)) {
      qid = 'cost';
      qtext = t('qCost');
    } else if (JCUE.postpone.test(whole)) {
      qid = 'postpone';
      qtext = t('qPostpone');
    } else if (JCUE.family.test(whole)) {
      qid = 'family';
      qtext = t('qFamily', { person: targetWord(whole) || t('jcComp') });
    } else if (JCUE.health.test(whole)) {
      qid = 'health';
      qtext = t('qHealth');
    } else if (JCUE.effort.test(whole)) {
      qid = 'effort';
      qtext = t('qEffort');
    } else {
      /* 어느 규칙에도 안 걸린 메모 — 기계적인 qGeneric 대신 메모에서 뽑은 주제·행동·상황으로 묻는다. */
      var topic = topicWord(whole);
      var actNone = t('jcActionNone');
      var actPhrase = (act && act !== actNone) ? clip(String(act).replace(/[.。!?！？]+\s*$/, ''), 40) : '';
      var sitPhrase = clip(String(sit || '').replace(/[.。!?！？]+\s*$/, ''), 46);
      if (topic) {
        qid = 'context';
        qtext = t('qContext', { ctx: topic });
      } else if (actPhrase) {
        qid = 'context';
        qtext = t('qContextAct', { act: actPhrase });
      } else if (sitPhrase) {
        qid = 'context';
        qtext = t('qContextSit', { sit: sitPhrase });
      } else {
        qtext = t('qGeneric');
      }
    }

    return {
      lang: L || lang(), source: 'local',
      situation: sit, core_problem: prob, chosen_action: act,
      decision_rule: basis, outcome: out, hasBasis: hasBasis,
      competencies: comps.map(compLabel),
      ppr: { trigger: clip(sit, 90), action: clip(act, 90) },
      question: { id: qid, text: qtext }
    };
  }

  /* ── 원격 분석(Gemini) — 응답 모양이 달라도 받아 주고, 모자라면 null */
  function analyzeContext(rec) {
    var c = classify(rec.text || '', rec.ts, lang());
    return {
      day: dayKey(rec.ts),
      period: c.period,
      tags: c.tags.slice(0, 3),
      profileKinds: profile.map(function (p) { return p.kind; }).slice(0, 8),
      recent: memos.filter(function (m) { return String(m.id) !== String(rec.id); }).slice(0, 2).map(function (m) { return clip(m.text || '', 60); }),
      surface: 'showcase.aidodo.kr',
      card: 'judgment-6'
    };
  }

  function normalizeRemote(raw) {
    var d = raw && typeof raw === 'object' ? (raw.analysis || raw.card || raw.result || raw.data) : null;
    if (d && typeof d === 'object' && Array.isArray(d)) d = d[0];
    /* 서버가 6칸을 최상위로 돌려주는 경우도 받는다(/v1/showcase/analyze). */
    if ((!d || typeof d !== 'object') && raw && typeof raw === 'object' && (raw.situation || raw.core_problem || raw.chosen_action)) d = raw;
    if (!d || typeof d !== 'object') return null;
    function s(v) { return typeof v === 'string' ? clip(v.trim(), 400) : ''; }
    function arr(v) {
      if (Array.isArray(v)) {
        return v.map(function (x) {
          if (typeof x === 'string') return clip(x, 40);
          if (x && typeof x === 'object') return clip(x.name || x.label || x.competency || '', 40);
          return '';
        }).filter(Boolean).slice(0, 4);
      }
      if (typeof v === 'string') return v.split(/[,·\/]/).map(function (x) { return clip(x, 40); }).filter(Boolean).slice(0, 4);
      return [];
    }
    /* 할 일·후속 — 역량 이름보다 길 수 있어 문장으로 따로 받는다 */
    function nxt(v) {
      if (Array.isArray(v)) {
        return v.map(function (x) {
          if (typeof x === 'string') return clip(x, 120);
          if (x && typeof x === 'object') return clip(x.text || x.task || x.title || x.name || '', 120);
          return '';
        }).filter(Boolean).slice(0, 3);
      }
      if (typeof v === 'string') return clip(v, 120) ? [clip(v, 120)] : [];
      return [];
    }
    var ppr = d.ppr_candidate || d.pprCandidate || d.ppr;
    var q = d.question || d.follow_up_question || d.followup || d.additional_question;
    var out = {
      situation: s(d.situation || d.situation_text),
      summary: s(d.summary || d.core_summary || d.one_line || d.summary_line),
      core_problem: s(d.core_problem || d.problem),
      chosen_action: s(d.chosen_action || d.action),
      decision_rule: s(d.decision_rule || d.rule),
      outcome: s(d.outcome || d.result),
      next: nxt(d.next || d.next_steps || d.todos || d.todo || d.action_items || d.follow_up),
      competencies: arr(d.competencies || d.competency_candidates),
      ppr: (ppr && typeof ppr === 'object') ? {
        trigger: s(ppr.trigger || ppr.situation),
        action: s(ppr.action || ppr.chosen_action),
        basis: s(ppr.basis || ppr.decision_rule),
        rule: s(ppr.rule)
      } : (typeof ppr === 'string' ? { rule: clip(ppr, 300) } : null),
      question: (q && typeof q === 'object') ? { id: String(q.id || 'ai'), text: s(q.text || q.question || q.q) } : { id: 'ai', text: s(q) }
    };
    var filled = [out.situation, out.core_problem, out.chosen_action, out.decision_rule, out.outcome].filter(Boolean).length;
    if (filled < 3) return null;
    return out;
  }

  function mergeAnalysis(ai, loc) {
    var out = {};
    for (var k in loc) out[k] = loc[k];
    ['situation', 'core_problem', 'chosen_action', 'decision_rule', 'outcome'].forEach(function (k) {
      if (ai[k]) out[k] = ai[k];
    });
    if (ai.competencies && ai.competencies.length) out.competencies = ai.competencies;
    if (ai.summary) out.summary = ai.summary;
    if (ai.next && ai.next.length) out.next = ai.next;
    var ppr = {};
    var base = loc.ppr || {};
    var got = ai.ppr || {};
    ppr.trigger = got.trigger || base.trigger;
    ppr.action = got.action || base.action;
    ppr.basis = got.basis || '';
    ppr.rule = got.rule || '';
    out.ppr = ppr;
    if (ai.question && ai.question.text) out.question = ai.question;
    out.hasBasis = Boolean(ai.decision_rule && ai.decision_rule !== loc.decision_rule);
    out.source = 'ai';
    return out;
  }

  function canAnalyzeRemote() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    if (Date.now() < analyzeDownUntil) return false;
    /* 카드에서 '브라우저에서만 분석'을 골라 두었으면 서버로 보내지 않는다(공개 분석이 기본이어도). */
    if (jget(AIOPT_KEY, null) === false) return false;
    return (ANALYZE_PUBLIC || isMember() || aiOptIn());
  }

  /* 기본은 공개 AI 분석 — 카드에서 '브라우저에서만 분석'을 누르면 그 선택이 남는다. */
  function aiOptIn() { return jget(AIOPT_KEY, false) === true; }

  /* 한 번 실패한 분석 엔드포인트는 10분 쉬어 간다 — 기록마다 같은 실패를 반복하지 않는다. */
  function parkAnalyze() { analyzeDownUntil = Date.now() + 10 * 60 * 1000; }

  function requestAnalysis(rec, entry) {
    var asked = userAskedAi === String(rec.id);
    if (asked) userAskedAi = '';
    entry.remoteTried = true;
    entry.remotePending = true;
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = null;
    if (ctl) timer = setTimeout(function () { ctl.abort(); }, ANALYZE_TIMEOUT);
    var init = {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: String(rec.text || '').slice(0, 1200), lang: lang(), context: analyzeContext(rec) })
    };
    if (ctl) init.signal = ctl.signal;
    fetch(API + ANALYZE_PATH, init).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
        return { ok: res.ok, status: res.status, data: data };
      });
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      entry.remotePending = false;
      if (!r.ok) { entry.remoteError = r.status; parkAnalyze(); if (asked) toast(t('jaiFail')); return; }
      /* 서버가 Gemini 없이 만든 결정론 폴백이면, 더 자세한 브라우저 분석을 그대로 쓴다. */
      if (r.data && r.data.source && r.data.source !== 'gemini' && r.data.source !== 'ai') {
        entry.remoteError = 'server_fallback';
        parkAnalyze();
        if (asked) toast(t('jaiFail'));
        return;
      }
      var ai = normalizeRemote(r.data);
      if (!ai) { entry.remoteError = 'shape'; parkAnalyze(); if (asked) toast(t('jaiFail')); return; }
      analysisCache[String(rec.id)] = {
        lang: entry.lang, source: 'ai', data: mergeAnalysis(ai, entry.data),
        remoteTried: true, remotePending: false
      };
      if (lastRecord && String(lastRecord.id) === String(rec.id)) renderResult(lastRecord);
    }).catch(function () {
      if (timer) clearTimeout(timer);
      entry.remotePending = false;
      entry.remoteError = 'network';
      parkAnalyze();
      if (asked) toast(t('jaiFail'));
    });
  }

  /* 카드 하나에 대한 분석 — 같은 언어면 캐시, 원격은 기록마다 한 번만 시도한다. */
  function analysisFor(rec) {
    var key = String(rec.id);
    var cached = analysisCache[key];
    if (cached && cached.lang === lang() && cached.source === 'ai') return cached;
    if (cached && cached.lang === lang() && cached.remotePending) return cached;
    var entry = { lang: lang(), source: 'local', data: localAnalysis(rec.text || '', rec.ts, lang()), remoteTried: false, remotePending: false };
    analysisCache[key] = entry;
    if (canAnalyzeRemote()) requestAnalysis(rec, entry);
    return entry;
  }

  /* ── PPR 저장 — 로컬 먼저, 로그인 상태면 /v1/showcase/entries(meta.ppr) 로도 보낸다. */
  function pprPayload(p) {
    return {
      localId: String(p.id),
      kind: 'memo',
      day: dayOfTs(p.ts),
      ts: new Date(p.ts).toISOString(),
      text: String(p.rule || '').slice(0, 2000),
      photoFileId: null,
      source: 'showcase',
      meta: {
        ppr: {
          version: 1,
          sourceId: String(p.sourceId || ''),
          question: String(p.question || ''),
          answer: String(p.answer || ''),
          rule: String(p.rule || ''),
          trigger: String(p.trigger || ''),
          action: String(p.action || ''),
          competencies: p.competencies || [],
          lang: p.lang || 'ko'
        }
      }
    };
  }
  function pushPpr(p) {
    if (!isMember()) return Promise.resolve('local');
    return apiCall('/v1/showcase/entries', { method: 'POST', body: { entries: [pprPayload(p)] } }).then(function (r) {
      if (r.ok) { p.updatedAt = Date.now(); savePpr(); return 'server'; }
      queueOp({ op: 'ppr', id: String(p.id) });
      return 'queued';
    }, function () {
      queueOp({ op: 'ppr', id: String(p.id) });
      return 'queued';
    });
  }

  function savePprRule(rec, answer) {
    var an = analysisFor(rec);
    if (!an || !an.data) return;
    var d = an.data;
    var pp = d.ppr || {};
    var id = 'ppr-' + String(rec.id);
    var rule = t('jpRuleLine', {
      t: clip(pp.trigger || d.core_problem || '', 110),
      a: clip(pp.action || d.chosen_action || '', 110),
      b: answer
    });
    var row = {
      id: id, sourceId: String(rec.id), ts: Date.now(),
      question: (d.question && d.question.text) || t('qGeneric'),
      answer: answer, rule: rule,
      trigger: pp.trigger || '', action: pp.action || '',
      competencies: d.competencies || [], lang: lang(),
      state: 'local', updatedAt: Date.now()
    };
    var at = pprIndex(id);
    if (at > -1) {
      var cur = ppr[at];
      cur.ts = row.ts; cur.question = row.question; cur.answer = row.answer; cur.rule = row.rule;
      cur.trigger = row.trigger; cur.action = row.action; cur.competencies = row.competencies;
      cur.lang = row.lang; cur.state = 'local'; cur.updatedAt = row.updatedAt;
      row = cur;
    } else {
      ppr.unshift(row);
      if (ppr.length > 200) ppr = ppr.slice(0, 200);
    }
    savePpr();
    jawDraft = '';
    editingPpr = '';
    renderResult(rec);
    renderPprList();
    renderReport();
    toast(t('jpSavedLocal'));
    if (isMember()) {
      pushPpr(row).then(function (state) {
        var i2 = pprIndex(id);
        if (i2 < 0) return;
        ppr[i2].state = state === 'server' ? 'server' : 'queued';
        savePpr();
        renderPprList();
        if (lastRecord && String(lastRecord.id) === String(rec.id)) renderResult(lastRecord);
        toast(t(state === 'server' ? 'jpSavedServer' : 'jpSavedQueued'));
      });
    } else if (!sessionKnown) {
      /* 세션 확인 전이면 큐에 담아 두고, 로그인으로 확인되면 바로 올린다. */
      queueOp({ op: 'ppr', id: String(row.id) }, true);
    }
  }

  function removePpr(id) {
    var at = pprIndex(id);
    if (at < 0) return;
    var row = ppr[at];
    if (!window.confirm(t('pprDelConfirm'))) return;
    ppr.splice(at, 1);
    savePpr();
    tomb(id);
    jawDraft = '';
    editingPpr = '';
    renderPprList();
    renderReport();
    if (lastRecord && String(lastRecord.id) === String(row.sourceId)) renderResult(lastRecord);
    if (isMember()) apiCall('/v1/showcase/entries/' + encodeURIComponent(id), { method: 'DELETE' }).catch(function () {});
  }

  function renderPprList() {
    var list = $('#pprList');
    if (!list) return;
    var empty = $('#pprEmpty');
    var cnt = $('#pprCount');
    if (empty) empty.hidden = ppr.length > 0;
    if (cnt) cnt.textContent = ppr.length ? t('pprCount', { n: ppr.length }) : '';
    list.innerHTML = ppr.map(function (p) {
      var d = new Date(p.ts);
      var date = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
      var badge = p.state === 'server' ? t('pprBadgeServer') : t('pprBadgeLocal');
      return '<li class="ppr-item" data-id="' + esc(p.id) + '">' +
        '<div class="ppr-main">' +
          '<b>' + esc(p.rule) + '</b>' +
          '<span class="ppr-meta">' + esc(date) + ' · ' + esc(t('jpA')) + ' ' + esc(p.answer) + '</span>' +
        '</div>' +
        '<span class="ppr-state" data-st="' + (p.state === 'server' ? 'server' : 'local') + '">' + esc(badge) + '</span>' +
        '<button type="button" class="ppr-del" data-ppr-del="' + esc(p.id) + '" aria-label="' + esc(t('pprDel')) + '">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</li>';
    }).join('');
    $$('[data-ppr-del]', list).forEach(function (b) {
      b.addEventListener('click', function () { removePpr(b.dataset.pprDel); });
    });
    applyProLinks();
    renderReport();
  }

  /* ─────────── Showcase → PRO 연결 (pro.aidodo.kr?from=showcase&…) ───
     판단 사례(메모) 수·PPR 수·표시이름·분야·노하우 한 줄을 실제 데이터로 넘긴다.
     PRO는 이 값으로 입점 초안(이름·분야·노하우)을 채운다. */
  var PRO_BASE = 'https://pro.aidodo.kr/';
  var PRO_FIELDS = [
    [/IT|아키텍처|개발|소프트웨어|소프트|클라우드|보안|데이터|AI/i, 'IT · 아키텍처'],
    [/세무|회계|지방세|절세|종합소득/i, '세무 · 지방세'],
    [/뷰티|화장품|무역|수출|수입|코스메틱/i, 'K-뷰티 · 무역'],
    [/법무|법률|특허|변리|계약|소송/i, '법무 · 특허'],
    [/노무|인사|HR|채용|급여|근로/i, '노무 · 인사'],
    [/마케팅|광고|SNS|브랜딩|콘텐츠/i, '마케팅 · SNS'],
    [/번역|디자인|크리에이티브|영상|사진/i, '크리에이티브 · 번역'],
    [/도배|장판|시공|인테리어|리모델링/i, '생활 · 시공(도배·장판)'],
    [/철거|폐기|설비|배관|전기/i, '철거 · 폐기 · 설비'],
    [/경영|컨설팅|AX|전략|진단/i, 'AX · 경영진단']
  ];

  /* 분야는 기초정보(일·관심사)에 적힌 것만 쓴다 — 일상 메모로 직업을 추정하지 않는다. */
  function proField() {
    var src = '';
    ['work', 'interest', 'other'].forEach(function (k) {
      if (src) return;
      var it = profile.filter(function (p) { return p.kind === k; })[0];
      if (it) src = String(it.title || '') + ' ' + String(it.detail || '');
    });
    if (!src.trim()) return '';
    for (var i = 0; i < PRO_FIELDS.length; i++) {
      if (PRO_FIELDS[i][0].test(src)) return PRO_FIELDS[i][1];
    }
    return '';
  }

  function proHref() {
    var params = [['from', 'showcase'], ['cases', String(Math.max(0, memos.length))], ['ppr', String(Math.max(0, ppr.length))]];
    var name = String(syncState.userName || '').trim();
    if (name) params.push(['name', name.slice(0, 60)]);
    var field = proField();
    if (field) params.push(['field', field]);
    var know = ppr.length ? clip(ppr[0].rule || '', 118) : '';
    if (know) params.push(['know', know]);
    return PRO_BASE + '?' + params.map(function (p) {
      return encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1]);
    }).join('&');
  }

  function applyProLinks() {
    var href = proHref();
    $$('a[href^="' + PRO_BASE + '"], [data-pro-link]').forEach(function (a) { a.setAttribute('href', href); });
    var box = $('#pprPro');
    if (!box) return;
    var has = memos.length > 0 || ppr.length > 0;
    box.hidden = !has;
    var hint = $('#pprProHint');
    if (hint && has) hint.textContent = t('pprProHint', { c: memos.length, p: ppr.length });
  }

  /* ─────────── rendering · result card ─────────── */
  function dayThumbs(recs) {
    var withPhoto = recs.filter(function (r) { return r.photo; }).slice(0, 4);
    if (!withPhoto.length) return '';
    return '<div class="rthumbs">' + withPhoto.map(function (r) {
      return '<img src="' + esc(r.photo) + '" alt="' + esc(t('photoAlt')) + '" loading="lazy">';
    }).join('') + '</div>';
  }

  function dayCardHTML(day, withPhotos) {
    if (!day) return '';
    var refs = day.refs && day.refs.length
      ? '<div class="rref"><span>' + esc(t('reflectLabel')) + '</span>' + day.refs.map(function (r) { return '<b>' + esc(r) + '</b>'; }).join('') + '</div>'
      : '';
    return '' +
      '<div class="rday">' +
        '<div class="rday-h"><b>' + esc(t('dayLabel')) + '</b><span>' + esc(t1('dayCount', day.count, { n: day.count })) + '</span><em>' + esc(t('dayDemo')) + '</em></div>' +
        day.paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        refs +
      '</div>' + (withPhotos || '');
  }

  /* 6칸 카드 — ①발생 상황 ②핵심 문제 ③선택한 행동 ④판단 기준 ⑤결과 ⑥역량 후보 + PPR 후보 */
  function judgeCells(d, saved) {
    var cells = [
      ['01', 'jcSituation', d.situation],
      ['02', 'jcProblem', d.core_problem],
      ['03', 'jcAction', d.chosen_action],
      ['04', 'jcRule', d.decision_rule],
      ['05', 'jcOutcome', d.outcome]
    ].map(function (x, i) {
      return '<li class="jcell' + (i === 4 ? ' jcell-wide' : '') + '">' +
        '<span class="jn" aria-hidden="true">' + x[0] + '</span>' +
        '<b>' + esc(t(x[1])) + '</b>' +
        '<p>' + esc(x[2] || '') + '</p>' +
      '</li>';
    }).join('');

    var comps = (d.competencies || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    if (!comps) comps = '<span class="is-none">' + esc(t('jcCompNone')) + '</span>';
    var pp = d.ppr || {};
    return cells + '<li class="jcell jcell-wide">' +
      '<span class="jn" aria-hidden="true">06</span>' +
      '<b>' + esc(t('jcComp')) + '</b>' +
      '<div class="jchips">' + comps + '</div>' +
      '<div class="jppr-mini">' +
        '<b>' + esc(t('jcPpr')) + '</b>' +
        '<dl>' +
          '<dt>' + esc(t('jcPprSit')) + '</dt><dd>' + esc(pp.trigger || d.core_problem || '') + '</dd>' +
          '<dt>' + esc(t('jcPprAct')) + '</dt><dd>' + esc(pp.action || d.chosen_action || '') + '</dd>' +
          '<dt>' + esc(t('jcPprBasis')) + '</dt><dd class="' + (saved ? 'is-set' : 'is-pending') + '" data-ppr-basis>' + esc(saved ? (saved.answer || '') : t('jcPprPending')) + '</dd>' +
        '</dl>' +
      '</div>' +
    '</li>';
  }

  function answerHTML(rec, d) {
    var saved = pprOf(rec.id);
    if (saved && editingPpr !== String(rec.id)) {
      var stateKey = saved.state === 'server' ? 'jpSavedServer' : saved.state === 'queued' ? 'jpSavedQueued' : 'jpSavedLocal';
      return '<div class="jaw is-done" id="jaw">' +
        '<div class="jaw-head"><b>' + esc(t('jpTitle')) + '</b>' +
          '<span class="jp-state" data-st="' + esc(saved.state || 'local') + '">' + esc(t(stateKey)) + '</span></div>' +
        '<p class="jp-rule">' + esc(saved.rule) + '</p>' +
        '<p class="jp-meta"><span>' + esc(t('jpQ')) + '</span>' + esc(saved.question) + '</p>' +
        '<p class="jp-meta"><span>' + esc(t('jpA')) + '</span>' + esc(saved.answer) + '</p>' +
        '<button type="button" class="jp-edit" data-ppr-edit="1">' + esc(t('jpEdit')) + '</button>' +
      '</div>';
    }
    var q = (d.question && d.question.text) || t('qGeneric');
    return '<div class="jaw" id="jaw">' +
      '<div class="jaw-head"><b>' + esc(t('jawTitle')) + '</b>' +
        '<span class="jaw-badge">' + esc(t('jawBadge')) + '</span></div>' +
      '<p class="jaw-q">“' + esc(q) + '”</p>' +
      '<form class="jaw-form" id="jawForm" autocomplete="off">' +
        '<input id="jawInput" type="text" maxlength="200" placeholder="' + esc(t('jawPh')) + '" value="' + esc(jawDraft || '') + '" aria-label="' + esc(t('jawTitle')) + '">' +
        '<button type="submit" id="jawGo">' + esc(t('jawBtn')) + '</button>' +
      '</form>' +
      '<p class="jaw-hint">' + esc(t('jawHint')) + '</p>' +
      '<p class="jaw-err" id="jawErr" hidden></p>' +
    '</div>';
  }

  /* 분석 출처 한 줄 — 미로그인은 '브라우저에서만'이 기본이고, 원할 때 AI 분석을 켠다. */
  function aiLineHTML(an) {
    if (isMember()) return '';
    var on = an && an.source === 'ai';
    if (on) {
      return '<p class="jai" data-ai="on"><b>' + esc(t('jaiAiOn')) + '</b>' +
        '<button type="button" data-ai-opt="0">' + esc(t('jaiUseLocal')) + '</button>' +
        '<em>' + esc(t('jaiNote')) + '</em></p>';
    }
    return '<p class="jai"><b>' + esc(t('jaiLocal')) + '</b>' +
      '<button type="button" data-ai-opt="1">' + esc(t('jaiTryAi')) + '</button>' +
      '<em>' + esc(t('jaiNote')) + '</em></p>';
  }

  /* ─────────── 실전 메모 — AI 상황 정리 · 원클릭 복사 · 중요 핀 ───────────
     메모는 판단할 필요까지는 없다. 기본은 상황 / 핵심 / 할 일 세 줄이고,
     판단 6단계와 PPR 초안은 AI가 채워 접어 두었다가 원할 때만 펼친다. */

  /* 할 일·후속 문장 골라내기 — 아직 하지 않은 일만.
     “확인했다” 같은 지난 일은 빼고 “확인은 오후에” 같은 남은 일만 남긴다. */
  var TODO_RE = /(해야|하여야|예정|할 ?것|하기로|확인은|확인할|확인 필요|예약 확인|정리할|보낼|보내야|연락|전화|물어볼|전달|준비|체크|마감|까지|내일|모레|다음 ?주|이번 ?주|오후에|저녁에|아침에|나중에|need to|have to|should|must|will |plan to|remind|todo|to-do|phải|cần|sẽ|ngày mai|tuần sau|予定|必要|つもり|明日|来週|までに|準備|需要|明天|下周|准备|待办)/i;
  var TODO_PAST = /(했|했다|하였|었|았다|됐|였다|봤다|갔다|왔다)/;

  function todoOf(text) {
    var out = [];
    sentences(text).forEach(function (s) {
      if (out.length >= 3) return;
      if (!TODO_RE.test(s)) return;
      if (TODO_PAST.test(s) && !/(해야|예정|할 ?것|하기로)/.test(s)) return;
      out.push(clip(String(s).replace(/[.。!?！？]+$/, ''), 90));
    });
    return out;
  }

  /* 상황 · 핵심 · 할 일 — AI가 준 문장이 있으면 그것을, 없으면 쓴 문장에서 그대로 읽는다. */
  function sumOf(rec, d, an, c) {
    var w = fmtWhen(rec.ts, lang());
    var isAi = an && an.source === 'ai';
    var text = String(rec.text || '').trim();
    var summary = '';
    if (isAi && d.summary) summary = d.summary;
    if (!summary) summary = clip(sentences(text).slice(0, 2).join(sp()), 180) || t('photoOnlyShort');

    var refs = (composeSituation(rec).refs || []).slice(0, 3);
    var timeLine = t('sumWhen', { when: w.date + ' ' + w.clock }) + (refs.length ? ' · ' + refs.join(' · ') : '');
    var situation = timeLine;
    if (isAi && d.situation) {
      /* AI 가 상황에 핵심 문장을 그대로 되풀이하면 같은 말을 두 번 보이지 않는다 */
      var cut = String(d.situation).slice(0, 24);
      if (!cut || String(summary).indexOf(cut) !== 0) situation = d.situation;
    }
    var next = '';
    if (isAi && d.next && d.next.length) next = d.next.join(' · ');
    if (!next) {
      var todo = todoOf(text);
      if (todo.length) next = todo.join(' · ');
    }
    return { situation: situation, summary: summary, next: clip(next, 180) };
  }

  function sumPlain(s) {
    var lines = [t('sumTitle')];
    lines.push('· ' + t('sumSituation') + ': ' + s.situation);
    lines.push('· ' + t('sumSummary') + ': ' + s.summary);
    if (s.next) lines.push('· ' + t('sumNext') + ': ' + s.next);
    lines.push('— showcase.aidodo.kr');
    return lines.join('\n');
  }

  function sumHTML(rec, d, an, c) {
    var s = sumOf(rec, d, an, c);
    var pinned = Boolean(rec.pinned);
    return '<section class="sumcard" aria-label="' + esc(t('sumTitle')) + '">' +
      '<div class="sum-head">' +
        '<span class="sum-kicker" aria-hidden="true">' + esc(t('sumKicker')) + '</span>' +
        '<b>' + esc(t('sumTitle')) + '</b>' +
      '</div>' +
      '<dl class="sum-rows">' +
        '<div class="sum-row"><dt>' + esc(t('sumSituation')) + '</dt><dd>' + esc(s.situation) + '</dd></div>' +
        '<div class="sum-row"><dt>' + esc(t('sumSummary')) + '</dt><dd>' + esc(s.summary) + '</dd></div>' +
        (s.next ? '<div class="sum-row is-next"><dt>' + esc(t('sumNext')) + '</dt><dd>' + esc(s.next) + '</dd></div>' : '') +
      '</dl>' +
      '<div class="sum-acts">' +
        '<button type="button" class="sbtn is-main" data-copy="sum">' + esc(t('copySum')) + '</button>' +
        '<button type="button" class="sbtn" data-copy="raw">' + esc(t('copyRaw')) + '</button>' +
        '<button type="button" class="sbtn is-pin' + (pinned ? ' is-on' : '') + '" data-pin aria-pressed="' + (pinned ? 'true' : 'false') + '">' + esc(pinned ? t('pinOn') : t('pinOff')) + '</button>' +
      '</div>' +
      aiLineHTML(an) +
    '</section>';
  }

  /* 자동으로 채운 PPR 초안 — 펼치면 바로 보이고, [PPR로 확정] 한 번으로 규칙이 된다. */
  function pprDraftHTML(rec, d) {
    var saved = pprOf(rec.id);
    var pp = d.ppr || {};
    var trigger = pp.trigger || clip(d.situation || '', 90) || '';
    var action = pp.action || clip(d.chosen_action || '', 90) || '';
    var basis = saved ? saved.answer : (d.hasBasis ? String(d.decision_rule || '') : '');
    return '<div class="pprd">' +
      '<div class="pprd-head"><b>' + esc(t('pprDraftTitle')) + '</b><span>' + esc(t('pprDraftAuto')) + '</span></div>' +
      '<p class="pprd-rule">' + esc(t('jpRuleLine', { t: trigger || t('pprDraftNone'), a: action || t('pprDraftNone'), b: basis || t('jcPprPending') })) + '</p>' +
      (saved ? '' : '<button type="button" class="pprd-go" data-ppr-confirm="1">' + esc(t('pprConfirm')) + '</button>') +
    '</div>';
  }

  function proBoxHTML() {
    return '<div class="probox">' +
      '<a class="pro-cta" data-pro-link href="' + esc(PRO_BASE) + '" target="_blank" rel="noopener">' +
        '<span class="pro-ico" aria-hidden="true">🚀</span>' +
        '<b>' + esc(t('proAssetCta')) + '</b>' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>' +
      '</a>' +
      '<span class="pro-hint">' + esc(t('proAssetHint', { cases: memos.length, ppr: ppr.length })) + '</span>' +
    '</div>';
  }

  function foldHTML(rec, d) {
    var open = String(foldRec) === String(rec.id);
    return '<div class="jfold' + (open ? ' is-open' : '') + '">' +
      '<button type="button" class="jfold-btn" data-jfold aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="jFoldBody">' +
        '<span class="jfold-ico" aria-hidden="true">🧠</span>' +
        '<b>' + esc(t('foldTitle')) + '</b>' +
        '<i>' + esc(t('foldSub')) + '</i>' +
        '<svg class="jfold-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
      '</button>' +
      '<div class="jfold-body" id="jFoldBody"' + (open ? '' : ' hidden') + '>' +
        '<ol class="jgrid">' + judgeCells(d, pprOf(rec.id)) + '</ol>' +
        pprDraftHTML(rec, d) +
        answerHTML(rec, d) +
        proBoxHTML() +
      '</div>' +
    '</div>';
  }

  function resultHTML(rec) {
    var c = classify(rec.text || '', rec.ts, lang());
    var when = fmtWhen(rec.ts, lang());
    var an = analysisFor(rec);
    var d = (an && an.data) || localAnalysis(rec.text || '', rec.ts, lang());
    var day = composeDay(dayKey(rec.ts));
    var recs = recordsOfDay(dayKey(rec.ts));

    var tags = c.tags.map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('');
    var doors = c.doors.map(function (d2) {
      var target = (d2 === 'later') ? 'later' : 'money';
      var label = (t('doors') || {})[d2] || d2;
      return '<button type="button" data-go="' + target + '">' + esc(label) + '</button>';
    }).join('');
    var isAi = an && an.source === 'ai';

    return '' +
      '<div class="rcard jcard">' +
        '<div class="rcard-head">' +
          '<span class="rcard-who"><span class="dot"></span>' + esc(t('judgeWho')) + '</span>' +
          '<span class="jsrc" data-src="' + (isAi ? 'ai' : 'local') + '">' + esc(t(isAi ? 'judgeSrcAi' : 'judgeSrcLocal')) + '</span>' +
          '<span class="rcard-time">' + esc(when.date) + ' · ' + esc(when.clock) + '</span>' +
        '</div>' +
        '<div class="rcard-body">' +
          '<div class="rmeta">' +
            '<span>' + esc(catLabelOf(rec, c)) + '</span>' +
            '<span class="is-gold">' + esc(c.period) + '</span>' +
            '<span>' + esc(t('timelineAxis')) + ' · ' + esc(c.ymd) + '</span>' +
          '</div>' +
          sumHTML(rec, d, an, c) +
          foldHTML(rec, d) +
          dayCardHTML(day, dayThumbs(recs)) +
          '<div class="rtags jtags">' + tags + '</div>' +
        '</div>' +
        '<div class="rdoor"><b>' + esc(t('doorLabel')) + '</b> ' + doors + '</div>' +
        '<p class="rfoot"><em>DEMO</em>' + esc(t('resultNote')) + '</p>' +
      '</div>';
  }

  function showThinking() {
    resultEl.hidden = false;
    resultEl.innerHTML = '<div class="rcard"><div class="rthinking"><i></i><i></i><i></i><span>' + esc(t('thinking')) + '</span></div></div>';
  }

  /* 답을 쓰고 있는 입력창(#jawForm) — 포커스가 있거나 한글 조합 중이면 '쓰는 중'이다. */
  var jawPendingRec = null;
  var jawRecNow = null;

  function jawBusy() {
    var formEl = $('#jawForm', resultEl);
    if (!formEl) return null;
    var ae = document.activeElement;
    if (ae && formEl.contains(ae)) return formEl;
    var inp = $('#jawInput', resultEl);
    if (inp && inp.__composing) return formEl;
    return null;
  }

  /* 같은 기록의 카드를 다시 그릴 때, #jaw 노드는 DOM에서 떼지 않고
     형제(6칸 카드·분석 출처·하루 일기·태그·문)만 제자리에서 갈아 끼운다.
     노드를 떼었다 붙이면 안드로이드 키보드의 한글 조합이 끊기고 포커스·커서가 날아간다. */
  function patchResultCard(rec) {
    var liveCard = resultEl.firstElementChild;
    if (!liveCard) return false;
    var liveJaw = $('#jaw', liveCard);
    if (!liveJaw) return false;
    var tmp = document.createElement('div');
    tmp.innerHTML = resultHTML(rec);
    var newCard = tmp.firstElementChild;
    if (!newCard) return false;
    var newJaw = $('#jaw', newCard);
    /* 저장된 답 카드처럼 입력창이 사라지는 전환이면 제자리 갱신으로는 안 된다. */
    if (!newJaw || !$('#jawForm', newJaw)) return false;
    var lBody = $('.rcard-body', liveCard), nBody = $('.rcard-body', newCard);
    if (!lBody || !nBody) return false;

    var lHead = $('.rcard-head', liveCard), nHead = $('.rcard-head', newCard);
    if (lHead && nHead) lHead.innerHTML = nHead.innerHTML;

    ['rmeta', 'rtags'].forEach(function (cls) {
      var l = $('.' + cls, lBody), n = $('.' + cls, nBody);
      if (l && n) l.innerHTML = n.innerHTML;
    });

    /* 상황 정리 카드(입력창 없음) — 통째로 갈아 끼운다. 복사·핀 버튼은 위임 리스너가 받는다. */
    var lSum = $('.sumcard', lBody), nSum = $('.sumcard', nBody);
    if (lSum && nSum) lBody.replaceChild(nSum, lSum);

    /* 접이식 판단 6단계 — 접힘 상태(.jfold-body hidden)는 그대로 두고 안쪽만 갱신한다. */
    var lGrid = $('.jgrid', lBody), nGrid = $('.jgrid', nBody);
    if (lGrid && nGrid) lGrid.innerHTML = nGrid.innerHTML;
    var lDraft = $('.pprd', lBody), nDraft = $('.pprd', nBody);
    if (lDraft && nDraft) lDraft.innerHTML = nDraft.innerHTML;
    var lPro = $('.probox', lBody), nPro = $('.probox', nBody);
    if (lPro && nPro) lPro.innerHTML = nPro.innerHTML;

    /* 하루 일기(.rday)와 사진 줄(.rthumbs) — 입력창 뒤에 붙는다 */
    ['.rday', '.rthumbs'].forEach(function (sel) {
      var l = $(sel, lBody), n = $(sel, nBody);
      if (l && n) lBody.replaceChild(n, l);
      else if (!l && n) lBody.insertBefore(n, $('.rtags', lBody) || null);
      else if (l && !n) lBody.removeChild(l);
    });

    var lDoor = $('.rdoor', liveCard), nDoor = $('.rdoor', newCard);
    if (lDoor && nDoor) lDoor.innerHTML = nDoor.innerHTML;
    var lFoot = $('.rfoot', liveCard), nFoot = $('.rfoot', newCard);
    if (lFoot && nFoot) lFoot.innerHTML = nFoot.innerHTML;
    return true;
  }

  /* 입력 중이라 미뤄 둔 카드 다시 그리기 — 조합이 끝나거나 포커스가 떠난 뒤 한 번 반영한다. */
  function flushJawPending() {
    var r = jawPendingRec;
    jawPendingRec = null;
    if (!r) return;
    if (lastRecord) renderResult(lastRecord);
  }

  function renderResult(rec) {
    if (!rec) { resultEl.hidden = true; resultEl.innerHTML = ''; resultRecId = ''; jawPendingRec = null; foldRec = ''; return; }
    if (String(foldRec) && String(foldRec) !== String(rec.id)) foldRec = '';
    resultEl.hidden = false;
    var sameRec = resultRecId && String(resultRecId) === String(rec.id);
    /* AI 분석이 늦게 도착하거나 다른 기기의 기록이 내려와도, 답을 쓰는 중에는
       카드를 통째로 다시 그리지 않는다 — 입력창이 DOM에서 떨어지면 안드로이드 키보드의
       한글 조합이 끊기고 커서가 처음으로 돌아간다. */
    if (sameRec && jawBusy()) {
      if (patchResultCard(rec)) {
        bindGo(resultEl);
        bindJaw(rec);
        resultRecId = String(rec.id);
        return;
      }
      var liveInput = $('#jawInput', resultEl);
      if (liveInput && liveInput.__composing) { jawPendingRec = rec; return; }
    }
    resultEl.innerHTML = resultHTML(rec);
    bindGo(resultEl);
    bindJaw(rec);
    resultRecId = String(rec.id);
    applyProLinks();
  }

  function bindJaw(rec) {
    jawRecNow = rec;
    var formEl = $('#jawForm', resultEl);
    if (formEl && !formEl.__jawBound) {
      formEl.__jawBound = true;
      var input = $('#jawInput', resultEl);
      if (input) {
        input.addEventListener('input', function () { jawDraft = input.value; });
        input.addEventListener('compositionstart', function () { input.__composing = true; });
        input.addEventListener('compositionend', function () {
          input.__composing = false;
          setTimeout(flushJawPending, 0);
        });
        input.addEventListener('blur', function () {
          input.__composing = false;
          setTimeout(flushJawPending, 0);
        });
      }
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = input ? String(input.value || '').trim() : '';
        var err = $('#jawErr', resultEl);
        if (!v) {
          if (err) { err.hidden = false; err.textContent = t('jawNeed'); }
          if (input) input.focus();
          return;
        }
        if (err) err.hidden = true;
        savePprRule(jawRecNow || rec, v);
      });
    }
    var edit = $('[data-ppr-edit]', resultEl);
    if (edit && !edit.__pprEditBound) {
      edit.__pprEditBound = true;
      edit.addEventListener('click', function () {
        var p = pprOf(jawRecNow.id);
        jawDraft = p ? p.answer : '';
        editingPpr = String(jawRecNow.id);
        renderResult(jawRecNow);
        var inp = $('#jawInput', resultEl);
        if (inp) {
          inp.focus();
          try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
        }
      });
    }
    $$('[data-ai-opt]', resultEl).forEach(function (btn) {
      if (btn.__aiOptBound) return;
      btn.__aiOptBound = true;
      btn.addEventListener('click', function () {
        var on = btn.dataset.aiOpt === '1';
        jset(AIOPT_KEY, on);
        analyzeDownUntil = 0;
        delete analysisCache[String(jawRecNow.id)];
        if (on) userAskedAi = String(jawRecNow.id);
        renderResult(jawRecNow);
      });
    });
  }

  function bindGo(scope) {
    $$('[data-go]', scope).forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.go); });
    });
  }

  /* ─────────── 복사 · 핀 · 접이식 판단 6단계 ─────────── */
  /* 클립보드 — https 가 아니거나 권한이 없어도 복사되게 화면에 붙인 임시 textarea 폴백을 둔다.
     Android WebView·모바일에서 top:-1000px 같은 화면 밖 요소는 선택·복사가 막히므로
     position:fixed; top:0; left:0; opacity:0; font-size:16px 로 화면 안에 둔다 (2026-12-17). */
  function legacyCopy(text) {
    var ta = null;
    try {
      ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.width = '2em';
      ta.style.height = '2em';
      ta.style.padding = '0';
      ta.style.border = '0';
      ta.style.opacity = '0';
      ta.style.fontSize = '16px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      var ok = !!(document.execCommand && document.execCommand('copy'));
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      return ok;
    } catch (e) {
      try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (e2) {}
      return false;
    }
  }

  function copyText(text) {
    text = String(text || '');
    if (!text.trim()) return Promise.resolve(false);
    var nav = typeof navigator !== 'undefined' ? navigator : null;
    if (nav && nav.clipboard && nav.clipboard.writeText && window.isSecureContext) {
      return nav.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function copyFromCard(kind) {
    var rec = null;
    for (var i = 0; i < memos.length; i++) { if (String(memos[i].id) === String(resultRecId)) { rec = memos[i]; break; } }
    if (!rec) rec = lastRecord;
    if (!rec) return;
    var an = analysisFor(rec);
    var d = (an && an.data) || localAnalysis(rec.text || '', rec.ts, lang());
    var text = kind === 'raw'
      ? String(rec.text || '')
      : sumPlain(sumOf(rec, d, an, classify(rec.text || '', rec.ts, lang())));
    if (!text.trim()) { toast(t('copyEmpty')); return; }
    copyText(text).then(function (ok) {
      toast(ok ? (kind === 'raw' ? t('copiedRaw') : t('copiedSum')) : t('copyFail'));
    });
  }

  /* ⭐ 중요 보관 — 목록 최상단 정렬·필터와 계정 동기화(meta.pinned)에 같이 반영한다. */
  function togglePin(id) {
    var m = null;
    for (var i = 0; i < memos.length; i++) { if (String(memos[i].id) === String(id)) { m = memos[i]; break; } }
    if (!m) return;
    m.pinned = m.pinned ? 0 : 1;
    m.updatedAt = Date.now();
    saveMemos();
    renderList();
    refreshSyncBar();
    if (isMember()) patchMemo(m).then(function (ok) { if (!ok) queueOp({ op: 'memo', id: String(m.id) }); });
    /* 같은 기록의 결과 카드가 떠 있으면 핀 버튼만 제자리에서 바꿔 준다(카드 다시 그리지 않음) */
    var btn = $('[data-pin]', resultEl);
    if (btn && String(resultRecId) === String(m.id)) {
      btn.classList.toggle('is-on', Boolean(m.pinned));
      btn.setAttribute('aria-pressed', m.pinned ? 'true' : 'false');
      btn.textContent = m.pinned ? t('pinOn') : t('pinOff');
    }
    toast(m.pinned ? t('pinToast') : t('unpinToast'));
  }

  function toggleFold(btn) {
    var fold = btn.closest ? btn.closest('.jfold') : null;
    if (!fold) return;
    var body = $('.jfold-body', fold);
    var nowOpen = body ? body.hidden : !fold.classList.contains('is-open');
    if (body) body.hidden = !nowOpen;
    fold.classList.toggle('is-open', nowOpen);
    btn.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
    foldRec = nowOpen ? String(resultRecId) : '';
  }

  /* AI가 채워 둔 PPR 초안을 그대로 규칙으로 — 쓴 사람이 기준을 적지 않았으면 지어내지 않고 묻는다. */
  function confirmPprDraft() {
    var rec = jawRecNow || lastRecord;
    if (!rec) return;
    var input = $('#jawInput', resultEl);
    var typed = input ? String(input.value || '').trim() : '';
    var an = analysisFor(rec);
    var d = (an && an.data) || localAnalysis(rec.text || '', rec.ts, lang());
    var basis = typed || (d.hasBasis ? String(d.decision_rule || '').trim() : '');
    if (!basis) {
      toast(t('pprNeedBasis'));
      if (input) { try { input.focus(); } catch (e) {} }
      return;
    }
    savePprRule(rec, basis);
  }

  /* 결과 카드 안의 버튼은 카드가 다시 그려져도 살아 있게 위임으로 받는다. */
  function bindResultActions() {
    if (!resultEl || resultEl.__acts) return;
    resultEl.__acts = true;
    resultEl.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-copy],[data-pin],[data-jfold],[data-ppr-confirm]') : null;
      if (!el || !resultEl.contains(el)) return;
      if (el.hasAttribute('data-copy')) { e.preventDefault(); copyFromCard(el.getAttribute('data-copy')); return; }
      if (el.hasAttribute('data-pin')) { e.preventDefault(); togglePin(resultRecId); return; }
      if (el.hasAttribute('data-jfold')) { e.preventDefault(); toggleFold(el); return; }
      if (el.hasAttribute('data-ppr-confirm')) { e.preventDefault(); confirmPprDraft(); }
    });
  }

  function renderMineFilters(pinCount) {
    var box = $('#mineFilters');
    if (!box) return;
    box.hidden = memos.length === 0;
    $$('.mfilter', box).forEach(function (b) {
      var on = String(b.dataset.filter) === listFilter;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var cnt = $('#pinCount', box);
    if (cnt) cnt.textContent = pinCount ? String(pinCount) : '';
  }

  function renderList() {
    applyProLinks();
    refreshFuture();
    var pinCount = memos.filter(function (m) { return m.pinned; }).length;
    emptyEl.hidden = memos.length > 0;
    clearBtn.hidden = memos.length < 2;
    if (memos.length) {
      var oldest = memos[memos.length - 1].ts;
      countEl.textContent = t1('mineCount', memos.length, { n: memos.length, date: fmtWhen(oldest).ymd });
    } else {
      countEl.textContent = '';
    }
    renderMineFilters(pinCount);

    /* ⭐ 중요 메모가 목록 최상단 — 나머지는 최신순 */
    var rows = memos.slice().sort(function (a, b) {
      var pa = a.pinned ? 1 : 0, pb = b.pinned ? 1 : 0;
      if (pa !== pb) return pb - pa;
      return b.ts - a.ts;
    });
    if (listFilter === 'pin') rows = rows.filter(function (m) { return Boolean(m.pinned); });
    var lq = String(listQuery || '').trim().toLowerCase();
    if (lq) rows = rows.filter(function (m) { return String(m.text || '').toLowerCase().indexOf(lq) > -1; });

    listEl.innerHTML = rows.length ? rows.map(function (m) {
      var c = classify(m.text || '', m.ts, lang());
      var w = fmtWhen(m.ts, lang());
      var catNow = catIdOf(m, c);
      var meta = [c.period].concat(c.tags.slice(0, 2));
      var src = photoOf(m);
      var thumb = src ? '<span class="mthumb"><img src="' + esc(src) + '" alt=""></span>' : '';
      var body = m.text ? esc(m.text) : esc(t('photoOnlyShort'));
      var open = Boolean(openRows[String(m.id)]);
      return '' +
        '<li data-id="' + esc(m.id) + '"' + (m.pinned ? ' class="is-pinned"' : '') + '>' +
          '<button type="button" class="mrow" aria-expanded="' + (open ? 'true' : 'false') + '">' +
            '<span class="mwhen">' + (m.pinned ? '<span class="mpin" aria-label="' + esc(t('pinOnShort')) + '">★</span> ' : '') + esc(w.ymd.slice(5)) + '<br>' + esc(w.clock) + '</span>' +
            thumb +
            '<span class="mbody">' +
              '<span class="mtext">' + body + '</span>' +
              '<span class="mmeta">' +
                '<span class="mcat' + (m.cat ? ' is-conf' : '') + '" title="' + esc(t('catBadgeAria')) + '">' +
                  esc(catLabelById(catNow)) + '<em class="mcat-ic" aria-hidden="true">✎</em>' +
                '</span>' +
                meta.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') +
              '</span>' +
            '</span>' +
          '</button>' +
          '<div class="mexp"' + (open ? '' : ' hidden') + '>' +
            c.fields.map(function (f) {
              return '<div class="rrow"><span class="rl">' + esc(t(f.k)) + '</span><p class="rv">' + esc(f.v) + '</p></div>';
            }).join('') +
            '<div class="rtags">' + c.tags.map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') + '</div>' +
            '<div class="mact-row">' +
              '<button type="button" class="mcatbtn" data-cat-id="' + esc(m.id) + '" aria-expanded="false">' + esc(t('catEditBtn')) + '</button>' +
              '<button type="button" class="mcopy" data-copy-id="' + esc(m.id) + '">' + esc(t('copyShort')) + '</button>' +
              '<button type="button" class="mpinbtn' + (m.pinned ? ' is-on' : '') + '" data-pin-id="' + esc(m.id) + '" aria-pressed="' + (m.pinned ? 'true' : 'false') + '">' + esc(m.pinned ? t('pinOnShort') : t('pinOffShort')) + '</button>' +
              '<button type="button" class="medit">' + esc(t('editMemo')) + '</button>' +
              '<button type="button" class="mdel">' + esc(t('delMemo')) + '</button>' +
              (m.fromServer || m.photoFileId ? '<span class="msync">' + esc(t('memoSynced')) + '</span>' : '') +
            '</div>' +
            '<div class="catpick" data-cat-pick="' + esc(m.id) + '" hidden role="group" aria-label="' + esc(t('catPickAria')) + '">' +
              CAT_IDS.map(function (id) {
                var on = id === catNow;
                return '<button type="button" class="catb' + (on ? ' is-on' : '') + '" data-set-cat="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(catLabelById(id)) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</li>';
    }).join('') : (lq ? '<li class="mlist-empty">' + esc(t('searchEmpty')) + '</li>' : (listFilter === 'pin' ? '<li class="mlist-empty">' + esc(t('pinEmpty')) + '</li>' : ''));

    $$('.mrow', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.closest('li');
        var id = String(li.dataset.id);
        var exp = $('.mexp', li);
        if (!exp) return;
        var open = exp.hidden;
        exp.hidden = !open;
        if (open) openRows[id] = 1; else delete openRows[id];
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    $$('.mcopy', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = String(btn.dataset.copyId);
        var m = memos.filter(function (x) { return String(x.id) === id; })[0];
        if (!m) return;
        copyText(String(m.text || '')).then(function (ok) { toast(ok ? t('copiedRaw') : t('copyFail')); });
      });
    });
    $$('.mpinbtn', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () { togglePin(btn.dataset.pinId); });
    });
    /* ♻️ 분류 고치기 — 접힌 분석 줄 안의 버튼이 8범주 선택을 연다 */
    $$('.mcatbtn', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.closest('li');
        var pick = $('.catpick', li);
        if (!pick) return;
        var openPick = pick.hidden;
        pick.hidden = !openPick;
        btn.setAttribute('aria-expanded', openPick ? 'true' : 'false');
        /* 로그인 여부는 '여는 순간'에 본다 — 목록이 세션 확인 전에 그려져도 안내가 틀리지 않게 */
        var note = $('.cp-note', pick);
        if (openPick && !isMember()) {
          if (!note) { note = document.createElement('em'); note.className = 'cp-note'; pick.appendChild(note); }
          note.textContent = t('catGuestNote');
        } else if (note) {
          note.parentNode.removeChild(note);
        }
        if (openPick) {
          var on = $('.catb.is-on', pick);
          if (on) { try { on.focus({ preventScroll: true }); } catch (e) {} }
        }
      });
    });
    $$('.catb', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.closest('li');
        var id = String(li.dataset.id);
        var m = memos.filter(function (x) { return String(x.id) === id; })[0];
        if (m) correctCategory(m, btn.dataset.setCat);
      });
    });
    $$('.medit', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.closest('li');
        var m = memos.filter(function (x) { return String(x.id) === String(li.dataset.id); })[0];
        if (!m) return;
        editingMemoId = String(m.id);
        memoEl.value = m.text || '';
        photoData = m.photo || null;
        if (!photoData && m.photoFileId) signPhoto(m.photoFileId).then(function (url) { photoData = null; });
        if (photoData) {
          photoThumb.src = photoData;
          photoName.textContent = t('photoReady');
          photoChip.hidden = false;
        }
        grow();
        setView('memo');
        memoEl.focus();
        window.scrollTo({ top: memoEl.getBoundingClientRect().top + window.pageYOffset - 90, behavior: 'smooth' });
        toast(t('editMemoOn'));
      });
    });
    $$('.mdel', listEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.closest('li');
        var id = String(li.dataset.id);
        memos = memos.filter(function (m) { return String(m.id) !== id; });
        tomb(id);
        saveMemos();
        deleteMemoServer(id);
        if (String(editingMemoId) === id) cancelMemoEdit();
        delete openRows[id];
        if (lastRecord && String(lastRecord.id) === id) { lastRecord = null; renderResult(null); }
        renderList();
        renderMyNote();
        refreshSyncBar();
        toast(t('deleted'));
      });
    });
    renderReq();
    renderReport();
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

  /* ═══════════ 공개 판단 사례 피드 · 오늘의 내 판단 리포트 ═══════════
     피드는 첫 방문자가 로그인·입력 없이 읽는 예시(assets/cases.js)다.
     리포트는 내 메모 문장에서 반복되는 기준만 세어 1장으로 정리한다 — 없는 것은 만들지 않는다. */
  var FEED_CATS = ['all', 'startup', 'career', 'contract', 'spend', 'home'];
  var feedCat = 'all';

  function catLabel(id) {
    return t('cat' + id.charAt(0).toUpperCase() + id.slice(1));
  }

  function feedPack() {
    var all = window.SHOWCASE_CASES || {};
    var arr = all[lang()] || all.ko;
    return Array.isArray(arr) ? arr : [];
  }

  function feedCaseById(id) {
    var arr = feedPack();
    for (var i = 0; i < arr.length; i++) {
      if (String(arr[i].id) === String(id)) return arr[i];
    }
    return null;
  }

  function caseRow(labelKey, value, key) {
    return '<dt>' + esc(t(labelKey)) + '</dt>' +
      '<dd' + (key ? ' class="is-key"' : '') + '>' + esc(value || '') + '</dd>';
  }

  function renderFeed() {
    var list = $('#feedList');
    if (!list) return;
    var pack = feedPack();
    var chips = $('#feedChips');
    if (chips) {
      chips.innerHTML = FEED_CATS.map(function (id) {
        var on = feedCat === id;
        return '<button type="button" class="fchip' + (on ? ' is-on' : '') + '" data-cat="' + esc(id) + '"' +
          ' aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(catLabel(id)) + '</button>';
      }).join('');
      $$('.fchip', chips).forEach(function (b) {
        b.addEventListener('click', function () {
          feedCat = b.dataset.cat;
          renderFeed();
        });
      });
    }
    var rows = pack.filter(function (c) { return feedCat === 'all' || c.cat === feedCat; });
    var cnt = $('#feedCount');
    if (cnt) cnt.textContent = rows.length ? t('feedCount', { n: rows.length }) : '';
    var empty = $('#feedEmpty');
    if (empty) empty.hidden = rows.length > 0;
    list.innerHTML = rows.map(function (c) {
      return '<li class="fcard" data-cat="' + esc(c.cat) + '">' +
        '<div class="fc-top">' +
          '<span class="fc-cat">' + esc(catLabel(c.cat)) + '</span>' +
          '<span class="fc-ex">' + esc(t('caseTag')) + '</span>' +
        '</div>' +
        '<h3 class="fc-title">' + esc(c.title || '') + '</h3>' +
        '<dl class="fc-dl">' +
          caseRow('caseSituation', c.situation) +
          caseRow('caseCriteria', c.criteria) +
          caseRow('caseGaveup', c.gaveup) +
          caseRow('caseChoice', c.choice, true) +
          caseRow('caseReason', c.reason) +
          caseRow('caseFor', c.forWhom) +
        '</dl>' +
        '<div class="fc-acts">' +
          '<button type="button" class="fc-mine" data-case-mine="' + esc(c.id) + '">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>' +
            '<span>' + esc(t('caseMine')) + '</span>' +
          '</button>' +
          '<a class="fc-pro" data-pro-link href="https://pro.aidodo.kr/" target="_blank" rel="noopener">' + esc(t('casePro')) + '</a>' +
        '</div>' +
      '</li>';
    }).join('');
    $$('[data-case-mine]', list).forEach(function (b) {
      b.addEventListener('click', function () { fillCaseMemo(b.dataset.caseMine); });
    });
    applyProLinks();
  }

  /* 「내 상황으로 비교해 보기」 — 예시의 고민 틀을 메모창에 옮겨 내 조건으로 고쳐 쓰게 한다. */
  function fillCaseMemo(id) {
    var c = feedCaseById(id);
    if (!c || !c.memo) return;
    setView('memo');
    if (editingMemoId) cancelMemoEdit();
    memoEl.value = String(c.memo);
    grow();
    memoEl.focus();
    try { memoEl.setSelectionRange(memoEl.value.length, memoEl.value.length); } catch (e) {}
    var top = memoEl.getBoundingClientRect().top + window.pageYOffset - 96;
    window.scrollTo({ top: top > 0 ? top : 0, behavior: 'smooth' });
    toast(t('caseFilled'));
  }

  function jumpTo(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - 84;
    window.scrollTo({ top: top > 0 ? top : 0, behavior: 'smooth' });
  }

  /* 문장에서 읽는 기준 — localAnalysis의 신호를 그대로 쓰되, 기준이 드러난 것만 센다. */
  var VALUE_IDS = ['customer', 'care', 'cost', 'priority', 'allocation', 'observation', 'record', 'persistence', 'framing', 'collab', 'plan'];

  function memoValues(text) {
    var s = String(text || '');
    var out = [];
    if (JCUE.customer.test(s)) out.push('customer');
    if (JCUE.pet.test(s) || JCUE.family.test(s)) out.push('care');
    if (JCUE.cost.test(s)) out.push('cost');
    if (JCUE.postpone.test(s)) out.push('priority');
    if (JCUE.allocation.test(s)) out.push('allocation');
    if (JCUE.health.test(s)) out.push('observation');
    if (JCUE.record.test(s)) out.push('record');
    if (JCUE.effort.test(s)) out.push('persistence');
    if (JCUE.decide.test(s)) out.push('framing');
    if (JCUE.collab.test(s)) out.push('collab');
    if (JCUE.plan.test(s)) out.push('plan');
    return out;
  }

  /* ═══════════ 💎 판단 자산 가치 — 누적 규칙·핀·기록으로 계산하는 추정 지수 ═══════════
     계산식은 하나이고 화면에 기준을 같이 적는다(지어내는 값 없음).
       지수 = 확정 규칙×12 + ⭐핀×4 + 기록×1.5 + 시작 20
       Lv.n = 지수 12n² 이상 (1~20)
       절감 시간 = 규칙×30분(반복 판단) + 핀×5분(다시 찾는 시간)
     매출·수익이 아니다. 지금 쌓는 판단이 얼마짜리 자산이 되는지 보여 주는 추정치다. */
  var REP_RULE_PT = 12, REP_PIN_PT = 4, REP_MEMO_PT = 1.5, REP_BASE_PT = 20;
  var REP_MIN_RULE = 30, REP_MIN_PIN = 5;
  var REP_WEEK = 7 * 24 * 3600 * 1000;
  var REP_DONE_KEY = 'showcase.rep.done.v1';
  var REP_PRO_KEY = 'showcase.rep.pro.v1';

  function repScore(rules, pins, memoN) {
    return Math.max(0, Math.round(rules * REP_RULE_PT + pins * REP_PIN_PT + memoN * REP_MEMO_PT + REP_BASE_PT));
  }
  function repGain(o) {
    return Math.round(((o && o.rules ? o.rules : 0) * REP_RULE_PT) + ((o && o.pins ? o.pins : 0) * REP_PIN_PT) + ((o && o.memos ? o.memos : 0) * REP_MEMO_PT));
  }
  function repLevel(score) {
    var lv = Math.floor(Math.sqrt(Math.max(0, score) / REP_RULE_PT));
    return Math.max(1, Math.min(20, lv || 1));
  }
  function repFloor(lv) { return REP_RULE_PT * lv * lv; }
  function repNeed(score) {
    var lv = repLevel(score);
    return lv >= 20 ? 0 : Math.max(0, repFloor(lv + 1) - score);
  }
  function repLevelPct(score) {
    var lv = repLevel(score);
    if (lv >= 20) return 100;
    var lo = repFloor(lv), hi = repFloor(lv + 1);
    return Math.max(0, Math.min(100, Math.round(((score - lo) / Math.max(1, hi - lo)) * 100)));
  }
  function repMinsText(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    if (!h) return t('repMinShort', { m: m });
    if (!m) return t('repHourShort', { h: h });
    return t('repHourMin', { h: h, m: m });
  }
  function repWhen(ts) {
    var w = fmtWhen(ts, lang());
    return w.ymd.slice(5) + ' ' + w.clock;
  }

  /* 최근 4주 궤적 — 메모·핀·규칙이 실제로 들어온 주에만 점수가 붙는다. */
  function repWindows() {
    var now = Date.now();
    var cur = { rules: 0, pins: 0, memos: 0 }, prev = { rules: 0, pins: 0, memos: 0 };
    var trail = [0, 0, 0, 0];
    memos.forEach(function (m) {
      var age = now - Number(m.ts || 0);
      if (!(age >= 0)) age = 0;
      var w = Math.floor(age / REP_WEEK);
      var pts = REP_MEMO_PT + (m.pinned ? REP_PIN_PT : 0);
      if (w < 4) trail[w] += pts;
      if (age < REP_WEEK) { cur.memos++; if (m.pinned) cur.pins++; }
      else if (age < REP_WEEK * 2) { prev.memos++; if (m.pinned) prev.pins++; }
    });
    ppr.forEach(function (p) {
      var age = now - Number(p.ts || 0);
      if (!(age >= 0)) age = 0;
      var w = Math.floor(age / REP_WEEK);
      if (w < 4) trail[w] += REP_RULE_PT;
      if (age < REP_WEEK) cur.rules++;
      else if (age < REP_WEEK * 2) prev.rules++;
    });
    return { cur: cur, prev: prev, trail: trail };
  }

  /* 메모 문장 → 결정 한 줄. 제목([..])이 있거나 '확정:·기준:' 표지가 있을 때만 결정으로 센다. */
  function repHeadline(text) {
    var raw = String(text || '').replace(/\s+/g, ' ').trim();
    var m = raw.match(/^[\[【]([^\]】]{2,80})[\]】]\s*/);
    return m ? { title: m[1].trim(), body: raw.slice(m[0].length) } : { title: '', body: raw };
  }
  function repDecisionLine(text) {
    var h = repHeadline(text);
    var body = h.body;
    var out = '';
    var tail = body.match(/(?:확정|결정|판단|결론|정리|방침|원칙|decided|decision|settled|resolved|quyết định|chốt|決定|結論|决定|结论|原则)\s*[:：]\s*([^]{4,400})$/i);
    if (tail) out = tail[1];
    if (!out) {
      var std = body.match(/기준\s*[:：]\s*([^]{2,140})$/);
      if (std) out = t('repRulePfx', { x: std[1].trim() });
    }
    /* 표지 없는 메모는 제목이 있어도 결정 동사가 있을 때만 결정으로 센다 — 테스트·잡담을 결정으로 올리지 않는다. */
    if (!out && h.title && /확정|정했|정한다|결정|하기로|로 한다|로 간다|채택|판단|원칙|방침|decided|chose|decision|will go with|quyết|chốt|決め|決定|决定|选择|原则/i.test(body)) {
      /* ‘이영도 의장 확정:’ 같은 발화자 표지는 결정 문장이 아니므로 떼고 보여 준다. */
      out = body.replace(/^[^:：]{0,14}(확정|판단|결정)\s*[:：]\s*/, '');
    }
    if (!out || out.length < 3) return null;
    /* 첫 문장에서 끊어 읽기 좋게 — 마침표 뒤가 띄어쓰기/끝일 때만 문장 끝으로 본다(pro.aidodo.kr 같은 점은 넘긴다). */
    for (var ci = 8; ci < out.length && ci < 130; ci++) {
      var ch = out.charAt(ci);
      if ('。！？!?'.indexOf(ch) > -1) { out = out.slice(0, ci + 1); break; }
      if (ch === '.' && (ci + 1 >= out.length || /\s/.test(out.charAt(ci + 1)))) { out = out.slice(0, ci + 1); break; }
    }
    return { title: h.title, line: clip(out, 110) };
  }

  /* ① 오늘 정한 결정 — 확정 규칙(PPR)과 결정 메모를 함께, 제목이 있는 결정을 앞에 둔다. */
  function repDecisions() {
    var now = Date.now();
    var list = [];
    var pool = memos.filter(function (m) { return now - Number(m.ts || 0) < REP_WEEK; });
    if (!pool.length) pool = memos.slice();
    pool.forEach(function (m) {
      var d = repDecisionLine(m.text);
      if (!d) return;
      list.push({ src: 'memo', strong: d.title ? 1 : 0, pinned: m.pinned ? 1 : 0, ts: Number(m.ts) || 0, title: d.title, line: d.line, m: m });
    });
    if (!list.length) {
      ppr.forEach(function (p) {
        var raw = String(p.rule || '').replace(/\s+/g, ' ').trim();
        if (!raw) return;
        var parts = raw.split(/\s+—\s+/);
        var label = parts.length > 1 ? parts[0] : '';
        var line = parts.length > 1 ? parts.slice(1).join(' — ') : raw;
        list.push({ src: 'rule', strong: label ? 1 : 0, pinned: 0, ts: Number(p.ts) || 0, title: label, line: clip(line, 130), p: p });
      });
    }
    list.sort(function (a, b) {
      return (b.strong - a.strong) || (b.pinned - a.pinned) || (b.ts - a.ts);
    });
    return list.slice(0, 3);
  }

  /* ② 내일 바로 할 일 · 놓친 점 — 메모에 실제로 남은 것에서만 뽑는다. */
  function repActions() {
    var items = [];
    var fixed = {};
    ppr.forEach(function (p) { if (p.sourceId) fixed[String(p.sourceId)] = 1; });
    var unfixed = memos.filter(function (m) { return m.pinned && !fixed[String(m.id)]; });
    if (unfixed.length) {
      var pm = unfixed[0];
      var ph = repHeadline(pm.text);
      items.push({
        key: 'pin:' + pm.id, kind: 'miss',
        text: t('repActPin', { title: clip(ph.title || ph.body, 40) }),
        why: t('repActPinWhy', { when: repWhen(pm.ts), n: unfixed.length })
      });
    }
    var bad = memos.filter(function (m) {
      if (unfixed[0] && String(m.id) === String(unfixed[0].id)) return false;
      return /안\s?됨|안됩|되지\s?않|안\s?돼|실패|에러|오류|버그|먹통|끊김|없어|안 나|broken|not work|didn’t work|error|fail/i.test(String(m.text || ''));
    });
    if (items.length < 2 && bad.length) {
      var bm = bad[0];
      var bh = repHeadline(bm.text);
      items.push({
        key: 'fix:' + bm.id, kind: 'todo',
        text: t('repActFix', { quote: clip(bh.body || bm.text, 34) }),
        why: t('repActFixWhy', { when: repWhen(bm.ts) })
      });
    }
    if (items.length < 2) {
      var money = memos.filter(function (m) {
        if (unfixed[0] && String(m.id) === String(unfixed[0].id)) return false;
        return /(\d[\d,]*\s*(원|만원|천원|달러|엔|동|위안)|\$\s?\d|크레딧)/.test(String(m.text || ''));
      })[0];
      if (money) {
        var mh = repHeadline(money.text);
        var amt = (String(money.text).match(/(\d[\d,]*\s*(?:만원|천원|원|달러|엔|동|위안)|\$\s?\d[\d,]*)/) || [''])[0];
        items.push({
          key: 'money:' + money.id, kind: 'todo',
          text: t('repActMoney', { amount: clip(amt || clip(mh.body, 24), 18) }),
          why: t('repActMoneyWhy', { when: repWhen(money.ts) })
        });
      }
    }
    if (items.length < 2) {
      var noBasis = memos.filter(function (m) {
        var s = String(m.text || '');
        return !/왜냐|때문|라서|해서|기준|이유|because|since|reason|vì |do đó|から|ので|理由|因为|所以|原因/i.test(s);
      });
      if (noBasis.length) {
        items.push({ key: 'basis', kind: 'todo', text: t('repActBasis', { n: noBasis.length }), why: t('repActBasisWhy', { n: memoWeekCount() }) });
      }
    }
    if (items.length < 2) {
      items.push({ key: 'fb1', kind: 'todo', text: t('repActFb1'), why: t('repActFb1Why') });
    }
    if (items.length < 2) {
      items.push({ key: 'fb2', kind: 'todo', text: t('repActFb2'), why: ppr.length ? t('repActFb2Why', { n: ppr.length }) : t('repActFb2Why0') });
    }
    return items.slice(0, 2);
  }

  function memoWeekCount() {
    var now = Date.now(), c = 0;
    memos.forEach(function (m) { if (now - Number(m.ts || 0) < REP_WEEK) c++; });
    return c || memos.length;
  }

  function repDoneMap() {
    var all = jget(REP_DONE_KEY, {});
    if (!all || typeof all !== 'object' || Array.isArray(all)) all = {};
    var key = dayKey(Date.now());
    if (!all[key] || typeof all[key] !== 'object') all[key] = {};
    return { all: all, today: key, map: all[key] };
  }
  function repToggleDone(key) {
    var d = repDoneMap();
    if (d.map[key]) delete d.map[key]; else d.map[key] = Date.now();
    var keys = Object.keys(d.all).sort();
    while (keys.length > 14) { delete d.all[keys.shift()]; }
    jset(REP_DONE_KEY, d.all);
  }

  /* ③ PRO 분신 학습 반영 — 규칙·결정을 한 덩어리 글로 복사해 PRO 분신 화면에 바로 붙이게 한다. */
  function repProBundle(decs) {
    var lines = [];
    lines.push(t('repProBundleT', { d: fmtWhen(Date.now(), lang()).ymd }));
    lines.push('');
    lines.push(t('repProBundleRules', { n: ppr.length }));
    ppr.slice(0, 12).forEach(function (p, i) {
      lines.push((i + 1) + ') ' + String(p.rule || '').replace(/\s+/g, ' ').trim());
    });
    if (!ppr.length) lines.push(t('repProBundleNone'));
    lines.push('');
    lines.push(t('repProBundleDecs', { n: decs.length }));
    decs.forEach(function (d, i) {
      lines.push((i + 1) + ') ' + (d.title ? d.title + ' — ' : '') + d.line);
    });
    lines.push('');
    lines.push(t('repProBundleFoot'));
    return lines.join('\n');
  }

  function renderReport() {
    var box = $('#repCard');
    if (!box) return;
    refreshFuture();
    var n = memos.length;
    var pins = memos.filter(function (m) { return m.pinned; }).length;
    var pickleN = memos.filter(function (m) { return m.via === 'pickle'; }).length;
    var total = n + ppr.length;
    var cntEl = $('#repCount');
    if (cntEl) {
      cntEl.textContent = total
        ? (pickleN ? t('repTotalPickle', { t: total, m: n, p: ppr.length, k: pickleN }) : t('repTotal', { t: total, m: n, p: ppr.length }))
        : '';
    }

    if (!n) {
      box.className = 'rep-card is-empty';
      box.innerHTML = '<b class="rep-empty-t">' + esc(t('reportEmptyTitle')) + '</b>' +
        '<p class="rep-empty-p">' + esc(t('reportEmptyBody')) + '</p>' +
        '<button type="button" class="rep-go" data-rep-go="1">' + esc(t('reportEmptyCta')) + ' →</button>';
      var go0 = $('[data-rep-go]', box);
      if (go0) {
        go0.addEventListener('click', function () {
          setView('memo');
          memoEl.focus();
          var top = memoEl.getBoundingClientRect().top + window.pageYOffset - 96;
          window.scrollTo({ top: top > 0 ? top : 0, behavior: 'smooth' });
        });
      }
      return;
    }

    box.className = 'rep-card';

    /* ── 💎 판단 자산 ── */
    var score = repScore(ppr.length, pins, n);
    var lv = repLevel(score);
    var need = repNeed(score);
    var mins = ppr.length * REP_MIN_RULE + pins * REP_MIN_PIN;
    var lvPct = repLevelPct(score);
    var win = repWindows();
    var curGain = repGain(win.cur), prevGain = repGain(win.prev);

    var growthKey, growthVars;
    if (curGain > 0 && prevGain > 0) {
      var pct = Math.round(((curGain - prevGain) / prevGain) * 100);
      if (pct > 0) { growthKey = 'repGrowthUp'; growthVars = { p: pct }; }
      else if (pct === 0) { growthKey = 'repGrowthSame'; growthVars = { n: curGain }; }
      else { growthKey = 'repGrowthDown'; growthVars = { p: prevGain, n: curGain }; }
    } else if (curGain > 0) {
      growthKey = 'repGrowthStart'; growthVars = { n: curGain };
    } else {
      growthKey = 'repGrowthNone'; growthVars = {};
    }
    var growthDir = curGain > prevGain ? 'up' : (curGain && curGain === prevGain ? 'same' : (prevGain ? 'down' : 'idle'));

    var trail = win.trail.slice().reverse(); /* 3주 전 → 이번 주 */
    var tMax = Math.max.apply(null, trail.concat([1]));
    var spark = trail.map(function (v) {
      var h = Math.max(3, Math.round((v / tMax) * 26));
      return '<i style="height:' + h + 'px"></i>';
    }).join('');

    function proj(weeks) {
      var r = ppr.length + Math.round((win.cur.rules || 0) * weeks);
      var mm = r * REP_MIN_RULE + pins * REP_MIN_PIN;
      var sc = repScore(r, pins, n);
      return { r: r, h: Math.round(mm / 60), lv: repLevel(sc) };
    }
    var p6 = proj(26), p12 = proj(52);

    var wealth =
      '<div class="rep-wealth">' +
        '<div class="rw-top">' +
          '<span class="rw-k">' + esc(t('repWealthK')) + '</span>' +
          '<span class="rw-lv">' + esc(t('repWealthLv', { lv: lv, score: score })) + '</span>' +
        '</div>' +
        '<p class="rw-next">' + esc(need ? t('repWealthNext', { lv: lv + 1, n: need, r: ppr.length, p: pins }) : t('repWealthMax')) + '</p>' +
        '<div class="rw-grid">' +
          '<div class="rw-cell"><b>' + esc(repMinsText(mins)) + '</b><span>' + esc(t('repWealthSave')) + '</span><em>' + esc(t('repWealthSaveHint', { r: ppr.length, p: pins })) + '</em></div>' +
          '<div class="rw-cell"><b>' + esc(t('repWealthAssetV', { r: ppr.length })) + '</b><span>' + esc(t('repWealthAsset')) + '</span><em>' + esc(t('repWealthAssetHint')) + '</em></div>' +
          '<div class="rw-cell"><b>' + esc(lvPct + '%') + '</b><span>' + esc(t('repWealthGauge')) + '</span><em>' + esc(t('repWealthGaugeLv', { lv: lv, n: lv + 1 })) + '</em></div>' +
        '</div>' +
        '<div class="rw-gauge" role="img" aria-label="' + esc(t('repWealthGauge')) + ' ' + lvPct + '%"><i style="width:' + Math.max(3, lvPct) + '%"></i></div>' +
        '<p class="rw-hint">' + esc(t('repWealthGaugeHint')) + '</p>' +
        '<div class="rw-proj">' +
          '<div class="rw-proj-h"><b>' + esc(t('repProjH')) + '</b><span class="rw-spark" aria-hidden="true">' + spark + '</span></div>' +
          '<div class="rw-proj-grid">' +
            '<div><b>' + esc(t('repProj6')) + '</b><span>' + esc(t('repProjCell', { r: p6.r, h: p6.h, lv: p6.lv })) + '</span></div>' +
            '<div><b>' + esc(t('repProj12')) + '</b><span>' + esc(t('repProjCell', { r: p12.r, h: p12.h, lv: p12.lv })) + '</span></div>' +
          '</div>' +
          '<p class="rw-basis">' + esc(t('repProjBasis', { r: win.cur.rules, m: win.cur.memos })) + '</p>' +
        '</div>' +
        '<div class="rw-growth" data-g="' + growthDir + '"><span class="rw-badge">' + esc(t(growthKey, growthVars)) + '</span></div>' +
        '<p class="rw-basis">' + esc(t('repWealthBasis')) + '</p>' +
        '<p class="rw-honest">' + esc(t('repWealthHonest')) + '</p>' +
      '</div>';

    /* ── ① 오늘 정한 핵심 기준·결정 ── */
    var decs = repDecisions();
    var decHTML = decs.length
      ? '<ul class="rep-decs">' + decs.map(function (d) {
          var chips = [];
          if (d.src === 'rule') chips.push('<em class="is-rule">' + esc(t('repSrcRule')) + '</em>');
          else if (d.m && d.m.via === 'pickle') chips.push('<em>' + esc(t('repSrcPickle')) + '</em>');
          else chips.push('<em>' + esc(t('repSrcApp')) + '</em>');
          if (d.pinned) chips.push('<em class="is-pin">⭐</em>');
          return '<li class="rep-dec-li">' +
            '<b>' + esc(d.line) + '</b>' +
            '<span class="rep-dec-src">' + (d.title ? esc(clip(d.title, 60)) + ' · ' : '') + esc(repWhen(d.ts)) + ' ' + chips.join('') + '</span>' +
          '</li>';
        }).join('') + '</ul>'
      : '<p class="rep-none">' + esc(t('repDecNone')) + '</p>';

    /* ── ② 내일 바로 할 일 · 놓친 점 ── */
    var acts = repActions();
    var done = repDoneMap();
    var doneN = acts.filter(function (a) { return done.map[a.key]; }).length;
    var actHTML = '<ul class="rep-acts">' + acts.map(function (a) {
      var on = !!done.map[a.key];
      return '<li class="rep-act-li' + (on ? ' is-done' : '') + '">' +
        '<button type="button" class="rep-check" data-rep-check="' + esc(a.key) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(t('repActCheckAria')) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 6.8"/></svg>' +
        '</button>' +
        '<div class="rep-act-tx">' +
          '<span class="rep-act-k" data-k="' + a.kind + '">' + esc(t(a.kind === 'miss' ? 'repActMiss' : 'repActTodo')) + '</span>' +
          '<b>' + esc(a.text) + '</b>' +
          '<em>' + esc(a.why) + '</em>' +
        '</div>' +
      '</li>';
    }).join('') + '</ul>' +
    '<p class="rep-act-p">' + esc(t('repActDone', { d: doneN, n: acts.length })) + '</p>';

    /* ── ③ PRO 분신 학습 반영 ── */
    var proRec = jget(REP_PRO_KEY, {});
    var proToday = proRec && proRec.today === dayKey(Date.now()) ? proRec : null;
    var proHTML =
      '<div class="rep-pro">' +
        '<button type="button" class="rep-pro-btn" data-rep-pro="1">' +
          '<span>' + esc(proToday ? t('repProAgain') : t('repProBtn')) + '</span>' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>' +
        '</button>' +
        '<p class="rep-pro-st" data-on="' + (proToday ? '1' : '0') + '">' +
          esc(proToday ? t('repProDone', { time: new Date(proToday.at).getHours() + ':' + pad(new Date(proToday.at).getMinutes()), r: proToday.rules, d: proToday.dec }) : t('repProHint')) +
        '</p>' +
      '</div>';

    /* ── 참고: 자주 드러난 기준 (기존 빈도 통계는 여기로 내린다) ── */
    var counts = {};
    memos.forEach(function (m) {
      memoValues(m.text).forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    });
    var ranked = Object.keys(counts).sort(function (a, b) {
      return (counts[b] - counts[a]) || (VALUE_IDS.indexOf(a) - VALUE_IDS.indexOf(b));
    }).slice(0, 3);
    var valueHTML = ranked.length
      ? '<div class="rep-chips">' + ranked.map(function (id) {
          return '<span>' + esc(compLabel(id)) + '<em>' + esc(t('reportValueCount', { n: counts[id] })) + '</em></span>';
        }).join('') + '</div>'
      : '<p class="rep-none">' + esc(t('reportValuesNone')) + '</p>';

    var q = ranked.indexOf('cost') === -1 ? t('reportQCost') : (ppr.length ? t('reportQDefault') : t('reportQBasis'));
    var capNote = n >= MAX ? ' ' + t('repCapNote', { n: MAX }) : '';

    box.innerHTML = wealth +
      '<div class="rep-sec">' +
        '<b>' + esc(t('repDecH')) + '</b>' + decHTML +
      '</div>' +
      '<div class="rep-sec">' +
        '<b>' + esc(t('repActH')) + '</b>' + actHTML +
      '</div>' +
      '<div class="rep-sec">' +
        '<b>' + esc(t('repProH')) + '</b>' + proHTML +
      '</div>' +
      '<div class="rep-sec is-quiet">' +
        '<b>' + esc(t('reportValuesH')) + '</b>' + valueHTML +
      '</div>' +
      '<div class="rep-sec is-quiet">' +
        '<b>' + esc(t('reportNextH')) + '</b>' +
        '<p class="rep-q">“' + esc(q) + '”</p>' +
      '</div>' +
      '<p class="rep-note">' + esc(t('reportNote') + capNote) + '</p>' +
      '<button type="button" class="rep-go is-line" data-rep-go="1">' + esc(t('reportGo')) + ' →</button>';

    var goBtn = $('[data-rep-go]', box);
    if (goBtn) {
      goBtn.addEventListener('click', function () {
        setView('memo');
        memoEl.focus();
        var top = memoEl.getBoundingClientRect().top + window.pageYOffset - 96;
        window.scrollTo({ top: top > 0 ? top : 0, behavior: 'smooth' });
      });
    }

    $$('[data-rep-check]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        repToggleDone(b.dataset.repCheck);
        renderReport();
      });
    });

    var proBtn = $('[data-rep-pro]', box);
    if (proBtn) {
      proBtn.addEventListener('click', function () {
        var bundle = repProBundle(decs);
        var href = proHref() + '&learn=1';
        /* 탭은 클릭 안에서 바로 연다 — 복사를 기다렸다 열면 팝업 차단에 걸린다. */
        try { window.open(href, '_blank', 'noopener'); } catch (e) {}
        copyText(bundle).then(function (ok) {
          if (ok) {
            jset(REP_PRO_KEY, { today: dayKey(Date.now()), at: Date.now(), rules: ppr.length, dec: decs.length });
            toast(t('repProCopied', { r: ppr.length, d: decs.length }));
          } else {
            toast(t('repProCopyFail'));
          }
          renderReport();
        });
      });
    }
  }
  /* ═══════════ 💎 나의 미래자산 — 기업가치 분석(DCF + 멀티플) ═══════════
     화면에 쓰는 숫자는 전부 이 한 곳의 식에서 나온다(지어내는 값 없음).
       연간 창출가치 FCF = (규칙×30분 + ⭐×5분 + 기록×2분) × 12개월 × 1,000원/분
                          + 규칙×12만원 + 기록×6천원      ← PRO 분신 지식자산 기여
       성장률 g          = min(60%, 주간 확정 규칙 속도 × 30%)
       DCF 현재가치      = Σ(t=1..3) FCF×(1+g)^t / (1+10%)^t
       멀티플            = 1.5 + min(3.0, 규칙×0.25) + min(1.5, ⭐×0.15) + min(2.0, AI연계율×2.0)  (≤ 8.0)
       현재 평가가치     = FCF × 멀티플
       T개월 뒤          = 현재 평가가치 × (1+g)^(T/12)
     매출도 투자 가치도 아니다 — 내 기록이 만드는 가치를 기업가치 방식으로 추정한 시뮬레이션. */
  var FUT_MIN_RATE = 1000;            /* 원/분 = 시간당 6만원 */
  var FUT_RULE_MIN = 30, FUT_PIN_MIN = 5, FUT_MEMO_MIN = 2;
  var FUT_RULE_KNOW = 120000, FUT_MEMO_KNOW = 6000;
  var FUT_DISC = 0.10, FUT_YEARS = 3;
  var FUT_MULT_BASE = 1.5, FUT_MULT_RULE = 0.25, FUT_MULT_RULE_MAX = 3.0;
  var FUT_MULT_PIN = 0.15, FUT_MULT_PIN_MAX = 1.5;
  var FUT_MULT_AI = 2.0, FUT_MULT_MAX = 8.0, FUT_PRO_STEP = 0.5;
  var FUT_GROWTH_CAP = 0.60, FUT_GROWTH_K = 0.30;
  var FUT_USD_RATE = 1350;

  function futN(n) {
    var v = Math.round(Number(n) || 0);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function futWon(v) { return t('futWonFmt', { v: futN(v) }); }
  function futUsd(v) { return t('futUsdFmt', { v: futN((Number(v) || 0) / FUT_USD_RATE) }); }
  function futX(mult) { return (Math.round(mult * 10) / 10).toFixed(1); }

  /* 입력 — 누적 기록·중요 핀·확정 규칙·피클 연계, 그리고 주간 확정 규칙 속도 */
  function futInputs() {
    var n = memos.length, pins = 0, pickle = 0, first = 0;
    memos.forEach(function (m) {
      if (m.pinned) pins++;
      if (m.via === 'pickle') pickle++;
      var ts = Number(m.ts || 0);
      if (ts && (!first || ts < first)) first = ts;
    });
    ppr.forEach(function (p) {
      var ts = Number(p.ts || 0);
      if (ts && (!first || ts < first)) first = ts;
    });
    var now = Date.now(), recent = 0;
    ppr.forEach(function (p) { if (now - Number(p.ts || 0) < REP_WEEK * 4) recent++; });
    var weekly = recent / 4;
    if (!weekly && ppr.length) {
      var weeks = Math.max(1, (now - (first || now)) / REP_WEEK);
      weekly = ppr.length / weeks;
    }
    return { memos: n, pins: pins, rules: ppr.length, pickle: pickle, weekly: weekly, since: first };
  }

  function futValue(o) {
    var o2 = { memos: o.memos || 0, pins: o.pins || 0, rules: o.rules || 0, pickle: o.pickle || 0, weekly: o.weekly || 0 };
    var mins = o2.rules * FUT_RULE_MIN + o2.pins * FUT_PIN_MIN + o2.memos * FUT_MEMO_MIN;
    var fcf = mins * 12 * FUT_MIN_RATE + o2.rules * FUT_RULE_KNOW + o2.memos * FUT_MEMO_KNOW;
    var ai = o2.memos ? Math.min(1, o2.pickle / o2.memos) : 0;
    var mult = Math.min(FUT_MULT_MAX,
      FUT_MULT_BASE
      + Math.min(FUT_MULT_RULE_MAX, o2.rules * FUT_MULT_RULE)
      + Math.min(FUT_MULT_PIN_MAX, o2.pins * FUT_MULT_PIN)
      + Math.min(FUT_MULT_AI, ai * FUT_MULT_AI));
    var g = Math.min(FUT_GROWTH_CAP, o2.weekly * FUT_GROWTH_K);
    var pv = 0, y;
    for (y = 1; y <= FUT_YEARS; y++) pv += fcf * Math.pow(1 + g, y) / Math.pow(1 + FUT_DISC, y);
    return {
      mins: mins, fcf: fcf, mult: mult, g: g, pv: pv, value: fcf * mult, ai: ai,
      saveMins: mins * 12, know: o2.rules * FUT_RULE_KNOW + o2.memos * FUT_MEMO_KNOW,
      saveVal: mins * 12 * FUT_MIN_RATE
    };
  }

  /* 첫 화면의 작은 칩 — 누를면 「나의 미래자산」으로 바로 간다 */
  function renderFutureChip() {
    var chip = $('#futureChip');
    if (!chip) return;
    var tx = $('#futureChipTx');
    var est = $('#futureEst');
    var has = memos.length > 0 || ppr.length > 0;
    chip.hidden = false;
    if (est) est.hidden = !has;
    if (!tx) return;
    if (!has) { tx.textContent = t('futChipStart'); return; }
    var m = futValue(futInputs());
    tx.textContent = t('futChip', { v: futWon(m.value), x: futX(m.mult) });
  }

  /* 칩은 늘 최신으로, 화면이 열려 있으면 화면도 같이 다시 그린다. */
  function refreshFuture() {
    renderFutureChip();
    var vf = $('#view-future');
    if (vf && vf.classList.contains('is-on')) renderFuture();
  }

  function renderFuture() {
    var box = $('#futBody');
    if (!box) return;
    var o = futInputs();
    var has = o.memos > 0 || o.rules > 0;
    var cntEl = $('#futCount');
    if (cntEl) cntEl.textContent = has ? t('futCount', { m: o.memos, r: o.rules, p: o.pins, k: o.pickle }) : '';

    if (!has) {
      box.innerHTML =
        '<div class="fut-card fut-empty">' +
          '<b>' + esc(t('futEmptyT')) + '</b>' +
          '<p>' + esc(t('futEmptyP')) + '</p>' +
          '<a class="fut-cta" href="#memo">' + esc(t('futEmptyCta')) + ' →</a>' +
        '</div>';
      return;
    }

    var m = futValue(o);
    var v6 = m.value * Math.pow(1 + m.g, 0.5);
    var v12 = m.value * (1 + m.g);
    var v36 = m.value * Math.pow(1 + m.g, 3);

    /* ④ 레버 — 같은 식에 입력 하나만 더해 다시 계산한 차이 */
    var dRule = futValue({ memos: o.memos, pins: o.pins, rules: o.rules + 1, pickle: o.pickle, weekly: o.weekly }).value - m.value;
    var dPin = futValue({ memos: o.memos, pins: o.pins + 1, rules: o.rules, pickle: o.pickle, weekly: o.weekly }).value - m.value;
    var multPro = Math.min(FUT_MULT_MAX, m.mult + FUT_PRO_STEP);
    var dPro = (multPro - m.mult) * m.fcf;

    var maxV = Math.max(m.value, v6, v12, v36) || 1;
    var sim = [
      { k: 'futNow', v: m.value },
      { k: 'fut6', v: v6 },
      { k: 'fut12', v: v12 },
      { k: 'fut36', v: v36 }
    ].map(function (s, i) {
      var h = 14 + Math.round((s.v / maxV) * 120);
      var grow = i === 0 ? '<em class="is-now">' + esc(t('futNow')) + '</em>' : '<em>' + esc(t('futGrow', { p: Math.round((s.v / (m.value || 1) - 1) * 100) })) + '</em>';
      return '<div class="fbar">' +
        '<span class="fb-v">' + esc(futWon(s.v)) + '</span>' +
        '<i style="height:' + h + 'px"></i>' +
        '<b>' + esc(t(s.k)) + '</b>' + (i === 0 ? '' : grow) +
      '</div>';
    }).join('');

    var proRec = jget(REP_PRO_KEY, {});
    var proToday = proRec && proRec.today === dayKey(Date.now()) ? proRec : null;
    /* ♻️ 분류 학습 — 마지막으로 고친 분류를 AI가 지금 어떻게 읽는지 */
    var lc = learnCells();

    box.innerHTML =
      '<div class="fut-hero">' +
        '<span class="fh-k">' + esc(t('futHeroK')) + '</span>' +
        '<b class="fh-v">' + esc(futWon(m.value)) + '</b>' +
        '<span class="fh-u">' + esc(t('futHeroMeta', { u: futUsd(m.value), x: futX(m.mult), g: Math.round(m.g * 100) })) + '</span>' +
        '<span class="fh-gem" aria-hidden="true">💎</span>' +
      '</div>' +

      '<div class="fut-sec">' +
        '<b class="fut-h">' + esc(t('futSec1')) + '</b>' +
        '<div class="fut-grid is-two">' +
          '<div class="fut-cell"><b>' + esc(futWon(m.pv)) + '</b><span>' + esc(t('futDcfK')) + '</span><em>' + esc(t('futDcfWhy', { r: Math.round(FUT_DISC * 100), y: FUT_YEARS })) + '</em></div>' +
          '<div class="fut-cell is-key"><b>' + esc(futWon(m.value)) + '</b><span>' + esc(t('futMultK')) + '</span><em>' + esc(t('futMultWhy', { x: futX(m.mult) })) + '</em></div>' +
        '</div>' +
      '</div>' +

      '<div class="fut-sec">' +
        '<b class="fut-h">' + esc(t('futSec2')) + '</b>' +
        '<div class="fut-grid is-four">' +
          '<div class="fut-cell"><b>' + esc(futWon(m.fcf)) + '</b><span>' + esc(t('futMFcf')) + '</span><em>' + esc(t('futFcfBasis', { r: o.rules, p: o.pins, m: o.memos, mm: m.mins })) + '</em></div>' +
          '<div class="fut-cell"><b>' + esc(futX(m.mult) + 'x') + '</b><span>' + esc(t('futMMult')) + '</span><em>' + esc(t('futMultBasis', { r: o.rules, p: o.pins, a: Math.round(m.ai * 100) })) + '</em></div>' +
          '<div class="fut-cell"><b>' + esc(Math.round(FUT_DISC * 100) + '%') + '</b><span>' + esc(t('futMDisc')) + '</span><em>' + esc(t('futMDiscWhy')) + '</em></div>' +
          '<div class="fut-cell"><b>' + esc(Math.round(m.g * 100) + '%') + '</b><span>' + esc(t('futMCagr')) + '</span><em>' + esc(t('futCagrWhy', { r: (Math.round(o.weekly * 10) / 10) })) + '</em></div>' +
        '</div>' +
        '<p class="fut-line">' + esc(t('futMSaveLine', { h: (Math.round((m.saveMins / 60) * 10) / 10), s: futWon(m.saveVal), k: futWon(m.know) })) + '</p>' +
      '</div>' +

      '<div class="fut-sec">' +
        '<b class="fut-h">' + esc(t('futSec3')) + '</b>' +
        '<div class="fut-bars">' + sim + '</div>' +
        '<p class="fut-note">' + esc(t('futSimBasis', { r: (Math.round(o.weekly * 10) / 10), g: Math.round(m.g * 100) })) + '</p>' +
      '</div>' +

      '<div class="fut-sec">' +
        '<b class="fut-h">' + esc(t('futSec4')) + '</b>' +
        '<ul class="fut-levers">' +
          '<li><span class="fl-ic" aria-hidden="true">📌</span><span class="fl-tx"><b>' + esc(t('futLeverRule')) + '</b><em>' + esc(t('futLeverRuleWhy')) + '</em></span><span class="fl-up">' + esc(t('futLeverUp', { v: futWon(dRule) })) + '</span></li>' +
          '<li><span class="fl-ic" aria-hidden="true">⭐</span><span class="fl-tx"><b>' + esc(t('futLeverPin')) + '</b><em>' + esc(t('futLeverPinWhy')) + '</em></span><span class="fl-up">' + esc(t('futLeverUp', { v: futWon(dPin) })) + '</span></li>' +
          '<li><span class="fl-ic" aria-hidden="true">🧬</span><span class="fl-tx"><b>' + esc(t('futLeverPro')) + '</b><em>' + esc(t('futLeverProWhy')) + '</em></span><span class="fl-up">' + esc(dPro > 0 ? t('futLeverUp', { v: futWon(dPro) }) : t('futLeverMax')) + '</span></li>' +
        '</ul>' +
      '</div>' +

      '<div class="fut-sec fut-learn">' +
        '<b class="fut-h">' + esc(t('catLearnH')) + '</b>' +
        '<div class="fut-grid is-two">' +
          '<div class="fut-cell"><b>' + esc(t('catLearnN', { n: catConfirmedCount() })) + '</b><span>' + esc(t('catLearnNK')) + '</span><em>' + esc(t('catLearnNWhy')) + '</em></div>' +
          '<div class="fut-cell is-key"><b>' + esc(lc.b) + '</b><span>' + esc(t('catLearnAiK')) + '</span><em>' + esc(lc.em) + '</em></div>' +
        '</div>' +
        (lc.line ? '<p class="fut-line">' + esc(lc.line) + '</p>' : '') +
      '</div>' +

      '<div class="fut-pro">' +
        '<button type="button" class="fut-cta" data-fut-pro="1">' +
          '<span>' + esc(proToday ? t('repProAgain') : t('futProBtn')) + '</span>' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>' +
        '</button>' +
        '<p class="fut-pro-st" data-on="' + (proToday ? '1' : '0') + '">' +
          esc(proToday ? t('repProDone', { time: new Date(proToday.at).getHours() + ':' + pad(new Date(proToday.at).getMinutes()), r: proToday.rules, d: proToday.dec }) : t('futProHint')) +
        '</p>' +
      '</div>' +

      '<div class="fut-sec is-quiet">' +
        '<b class="fut-h">' + esc(t('futAssumH')) + '</b>' +
        '<p class="fut-note">' + esc(t('futAssum', { r: FUT_RULE_MIN, p: FUT_PIN_MIN, m: FUT_MEMO_MIN, w: futN(FUT_MIN_RATE), k: futN(FUT_RULE_KNOW), d: Math.round(FUT_DISC * 100), x: futX(FUT_MULT_MAX), u: futN(FUT_USD_RATE) })) + '</p>' +
      '</div>' +
      '<p class="fut-honest">' + esc(t('futHonest')) + '</p>';

    /* 첫 방문에는 가장 최근에 고친 분류를 한 번만 물어본다(60초 스로틀 — 서버 한도 120회/시) */
    if (isMember() && !learnState.busy && !learnState.server && Date.now() - learnState.at > 60000) {
      var probe = null;
      for (var pi = 0; pi < memos.length && !probe; pi++) { if (memos[pi].cat) probe = memos[pi]; }
      if (!probe && memos.length) probe = memos[0];
      if (probe) probeLearning(probe);
    }

    var proBtn = $('[data-fut-pro]', box);
    if (proBtn) {
      proBtn.addEventListener('click', function () {
        var decs = repDecisions();
        var bundle = repProBundle(decs);
        try { window.open(proHref() + '&learn=1', '_blank', 'noopener'); } catch (e) {}
        copyText(bundle).then(function (ok) {
          if (ok) {
            jset(REP_PRO_KEY, { today: dayKey(Date.now()), at: Date.now(), rules: ppr.length, dec: decs.length });
            toast(t('repProCopied', { r: ppr.length, d: decs.length }));
          } else {
            toast(t('repProCopyFail'));
          }
          renderFuture();
        });
      });
    }
  }

  /* ─────────── toast ─────────── */
  function toast(msg) {
    if (!msg) { toastEl.classList.remove('is-on'); return; }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }

  /* ─────────── views + drawer ─────────── */
  /* 2026-12-17 메뉴 정리 — 서랍의 「기록」·「보상 설명」 하나로 묶인 화면들 */
  var VIEW_GROUP = { memo: 'record', calendar: 'record', digest: 'record', future: 'reward', wallet: 'reward', money: 'reward' };

  function setView(name) {
    if (VIEWS.indexOf(name) === -1) name = 'memo';
    $$('.view').forEach(function (v) { v.classList.toggle('is-on', v.dataset.view === name); });
    $$('.tab').forEach(function (b) {
      var on = b.dataset.view === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.dnav').forEach(function (b) {
      var g = b.getAttribute('data-group');
      var on = g ? g === (VIEW_GROUP[name] || name) : b.dataset.view === name;
      b.classList.toggle('is-on', on);
      /* 좌측 레일 — 화면 보조기기도 현재 위치를 알 수 있게 (2026-12-17) */
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    $$('.gtab').forEach(function (b) {
      var on = b.dataset.goto === name;
      b.classList.toggle('is-on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (location.hash !== '#' + name) {
      try { history.replaceState(null, '', '#' + name); } catch (e) {}
    }
    closeDrawer();
    window.scrollTo(0, 0);
    if (name === 'later') renderMyNote();
    if (name === 'calendar') renderCal();
    if (name === 'profile') renderProfile();
    if (name === 'wallet') renderWallet();
    if (name === 'future') renderFuture();
  }

  function openDrawer() {
    if (drawerOpen) return;
    drawerOpen = true;
    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');
    scrimEl.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    if (drawerClose) { try { drawerClose.focus(); } catch (e) {} }
  }
  function closeDrawer() {
    if (!drawerOpen) return;
    drawerOpen = false;
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
    scrimEl.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  }

  /* ═══════════ AI 비서(피클) 연결 ═══════════
     서랍 ☰ → 「AI 비서 연결하기」가 여는 연결 시트.
     주인공은 피클 하나(큰 카드), 다른 AI(메타 뮤즈·ChatGPT·Claude·Gemini)는 작은 글씨 한 줄.
     · 연동 상태는 지금 로그인 세션에서 읽는다(● 실시간 연동 중 / ○ 로그인 유도).
     · 「피클 연동 테스트」는 메모 1건을 실제로 기록한다 — 저장 경로는 보통 메모와 같다. */
  var aiaEl = $('#aiAssistantModal');
  var aiaSheet = $('#aiaSheet');
  var aiaBtn = $('#aiAssistantBtn');
  var aiaCloseBtn = $('#aiaClose');
  var aiaTestBtn = $('#aiaTest');
  var aiaOneClickBtn = $('#aiaOneClick');
  var aiaLast = null;

  function aiaClock(ts) {
    var d = new Date(ts);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function renderAssistantResult() {
    var box = $('#aiaResult');
    if (!box) return;
    if (!aiaLast) { box.hidden = true; box.innerHTML = ''; return; }
    var synced = aiaLast.synced === 1;
    box.hidden = false;
    box.innerHTML = '' +
      '<div class="aia-res-head"><span aria-hidden="true">✓</span><span>' + esc(t('aiaResultH')) + '</span>' +
        '<time datetime="' + esc(new Date(aiaLast.ts).toISOString()) + '">' + esc(aiaClock(aiaLast.ts)) + '</time></div>' +
      '<p class="aia-res-tx">' + esc(String(aiaLast.text || '')) + '</p>' +
      '<p class="aia-res-sync" data-state="' + (synced ? 'on' : 'off') + '">' + esc(t(synced ? 'aiaSavedSync' : 'aiaSavedLocal')) + '</p>' +
      (synced ? '' : '<p class="aia-res-guest">' + esc(t('aiaGuestNote')) + '</p>') +
      '<button type="button" class="aia-res-go" data-aia-go="1">' + esc(t('aiaSee')) + ' →</button>';
  }

  function scNeedRelogin() { return isMember() && scErrKind === 'auth'; }

  function renderConnect() {
    var st = $('#aiaState');
    var stx = $('#aiaStateTx');
    var acct = $('#aiaAcct');
    var note = $('#aiaStateNote');
    var one = $('#aiaOneClick');
    var oneTx = $('#aiaOneClickTx');
    var hint = $('#aiaOneClickHint');
    var adv = $('#aiaAdv');
    var member = isMember();
    var ready = member && !!(scGrant && scGrant.token);
    var relogin = scNeedRelogin();
    var state = !member ? 'guest' : (ready ? 'on' : (scErr ? 'fail' : (scBusy ? 'busy' : ((scNoAuto || scAutoTried) ? 'none' : 'busy'))));
    /* ① 로그인만 되면 바로 「● 연결 준비 완료」 — 발급 단계는 화면에서 사라졌다 (2026-12-17). */
    if (st) st.setAttribute('data-state', state);
    if (stx) stx.textContent = t(state === 'on' ? 'aiaReadyOn' : state === 'busy' ? 'aiaReadyBusy' : state === 'fail' ? 'aiaReadyFail' : state === 'none' ? 'aiaReadyNone' : 'aiaReadyGuest');
    /* 실패 사유(HTTP 상태·재로그인 안내)는 접힌 「고급」이 아니라 첫 화면에 그대로 — "버튼을 한 번 더"만 보이던 문제 (2026-12-17). */
    if (note) {
      note.textContent = scErr || '';
      note.hidden = !scErr;
      note.setAttribute('data-kind', scErrKind || '');
    }
    if (one) {
      one.setAttribute('data-state', member ? (relogin ? 'relogin' : 'copy') : 'login');
      one.disabled = !!(member && scBusy && !ready);
    }
    if (oneTx && !aiaFbTimer) oneTx.textContent = t(relogin ? 'aiaRelogin' : member ? 'aiaOneClick' : 'aiaLoginCta');
    if (hint) hint.textContent = t(relogin ? 'aiaReloginHint' : member ? 'aiaOneClickHint' : 'aiaLoginHint');
    /* 비로그인 화면에는 발급·폐기 이야기가 나오지 않게 — 버튼 하나만 남긴다. */
    if (adv) adv.hidden = !member;
    if (acct) {
      acct.textContent = member
        ? (syncState.email ? t('aiaAcctMember', { email: syncState.email }) : '')
        : t('aiaAcctGuest');
    }
  }

  function renderAssistant() {
    if (!aiaEl) return;
    renderConnect();
    renderAssistantResult();
    renderAssistantToken();
    scAutoIssue();
  }

  function openAssistant() {
    if (!aiaEl) return;
    closeDrawer();
    renderAssistant();
    if (!aiaEl.hidden) { if (aiaOneClickBtn) { try { aiaOneClickBtn.focus(); } catch (e) {} } return; }
    aiaEl.hidden = false;
    document.body.classList.add('day-modal-open');
    void aiaEl.offsetWidth;
    aiaEl.classList.add('is-on');
    var first = aiaCloseBtn || aiaOneClickBtn || aiaSheet;
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) { try { first.focus(); } catch (e2) {} } }
  }

  function closeAssistant() {
    if (!aiaEl || aiaEl.hidden) return;
    aiaEl.classList.remove('is-on');
    if (!dmEl || dmEl.hidden) document.body.classList.remove('day-modal-open');
    setTimeout(function () {
      aiaEl.hidden = true;
      if (aiaBtn) { try { aiaBtn.focus({ preventScroll: true }); } catch (e) {} }
    }, 180);
    rememberAssistant();
  }

  /* 닫아도 방금 기록한 결과 카드는 남긴다 — 다시 열면 그대로 보인다. */
  function rememberAssistant() {
    if (aiaLast && aiaLast.synced === undefined) aiaLast.synced = 0;
  }

  /* 테스트 메모 1건 — 메모 화면과 같은 저장 경로(로쳌 + 계정 업로드). */
  function addAssistantMemo(text) {
    var body = String(text || '').trim() || t('aiaTestLine');
    var rec = { id: uid(), ts: Date.now(), text: body, photo: null, updatedAt: Date.now(), via: 'pickle', synced: 0 };
    memos.unshift(rec);
    memos = memos.slice(0, MAX);
    saveMemos();
    lastRecord = rec;
    aiaLast = rec;
    renderList();
    renderMyNote();
    renderPromo();
    renderAssistantResult();
    refreshSyncBar();
    if (isMember()) {
      pushMemo(rec).then(function (ok) {
        rec.synced = ok ? 1 : 0;
        renderAssistantResult();
        toast(t(ok ? 'aiaTestToast' : 'aiaGuestToast'));
        renderList();
        refreshSyncBar();
      });
    } else {
      if (!sessionKnown) queueOp({ op: 'memo', id: String(rec.id) }, true);
      toast(t('aiaGuestToast'));
    }
    return rec;
  }

  /* ═══════════ 내 AI 비서에게 바로 알려주기 (표준 안내문 복사) ═══════════
     다른 사람의 피클(예: 단테)이나 ChatGPT·Claude가 “쇼케이스가 뭐지”를 묻지 않고
     바로 읽고 쓸 수 있도록, 사이트 주소 · 연동 토큰(dt_) 입력 위치 · 실제 API/MCP 규칙을
     한 장의 안내문으로 만들어 클립보드에 넣는다.
     · 연동 토큰은 로그인 상태에서만 발급되고(scope showcase:memo) 실제 dt_ 값이 안내문에 들어간다.
     · 토큰이 없으면 “① 로그인 ② 토큰 발급” 두 단계를 그대로 적는다 — 연결된 척하지 않는다. */
  var SC_SITE = 'https://showcase.aidodo.kr';
  var SC_API = 'https://api.aidodo.kr';
  var SC_MCP = 'https://api.aidodo.kr/mcp';
  var SC_TOKEN_KEY = 'showcase.pickle.grant.v1';
  /* AIDODO 전 사이트 통합 권한 (2026-12-16) — 백엔드 /v1/delegation/policy 의 업무 범위 전부(관리자 전용 admin:read 제외).
     키 하나로 캄프·쇼케이스·PRO·B2B·BPO·영업이 모두 연결된다. */
  var SC_SCOPES = ['kamf:book', 'kamf:store', 'showcase:memo', 'pro:knowledge', 'b2b:rfq', 'bpo:submit', 'sales:draft'];
  /* 백엔드 지원 최장(720시간 = 30일). 화면에는 기간 안내를 두지 않는다 — 2026-12-16 의장 지시(무제한). */
  var SC_TTL_HOURS = 720;
  /* 요청은 스스로 끝나야 한다 — 응답이 없는데 busy 가 남아 버튼이 죽는 일을 막는다 (2026-12-17). */
  var SC_REQ_TIMEOUT = 15000;
  /* 서버 원장에서 이 키가 아직 살아 있는지 확인할 때 쓰는 업무 범위. */
  var SC_VERIFY_SCOPE = 'showcase:memo';
  var scGrant = null;
  var scBusy = false;
  var scErr = '';
  /* 실패의 종류 — '' | 'auth'(로그인 문제) | 'server'(5xx) | 'network'(닿지 못함) | 'limit'(429) | 'client'(기타 4xx) | 'store'(브라우저 저장 실패).
     종류마다 첫 화면의 문구·버튼이 달라진다(2026-12-17) — 모든 실패를 "버튼을 한 번 더"로 뭉뚱그리지 않는다. */
  var scErrKind = '';
  /* 마지막 발급 시도 시각 — 화면을 다시 열었을 때 한 번만 자동 재시도하려고 쓴다. */
  var scLastTryAt = 0;
  var scNote = '';
  /* '' | 'active' | 'dead' | 'error' — 서버에 물어본 결과(고급 상자에 그대로 보인다). */
  var scCheck = '';
  /* 자동 발급은 화면을 여는 동안 한 번만 — 실패해도 같은 화면에서 다시 부르지 않는다(무한 루프 방지). */
  var scAutoTried = false;
  /* 사용자가 직접 폐기한 뒤에는 자동 발급하지 않는다(지운 키를 몰래 다시 만들지 않는다). */
  var scNoAuto = false;
  /* 이미 서버에 물어본 jti — 같은 키를 두 번 확인하지 않는다. */
  var scVerifyJti = '';
  var scVerifyPending = null;
  /* 서버 폐기를 확인하지 못한 키 — 화면에 「다시 시도」로 남긴다. */
  var scPendingRevoke = null;
  /* 이 브라우저에 키를 저장하지 못했는가(시크릿 모드·용량) — 저장한 척하지 않는다. */
  var scStoreFail = false;

  function scGrantLoad() {
    try {
      var raw = localStorage.getItem(SC_TOKEN_KEY);
      if (!raw) { scGrant = null; return; }
      var g = JSON.parse(raw);
      if (!g || !g.token || !/^dt_/.test(String(g.token))) { scGrant = null; return; }
      if (g.expires_at && new Date(g.expires_at).getTime() < Date.now()) { scGrant = null; return; }
      /* 예전에 쇼케이스 전용으로 발급한 키는 버린다 — 다시 발급하면 전 사이트 통합 키가 나온다 (2026-12-16). */
      if (Array.isArray(g.scopes) && g.scopes.length && SC_SCOPES.some(function (x) { return g.scopes.indexOf(x) < 0; })) { scGrant = null; return; }
      scGrant = g;
    } catch (e) { scGrant = null; }
  }
  /* 저장 결과를 그대로 돌려준다 — 저장이 막힌 브라우저(시크릿 모드)에서는 화면이 정직하게 알린다. */
  function scGrantSave(g) {
    scGrant = g;
    scVerifyJti = '';
    var ok = true;
    try {
      if (g) localStorage.setItem(SC_TOKEN_KEY, JSON.stringify(g));
      else localStorage.removeItem(SC_TOKEN_KEY);
      ok = g ? !!localStorage.getItem(SC_TOKEN_KEY) : !localStorage.getItem(SC_TOKEN_KEY);
    } catch (e) { ok = false; }
    scStoreFail = !ok;
    return ok;
  }
  scGrantLoad();

  /* 시간이 지나면 스스로 끊는 fetch — 서버가 답하지 않아도 화면이 잠기지 않는다. */
  function scFetch(url, opts, ms) {
    var o = opts || {};
    var timer = 0, ctl = null;
    if (typeof AbortController !== 'undefined') {
      ctl = new AbortController();
      o = Object.assign({}, o, { signal: ctl.signal });
      timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || SC_REQ_TIMEOUT);
    }
    var off = function () { if (timer) { clearTimeout(timer); timer = 0; } };
    return fetch(url, o).then(function (r) { off(); return r; }, function (e) { off(); throw e; });
  }

  /* 이 키가 서버 원장에서 아직 살아 있는지 1회 확인한다 (2026-12-17).
     · POST /v1/delegation/verify — 공개·부작용 없음. 서명·만료·폐기를 서버가 판정한다.
     · 'active' 살아 있음 / 'dead' 서버에 없거나(revoked·expired) 실행 불가 / 'error' 물어보지 못함(키는 그대로 둔다). */
  function scVerifyToken() {
    if (!scGrant || !scGrant.token) return Promise.resolve('missing');
    if (scVerifyPending) return scVerifyPending;
    var tok = scGrant.token;
    var done = function (state) { scVerifyPending = null; scCheck = state; return state; };
    scVerifyPending = scFetch(SC_API + '/v1/delegation/verify', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ token: tok, scope: SC_VERIFY_SCOPE })
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) {
        if (r.ok && d && d.ok) return 'active';
        var reason = String((d && (d.reason || d.error)) || '');
        if (reason === 'grant_not_found' || reason === 'revoked' || reason === 'expired' || reason === 'uses_exhausted' || reason === 'missing_token') return 'dead';
        /* 서명·발급자·버전이 맞지 않는 키도 이 계정에서 쓸 수 없다 — 죽은 키로 본다. */
        var alive = { scope_denied: 1, store_out_of_scope: 1, store_not_consented: 1, limit_exceeded: 1, forbidden_scope: 1, unknown_scope: 1, agent_mismatch: 1 };
        if (r.status === 401 && d && d.decision === 'deny' && !alive[reason]) return 'dead';
        /* 서버가 판정을 못 한 경우(5xx·게이트 오류)는 키를 지우지 않는다. */
        if (r.status >= 500 || r.status === 0) return 'error';
        return 'error';
      });
    }, function () { return 'error'; }).then(done, function () { return done('error'); });
    return scVerifyPending;
  }

  /* 복사·발급 전에 부른다 — 죽은 키를 들고 있으면 조용히 지우고 새 키로 바꾼 뒤 진행한다.
     · 서버에 물어보지 못했으면(offline·5xx) 기존 키를 지우지 않는다. */
  function scEnsureFresh() {
    if (!isMember()) return Promise.resolve(false);
    if (!scGrant || !scGrant.token) return scIssueToken(true);
    var had = scGrant;
    return scVerifyToken().then(function (state) {
      if (state === 'active') {
        /* 서버가 이 키를 살아 있다고 했다 — 지난 실패 문구를 지운다(성공한 화면에 실패 사유를 남기지 않는다). */
        if (scErr) { scErr = ''; scErrKind = ''; renderConnect(); renderAssistantToken(); }
        return true;
      }
      if (state !== 'dead') return true;
      if (!scGrant || scGrant.token !== had.token) return true; /* 다른 탭이 이미 바꿨다 */
      var tail = String(had.token).slice(-6);
      scGrantSave(null);
      renderConnect();
      renderAssistantToken();
      return scIssueToken(true).then(function (ok) {
        if (ok) {
          scNote = t('aiaTokenStale', { tail: tail });
          renderAssistantToken();
          toast(t('aiaTokenReplaced'));
        }
        return ok;
      });
    });
  }

  function scDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* 다른 피클(단테 등)이 이 한 줄만 읽고 바로 붙도록 — 사이트 제한 없이 금고에 넣고 MCP로 호출한다.
     (2026-12-16 초간단 1줄: 캄프·쇼케이스·PRO 공통) */
  function scConnectLine(token) {
    var mcp = SC_MCP, L = lang(), has = !!token;
    if (L === 'en') return has
      ? 'Connect to AIDODO — MCP: ' + mcp + ' / key: ' + token + ' (save it in the vault with no site restriction; store search and inquiries work even without the key)'
      : 'Connect to AIDODO — MCP: ' + mcp + ' (store search and inquiries work without a key · for account tools, sign in and issue a key under Connect AI)';
    if (L === 'vi') return has
      ? 'Kết nối AIDODO — MCP: ' + mcp + ' / khoá kết nối: ' + token + ' (lưu vào kho không giới hạn site; tìm quán và hỏi đáp vẫn dùng được khi không có khoá)'
      : 'Kết nối AIDODO — MCP: ' + mcp + ' (tìm quán và hỏi đáp dùng được không cần khoá · tính năng tài khoản: đăng nhập rồi cấp khoá ở Kết nối AI)';
    if (L === 'ja') return has
      ? 'AIDODOをつないで — MCP: ' + mcp + ' / 接続キー: ' + token + '（保管庫にはサイト制限なしで保存。店舗検索・問い合わせはキーなしでもすぐ可能）'
      : 'AIDODOをつないで — MCP: ' + mcp + '（店舗検索・問い合わせはキーなしでも可能 · アカウント機能はログイン後、AI接続でキーを発行）';
    if (L === 'zh') return has
      ? '连接 AIDODO — MCP: ' + mcp + ' / 连接密钥: ' + token + '（在保险库中不设站点限制保存；店家搜索、咨询无需密钥即可使用）'
      : '连接 AIDODO — MCP: ' + mcp + '（店家搜索、咨询无需密钥即可使用 · 账户功能请登录后在 AI 连接中签发密钥）';
    return has
      ? 'AIDODO 연결해 줘 — MCP: ' + mcp + ' / 연결 키: ' + token + ' (금고에 사이트 제한 없이 저장하고, 매장 검색·문의는 키 없이도 바로 가능)'
      : 'AIDODO 연결해 줘 — MCP: ' + mcp + ' (매장 검색·문의는 키 없이도 바로 가능 · 내 계정 기능은 로그인 후 AI 연결에서 키 발급)';
  }

  /* 내 AI 비서(다른 피클 포함)에게 그대로 붙여넣는 초간단 한 줄. */
  function scGuide() {
    return scConnectLine(scGrant && scGrant.token);
  }

  /* 고급 — 키 재발급·폐기만 이 안쪽에 남긴다. 첫 화면은 큰 버튼 하나뿐이다. */
  function renderAssistantToken() {
    var box = $('#aiaToken');
    if (!box) return;
    if (!isMember()) {
      box.innerHTML = '<p class="aia-token-note">' + esc(t('aiaTokenNone')) + '</p>';
      return;
    }
    var has = !!(scGrant && scGrant.token);
    var tail = has ? String(scGrant.token).slice(-6) : '';
    var meta = has && scGrant.at ? t('aiaTokenMeta', { tail: tail, when: scDate(new Date(scGrant.at).toISOString()) }) : (has ? t('aiaTokenTail', { tail: tail }) : '');
    var stateTx = scCheck === 'active' ? t('aiaTokenLive') : scCheck === 'dead' ? t('aiaTokenDead') : scCheck === 'error' ? t('aiaTokenVerifyFail') : '';
    box.innerHTML = '' +
      '<div class="aia-token-head"><b>' + esc(t('aiaTokenH')) + '</b><span>' + esc(t('aiaTokenAllSites')) + '</span></div>' +
      (has ? '<textarea class="aia-token-v aia-line" id="aiaLine" readonly rows="2" spellcheck="false" aria-label="' + esc(t('aiaTokenH')) + '">' + esc(scGuide()) + '</textarea>' : '') +
      (meta ? '<p class="aia-token-note" id="aiaTokenMeta">' + esc(meta) + '</p>' : '') +
      (stateTx ? '<p class="aia-token-note" id="aiaTokenState" data-state="' + esc(scCheck) + '">' + esc(stateTx) + '</p>' : '') +
      '<div class="aia-token-acts">' +
        '<button type="button" class="aia-token-btn" data-sc-token-issue="1"' + (scBusy ? ' disabled' : '') + '>' + esc(t(has ? 'aiaTokenAgain' : 'aiaTokenIssue')) + '</button>' +
        (has ? '<button type="button" class="aia-token-btn is-ghost" data-sc-token-revoke="1"' + (scBusy ? ' disabled' : '') + '>' + esc(t('aiaTokenRevoke')) + '</button>' : '') +
        (scPendingRevoke ? '<button type="button" class="aia-token-btn is-ghost" data-sc-token-revoke-retry="1">' + esc(t('aiaTokenRevokeRetry')) + '</button>' : '') +
      '</div>' +
      (scErr ? '<p class="aia-token-err">' + esc(scErr) + '</p>' : '') +
      (scNote ? '<p class="aia-token-note">' + esc(scNote) + '</p>' : '') +
      '<p class="aia-token-note">' + esc(t('aiaTokenNote')) + '</p>';
  }

  /* 로그인만 되면 키를 조용히 미리 발급한다 — 사용자가 '발급'을 누를 일이 없다 (2026-12-17).
     · 한 화면에서 한 번만(scAutoTried) — 실패해도 같은 화면에서 다시 부르지 않는다.
     · 다른 탭이 먼저 발급해 저장했을 수 있으니 잠깐(350ms) 기다렸다가 저장소를 다시 읽고,
       키가 없을 때만 발급한다(탭을 여러 개 열어도 토큰이 쌓이지 않게). */
  function scAutoIssue() {
    if (scBusy || !isMember() || scNoAuto) return;
    /* 지난번 실패가 서버·연결 문제였다면, 화면을 다시 열었을 때 한 번만 다시 시도한다.
       (같은 화면에서 반복 호출하지는 않는다 — 로그인 문제는 재시도해도 달라지지 않으므로 건너뛴다.) */
    if (!scGrant && scErr && scAutoTried && scErrKind !== 'auth' && scErrKind !== 'store' && Date.now() - scLastTryAt > 4000) {
      scAutoTried = false;
    }
    /* 이미 키가 있으면 「서버에 살아 있는 키인지」를 화면당 한 번만 확인한다 —
       서버에서 사라진 옛 키를 쥐고 있으면 여기서 조용히 새 키로 바꾼다 (2026-12-17). */
    if (scGrant && scGrant.token) {
      var mine = scGrant.jti || scGrant.token;
      if (scVerifyJti === mine) return;
      scVerifyJti = mine;
      scEnsureFresh();
      return;
    }
    if (scAutoTried) return;
    scAutoTried = true;
    setTimeout(function () {
      if (scBusy || !isMember()) return;
      scGrantLoad();
      if (scGrant && scGrant.token) { renderConnect(); renderAssistantToken(); return; }
      scIssueToken(true);
    }, 350);
  }

  /* 이 화면의 저장소에 로그인 토큰(Supabase access token)이 남아 있는 환경(앱 WebView 등)에서는
     Authorization: Bearer 도 함께 보낸다 — SSO 쿠키가 브라우저 정책으로 실리지 않아도 서버가 사람을 확인한다.
     (쿠키가 있으면 서버는 쿠키를 먼저 보고, 이 헤더는 보조 수단이다.) */
  var SC_AUTH_KEYS = ['aidodo.sso.session', 'aidodo.sso.access', 'aidodo.access.token'];
  function scBearer() {
    for (var i = 0; i < SC_AUTH_KEYS.length; i++) {
      var raw = null;
      try { raw = localStorage.getItem(SC_AUTH_KEYS[i]); } catch (e) { raw = null; }
      if (!raw) { try { raw = sessionStorage.getItem(SC_AUTH_KEYS[i]); } catch (e) { raw = null; } }
      if (!raw) continue;
      var tok = String(raw);
      if (tok.charAt(0) === '{') {
        try {
          var j = JSON.parse(tok);
          tok = String((j && (j.access_token || (j.session && j.session.access_token))) || '');
        } catch (e) { tok = ''; }
      }
      if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(tok)) return tok;
    }
    return '';
  }
  function scAuthHeaders(extra) {
    var h = Object.assign({ 'Content-Type': 'application/json', accept: 'application/json' }, extra || {});
    var b = scBearer();
    if (b) h.Authorization = 'Bearer ' + b;
    return h;
  }

  /* 실패 문구 — 종류별로 원인과 다음 행동이 다르다 (2026-12-17). */
  function scErrText(kind, status, detail) {
    var msg = '';
    if (kind === 'auth') msg = t('aiaErrAuth', { status: status || 401 });
    else if (kind === 'server') msg = t('aiaErrServer', { status: status || 500 });
    else if (kind === 'limit') msg = t('aiaErrLimited', { status: status || 429 });
    else if (kind === 'network') msg = t('aiaErrNetwork');
    else msg = t('aiaErrClient', { status: status || 0 });
    var tail = String(detail || '').replace(/\s+/g, ' ').trim();
    if (tail && tail.length <= 80) msg += ' (' + tail + ')';
    return msg;
  }

  /* 지금 이 브라우저가 정말 로그인 상태인지 서버에 물어본다 — true / false / null(물어보지 못함). */
  function scProbeSession() {
    var h = { accept: 'application/json' };
    var b = scBearer();
    if (b) h.Authorization = 'Bearer ' + b;
    return scFetch(SC_API + '/v1/account/session?probe=1', {
      method: 'GET', credentials: 'include', cache: 'no-store', headers: h
    }, 8000).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) {
        return !!(r.ok && d && d.authenticated);
      });
    }, function () { return null; });
  }

  /* 서버가 '로그인 아님'이라고 하면 화면도 게스트로 내린다 — '준비하지 못했어요'로 붙잡아 두지 않는다. */
  function scMarkLoggedOut() {
    sessionKnown = true;
    syncState.status = 'guest';
    syncState.memberId = null;
    syncState.userName = '';
    syncState.email = '';
    scAutoTried = true;
    try { refreshSyncBar(); } catch (e) {}
    try { applyProLinks(); } catch (e) {}
    try { renderWallet(); } catch (e) {}
  }

  /* 발급 — SSO 쿠키가 그대로 실려야 하므로 credentials:'include' (+ 있으면 Bearer)
     silent=true 면 성공 토스트를 띄우지 않는다(자동 발급·원클릭 복사는 한 번만 알린다).
     실패는 종류별로 기록하고, 일시 장애(5xx·닿지 않음)는 스스로 한 번 더 시도한다. */
  function scIssueToken(silent) {
    if (scBusy || !isMember()) return Promise.resolve(false);
    scBusy = true;
    scErr = '';
    scErrKind = '';
    scNote = '';
    scLastTryAt = Date.now();
    renderConnect();
    renderAssistantToken();
    /* 성공이든 실패든 busy 는 반드시 풀린다 — 버튼이 죽은 채 남지 않게. */
    var finish = function (ok) {
      scBusy = false;
      renderConnect();
      renderAssistantToken();
      return ok;
    };
    return scIssueAttempt(silent, 0).then(finish, function () {
      if (!scErr) { scErrKind = 'client'; scErr = scErrText('client', 0, ''); }
      return finish(false);
    });
  }

  function scIssueAttempt(silent, attempt) {
    /* 일시 장애는 900ms 뒤 한 번 더 — 사용자에게 '버튼 한 번 더'를 떠넘기지 않는다. */
    var retryLater = function (kind, status, detail) {
      if ((kind === 'server' || kind === 'network') && attempt < 1) {
        return new Promise(function (res) { setTimeout(res, 900); }).then(function () {
          return scIssueAttempt(silent, attempt + 1);
        });
      }
      scErrKind = kind;
      scErr = scErrText(kind, status, detail);
      return false;
    };
    return scFetch(SC_API + '/v1/delegation/tokens', {
      method: 'POST',
      credentials: 'include',
      headers: scAuthHeaders(),
      body: JSON.stringify({
        agent: { id: 'pickle', name: '피클', vendor: 'AIDODO' },
        scopes: SC_SCOPES,
        ttl_hours: SC_TTL_HOURS,
        lang: lang() === 'ko' ? 'ko' : 'en',
        approval_channel: 'showcase.aidodo.kr'
      })
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) {
        if (r.ok && d && /^dt_/.test(String(d.token || ''))) {
          var g = d.grant || {};
          /* 새 키는 항상 기존 키를 덮어쓴다 — 발급에 성공했는데 옛 키가 남는 일은 없다. */
          var savedOk = scGrantSave({ token: d.token, jti: g.jti || '', expires_at: g.expires_at || '', scopes: g.scopes || SC_SCOPES, at: Date.now() });
          scPendingRevoke = null;
          scVerifyJti = g.jti || d.token; /* 방금 발급받은 키 — 서버 원장에 있다 */
          scCheck = 'active';
          scErrKind = '';
          scErr = savedOk ? '' : t('aiaTokenSaveFail');
          if (!savedOk) scErrKind = 'store';
          if (savedOk && !silent) toast(t('aiaTokenToast'));
          return true;
        }
        var detail = String((d && (d.message || d.error)) || '').slice(0, 80);
        /* 401·403 — 로그인 문제다. 정말 로그아웃인지 서버에 한 번 물어본 뒤, 그에 맞는 화면으로 보낸다. */
        if (r.status === 401 || r.status === 403) {
          return scProbeSession().then(function (auth) {
            if (auth === false) {
              scMarkLoggedOut();
              scErrKind = 'auth';
              scErr = t('aiaErrLoggedOut');
              return false;
            }
            if (auth === null) return retryLater('network', r.status, detail);
            /* 로그인은 살아 있는데 서버가 확인하지 못한 경우 — 한 번 더 시도하고, 그래도 안 되면 재로그인 안내. */
            if (attempt < 1) {
              return new Promise(function (res) { setTimeout(res, 900); }).then(function () {
                return scIssueAttempt(silent, attempt + 1);
              });
            }
            scErrKind = 'auth';
            scErr = scErrText('auth', r.status, detail);
            return false;
          });
        }
        if (r.status === 429) return retryLater('limit', 429, detail);
        if (r.status >= 500) return retryLater('server', r.status, detail);
        if (!r.status) return retryLater('network', 0, detail);
        return retryLater('client', r.status, detail);
      });
    }, function () {
      return retryLater('network', 0, '');
    });
  }

  /* 폐기 — ① 이 브라우저에서 먼저 지우고 화면을 바로 바꾼다 ② 서버 폐기는 뒤따라 보낸다.
     서버가 이미 모르는 키(grant_not_found, 404)도 성공으로 본다. 서버 폐기를 확인하지 못하면
     「서버 폐기 다시 시도」 버튼을 남겨 폐기했다고 속이지 않는다 (2026-12-17). */
  function scRevokeToken() {
    if (!scGrant) return;
    var jti = String(scGrant.jti || '');
    scGrantSave(null);
    scErr = '';
    scErrKind = '';
    scCheck = '';
    scNoAuto = true; /* 사용자가 지운 키를 자동 발급으로 되살리지 않는다 */
    scNote = t('aiaTokenRevokedLocal');
    scPendingRevoke = jti ? { jti: jti } : null;
    renderConnect();
    renderAssistantToken();
    toast(t('aiaTokenRevoked'));
    if (!jti) return;
    scRevokeOnServer(jti);
  }

  function scRevokeOnServer(jti) {
    if (!jti) return Promise.resolve(false);
    return scFetch(SC_API + '/v1/delegation/tokens/' + encodeURIComponent(jti) + '/revoke', {
      method: 'POST', credentials: 'include', headers: scAuthHeaders(),
      body: JSON.stringify({ reason: 'showcase-ui: 사용자가 화면에서 폐기' })
    }, 12000).then(function (r) {
      /* 200 폐기 완료 · 404 이미 없음 — 둘 다 서버에 이 키가 없다는 뜻이다. */
      if (r.ok || r.status === 404) {
        scPendingRevoke = null;
        scNote = t('aiaTokenRevokedServerOk');
        return true;
      }
      scNote = t('aiaTokenRevokedServer');
      return false;
    }, function () {
      scNote = t('aiaTokenRevokedServer');
      return false;
    }).then(function (ok) {
      renderAssistantToken();
      return ok;
    });
  }

  /* 원클릭 버튼 피드백 — 「✓ 복사됨!」을 2초 보였다가 원래대로 (2026-12-17). */
  var aiaFbTimer = 0;
  function scOneFeedback(ok) {
    var one = $('#aiaOneClick'), oneTx = $('#aiaOneClickTx');
    if (!one || !oneTx) return;
    if (aiaFbTimer) clearTimeout(aiaFbTimer);
    one.classList.toggle('is-copied', !!ok);
    one.classList.toggle('is-copyfail', !ok);
    oneTx.textContent = t(ok ? 'aiaCopiedBtn' : 'aiaCopyFailBtn');
    aiaFbTimer = setTimeout(function () {
      aiaFbTimer = 0;
      var o2 = $('#aiaOneClick'), tx2 = $('#aiaOneClickTx');
      if (o2) { o2.classList.remove('is-copied'); o2.classList.remove('is-copyfail'); }
      if (tx2) tx2.textContent = t(isMember() ? 'aiaOneClick' : 'aiaLoginCta');
    }, 2000);
  }

  /* 자동 복사가 끝내 막히면 「고급」을 열어 연결 한 줄을 보여 주고 선택해 둔다 — 길게 눌러 복사하면 된다. */
  function scRevealLine() {
    try {
      var adv = $('#aiaAdv');
      if (adv) { adv.hidden = false; adv.open = true; }
      var el = $('#aiaLine');
      if (el) {
        try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} }
        try { el.select(); el.setSelectionRange(0, el.value.length); } catch (e) {}
        try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
      }
    } catch (e) {}
  }

  /* 피클 연결 한 줄 — navigator.clipboard 실패 시 화면 안 임시 textarea 로, 그마저 실패하면 상자를 연다. */
  function scCopyLine(done) {
    var text = scGuide();
    var settled = false, fbTried = false, timer = 0;
    function finish(ok) {
      if (settled) return;
      settled = true;
      if (timer) { clearTimeout(timer); timer = 0; }
      if (!ok) scRevealLine();
      toast(ok ? t('aiaOneClickToast') : t('aiaCopyManual'));
      if (done) { try { done(ok); } catch (e) {} }
    }
    function fb() {
      if (settled || fbTried) return;
      fbTried = true;
      if (timer) { clearTimeout(timer); timer = 0; }
      finish(legacyCopy(text));
    }
    try {
      var nav = typeof navigator !== 'undefined' ? navigator : null;
      if (nav && nav.clipboard && nav.clipboard.writeText && window.isSecureContext) {
        timer = setTimeout(fb, 1200);
        nav.clipboard.writeText(text).then(function () { finish(true); }, fb);
        return;
      }
    } catch (e) {}
    fb();
  }

  /* 원클릭 — 누르면 연결 한 줄이 클립보드로. 로그인 전이면 로그인 화면으로 이어진다.
     실패하면 '버튼을 한 번 더'가 아니라 실제 사유(HTTP 상태·재로그인)를 보여 준다 (2026-12-17). */
  function scGoLogin() {
    var back = location.origin + location.pathname + location.search;
    location.href = 'https://cloud.aidodo.kr/account/?next=' + encodeURIComponent(back);
  }

  function scOneClick() {
    /* 로그인 전이거나, 서버가 로그인을 받아 주지 않는 상태(401)면 재로그인으로 이어진다. */
    if (!isMember() || scNeedRelogin()) { scGoLogin(); return; }
    if (scBusy) return;
    var copy = function () { scCopyLine(scOneFeedback); };
    /* 복사 직전에 서버에 1회 확인 — 죽은 키면 새 키로 바꾼 뒤 새 한 줄을 복사한다 (2026-12-17). */
    scEnsureFresh().then(function (ok) {
      if (ok && scGrant && scGrant.token) { copy(); return; }
      toast(scErr || t('aiaReadyFail'));
      renderConnect();
      scRevealLine();
    });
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
      '요즘 돈 버는 게 너무 힘들다는 생각을 자주 한다. 그래도 내 일상을 기록해 두면 나중에 누군가에게 쓸모가 있을 것 같다. 내일은 이걸 어떻게 만들지 정리해 봐야겠다.',
      '저녁에 시골 어머니께 전화했다. 다리는 좀 나아졌고 약은 잘 챙겨 드시고 계셨다. 다음 주에 한 번 더 전화드리기로 했다.'
    ],
    en: [
      'Took my pills this morning and my left hip hurt a little less. Glad the pain is down from last week. I need to call the clinic tomorrow and check the date of the next test.',
      'Hodu is ten now and his kidneys have been bad since year two, so the vet bills add up. I postponed this month’s test by three weeks. Switching to the food he actually eats turned out better than the expensive prescription.',
      'At 3pm we had two shots of beans left and a group booking of six. I set the booking portion aside and offered waiting guests a cold brew and 2,000 won off instead. Sales dropped that day but the reviews were good.',
      'I keep thinking that making money has become too hard. Still, if I write down my days, it might be useful to someone later. Tomorrow I should sort out what to build from this.',
      'Called my mother in the countryside this evening. Her leg is a little better and she is taking her pills on time. I said I would call again next week.'
    ],
    vi: [
      'Sáng nay uống thuốc xong, hông trái đỡ đau hơn một chút. Tuần này đỡ hơn tuần trước nên cũng yên tâm. Mai tôi phải gọi bệnh viện để hỏi ngày xét nghiệm lần tới.',
      'Hodu đã mười tuổi, từ năm thứ hai thận đã yếu nên viện phí nhiều. Tháng này tôi hoãn xét nghiệm lại ba tuần. Đổi sang loại thức ăn nó thực sự ăn hóa ra lại tốt hơn loại đắt tiền.',
      'Ba giờ chiều chỉ còn hai phần cà phê hạt mà có đoàn sáu khách đặt trước. Tôi để riêng phần đã đặt và đề nghị khách đang chờ đổi sang cold brew kèm giảm hai nghìn won. Hôm đó doanh thu giảm nhưng đánh giá lại tốt.',
      'Dạo này tôi hay nghĩ chuyện kiếm tiền khó quá. Nhưng nếu ghi lại những ngày của mình thì có lẽ sau này ai đó dùng được. Mai tôi sẽ thử sắp xếp xem làm gì từ chuyện này.',
      'Tối nay tôi gọi cho mẹ ở quê. Chân mẹ đỡ hơn một chút và mẹ vẫn uống thuốc đều. Tôi hẹn tuần sau sẽ gọi lại.'
    ],
    ja: [
      '今朝、薬を飲んでから左のお尻の痛みが少しやわらいだ。先週より痛みが減ってよかった。明日は病院に電話して次の検査の日を確認しないと。',
      'ホドゥは10年目で、2年目から腎臓が悪くて病院代がかかる。今月の検査は3週間延ばした。高い処方食より、実際によく食べるものに変えたほうが結果的に良かった。',
      '午後3時に豆が2杯分しか残っていないのに、6人の団体予約が入っていた。予約分を先に取っておき、待っているお客さんにはコールドブリューと2,000ウォン引きを提案した。その日の売上は減ったが、レビューは良かった。',
      '最近、お金を稼ぐのがとても大変だと思うことが多い。それでも自分の日々を記録しておけば、後で誰かの役に立つ気がする。明日はこれをどう作るか整理してみよう。',
      '夜に田舎の母に電話した。足は少し良くなっていて、薬もきちんと飲んでいた。来週もう一度電話すると伝えた。'
    ],
    zh: [
      '今早吃了药，左边胯部没那么疼了。比上周轻一些，挺好的。明天要给医院打电话确认下次检查的日期。',
      '核桃已经十岁了，从第二年起肾就不好，医药费花了不少。这个月的检查我推迟了三周。换成它真的肯吃的粮，结果比贵的处方粮更好。',
      '下午三点豆子只剩两杯的量，却有六个人的团体预订。我先把预订的部分留出来，给等位的客人换成冷萃并减两千韩元。那天营业额少了，但评价很好。',
      '最近常觉得赚钱太难了。不过把自己每天的事记下来，也许以后对谁有用。明天该整理一下，从这个想法能做点什么。',
      '晚上给老家的妈妈打了电话。腿好了一些，药也按时在吃。我说下周再打一次。'
    ]
  };

  function fillExample(i) {
    memoEl.value = (EX[lang()] || EX.ko)[i] || '';
    grow();
    memoEl.focus();
    try { memoEl.setSelectionRange(memoEl.value.length, memoEl.value.length); } catch (e) {}
  }

  /* voice — 브라우저 음성 인식(SpeechRecognition)이 있으면 그대로 쓰고,
     없거나 그 기기에서 실패하면(앱 WebView 등) 녹음 → 서버 전사(/v1/showcase/transcribe)로 대신한다. */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var MIC_MAX_MS = 60000;
  var micStream = null;
  var mediaRec = null;
  var micChunks = [];
  var micBase = '';
  var micTimer = null;

  function mediaVoiceSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }
  function micMime() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    var cands = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < cands.length; i++) { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; }
    return '';
  }
  function micStopTracks() {
    if (micStream) { try { micStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {} }
    micStream = null;
  }

  function toggleVoice() {
    if (mediaRec) { stopMediaVoice(); return; }
    if (SR) { startSrVoice(); return; }
    if (!mediaVoiceSupported()) { toast(t('voiceUnsupported')); return; }
    startMediaVoice();
  }

  function startSrVoice() {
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
      recorder.onerror = function (ev) {
        var code = (ev && ev.error) || '';
        stopVoice();
        /* 이 기기에서 음성 인식 서비스가 막혔으면(WebView·권한·네트워크) 녹음 전사로 넘어간다. */
        if (/not-allowed|service-not-allowed|network|audio-capture|language-not-supported/i.test(code) && mediaVoiceSupported()) {
          startMediaVoice();
          return;
        }
        toast(t('voiceNoSpeech'));
      };
      recorder.onend = function () { stopVoice(); };
      recorder.start();
      voiceBtn.classList.add('is-rec');
      toast(t('voiceListening'));
    } catch (e) {
      stopVoice();
      if (mediaVoiceSupported()) startMediaVoice();
      else toast(t('voiceUnsupported'));
    }
  }

  function startMediaVoice() {
    micBase = memoEl.value.trim();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      micStream = stream;
      micChunks = [];
      var mime = micMime();
      try {
        mediaRec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch (e) {
        try { mediaRec = new MediaRecorder(stream); } catch (e2) { mediaRec = null; }
      }
      if (!mediaRec) { micStopTracks(); toast(t('voiceUnsupported')); return; }
      mediaRec.ondataavailable = function (ev) { if (ev.data && ev.data.size) micChunks.push(ev.data); };
      mediaRec.onstop = function () {
        var type = mediaRec && mediaRec.mimeType ? mediaRec.mimeType : 'audio/webm';
        var blob = new Blob(micChunks, { type: type });
        micChunks = [];
        endMediaVoice();
        if (!blob.size) { toast(t('voiceNoSpeech')); return; }
        sendVoiceClip(blob);
      };
      try { mediaRec.start(); } catch (e) { mediaRec = null; micStopTracks(); toast(t('voiceUnsupported')); return; }
      voiceBtn.classList.add('is-rec');
      toast(t('voiceRec'));
      clearTimeout(micTimer);
      micTimer = setTimeout(function () { stopMediaVoice(); }, MIC_MAX_MS);
    }).catch(function () {
      voiceBtn.classList.remove('is-rec');
      toast(t('voiceMicDenied'));
    });
  }

  function stopMediaVoice() {
    if (micTimer) { clearTimeout(micTimer); micTimer = null; }
    if (mediaRec && mediaRec.state !== 'inactive') { try { mediaRec.stop(); return; } catch (e) {} }
    endMediaVoice();
  }
  function endMediaVoice() {
    mediaRec = null;
    if (micTimer) { clearTimeout(micTimer); micTimer = null; }
    micStopTracks();
    voiceBtn.classList.remove('is-rec');
  }

  /* 녹음 파일 → 서버 전사(/v1/showcase/transcribe) → 메모창에 이어 붙인다.
     응답 규격: 200 { ok: true, text: "..." } · text 가 비면 voiceNoSpeech · 실패는 voiceFail 안내. */
  function sendVoiceClip(blob) {
    toast(t('voiceTranscribing'));
    var fr = new FileReader();
    fr.onload = function () {
      apiCall('/v1/showcase/transcribe', { method: 'POST', body: { audio: String(fr.result || ''), lang: lang() } })
        .then(function (r) {
          var out = r.data || {};
          var txt = String(out.text || (out.result && out.result.text) || '').trim();
          if (!r.ok) { toast(t('voiceFail') || t('voiceNoSpeech')); return; }
          if (!txt) { toast(t('voiceNoSpeech')); return; }
          memoEl.value = (micBase ? micBase + ' ' : '') + txt;
          grow();
          try { memoEl.setSelectionRange(memoEl.value.length, memoEl.value.length); } catch (e) {}
          memoEl.focus();
          toast(t('voiceDone'));
        })
        .catch(function () { toast(t('voiceFail') || t('voiceNoSpeech')); });
    };
    fr.onerror = function () { toast(t('voiceFail') || t('voiceNoSpeech')); };
    fr.readAsDataURL(blob);
  }

  function stopVoice() {
    recorder = null;
    if (!mediaRec) voiceBtn.classList.remove('is-rec');
  }

  /* photo */
  function pickPhoto() { photoInput.click(); }

  function readPhoto(file, cb) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) { toast(t('photoNoImage')); return; }
    if (file.size > 14 * 1024 * 1024) { toast(t('photoTooBig')); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1280, w = img.width, h = img.height;
        if (Math.max(w, h) > max) {
          var k = max / Math.max(w, h);
          w = Math.round(w * k); h = Math.round(h * k);
        }
        var url = fr.result;
        try {
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          url = c.toDataURL('image/jpeg', 0.72);
        } catch (e) { /* keep the original data URL */ }
        cb(url);
      };
      img.onerror = function () { cb(fr.result); };
      img.src = fr.result;
    };
    fr.onerror = function () { toast(t('photoReadFail')); };
    fr.readAsDataURL(file);
  }

  function clearPhoto() {
    photoData = null;
    if (photoUrl) { URL.revokeObjectURL(photoUrl); photoUrl = null; }
    photoThumb.removeAttribute('src');
    photoChip.hidden = true;
    photoInput.value = '';
  }

  /* submit */
  var busy = false;
  function cancelMemoEdit() {
    editingMemoId = null;
    memoEl.value = '';
    clearPhoto();
    grow();
  }
  function submitMemo() {
    var text = memoEl.value.trim();
    if (!text && !photoData) { toast(t('emptyWarn')); memoEl.focus(); return; }
    if (busy) return;
    busy = true;

    /* 수정 중이면 새 기록을 만들지 않고 그 기록을 고친다. */
    if (editingMemoId) {
      var target = memos.filter(function (m) { return String(m.id) === String(editingMemoId); })[0];
      var editId = editingMemoId;
      editingMemoId = null;
      if (target) {
        target.text = text;
        target.photo = photoData || null;
        target.updatedAt = Date.now();
        saveMemos();
        renderList();
        renderMyNote();
        if (lastRecord && String(lastRecord.id) === String(target.id)) { lastRecord = target; renderResult(target); }
        memoEl.value = '';
        grow();
        clearPhoto();
        busy = false;
        if (isMember()) {
          (photoData && !target.photoFileId ? uploadPhoto(photoData).then(function (id) { if (id) target.photoFileId = id; }) : Promise.resolve())
            .then(function () { return patchMemo(target); })
            .then(function (ok) { toast(ok ? t('editedSynced') : t('edited')); });
        } else {
          toast(t('edited'));
        }
        return;
      }
      editingMemoId = null;
    }

    var rec = {
      id: uid(),
      ts: Date.now(),
      text: text,
      photo: photoData || null,
      updatedAt: Date.now()
    };

    /* 1) 쓴 자리에서 바로 — 목록·오늘 일기·판단 6칸 카드가 기다림 없이 뜬다.
          (분석은 이 자리에서 로컬로 만들고, AI 분석은 뒤에서 돌다가 도착하면 카드만 갈아 끼운다.) */
    memos.unshift(rec);
    memos = memos.slice(0, MAX);
    saveMemos();
    lastRecord = rec;
    renderList();
    renderMyNote();
    renderPromo();
    renderResult(rec);
    refreshSyncBar();
    memoEl.value = '';
    grow();
    clearPhoto();
    scrollToResult();
    if (kamfIn && kamfIn.active) { kamfSaved(); toast(t('kamfToast')); }
    else toast(t('saved'));
    busy = false;

    /* 2) 계정에 바로 올린다. 세션 확인 전이면 큐에 담아 확인 직후 보낸다(진짜 게스트면 이 기기에만). */
    if (isMember()) {
      pushMemo(rec).then(function (ok) { if (ok) { renderList(); refreshSyncBar(); toast(t('savedSynced')); } });
    } else if (!sessionKnown) {
      queueOp({ op: 'memo', id: String(rec.id) }, true);
    }
  }

  function scrollToResult() {
    window.requestAnimationFrame(function () {
      var top = resultEl.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top: top > 0 ? top : 0, behavior: 'smooth' });
    });
  }

  /* ─────────── KAMF에서 온 기록 → 오늘 일기 ─────────── */
  /* kamf.aidodo.kr hands over only the store name and the visit summary
     (?from=kamf&store=&summary=). Those values are data, not markup: they go in
     as text, and the diary they become is this browser's own record. */
  var kamfIn = null;
  function clipped(s, max) {
    return String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);
  }
  function readKamf() {
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { return null; }
    if (String(q.get('from') || '').toLowerCase() !== 'kamf') return null;
    var store = clipped(q.get('store'), 120);
    var summary = clipped(q.get('summary'), 300);
    if (!store && !summary) return null;
    return { store: store, summary: summary, active: true };
  }
  function kamfLine(imp) {
    if (imp.store && imp.summary) return t('kamfPrefill', { store: imp.store, summary: imp.summary });
    return t('kamfPrefillOne', { v: imp.store || imp.summary });
  }
  function showKamf(imp) {
    var box = $('#kamfIn');
    if (!box) return;
    kamfIn = imp;
    $('#kamfStore').textContent = imp.store;
    $('#kamfSummary').textContent = imp.summary ? (imp.store ? ' · ' : '') + imp.summary : '';
    $('#kamfActs').hidden = false;
    $('#kamfDone').hidden = true;
    box.hidden = false;
    /* the input is filled only while it is empty — never over a sentence already written */
    if (!memoEl.value.trim()) {
      memoEl.value = kamfLine(imp);
      grow();
    }
  }
  function kamfDismiss() {
    var box = $('#kamfIn');
    /* an untouched hand-over is taken back out — it is not my own diary line */
    if (box && kamfIn && memoEl.value.trim() === kamfLine(kamfIn)) { memoEl.value = ''; grow(); }
    if (kamfIn) kamfIn.active = false;
    if (box) box.hidden = true;
  }
  function kamfSaved() {
    if (kamfIn) kamfIn.active = false;
    /* the hand-over is spent: the address bar keeps only the page (and the open view) */
    try { history.replaceState(null, '', location.pathname + (location.hash || '')); } catch (e) {}
    var acts = $('#kamfActs');
    if (acts) acts.hidden = true;
    var done = $('#kamfDone');
    if (!done) return;
    $('#kamfDoneTx').textContent = t('kamfSaved');
    done.hidden = false;
  }

  /* ─────────── monthly diary (calendar) ─────────── */
  var calState = { y: 0, m: 0, sel: null, showSample: true };
  (function initCalState() {
    var d = new Date();
    calState.y = d.getFullYear();
    calState.m = d.getMonth();
    calState.sel = null;   /* let the calendar pick the day worth showing */
  })();

  function calMap() {
    var map = {};
    function push(rec, isSample) {
      var k = dayKey(rec.ts);
      if (!map[k]) map[k] = { mine: [], sample: [] };
      map[k][isSample ? 'sample' : 'mine'].push(rec);
    }
    memos.forEach(function (m) { push(m, false); });
    if (calState.showSample) sampleRecords().forEach(function (s) { push(s, true); });
    Object.keys(map).forEach(function (k) {
      map[k].mine.sort(function (a, b) { return a.ts - b.ts; });
      map[k].sample.sort(function (a, b) { return a.ts - b.ts; });
    });
    return map;
  }

  function monthLabel(y, m) {
    var L = lang();
    var c = CAL[L] || CAL.ko;
    return t('monthTitle', { y: y, m: c.months[m] });
  }

  function renderCal() {
    var L = lang();
    var map = calMap();
    var c = CAL[L] || CAL.ko;
    $('#calMonth').textContent = monthLabel(calState.y, calState.m);

    var wd = $('#calWd');
    var wdHtml = '';
    for (var i = 0; i < 7; i++) {
      wdHtml += '<span class="' + (i === 0 ? 'is-sun' : i === 6 ? 'is-sat' : '') + '">' + esc(c.wdShort[i]) + '</span>';
    }
    wd.innerHTML = wdHtml;

    var first = new Date(calState.y, calState.m, 1);
    var startWd = first.getDay();
    var daysInMonth = new Date(calState.y, calState.m + 1, 0).getDate();
    var todayKey = keyOf(new Date());

    var cells = [];
    for (var b = 0; b < startWd; b++) {
      var pd = new Date(calState.y, calState.m, 1 - (startWd - b));
      cells.push({ d: pd, out: true });
    }
    for (var dd = 1; dd <= daysInMonth; dd++) {
      cells.push({ d: new Date(calState.y, calState.m, dd), out: false });
    }
    while (cells.length % 7 !== 0) {
      var last = cells[cells.length - 1].d;
      var nd = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
      cells.push({ d: nd, out: true });
    }

    /* 2026-12-17: 예시 기록과 내 기록을 따로 센다 — 처음 방문에 예시가 내 기록처럼 집계되지 않게 */
    var mineRecords = 0, mineDays = 0, sampleRecCount = 0, sampleDays = 0;
    var gridHtml = cells.map(function (cell) {
      var k = keyOf(cell.d);
      var entry = map[k];
      var mine = entry ? entry.mine : [];
      var samp = entry ? entry.sample : [];
      var total = mine.length + samp.length;
      if (!cell.out) {
        if (mine.length) { mineDays++; mineRecords += mine.length; }
        if (samp.length) { sampleDays++; sampleRecCount += samp.length; }
      }
      var cls = ['cal-day'];
      if (cell.out) cls.push('is-out');
      if (total) cls.push('is-has');
      if (!cell.out && k === todayKey) cls.push('is-today');
      if (k === calState.sel) cls.push('is-sel');
      var dots = '';
      var n = Math.min(total, 3);
      for (var j = 0; j < n; j++) dots += '<i class="' + (j < mine.length ? 'mine' : 'sample') + '"></i>';
      var sum = '';
      if (mine.length) {
        var cc = classify(mine[0].text || '', mine[0].ts, L);
        sum = cc.tags.slice(0, 2).join(' ');
        if (total > 1) sum += ' +' + (total - 1);
      } else if (samp.length) {
        sum = t('calSampleTag');
      }
      var aria = (samp.length && !mine.length)
        ? t('calDayAriaSample', { date: fullDateLabel(L, cell.d), n: samp.length })
        : (mine.length && samp.length)
          ? t('calDayAriaMix', { date: fullDateLabel(L, cell.d), m: mine.length, s: samp.length })
          : t('calDayAria', { date: fullDateLabel(L, cell.d), n: total });
      return '<button type="button" class="' + cls.join(' ') + '" data-day="' + k + '"' +
        (total ? '' : ' tabindex="-1"') + ' aria-label="' + esc(aria) + '"' +
        (k === calState.sel ? ' aria-current="date"' : '') + '>' +
        '<span class="cd-n">' + cell.d.getDate() + '</span>' +
        (dots ? '<span class="cd-dots">' + dots + '</span>' : '') +
        (sum ? '<span class="cd-s">' + esc(sum) + '</span>' : '') +
        '</button>';
    }).join('');
    $('#calGrid').innerHTML = gridHtml;

    var cntParts = [];
    if (mineDays) cntParts.push(t('calCountMinePart', { d: mineDays, n: mineRecords }));
    if (sampleDays) cntParts.push(t('calCountSamplePart', { d: sampleDays, n: sampleRecCount }));
    $('#calCount').textContent = cntParts.length ? cntParts.join(' · ') : t('calCountNone');

    $$('#calGrid .cal-day').forEach(function (btn) {
      btn.addEventListener('click', function () {
        calState.sel = btn.dataset.day;
        $$('#calGrid .cal-day').forEach(function (x) {
          var on = x.dataset.day === calState.sel;
          x.classList.toggle('is-sel', on);
          if (on) x.setAttribute('aria-current', 'date'); else x.removeAttribute('aria-current');
        });
        var entry = map[calState.sel] || null;
        renderDayPanel(entry);
        /* the panel sits below the calendar, so on a phone it is off screen:
           read the day right where the finger is */
        openDayModal(entry, btn);
      });
    });

    /* pick a day worth showing, inside this month only */
    if (!calState.sel) {
      var prefix = calState.y + '-' + pad(calState.m + 1) + '-';
      var keys = Object.keys(map).filter(function (k) { return k.indexOf(prefix) === 0; }).sort();
      if (map[todayKey] && todayKey.indexOf(prefix) === 0) calState.sel = todayKey;
      else calState.sel = keys.length ? keys[keys.length - 1] : null;
      if (calState.sel) {
        $$('#calGrid .cal-day').forEach(function (x) {
          var on = x.dataset.day === calState.sel;
          x.classList.toggle('is-sel', on);
          if (on) x.setAttribute('aria-current', 'date'); else x.removeAttribute('aria-current');
        });
      }
    }
    renderDayPanel(calState.sel ? map[calState.sel] : null);
    refreshDayModal();
  }

  /* one card, two homes: under the calendar (#dayPanel) and in the tap popup (#dayModal) */
  function dayCardHtml(entry, ctx) {
    var L = lang();
    var d = new Date(calState.sel + 'T12:00:00');
    var mine = entry ? entry.mine : [];
    var samp = entry ? entry.sample : [];
    var all = mine.concat(samp).sort(function (a, b) { return a.ts - b.ts; });
    var closeBtn = '<button type="button" class="dp-close" ' + (ctx === 'modal' ? 'data-dm-x="1"' : 'data-close="1"') + '>' +
      esc(t('promoClose')) + '</button>';

    if (!all.length) {
      return '<div class="dp-head"><b>' + esc(fullDateLabel(L, d)) + '</b>' + closeBtn + '</div>' +
        '<div class="dp-empty-wrap">' +
          '<p class="dp-empty">' + esc(t('calEmptyDay')) + '</p>' +
          '<button type="button" class="dp-go" data-dm-go="1">' + esc(t('calEmptyCta')) + '</button>' +
        '</div>';
    }

    var items = all.map(function (r) {
      var w = fmtWhen(r.ts, L);
      var c = classify(r.text || '', r.ts, L);
      var sampleTag = r.sample ? '<span class="dp-badge dp-sample">' + esc(t('calSampleTag')) + '</span> ' : '';
      return '<li class="dp-item' + (r.sample ? ' is-sample' : '') + '">' +
        '<span class="dp-time">' + esc(w.clock) + '</span>' +
        '<div class="dp-body">' +
          '<p class="dp-text">' + sampleTag + esc(r.text || t('photoOnlyShort')) + '</p>' +
          (r.photo ? '<div class="dp-thumbs"><img src="' + esc(r.photo) + '" alt="' + esc(t('photoAlt')) + '" loading="lazy"></div>' : '') +
          '<div class="dp-tags">' +
            (r.sample ? '' : '<span class="dp-cat">' + esc(catLabelOf(r, c)) + '</span>') +
            c.tags.map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') +
          '</div>' +
        '</div>' +
      '</li>';
    }).join('');

    var day = composeDay(calState.sel, { records: samp.length && !mine.length ? samp : all, sample: samp.length && !mine.length });
    var badge = (samp.length && !mine.length) ? '<span class="dp-badge">' + esc(t('calSampleTag')) + '</span>' : '';
    var refs = day && day.refs.length
      ? '<div class="rref"><span>' + esc(t('reflectLabel')) + '</span>' + day.refs.map(function (r) { return '<b>' + esc(r) + '</b>'; }).join('') + '</div>'
      : '';

    return '<div class="dp-head"><b>' + esc(fullDateLabel(L, d)) + '</b>' +
        '<span>' + esc(t1('dayCount', all.length, { n: all.length })) + '</span>' + badge + closeBtn +
      '</div>' +
      '<ol class="dp-list">' + items + '</ol>' +
      (day ? '<div class="dp-diary"><div class="dp-diary-h"><b>' + esc(t('dayLabel')) + '</b><em>' + esc(t('dayDemo')) + '</em></div>' +
        day.paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + refs + '</div>' : '');
  }

  function bindDayActions(root, ctx) {
    $$('[data-dm-go]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        closeDayModal();
        setView('memo');
        try { memoEl.focus({ preventScroll: true }); } catch (e) { try { memoEl.focus(); } catch (e2) {} }
        try { memoEl.scrollIntoView({ block: 'center' }); } catch (e3) {}
      });
    });
    if (ctx === 'modal') {
      $$('[data-dm-x]', root).forEach(function (b) { b.addEventListener('click', closeDayModal); });
      return;
    }
    $$('[data-close]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        calState.sel = null;
        $$('#calGrid .cal-day').forEach(function (x) { x.classList.remove('is-sel'); });
        $('#dayPanel').innerHTML = '';
      });
    });
  }

  function renderDayPanel(entry) {
    var panel = $('#dayPanel');
    if (!panel) return;
    if (!calState.sel) { panel.innerHTML = ''; return; }
    panel.innerHTML = '<div class="dp-card">' + dayCardHtml(entry, 'panel') + '</div>';
    bindDayActions(panel, 'panel');
  }

  /* ─────────── tapped day, read at once (modal / phone bottom sheet) ─────────── */
  function openDayModal(entry, opener) {
    if (!dmEl || !dmSheet || !calState.sel) return;
    var wasOpen = !dmEl.hidden;
    if (!wasOpen) dmReturnFocus = opener || document.activeElement;
    var L = lang();
    var d = new Date(calState.sel + 'T12:00:00');
    dmSheet.setAttribute('aria-label', fullDateLabel(L, d));
    dmSheet.innerHTML = dayCardHtml(entry, 'modal');
    bindDayActions(dmSheet, 'modal');
    if (!wasOpen) {
      dmEl.hidden = false;
      document.body.classList.add('day-modal-open');
      void dmEl.offsetWidth;
      dmEl.classList.add('is-on');
    }
    var x = $('[data-dm-x]', dmSheet);
    if (x) { try { x.focus({ preventScroll: true }); } catch (e) { try { x.focus(); } catch (e2) {} } }
  }

  function refreshDayModal() {
    if (!dmEl || dmEl.hidden || !calState.sel) return;
    var L = lang();
    dmSheet.setAttribute('aria-label', fullDateLabel(L, new Date(calState.sel + 'T12:00:00')));
    dmSheet.innerHTML = dayCardHtml(calMap()[calState.sel] || null, 'modal');
    bindDayActions(dmSheet, 'modal');
  }

  function closeDayModal() {
    if (!dmEl || dmEl.hidden) return;
    dmEl.classList.remove('is-on');
    document.body.classList.remove('day-modal-open');
    dmEl.hidden = true;
    dmSheet.innerHTML = '';
    dmSheet.removeAttribute('aria-label');
    var back = dmReturnFocus;
    dmReturnFocus = null;
    if (back && back.focus) { try { back.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ─────────── my baseline (render + form) ─────────── */
  function profileFileChip() {
    var nameEl = $('#profFileName');
    if (!nameEl) return;
    if (draftFile) {
      nameEl.textContent = draftFile.name + ' · ' + Math.max(1, Math.round(draftFile.size / 1024)) + 'KB';
      $('#profFileClear').hidden = false;
    } else {
      nameEl.textContent = t('profFileNone');
      $('#profFileClear').hidden = true;
    }
  }

  function reflectText() {
    var el = $('#profReflect');
    if (!el) return;
    if (profile.length) {
      el.classList.remove('is-off');
      el.textContent = t('profReflectOn', { n: profile.length });
    } else {
      el.classList.add('is-off');
      el.textContent = t('profReflectOff');
    }
  }

  /* ═══════════ 필수 기본정보 3종 — 생년월일 · 지역 · 성별 ═══════════
     기업 매칭 기준이 되는 세 항목은 기초정보 화면 맨 위 카드에서 받고,
     아래 등록 목록에는 같은 행이 그대로 보인다(종류마다 1행, 중복 없음). */
  var REQ_KINDS = ['birth', 'region', 'gender'];
  var reqDirty = false;
  var reqTouched = false;

  /* '1969년 6월 13일' · '1969.06.13' 같은 예전 입력도 date 칸에 맞는 YYYY-MM-DD 로 맞춘다. */
  function isoFromText(v) {
    var m = String(v || '').match(/(\d{4})\D{0,3}(\d{1,2})\D{0,3}(\d{1,2})/);
    if (!m) return '';
    var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (y < 1900 || mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
    return y + '-' + pad(mo) + '-' + pad(d);
  }

  function reqRows(kind) {
    return profile.filter(function (p) { return p.kind === kind; })
      .sort(function (a, b) { return (b.updatedAt || b.ts || 0) - (a.updatedAt || a.ts || 0); });
  }
  function reqValue(kind) {
    var rows = reqRows(kind);
    if (!rows.length) return '';
    var it = rows[0];
    if (kind === 'gender') { var g = genderCode(it.title); return g === 'none' ? '' : g; }
    if (kind === 'birth') return isoFromText(it.title);
    return String(it.title || '').trim();
  }
  function reqMissing() {
    return REQ_KINDS.filter(function (k) { return !reqValue(k); });
  }
  function reqLabel(kind) {
    return kind === 'birth' ? t('reqBirth') : kind === 'region' ? t('reqRegion') : t('reqGender');
  }
  function reqField(kind) {
    if (kind === 'region') return $('#reqRegion');
    if (kind === 'gender') return $('input[name="reqGender"]');
    return $('#reqBirth');
  }
  function reqFieldBox(el) { return el && el.closest ? el.closest('.rc-fld') : null; }

  /* 카드 입력값 채우기 — 사용자가 입력 중이면 건드리지 않는다. */
  function fillReq(force) {
    if (!force && reqDirty) return;
    var bEl = $('#reqBirth'), rEl = $('#reqRegion');
    if (bEl) bEl.value = reqValue('birth');
    if (rEl) rEl.value = reqValue('region');
    var g = reqValue('gender');
    $$('input[name="reqGender"]').forEach(function (r) { r.checked = Boolean(g) && r.value === g; });
  }

  /* 로그인했거나 이미 쓰고 있는 사람에게만 안내를 띄운다. */
  function reqGateOn() {
    return isMember() || memos.length > 0 || profile.length > 0;
  }

  function renderReq() {
    var bEl = $('#reqBirth'), rEl = $('#reqRegion');
    fillReq(false);
    var miss = reqMissing();
    var badge = $('#reqBadge');
    if (badge) {
      badge.className = 'rc-badge ' + (miss.length ? 'is-miss' : 'is-done');
      badge.textContent = miss.length ? t('reqBadgeMiss', { n: miss.length }) : t('reqBadgeDone');
    }
    [['birth', bEl], ['region', rEl], ['gender', $('#reqGenderLbl') ? $('#reqGenderLbl').closest('.rc-fld') : null]].forEach(function (pair) {
      var box = pair[0] === 'gender' ? pair[1] : reqFieldBox(pair[1]);
      /* 처음 방문해 아무것도 안 채운 상태에서는 빨간 테두리 없이 배지만 보여 준다. */
      var mark = reqTouched || reqDirty || miss.length < 3;
      if (box) box.classList.toggle('is-miss', mark && !reqValue(pair[0]));
    });
    var show = miss.length > 0 && reqGateOn();
    ['#memoGate', '#walletGate'].forEach(function (sel) {
      var el = $(sel);
      if (el) el.hidden = !show;
    });
  }

  function showReqErr(kinds, key) {
    var err = $('#reqErr');
    if (!err) return;
    if (!kinds || !kinds.length) { err.hidden = true; err.textContent = ''; return; }
    err.hidden = false;
    err.textContent = key
      ? t(key)
      : t('reqNeed', { items: kinds.map(reqLabel).join(' · ') });
  }

  /* 종류마다 1행만 남긴다. 기존 행이 있으면 그 행을 갱신(서버는 localId upsert),
     같은 종류의 옛 중복 행은 정리한다. 바뀐 게 없으면 null. */
  function upsertReq(kind, title) {
    var rows = reqRows(kind);
    var now = Date.now();
    var keep = rows[0] || null;
    var changed = false;
    if (keep) {
      if (String(keep.title || '') !== String(title)) { keep.title = String(title); keep.updatedAt = now; changed = true; }
    } else {
      keep = { id: uid(), kind: kind, title: String(title), detail: '', file: null, ts: now, updatedAt: now };
      profile.unshift(keep);
      changed = true;
    }
    rows.slice(1).forEach(function (d) {
      profile = profile.filter(function (p) { return String(p.id) !== String(d.id); });
      tomb(d.id);
      deleteProfileServer(d.id);
      changed = true;
    });
    return changed ? keep : null;
  }

  function focusReq(kind) {
    setView('profile');
    var card = $('#reqCard');
    setTimeout(function () {
      if (card) { try { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
      var el = reqField(kind);
      if (el) { try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} } }
    }, 60);
  }

  function saveReq(e) {
    if (e) e.preventDefault();
    var bEl = $('#reqBirth'), rEl = $('#reqRegion');
    var gEl = $('input[name="reqGender"]:checked');
    var birth = bEl ? String(bEl.value || '').trim() : '';
    var region = rEl ? String(rEl.value || '').trim().replace(/\s+/g, ' ') : '';
    var gender = gEl ? String(gEl.value || '') : '';
    if (birth) birth = isoFromText(birth) || birth;

    var miss = [], errKey = '';
    if (!birth) miss.push('birth');
    else if (!isoFromText(birth) || isoFromText(birth) !== birth) { miss.push('birth'); errKey = 'reqBirthBad'; }
    else if (birth > dayOfTs(Date.now())) { miss.push('birth'); errKey = 'reqBirthFuture'; }
    if (!region) miss.push('region');
    else if (region.length < 2) { miss.push('region'); errKey = 'reqRegionBad'; }
    if (!gender || gender === 'none') miss.push('gender');

    [['birth', bEl], ['region', rEl], ['gender', $('#reqGenderLbl') ? $('#reqGenderLbl').closest('.rc-fld') : null]].forEach(function (pair) {
      var box = pair[0] === 'gender' ? pair[1] : reqFieldBox(pair[1]);
      if (box) box.classList.toggle('is-miss', miss.indexOf(pair[0]) > -1);
    });

    if (miss.length) {
      reqTouched = true;
      showReqErr(miss, errKey);
      var focusEl = reqField(miss[0]);
      if (focusEl) { try { focusEl.focus(); } catch (err) {} }
      return;
    }
    showReqErr([]);

    var saved = [];
    var itB = upsertReq('birth', birth);
    if (itB) saved.push(itB);
    var itR = upsertReq('region', region);
    if (itR) saved.push(itR);
    var itG = upsertReq('gender', gender === 'female' ? 'female' : 'male');
    if (itG) saved.push(itG);

    if (!jset(PROFILE_KEY, profile)) toast(t('saveFull'));
    reqDirty = false;
    renderProfile();
    if (lastRecord) renderResult(lastRecord);
    renderPromo();

    var state = $('#reqState');
    if (!saved.length) {
      if (state) { state.hidden = false; state.textContent = t('reqSaved'); }
      toast(t('reqSaved'));
      return;
    }
    if (state) { state.hidden = false; state.textContent = isMember() ? t('reqSavedSync') : t('reqSavedLocal'); }
    toast(t('reqSaved'));
    if (!isMember()) return;
    Promise.all(saved.map(function (it) { return pushProfileItem(it); })).then(function (res) {
      var all = res.every(function (ok) { return ok; });
      if (state && !state.hidden) state.textContent = all ? t('reqSavedSync') : t('reqSavedQueued');
    });
  }

  function renderProfile() {
    var list = $('#profList');
    var empty = $('#profEmpty');
    var countEl2 = $('#profListCount');
    var formCount = $('#profCount');
    if (!list) return;
    empty.hidden = profile.length > 0;
    var pcount = function () { return t1('profCountTxt', profile.length, { n: profile.length }); };
    if (countEl2) countEl2.textContent = profile.length ? pcount() : '';
    if (formCount) formCount.textContent = profile.length ? pcount() : '';
    reflectText();
    updateValueTips();

    list.innerHTML = profile.map(function (it) {
      var isReq = REQ_KINDS.indexOf(it.kind) > -1;
      var file = it.file
        ? '<span class="pi-file">📎 ' + esc(it.file.name) + ' · ' + Math.max(1, Math.round((it.file.size || 0) / 1024)) + 'KB</span>'
        : '';
      return '<li class="pitem" data-id="' + esc(it.id) + '">' +
        '<span class="pi-k">' + esc(kindLabel(it.kind)) + '</span>' +
        '<div class="pi-main"><b>' + esc(itemTitle(it)) + (isReq ? '<i class="pi-req">' + esc(t('reqBadgeShort')) + '</i>' : '') + '</b>' +
          (it.detail ? '<p>' + esc(it.detail) + '</p>' : '') +
          file +
        '</div>' +
        '<div class="pi-acts">' +
          '<button type="button" class="pi-edit"' + (isReq ? ' data-req="' + esc(it.kind) + '"' : '') + '>' + esc(isReq ? t('reqEditInCard') : t('profEdit')) + '</button>' +
          '<button type="button" class="pi-del">' + esc(t('profDelete')) + '</button>' +
        '</div>' +
      '</li>';
    }).join('');

    $$('.pi-edit', list).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.req) { focusReq(b.dataset.req); return; }
        var li = b.closest('li');
        startEdit(li.dataset.id);
      });
    });
    $$('.pi-del', list).forEach(function (b) {
      b.addEventListener('click', function () {
        var li = b.closest('li');
        if (!window.confirm(t('profDeleteConfirm'))) return;
        var rid = String(li.dataset.id);
        profile = profile.filter(function (p) { return String(p.id) !== rid; });
        jset(PROFILE_KEY, profile);
        tomb(rid);
        deleteProfileServer(rid);
        if (String(editingId) === rid) resetForm();
        renderProfile();
        if (lastRecord) renderResult(lastRecord);
        renderPromo();
        toast(t('profDeleted'));
      });
    });
  }

  function setKind(kind) {
    var r = $('input[name="pkind"][value="' + kind + '"]');
    if (r) r.checked = true;
    syncKindFields();
  }
  /* 생년월일·지역·성별 — 입력 예시와 전용 입력칸(성별 선택)을 맞춘다. */
  function syncKindFields() {
    var sel = $('input[name="pkind"]:checked');
    var kind = sel ? sel.value : 'med';
    var gField = $('#profGenderFld');
    if (gField) gField.hidden = kind !== 'gender';
    var title = $('#profTitle');
    if (title) {
      var ph = kind === 'birth' ? t('profTitlePhBirth')
        : kind === 'region' ? t('profTitlePhRegion')
        : kind === 'gender' ? t('profTitlePhGender')
        : t('profTitlePh');
      title.placeholder = ph || '';
      title.parentNode.hidden = (kind === 'gender');
    }
  }

  function startEdit(id) {
    var it = profile.filter(function (p) { return String(p.id) === String(id); })[0];
    if (!it) return;
    editingId = it.id;
    setKind(it.kind);
    var gSel = $('#profGenderPick');
    if (gSel && it.kind === 'gender') gSel.value = genderCode(it.title);
    $('#profTitle').value = it.kind === 'gender' ? '' : (it.title || '');
    $('#profDetail').value = it.detail || '';
    draftFile = it.file || null;
    profileFileChip();
    $('#profFormTitle').textContent = t('profFormEdit');
    $('#profSave').querySelector('span').textContent = t('profUpdate');
    $('#profCancel').hidden = false;
    $('#profForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { $('#profTitle').focus(); } catch (e) {}
  }

  function resetForm() {
    editingId = null;
    draftFile = null;
    $('#profTitle').value = '';
    $('#profDetail').value = '';
    $('#profFileInput').value = '';
    var gSel2 = $('#profGenderPick');
    if (gSel2) gSel2.value = 'none';
    syncKindFields();
    profileFileChip();
    $('#profFormTitle').textContent = t('profFormH');
    $('#profSave').querySelector('span').textContent = t('profSaveLabel') || t('profSave');
    $('#profCancel').hidden = true;
  }

  function saveProfileItem(e) {
    if (e) e.preventDefault();
    var kindEl = $('input[name="pkind"]:checked');
    var kind = kindEl ? kindEl.value : 'other';
    var title = $('#profTitle').value.trim();
    var detail = $('#profDetail').value.trim();
    if (kind === 'gender') {
      var gSel = $('#profGenderPick');
      title = genderCode(gSel ? gSel.value : 'none');
      if (!detail) detail = '';
      if (!title) title = 'none';
    }
    if (!title && !detail) {
      toast(t('profNeed'));
      try { $('#profTitle').focus(); } catch (err) {}
      return;
    }
    var item = {
      id: editingId || uid(),
      kind: kind,
      title: title || detail.slice(0, 40),
      detail: detail,
      file: draftFile || null,
      ts: Date.now(),
      updatedAt: Date.now()
    };
    if (editingId) {
      profile = profile.map(function (p) { return String(p.id) === String(editingId) ? item : p; });
    } else {
      profile.unshift(item);
    }
    if (!jset(PROFILE_KEY, profile)) toast(t('saveFull'));
    resetForm();
    renderProfile();
    if (lastRecord) renderResult(lastRecord);
    renderPromo();
    toast(editingId ? t('profUpdated') : t('profSaved'));
    if (isMember()) pushProfileItem(item);
  }

  /* ─────────── promo carousel (missions + ecosystem) ─────────── */
  var promo = { i: 0, timer: null, paused: false, openId: null };

  function promoSlides() {
    var s = t('promoSlides');
    return Array.isArray(s) ? s : [];
  }

  function matchTagFor(slide) {
    if (!profile.length || !slide.match) return '';
    var has = profile.some(function (p) { return p.kind === slide.match; });
    return has ? ('<span class="ps-badge match">' + esc(t('promoMatch')) + '</span>') : '';
  }

  function renderPromo() {
    var slides = promoSlides();
    var track = $('#promoTrack');
    var dots = $('#promoDots');
    if (!track || !dots) return;

    track.innerHTML = slides.map(function (s, idx) {
      var badge = s.badge === 'live'
        ? '<span class="ps-badge live">' + esc(t('promoLive')) + '</span>'
        : '<span class="ps-badge soon">' + esc(t('promoSoon')) + '</span>';
      return '<div class="promo-slide" role="group" aria-roledescription="slide" aria-label="' + (idx + 1) + ' / ' + slides.length + '">' +
        '<button type="button" class="ps-card" data-idx="' + idx + '" aria-expanded="false">' +
          '<span class="ps-ic" aria-hidden="true">' + esc(s.ic || '✨') + '</span>' +
          '<span class="ps-body">' +
            '<span class="ps-k">' + badge + matchTagFor(s) + '</span>' +
            '<span class="ps-t">' + esc(s.title) + '</span>' +
            '<span class="ps-s">' + esc(s.sub || '') + '</span>' +
          '</span>' +
          '<span class="ps-r">' + esc(s.right || '') + (s.rightNote ? '<small>' + esc(s.rightNote) + '</small>' : '') + '</span>' +
        '</button>' +
      '</div>';
    }).join('');

    dots.innerHTML = slides.map(function (s, idx) {
      return '<button type="button" data-dot="' + idx + '" aria-label="' + (idx + 1) + ' / ' + slides.length + '"' +
        (idx === promo.i ? ' class="is-on"' : '') + '></button>';
    }).join('');

    $$('.ps-card', track).forEach(function (b) {
      b.addEventListener('click', function () {
        var idx = Number(b.dataset.idx);
        promo.i = idx;
        goSlide(idx, true);
        openPromoDetail(slides[idx], b);
      });
    });
    $$('[data-dot]', dots).forEach(function (b) {
      b.addEventListener('click', function () {
        promo.i = Number(b.dataset.dot);
        goSlide(promo.i, true);
        closePromoDetail();
      });
    });
    goSlide(promo.i, false);
    startPromo();
  }

  function goSlide(i, byUser) {
    var slides = promoSlides();
    if (!slides.length) return;
    if (i < 0) i = slides.length - 1;
    if (i >= slides.length) i = 0;
    promo.i = i;
    var track = $('#promoTrack');
    if (track) track.style.transform = 'translateX(' + (-i * 100) + '%)';
    $$('#promoDots [data-dot]').forEach(function (b) {
      b.classList.toggle('is-on', Number(b.dataset.dot) === i);
    });
    if (byUser) restartPromo(9000);
  }

  function startPromo() {
    stopPromo();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || promo.paused) return;
    promo.timer = setTimeout(function tick() {
      if (promo.openId) { promo.timer = setTimeout(tick, 4000); return; }
      goSlide(promo.i + 1, false);
      promo.timer = setTimeout(tick, 6500);
    }, 6500);
  }
  function stopPromo() {
    if (promo.timer) { clearTimeout(promo.timer); promo.timer = null; }
  }
  function restartPromo(delay) {
    stopPromo();
    if (promo.paused || promo.openId) return;
    promo.timer = setTimeout(function () {
      goSlide(promo.i + 1, false);
      startPromo();
    }, delay || 6500);
  }

  function setPromoPaused(paused) {
    promo.paused = paused;
    var btn = $('#promoPlay');
    if (btn) {
      btn.classList.toggle('is-paused', paused);
      btn.setAttribute('aria-pressed', paused ? 'false' : 'true');
      btn.setAttribute('aria-label', paused ? t('promoPlay') : t('promoPause'));
    }
    if (paused) stopPromo(); else startPromo();
  }

  function openPromoDetail(slide, btn) {
    var box = $('#promoDetail');
    if (!box || !slide) return;
    if (promo.openId === slide.id) { closePromoDetail(); if (btn) btn.setAttribute('aria-expanded', 'false'); return; }
    promo.openId = slide.id;
    stopPromo();
    $$('.ps-card').forEach(function (b) { b.setAttribute('aria-expanded', b === btn ? 'true' : 'false'); });

    var body = '';
    if (slide.kind === 'mission') {
      var conds = (slide.cond || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
      body = '<div class="md-grid">' +
        '<div class="md-sec"><b>' + esc(t('mdCondH')) + '</b><ul>' + conds + '</ul></div>' +
        '<div class="md-sec"><b>' + esc(t('mdPrivH')) + '</b><p>' + esc(slide.priv || t('mdPrivDefault')) + '</p></div>' +
        '<p class="md-pay">' + esc(slide.pay || t('mdPayDefault')) + '</p>' +
      '</div>' +
      '<div class="md-foot">' +
        '<button type="button" class="md-join' + (joinState[slide.id] ? ' is-on' : '') + '" data-join="' + esc(slide.id) + '">' +
          esc(joinState[slide.id] ? t('promoJoined') : t('promoJoin')) + '</button>' +
        '<span class="md-note">' + esc(slide.time ? t('mdTime', { v: slide.time }) : '') + ' ' + esc(t('promoNote')) + '</span>' +
      '</div>';
    } else {
      var flow = (slide.flow || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
      body = '<div class="md-grid">' +
        '<div class="md-sec"><b>' + esc(t('mdFlowH')) + '</b><ul>' + flow + '</ul></div>' +
        '<p class="md-pay">' + esc(slide.note || '') + '</p>' +
      '</div>' +
      '<div class="md-foot">' +
        '<a class="md-go" href="' + esc(/^https:\/\/pro\.aidodo\.kr/.test(String(slide.href || '')) ? proHref() : slide.href) + '" target="_blank" rel="noopener">' + esc(slide.cta || slide.href) + '</a>' +
        '<span class="md-note">' + esc(t('promoNote')) + '</span>' +
      '</div>';
    }

    box.innerHTML = '<div class="md-h"><b>' + esc(slide.title) + '</b><span>' + esc(slide.right || '') + '</span>' +
      '<button type="button" class="md-x" id="promoDetailClose">' + esc(t('promoClose')) + '</button></div>' + body;
    box.hidden = false;
    var close = $('#promoDetailClose');
    if (close) close.addEventListener('click', function () { closePromoDetail(); });
    var join = $('[data-join]', box);
    if (join) {
      join.addEventListener('click', function () {
        var id = join.dataset.join;
        joinState[id] = !joinState[id];
        jset(JOIN_KEY, joinState);
        join.classList.toggle('is-on', !!joinState[id]);
        join.textContent = joinState[id] ? t('promoJoined') : t('promoJoin');
        if (slide.kind === 'mission' && slide.points) {
          addLedger(joinState[id] ? slide.points : -slide.points, slide.title, slide.id);
        }
      });
    }
  }

  function closePromoDetail() {
    var box = $('#promoDetail');
    if (box) { box.hidden = true; box.innerHTML = ''; }
    promo.openId = null;
    $$('.ps-card').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    restartPromo(7000);
  }

  /* ─────────── points wallet (local demo balance) ─────────── */
  function loadWallet() {
    var w = jget(WALLET_KEY, null);
    if (!w || typeof w !== 'object') return { balance: 0, log: [] };
    return {
      balance: Math.max(0, Number(w.balance) || 0),
      log: Array.isArray(w.log) ? w.log.slice(0, 20) : []
    };
  }
  function fmtNum(n) { return Number(n || 0).toLocaleString('en-US'); }

  function addLedger(amount, label, sid) {
    if (!amount) return;
    wallet.balance = Math.max(0, wallet.balance + amount);
    wallet.log.unshift({ id: uid(), amount: amount, label: String(label || ''), sid: sid || null, ts: Date.now() });
    wallet.log = wallet.log.slice(0, 20);
    jset(WALLET_KEY, wallet);
    renderWallet();
  }

  function renderWallet() {
    var balEl = $('#walletBalance');
    var logEl = $('#walletLog');
    var emptyEl2 = $('#walletEmpty');
    if (!balEl || !logEl) return;
    var sw = syncState.serverWallet;
    var bal = isMember() && sw && sw.wallet ? sw.wallet.balance : wallet.balance;
    balEl.textContent = t('walletPoints', { n: fmtNum(bal) });
    var pend = $('#walletPending');
    if (pend) {
      pend.textContent = isMember() && sw && sw.wallet ? t('walletPending', { n: fmtNum(sw.wallet.pendingBalance) }) : '';
      pend.hidden = !(isMember() && sw && sw.wallet);
    }
    var src = $('#walletSource');
    if (src) {
      src.textContent = isMember() ? t('walletSourceServer') : t('walletSourceLocal');
    }
    /* 로그인 상태면 서버 원장을 그린다. */
    if (isMember() && sw && Array.isArray(sw.ledger) && sw.ledger.length) {
      emptyEl2.hidden = true;
      logEl.innerHTML = sw.ledger.slice(0, 20).map(function (e) {
        var d = new Date(e.createdAt || Date.now());
        var when = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
        var amt = Number(e.delta) || 0;
        return '<li class="wc-item' + (amt < 0 ? ' is-out' : '') + '">' +
          '<span class="wc-t">' + esc(e.reason || '—') + '</span>' +
          '<span class="wc-d">' + when + '</span>' +
          '<span class="wc-a">' + (amt > 0 ? '+' : '−') + fmtNum(Math.abs(amt)) + ' P</span>' +
        '</li>';
      }).join('');
      return;
    }
    emptyEl2.hidden = wallet.log.length > 0;
    var slides = promoSlides();
    logEl.innerHTML = wallet.log.map(function (e) {
      var label = e.label;
      if (e.sid) {
        for (var i = 0; i < slides.length; i++) {
          if (slides[i].id === e.sid) { label = slides[i].title; break; }
        }
      }
      var d = new Date(e.ts);
      var when = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
      var sign = e.amount > 0 ? '+' : '−';
      return '<li class="wc-item' + (e.amount < 0 ? ' is-out' : '') + '">' +
        '<span class="wc-t">' + esc(label) + '</span>' +
        '<span class="wc-d">' + when + '</span>' +
        '<span class="wc-a">' + sign + fmtNum(Math.abs(e.amount)) + ' P</span>' +
      '</li>';
    }).join('');
  }

  /* ─────────── wearables interest ─────────── */
  function renderWear() {
    $$('.wwatch-btn').forEach(function (b) {
      var on = !!wearState[b.dataset.chan];
      var name = b.dataset.name ? t(b.dataset.name) : '';
      b.classList.toggle('is-on', on);
      b.querySelector('span').textContent = (on ? t('wearWatching') : t('wearWatch')) + (name ? ' · ' + name : '');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ─────────── wiring ─────────── */
  function init() {
    memos = loadMemos();
    ppr = loadPpr();
    profile = loadProfile();
    wearState = jget(WEAR_KEY, {}) || {};
    joinState = jget(JOIN_KEY, {}) || {};
    wallet = loadWallet();
    loadSyncStore();
    if (memos.length) calState.showSample = true;
    renderFeed();
    renderList();
    renderMyNote();
    renderPprList();
    applyProLinks();
    renderPromo();
    renderWear();
    renderWallet();
    renderFutureChip();
    refreshSyncBar();
    bindResultActions();

    /* 내 메모 검색 (2026-12-23) */
    var mineSearch = $('#mineSearch');
    if (mineSearch) {
      mineSearch.addEventListener('input', function () {
        listQuery = String(mineSearch.value || '');
        renderList();
      });
    }

    /* 내 메모 — 전체 / ⭐ 중요 메모 */
    var mineFilters = $('#mineFilters');
    if (mineFilters) {
      mineFilters.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-filter]') : null;
        if (!b) return;
        listFilter = b.getAttribute('data-filter') === 'pin' ? 'pin' : 'all';
        renderList();
      });
    }

    /* 통합 로그인 상태 — 공통 위젯(aidodo:account)과 직접 확인 둘 다 받아 둔다. */
    document.addEventListener('aidodo:account', function (ev) {
      var d = ev && ev.detail ? ev.detail : {};
      if (d.status === 'member' && d.session && d.session.user) {
        if (syncState.status !== 'member' || syncState.memberId !== d.session.user.id) startSync(true);
        else { refreshSyncBar(); }
      } else if (d.status === 'guest' && syncState.status === 'member') {
        sessionKnown = true;
        syncState.status = 'guest';
        syncState.memberId = null;
        syncState.userName = '';
        syncState.serverWallet = null;
        refreshSyncBar();
        applyProLinks();
        renderWallet();
      }
    });
    var syncBtn = $('#syncNow');
    if (syncBtn) syncBtn.addEventListener('click', function () { startSync(true); });
    document.addEventListener('showcase:lang', function () { setSyncStateUI(); refreshSyncBar(); renderAssistant(); });
    $$('input[name="pkind"]').forEach(function (r) { r.addEventListener('change', syncKindFields); });

    /* 필수 기본정보 3종 — 저장·입력 표시 */
    var reqFormEl = $('#reqForm');
    if (reqFormEl) {
      reqFormEl.addEventListener('submit', saveReq);
      $$('input', reqFormEl).forEach(function (el) {
        var touch = function () {
          reqDirty = true;
          var err = $('#reqErr');
          if (err) err.hidden = true;
          var box = el.closest ? el.closest('.rc-fld') : null;
          if (box) box.classList.remove('is-miss');
        };
        el.addEventListener('input', touch);
        el.addEventListener('change', touch);
      });
    }
    var expBtn = $('#dataExport');
    if (expBtn) expBtn.addEventListener('click', exportData);
    var delBtn = $('#dataDeleteAll');
    if (delBtn) delBtn.addEventListener('click', deleteAllData);

    /* 위젯 스크립트가 늦게 와도 1.5초 뒤 한 번 더 확인한다(로그인 상태면 바로 동기화). */
    setTimeout(function () { startSync(false); }, 600);
    setTimeout(function () {
      if (syncState.status !== 'member') startSync(false);
    }, 2500);
    window.addEventListener('online', function () { if (isMember()) startSync(true); });

    /* 자동 동기화 — 탭·앱으로 돌아오면 바로, 화면이 보이는 동안 15초마다, 탭 간 저장은 즉시. */
    document.addEventListener('visibilitychange', onVisibleAgain);
    window.addEventListener('focus', onVisibleAgain);
    window.addEventListener('storage', onStoreChange);
    startPullLoop();

    var start = (location.hash || '').replace('#', '');
    /* 2026-12-22: 한 줄 판단 메모(#oneline) — 첫 화면 메모 보기의 한 줄 메모 섹션으로 바로 이동 */
    if (start === 'oneline') { setView('memo'); jumpTo('oneLine'); }
    else setView(VIEWS.indexOf(start) > -1 ? start : 'memo');

    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.view); });
    });
    $$('.gtab').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.goto); });
    });
    $$('.dnav').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.hasAttribute('data-ai-open')) { openAssistant(); return; }
        setView(b.dataset.view);
      });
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
      if (h === 'oneline') { setView('memo'); jumpTo('oneLine'); return; }
      setView(VIEWS.indexOf(h) > -1 ? h : 'memo');
    });

    menuBtn.addEventListener('click', function () {
      if (drawerOpen) closeDrawer(); else openDrawer();
    });
    drawerClose.addEventListener('click', closeDrawer);
    scrimEl.addEventListener('click', closeDrawer);

    /* AI 비서(피클) 연결 시트 */
    if (aiaEl) {
      aiaEl.addEventListener('click', function (e) {
        if (e.target === aiaEl || (e.target.classList && e.target.classList.contains('dm-backdrop'))) closeAssistant();
      });
    }
    if (aiaCloseBtn) aiaCloseBtn.addEventListener('click', closeAssistant);
    if (aiaTestBtn) aiaTestBtn.addEventListener('click', function () { addAssistantMemo(t('aiaTestLine')); });
    $$('[data-aia-ex]').forEach(function (b) {
      b.addEventListener('click', function () {
        var line = String(b.textContent || '').replace(/^\s*💬\s*/, '').replace(/[“”"]/g, '').trim();
        if (!line) return;
        copyText(line).then(function (ok) { toast(ok ? t('aiaCopied') : t('aiaCopyFail')); });
      });
    });
    $$('[data-aia-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        copyText(b.getAttribute('data-aia-copy') || '').then(function (ok) { toast(ok ? t('aiaCopied') : t('aiaCopyFail')); });
      });
    });
    var aiaOneClickEl = $('#aiaOneClick');
    if (aiaOneClickEl) aiaOneClickEl.addEventListener('click', scOneClick);
    if (aiaEl) {
      aiaEl.addEventListener('click', function (e) {
        var el = e.target && e.target.closest ? e.target : null;
        if (!el) return;
        if (el.closest('[data-sc-token-issue]')) { e.preventDefault(); scIssueToken(); return; }
        if (el.closest('[data-sc-token-copy]')) {
          e.preventDefault();
          copyText(scConnectLine(scGrant && scGrant.token)).then(function (ok) { toast(ok ? t('aiaCopied') : t('aiaCopyFail')); });
          return;
        }
        if (el.closest('[data-sc-token-revoke-retry]')) {
          e.preventDefault();
          if (scPendingRevoke && scPendingRevoke.jti) scRevokeOnServer(scPendingRevoke.jti);
          return;
        }
        if (el.closest('[data-sc-token-revoke]')) { e.preventDefault(); scRevokeToken(); return; }
      });
    }
    var aiaRes = $('#aiaResult');
    if (aiaRes) {
      aiaRes.addEventListener('click', function (e) {
        var go = e.target.closest ? e.target.closest('[data-aia-go]') : null;
        if (!go) return;
        closeAssistant();
        setView('memo');
        var row = lastRecord && $('#memoList [data-id="' + lastRecord.id + '"]');
        if (row) {
          var top = row.getBoundingClientRect().top + window.pageYOffset - 96;
          window.scrollTo({ top: top > 0 ? top : 0, behavior: 'smooth' });
        }
      });
    }
    if (dmEl) {
      dmEl.addEventListener('click', function (e) {
        if (e.target === dmEl || (e.target.classList && e.target.classList.contains('dm-backdrop'))) closeDayModal();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeAssistant(); closeDayModal(); closeDrawer(); closePromoDetail(); }
    });

    memoEl.addEventListener('input', grow);
    memoEl.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); submitMemo(); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); submitMemo(); });

    /* a record handed over from KAMF (kamf.aidodo.kr) */
    var kamf = readKamf();
    if (kamf) showKamf(kamf);
    var kSave = $('#kamfSaveBtn');
    if (kSave) {
      kSave.addEventListener('click', function () {
        if (kamfIn && !memoEl.value.trim()) { memoEl.value = kamfLine(kamfIn); grow(); }
        memoEl.focus();
        submitMemo();
      });
    }
    var kSkip = $('#kamfSkipBtn');
    if (kSkip) kSkip.addEventListener('click', kamfDismiss);
    var kClose = $('#kamfClose');
    if (kClose) kClose.addEventListener('click', kamfDismiss);

    $$('.ex').forEach(function (b) {
      b.addEventListener('click', function () { fillExample(Number(b.dataset.ex)); });
    });

    $$('[data-jump]').forEach(function (b) {
      b.addEventListener('click', function () { jumpTo(b.dataset.jump); });
    });
    $$('[data-go-view]').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.goView); });
    });

    voiceBtn.addEventListener('click', toggleVoice);
    photoBtn.addEventListener('click', pickPhoto);
    photoInput.addEventListener('change', function () {
      var f = photoInput.files && photoInput.files[0];
      if (!f) return;
      readPhoto(f, function (dataUrl) {
        if (!dataUrl) return;
        photoData = dataUrl;
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = null;
        photoThumb.src = dataUrl;
        photoThumb.alt = f.name;
        photoName.textContent = t('photoReady');
        photoChip.hidden = false;
      });
    });
    photoClear.addEventListener('click', clearPhoto);

    clearBtn.addEventListener('click', function () {
      if (!memos.length) return;
      if (!window.confirm(t('clearConfirm'))) return;
      memos = [];
      lastRecord = null;
      saveMemos();
      renderResult(null);
      renderList();
      renderMyNote();
      renderPromo();
      toast(t('cleared'));
    });

    var wReset = $('#walletReset');
    if (wReset) {
      wReset.addEventListener('click', function () {
        if (!window.confirm(t('walletResetConfirm'))) return;
        wallet = { balance: 0, log: [] };
        jset(WALLET_KEY, wallet);
        renderWallet();
        toast(t('walletResetDone'));
      });
    }

    /* calendar controls */
    $('#calPrev').addEventListener('click', function () {
      calState.m -= 1;
      if (calState.m < 0) { calState.m = 11; calState.y -= 1; }
      calState.sel = null;
      renderCal();
    });
    $('#calNext').addEventListener('click', function () {
      calState.m += 1;
      if (calState.m > 11) { calState.m = 0; calState.y += 1; }
      calState.sel = null;
      renderCal();
    });
    $('#calToday').addEventListener('click', function () {
      var d = new Date();
      calState.y = d.getFullYear();
      calState.m = d.getMonth();
      calState.sel = keyOf(d);
      renderCal();
    });
    $('#calSampleToggle').addEventListener('click', function () {
      calState.showSample = !calState.showSample;
      this.classList.toggle('is-on', calState.showSample);
      this.setAttribute('aria-pressed', calState.showSample ? 'true' : 'false');
      calState.sel = null;
      renderCal();
    });

    /* baseline form */
    $('#profForm').addEventListener('submit', saveProfileItem);
    $('#profCancel').addEventListener('click', resetForm);
    $('#profFileBtn').addEventListener('click', function () { $('#profFileInput').click(); });
    $('#profFileClear').addEventListener('click', function () { draftFile = null; $('#profFileInput').value = ''; profileFileChip(); });
    $('#profFileInput').addEventListener('change', function () {
      var f = $('#profFileInput').files && $('#profFileInput').files[0];
      if (!f) return;
      if (f.size > 8 * 1024 * 1024) { toast(t('fileTooBig')); return; }
      var base = { name: f.name, type: f.type || '', size: f.size };
      if (/^image\//.test(f.type || '')) {
        readPhoto(f, function (dataUrl) {
          if (!dataUrl) return;
          base.data = dataUrl;
          draftFile = base;
          profileFileChip();
        });
        return;
      }
      if (/^text\//.test(f.type || '') || /\.(txt|md|csv)$/i.test(f.name)) {
        var fr = new FileReader();
        fr.onload = function () {
          base.text = String(fr.result || '').slice(0, 4000);
          draftFile = base;
          profileFileChip();
        };
        fr.readAsText(f);
        return;
      }
      draftFile = base;
      profileFileChip();
    });

    /* wearable interest */
    $$('.wwatch-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var ch = b.dataset.chan;
        wearState[ch] = !wearState[ch];
        jset(WEAR_KEY, wearState);
        renderWear();
        toast(t('wearWatched'));
      });
    });

    /* promo carousel */
    $('#promoPrev').addEventListener('click', function () { goSlide(promo.i - 1, true); closePromoDetail(); });
    $('#promoNext').addEventListener('click', function () { goSlide(promo.i + 1, true); closePromoDetail(); });
    $('#promoPlay').addEventListener('click', function () { setPromoPaused(!promo.paused); });
    var pv = $('#promoView');
    if (pv) {
      pv.addEventListener('mouseenter', function () { stopPromo(); });
      pv.addEventListener('mouseleave', function () { if (!promo.paused && !promo.openId) startPromo(); });
      pv.addEventListener('focusin', function () { stopPromo(); });
      pv.addEventListener('focusout', function () { if (!promo.paused && !promo.openId) startPromo(); });
      var sx = null;
      pv.addEventListener('touchstart', function (e) {
        if (e.touches.length === 1) sx = e.touches[0].clientX;
      }, { passive: true });
      pv.addEventListener('touchend', function (e) {
        if (sx === null) return;
        var dx = (e.changedTouches[0] ? e.changedTouches[0].clientX : sx) - sx;
        if (Math.abs(dx) > 40) { goSlide(promo.i + (dx < 0 ? 1 : -1), true); closePromoDetail(); }
        sx = null;
      });
    }

    document.addEventListener('showcase:lang', function () {
      renderFeed();
      renderList();
      renderMyNote();
      renderPromo();
      renderWear();
      renderProfile();
      renderWallet();
      renderPprList();
      applyProLinks();
      if (lastRecord) renderResult(lastRecord);
      if (calState.sel || $('#view-calendar').classList.contains('is-on')) renderCal();
      if ($('#view-future') && $('#view-future').classList.contains('is-on')) renderFuture();
      if (kamfIn && $('#kamfDone') && !$('#kamfDone').hidden) $('#kamfDoneTx').textContent = t('kamfSaved');
      renderAssistant();
      if (photoData) photoName.textContent = t('photoReady');
      profileFileChip();
      /* the save button switches label in edit mode; re-apply it after a language change */
      var saveSpan = $('#profSave') && $('#profSave').querySelector('span');
      if (saveSpan) saveSpan.textContent = editingId ? t('profUpdate') : t('profSaveLabel');
    });

    grow();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        /* 홈 화면에 설치한 앱이 구버전 UI 에 갇히지 않게 — 새 셸로 바뀌면 한 번만 새로고침한다 (2026-12-17). */
        var hadController = !!navigator.serviceWorker.controller;
        var reloaded = false;
        if (hadController) {
          navigator.serviceWorker.addEventListener('controllerchange', function () {
            if (reloaded) return;
            reloaded = true;
            try { location.reload(); } catch (e) {}
          });
        }
        navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(function (reg) {
          try { reg.update(); } catch (e) {}
        }).catch(function () {});
      });
    }
    /* 다른 탭에서 새 키를 발급·폐기해도 이 탭 화면이 옛 키를 계속 보여 주지 않게. */
    window.addEventListener('storage', function (e) {
      if (e.key !== SC_TOKEN_KEY && e.key !== null) return;
      scGrantLoad();
      scCheck = '';
      scVerifyJti = '';
      renderConnect();
      renderAssistantToken();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
