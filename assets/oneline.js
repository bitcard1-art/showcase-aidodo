/* SHOWCASE · AIDODO — 로그인 없이 한 줄 판단 메모 (2026-12-22)
   기존 회원 메모(#memoForm, showcase.memos.v1)와 완전히 분리한다.
   - 저장 키: showcase.oneline.v1 (이 브라우저 localStorage) — 즉시 저장, 새로고침 유지
   - 로그인하면 계정·PANC 동기화로 이어짐(안내·로그인 링크만 제공, 자동 이전은 하지 않음)
   - DOM: #oneLine / #olForm / #olText / #olList ... */
(function () {
  'use strict';
  var KEY = 'showcase.oneline.v1';
  var MAX_ITEMS = 100;
  var form = document.getElementById('olForm');
  var input = document.getElementById('olText');
  var list = document.getElementById('olList');
  var empty = document.getElementById('olEmpty');
  var count = document.getElementById('olCount');
  var msg = document.getElementById('olMsg');
  if (!form || !input || !list) return;

  function T(k, v) { return window.I18N && I18N.t ? I18N.t(k, v) : k; }
  function langNow() { return (window.I18N && I18N.lang) || 'ko'; }
  function locale() {
    var l = langNow();
    return l === 'ko' ? 'ko-KR' : l === 'en' ? 'en-US' : l === 'vi' ? 'vi-VN' : l === 'ja' ? 'ja-JP' : l === 'zh' ? 'zh-CN' : 'ko-KR';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (x) { return x && typeof x.text === 'string' && x.text.trim(); }).slice(0, MAX_ITEMS);
    } catch (e) { return []; }
  }
  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX_ITEMS))); return true; }
    catch (e) { return false; }
  }
  function when(at) {
    if (!at) return '';
    try {
      var d = new Date(at);
      var same = new Date();
      var sameDay = d.getFullYear() === same.getFullYear() && d.getMonth() === same.getMonth() && d.getDate() === same.getDate();
      var tm = d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
      if (sameDay) return tm;
      var md = d.toLocaleDateString(locale(), { month: 'numeric', day: 'numeric' });
      return md + ' ' + tm;
    } catch (e) { return ''; }
  }
  var items = load();

  function render() {
    list.innerHTML = items.map(function (it, i) {
      var w = when(it.at);
      return '<li class="ol-item" data-oli="' + i + '">' +
        '<span class="ol-item-tx">' + esc(it.text) + '</span>' +
        (w ? '<span class="ol-item-when">' + esc(w) + '</span>' : '') +
        '<button type="button" class="ol-item-x" data-ol-del="' + i + '" aria-label="' + esc(T('olDelAria')) + '">' + esc(T('olDel')) + '</button>' +
        '</li>';
    }).join('');
    if (empty) empty.hidden = items.length > 0;
    if (count) count.textContent = items.length ? T('olCount', { n: items.length }) : '';
  }

  function flash(text) {
    if (!msg) return;
    msg.textContent = text || '';
    if (msg._t) clearTimeout(msg._t);
    if (text) msg._t = setTimeout(function () { msg.textContent = ''; }, 2600);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = String(input.value || '').replace(/\s+/g, ' ').trim();
    if (!text) { flash(T('olNeed')); input.focus(); return; }
    if (text.length > 200) text = text.slice(0, 200);
    items.unshift({ id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6), text: text, at: Date.now() });
    if (items.length > MAX_ITEMS) items = items.slice(0, MAX_ITEMS);
    if (!save(items)) { flash(T('saveFull')); }
    input.value = '';
    render();
    flash(T('olSaved'));
  });

  list.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ol-del]') : null;
    if (!b) return;
    var i = Number(b.getAttribute('data-ol-del'));
    if (isNaN(i) || i < 0 || i >= items.length) return;
    items.splice(i, 1);
    save(items);
    render();
  });

  document.addEventListener('showcase:lang', function () { render(); });

  /* 다른 탭에서 바뀌면 맞춘다 */
  window.addEventListener('storage', function (e) {
    if (e && e.key === KEY) { items = load(); render(); }
  });

  render();
})();
