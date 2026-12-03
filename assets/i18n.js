// AndMate 웹 다국어(2026-12-03, 영어부터). 모든 페이지 <head>에서 en-app.js·en-pages.js(영어 사전) 다음, ga.js 앞에 부른다.
// - 언어 고르기: 주소 ?lang=ko|en(고르면 이 브라우저에 기억) → 기억한 값 → 브라우저 첫 언어가 ko면 한국어, 아니면 영어.
//   검색 로봇은 주소에 ?lang=en이 없으면 한국어로 본다(한 주소에 한 언어. 영어 주소는 ?lang=en, 머리의 hreflang).
// - 한국어 글이 원본이다. 영어는 사전(window.AM_EN: '한국어 원문' → 'English')으로 바꾼다.
//   · 정적 HTML과 나중에 그려지는 글: 글 조각(text node)과 속성(placeholder, aria-label, title, alt, meta content)을 사전에서 찾아 바꾼다.
//     문장 안에 <b>·<a> 같은 태그가 섞이면 그 요소에 data-i18n을 달고, 사전 열쇠는 그 요소의 innerHTML(공백 한 칸으로 줄임)이다.
//   · 값이 끼는 글: t('{n}명 더', { n }) → 사전 '{n}명 더' → '{n} more'. 한국어일 때도 {n}을 채운다.
//   · 긴 문서(약관 같은 것): 두 언어를 나란히 두고 data-lang="ko" / data-lang="en"으로 하나만 보인다.
//   · 바꾸지 말아야 할 곳(앱 이름·소개·의견처럼 사람이 쓴 글, 코드, 이메일): translate="no"를 단다. 그 안은 건너뛴다.
// - 언어 바꾸기: AM_I18N.set('en' | 'ko') — 기억하고 다시 연다.
(function () {
  'use strict';
  var KEY = 'andmate-lang';
  var OK = { ko: 1, en: 1 };
  var lang = null;
  var q = null;
  try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { /* 옛 브라우저 */ }
  if (q && OK[q]) {
    lang = q;
    try { localStorage.setItem(KEY, q); } catch (e) { /* 저장 못 해도 이 페이지는 이 언어 */ }
  } else {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { /* 없음 */ }
    if (saved && OK[saved]) lang = saved;
    else if (/bot|crawl|spider|slurp|yeti|daum|bing|lighthouse|inspectiontool|headless/i.test(navigator.userAgent || '')) lang = 'ko';
    else {
      var first = (navigator.languages && navigator.languages[0]) || navigator.language || 'ko';
      lang = /^ko\b/i.test(first) ? 'ko' : 'en';
    }
  }
  // 사전 열쇠도 공백을 한 칸으로 줄여 둔다
  var EN = {};
  (function (src) { for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) EN[String(k).replace(/\s+/g, ' ').trim()] = src[k]; })(window.AM_EN || {});
  var root = document.documentElement;
  root.lang = lang;
  root.classList.add('lang-' + lang);

  // 다른 언어 블록은 숨기고, 영어로 바꾸는 동안 잠깐 화면을 가린다(한국어가 번쩍 보이지 않게)
  var css = '.lang-en [data-lang="ko"],.lang-ko [data-lang="en"]{display:none!important}'
    + 'html.am-wait body{visibility:hidden}';
  var st = document.createElement('style');
  st.textContent = css;
  (document.head || root).appendChild(st);

  var norm = function (s) { return String(s).replace(/\s+/g, ' ').trim(); };
  function fill(s, p) {
    if (!p) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(p, k) ? String(p[k]) : m; });
  }
  var missing = {};
  function lookup(ko) {
    var k = norm(ko);
    if (Object.prototype.hasOwnProperty.call(EN, k)) return EN[k];
    if (/[가-힣]/.test(k) && !missing[k]) { missing[k] = 1; if (window.AM_I18N_DEBUG) console.debug('[i18n] 영어 없음:', k); }
    return null;
  }
  // 값이 끼는 글. 영어 사전에 없으면 한국어 그대로(값은 채운다).
  function t(ko, p) {
    if (lang === 'en') {
      var en = lookup(ko);
      if (en != null) return fill(en, p);
    }
    return fill(ko, p);
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  var META = /^(description|og:title|og:description|og:image:alt|twitter:title|twitter:description)$/;
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, TEXTAREA: 1 };
  var HAN = /[가-힣]/;
  function skipEl(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (SKIP[n.nodeName] || n.getAttribute('translate') === 'no' || n.hasAttribute('data-lang')) return true;
    }
    return false;
  }
  function doText(node) {
    var v = node.nodeValue;
    if (!v || !HAN.test(v)) return;
    var en = lookup(v);
    if (en == null) return;
    var lead = v.match(/^\s*/)[0];
    var tail = v.match(/\s*$/)[0];
    node.nodeValue = lead + en + tail;
  }
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (a && HAN.test(a)) { var en = lookup(a); if (en != null) el.setAttribute(ATTRS[i], en); }
    }
    if (el.nodeName === 'META') {
      var name = el.getAttribute('name') || el.getAttribute('property') || '';
      var c = el.getAttribute('content');
      if (META.test(name) && c && HAN.test(c)) { var e2 = lookup(c); if (e2 != null) el.setAttribute('content', e2); }
    }
  }
  function doEl(el) {
    if (el.hasAttribute('data-i18n')) {
      var en = lookup(el.innerHTML);
      if (en != null) { el.innerHTML = en; el.removeAttribute('data-i18n'); }
    }
    doAttrs(el);
  }
  // root 아래를 영어로. 한국어면 아무것도 안 한다.
  function translate(rootNode) {
    if (lang !== 'en' || !rootNode) return;
    if (rootNode.nodeType === 3) { if (rootNode.parentNode && !skipEl(rootNode.parentNode)) doText(rootNode); return; }
    if (rootNode.nodeName === 'TEXTAREA') { if (!skipEl(rootNode.parentNode)) doAttrs(rootNode); return; }
    if (rootNode.nodeType !== 1 && rootNode.nodeType !== 9) return;
    var start = rootNode.nodeType === 9 ? rootNode.documentElement : rootNode;
    if (skipEl(start)) return;
    doEl(start);
    var w = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1) {
          if (n.nodeName === 'TEXTAREA' && n.getAttribute('translate') !== 'no') doAttrs(n); // 칸 안 글은 두고 placeholder만
          return (SKIP[n.nodeName] || n.getAttribute('translate') === 'no' || n.hasAttribute('data-lang')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    var n;
    var texts = [];
    while ((n = w.nextNode())) {
      if (n.nodeType === 1) doEl(n);
      else texts.push(n);
    }
    for (var i = 0; i < texts.length; i++) doText(texts[i]);
  }

  function set(next) {
    if (!OK[next]) return;
    try { localStorage.setItem(KEY, next); } catch (e) { /* 없음 */ }
    var u = new URL(location.href);
    if (next === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
    location.href = u.pathname + u.search + u.hash;
  }
  // 날짜: 한국어 '12월 2일', 영어 'Dec 2'
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function md(d) { return lang === 'en' ? MON[d.getMonth()] + ' ' + d.getDate() : (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }

  window.AM_LANG = lang;
  window.t = t;
  window.AM_I18N = { lang: lang, t: t, translate: translate, set: set, md: md, missing: function () { return Object.keys(missing); } };

  // ?lang=en으로 연 공개 페이지는 대표 주소(canonical)도 영어 주소로(한국어 주소는 HTML에 적힌 그대로)
  function canon() {
    if (q !== 'en') return;
    var c = document.querySelector('link[rel="canonical"]');
    if (!c) return;
    try { var cu = new URL(c.href); cu.searchParams.set('lang', 'en'); c.href = cu.href; } catch (e) { /* 그대로 */ }
  }
  if (lang === 'en') {
    root.classList.add('am-wait');
    document.title = t(document.title);
    var go = function () {
      canon();
      translate(document);
      document.title = t(document.title);
      root.classList.remove('am-wait');
      // 나중에 그려지는 글(화면 코드, 알림 토스트)도 바꾼다
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var m = list[i];
          if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) translate(m.addedNodes[j]); } else if (m.type === 'characterData') translate(m.target);
          else if (m.type === 'attributes' && m.target.nodeType === 1 && !skipEl(m.target.nodeName === 'TEXTAREA' ? m.target.parentNode : m.target)) doAttrs(m.target);
        }
      }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    setTimeout(function () { root.classList.remove('am-wait'); }, 2000); // 무슨 일이 있어도 2초 뒤엔 보인다
    // 확인용: 주소에 i18n-debug가 있으면 3초 뒤 영어가 없는 한국어 글을 <script id="i18n-missing">에 적는다(헤드리스 크롬 --dump-dom으로 읽기)
    if (/[?&]i18n-debug\b/.test(location.search)) {
      setTimeout(function () {
        var left = [];
        var w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        var x;
        while ((x = w2.nextNode())) { if (HAN.test(x.nodeValue) && x.parentNode && !skipEl(x.parentNode)) left.push(norm(x.nodeValue)); }
        var out = document.createElement('script');
        out.type = 'application/json';
        out.id = 'i18n-missing';
        out.textContent = JSON.stringify({ missing: Object.keys(missing), left: left });
        document.body.appendChild(out);
      }, 3000);
    }
  }
})();
