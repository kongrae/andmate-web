// AndMate 웹 공통 — 머리·꼬리, 작은 도구, 화면마다 그리기.
// 실제 로그인일 때 내 앱·앱 등록·테스터 모으기는 Supabase에 저장한다. 나머지와 예시 모드는 data.js(예시)를 쓴다.
(function () {
  'use strict';
  const D = window.ANDMATE;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const page = document.body.dataset.page;
  // 다국어(2026-12-03, docs/I18N.md): 언어는 i18n.js가 고른다. i18n.js를 안 부르는 화면(ops.html)은 한국어다.
  // 고정된 한국어 글은 en-app.js 사전에 넣기만 하면 i18n.js가 저절로 바꾼다. 값이 끼는 글만 여기서 tr()로 만든다.
  const EN = window.AM_LANG === 'en';
  // tr('{n}자리 남음', { n }) → 사전 '{n} {n|spot|spots} left'. {n|단수|복수}는 n이 1이면 앞쪽(영어 단수·복수).
  function tr(ko, p) {
    let s = window.AM_I18N ? window.AM_I18N.t(ko, p) : (p ? ko.replace(/\{(\w+)\}/g, (m, k) => (k in p ? String(p[k]) : m)) : ko);
    if (p) s = s.replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g, (m, k, one, many) => (Number(p[k]) === 1 ? one : many));
    return s;
  }
  // 같은 한국어가 자리마다 다른 영어일 때: 사전 열쇠 '신청#join'처럼 #자리를 붙여 둔다(없으면 그냥 tr)
  const trc = (ko, at, p) => (EN && window.AM_EN && window.AM_EN[`${ko}#${at}`] != null ? tr(`${ko}#${at}`, p) : tr(ko, p));
  // 사람이 쓴 글(앱 이름, 이름, 소개, 의견): 사전이 건드리지 않게 translate="no"로 감싼다.
  // span이 아니라 bdi인 까닭: '.q span'처럼 span을 블록으로 만드는 규칙에 걸리면 줄이 바뀐다
  const own = (s) => `<bdi translate="no">${esc(s)}</bdi>`;
  // 내 이름. 보이는 이름을 바꾸면 화면을 다시 읽지 않고 data-me만 바꾼다(2026-12-05 실제 계정 점검: 바꾼 뒤에도 인사말에 옛 이름이 남았다)
  const ownMe = () => `<bdi translate="no" data-me>${esc(myName())}</bdi>`;
  // 큰 숫자 뒤 작은 단위: 한국어는 그대로('일'·'명'·'개'), 영어는 날만 ' day(s)'이고 사람·개수는 이름표가 말해 주니 뺀다
  const unit = (n, ko) => (!EN ? ko : ko === '일' ? (Number(n) === 1 ? ' day' : ' days') : '');

  const LOGO = '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="1.5" y="8.5" width="17" height="17" fill="none" stroke="#F2F3F5" stroke-width="1.6"/><rect x="9" y="2" width="17" height="17" fill="#D4F55A"/></svg>';
  const COPY = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 2H2v9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const SHARE = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 10V2M4.5 5.5 8 2l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 7.5H2.5v6.5h11V7.5H11" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  // 모집 글 공유(2026-12-15 사용자 '네, 만들어'): 폰 브라우저(손가락으로 누르는 화면 + 공유 창이 있음)는 공유 창을 열고, PC는 복사한다.
  // 공유 창을 닫은 건(AbortError) 그대로 두고, 공유 창이 못 열리면 복사한다
  const canShare = () => !!(navigator.share && window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const postBtn = () => `<button type="button" class="btn2 sm rg-post" data-share>${canShare() ? SHARE : COPY}${tr(canShare() ? '모집 글 공유' : '모집 글 복사')}</button>`;
  function sendPost(text) {
    if (!canShare()) { copyText(text); return; }
    navigator.share({ text }).catch((e) => { if (!e || e.name !== 'AbortError') copyText(text); });
  }
  // 폰 앱 받기: 플레이 스토어 안드메이트 쪽. 2026-12-19 프로덕션 공개 뒤로는 그룹 가입 없이 누구나 받는다(사용자 '공개되면 정리해').
  // 그 전에는 비공개 테스트 참여 링크(apps/testing/…)라 그룹 가입부터였다.
  const PLAY_APP = 'https://play.google.com/store/apps/details?id=kr.hongrae.andmate';
  // 안드메이트 폰 앱 자체: 출시 뒤에도 설치 확인에 쓰여서 테스터에게 '지워도 돼요'를 띄우지 않는다(서버 _keep_pkg와 같음, 2026-12-14 글 점검 W3)
  const SELF_PKG = 'kr.hongrae.andmate';
  // 써 보니 어땠나요 B(2026-12-15 '별점 빼고 고쳐' → 'B로 만들어'): 얼마나 써 봤나요(used) · 문제가 있었나요(issues, 여럿, 없었어요는 혼자).
  // 둘 다 '좋았나'가 아니라 '무엇을 했고 무슨 일이 있었나'를 묻는다(품앗이 사이라 평가는 후해진다). 문제를 고르면 무엇을 하다가 · 화면 사진 · 폰 정보
  const USED_TEXT = { open: '열어만 봤어요', one: '주요 기능 하나를 끝까지', many: '여러 번 썼어요' };
  const ISSUE_TEXT = { none: '없었어요', confused: '헷갈린 곳', slow: '느림 · 버벅임', bug: '오류 · 멈춤' };
  const ISSUE_ORDER = ['none', 'confused', 'slow', 'bug'];
  // 12-14 ~ 15에 고르기 셋(feel)만 남긴 답도 문제로 읽는다(서버도 옮겨 둠)
  const issuesOf = (c) => (c && c.issues && c.issues.length ? c.issues : (c && { ok: ['none'], confused: ['confused'], bug: ['bug'] }[c.feel]) || []);
  const hasFb = (c) => !!(c && (c.used || issuesOf(c).length || c.comment));
  // 고른 답 한 줄: 써 본 정도 · 문제(오류 · 멈춤만 주황 네모, 나머지 회색 네모)
  const fbTags = (used, issues) => {
    const parts = [];
    if (USED_TEXT[used]) parts.push(`<span class="fb-u">${tr(USED_TEXT[used])}</span>`);
    [...(issues || [])].sort((a, b) => ISSUE_ORDER.indexOf(b) - ISSUE_ORDER.indexOf(a)).forEach((i) => {
      if (ISSUE_TEXT[i]) parts.push(`<span class="fb-i${i === 'bug' ? ' bad' : ''}"><i aria-hidden="true"></i>${tr(i === 'none' ? '문제 없었어요' : ISSUE_TEXT[i])}</span>`);
    });
    return parts.length ? `<div class="fb-tags">${parts.join('')}</div>` : '';
  };
  // 앱 주인이 테스터에게 묻는 것 예시(requests.ask, 앱 등록 04 · 테스터 모으기 · 출시 진행 05, 2026-12-14). 영어는 tr()로
  const ASK_EXAMPLES = [
    ['첫 화면', '첫 화면에서 무엇을 해야 할지 바로 알겠나요?'],
    ['가입 · 로그인', '가입이나 로그인에서 막힌 곳이 있었나요?'],
    ['주요 기능', '가장 먼저 써 본 기능이 생각대로 됐나요?'],
    ['다시 쓸지', '내일도 이 앱을 열 것 같나요? 왜요?'],
  ];
  const GROUP_PAGE = 'https://groups.google.com/g/andmate-testers';
  // 이메일 알림을 보내기 시작하는 때(서버 run_email과 같음, 2026-12-11 처리방침에 알림)
  const EMAIL_START = Date.parse('2026-12-18T00:00:00+09:00');
  // '설치가 안 돼요'에 테스터 폰 정보(나라 · 기종 · 안드로이드 버전 · CPU)를 담는 때(2026-12-14, 처리방침 7일 전 알림, 서버 _device_from과 같음)
  const DEVICE_START = Date.parse('2026-12-21T00:00:00+09:00');
  // 기기 시간대를 적고 알림 · 아침 메일을 그 시간대로 보내는 때(2026-12-15, 처리방침 7일 전 알림, 서버 _tz_from과 같음)
  const TZ_START = Date.parse('2026-12-22T00:00:00+09:00');
  // 의견 보내기의 보낸 화면 · 기기 정보(2026-12-21): 처리방침 7일 전 알림에 맞춰 12월 28일부터(서버 _inquiry_extra_from)
  const ASK_EXTRA_START = Date.parse('2026-12-28T00:00:00+09:00');
  // 첫 화면 연결 그림(2026-12-21): 처음엔 처리방침 7일 전 알림에 맞춰 12월 28일부터였는데 같은 날 사용자 '지금 바로 보이게'로 12월 21일부터(서버 _graph_from)
  const GRAPH_START = Date.parse('2026-12-21T00:00:00+09:00');
  // 테스터 폰 한 줄: '베트남 · Samsung SM-S911N · Android 14 (API 34) · arm64-v8a'(나라 이름은 브라우저가 화면 언어로)
  function devLine(d) {
    if (!d) return '';
    let country = d.country || '';
    try { if (country) country = new Intl.DisplayNames([EN ? 'en' : 'ko'], { type: 'region' }).of(country) || country; } catch (e) { /* 옛 브라우저는 두 글자 그대로 */ }
    return [country, d.model, d.os ? `Android ${d.os}${d.api ? ` (API ${d.api})` : ''}` : '', d.abi].filter(Boolean).join(' · ');
  }
  const GROUP_OPENED = 'andmate-group-opened'; // 앱 상세에서 그룹 페이지를 열었는지(열어야 '그룹 가입'을 눌렀어요 체크가 풀린다)
  // QR 내용은 PLAY_APP이다(2026-12-19 스토어 주소로 다시 만듦, 버전 5·오류 정정 M, macOS CoreImage로 만들고 읽힘 확인. 전에는 테스트 링크 버전 4). 주소를 바꾸면 QR도 다시 만든다.
  const QR = '<a href="' + PLAY_APP + '" target="_blank" rel="noopener" aria-label="플레이 스토어에서 안드메이트 폰 앱 열기" style="flex-shrink:0;display:block"><svg aria-hidden="true" width="84" height="84" viewBox="-2 -2 41 41" shape-rendering="crispEdges" style="display:block;background:#F2F3F5"><path fill="#0B0C0E" d="M0 0h7v1h-7zM8 0h1v1h-1zM10 0h2v1h-2zM14 0h4v1h-4zM19 0h5v1h-5zM26 0h1v1h-1zM30 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h3v1h-3zM12 1h2v1h-2zM16 1h4v1h-4zM21 1h1v1h-1zM23 1h2v1h-2zM28 1h1v1h-1zM30 1h1v1h-1zM36 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM11 2h1v1h-1zM14 2h1v1h-1zM19 2h1v1h-1zM21 2h1v1h-1zM23 2h1v1h-1zM25 2h4v1h-4zM30 2h1v1h-1zM32 2h3v1h-3zM36 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h1v1h-1zM12 3h1v1h-1zM16 3h3v1h-3zM21 3h1v1h-1zM23 3h1v1h-1zM25 3h1v1h-1zM28 3h1v1h-1zM30 3h1v1h-1zM32 3h3v1h-3zM36 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h2v1h-2zM15 4h2v1h-2zM18 4h2v1h-2zM21 4h2v1h-2zM25 4h2v1h-2zM28 4h1v1h-1zM30 4h1v1h-1zM32 4h3v1h-3zM36 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM15 5h2v1h-2zM22 5h2v1h-2zM25 5h2v1h-2zM30 5h1v1h-1zM36 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h7v1h-7zM13 7h2v1h-2zM16 7h5v1h-5zM22 7h2v1h-2zM25 7h4v1h-4zM0 8h1v1h-1zM3 8h9v1h-9zM15 8h1v1h-1zM19 8h1v1h-1zM21 8h3v1h-3zM26 8h1v1h-1zM28 8h2v1h-2zM32 8h1v1h-1zM34 8h3v1h-3zM0 9h2v1h-2zM3 9h1v1h-1zM5 9h1v1h-1zM9 9h6v1h-6zM16 9h3v1h-3zM24 9h1v1h-1zM26 9h2v1h-2zM31 9h5v1h-5zM1 10h4v1h-4zM6 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM15 10h2v1h-2zM19 10h5v1h-5zM25 10h1v1h-1zM27 10h1v1h-1zM29 10h3v1h-3zM33 10h1v1h-1zM36 10h1v1h-1zM3 11h1v1h-1zM9 11h1v1h-1zM12 11h1v1h-1zM16 11h2v1h-2zM19 11h2v1h-2zM22 11h3v1h-3zM26 11h2v1h-2zM29 11h4v1h-4zM34 11h3v1h-3zM3 12h6v1h-6zM10 12h2v1h-2zM13 12h1v1h-1zM15 12h1v1h-1zM23 12h2v1h-2zM28 12h1v1h-1zM30 12h1v1h-1zM36 12h1v1h-1zM0 13h1v1h-1zM4 13h2v1h-2zM7 13h5v1h-5zM13 13h4v1h-4zM18 13h1v1h-1zM21 13h1v1h-1zM23 13h6v1h-6zM32 13h2v1h-2zM2 14h1v1h-1zM4 14h6v1h-6zM11 14h2v1h-2zM15 14h2v1h-2zM18 14h2v1h-2zM25 14h3v1h-3zM29 14h1v1h-1zM32 14h5v1h-5zM1 15h1v1h-1zM3 15h1v1h-1zM5 15h1v1h-1zM7 15h1v1h-1zM9 15h3v1h-3zM20 15h3v1h-3zM26 15h2v1h-2zM31 15h1v1h-1zM33 15h4v1h-4zM0 16h5v1h-5zM6 16h2v1h-2zM9 16h1v1h-1zM11 16h3v1h-3zM17 16h2v1h-2zM21 16h2v1h-2zM24 16h2v1h-2zM27 16h1v1h-1zM30 16h1v1h-1zM34 16h2v1h-2zM0 17h3v1h-3zM7 17h2v1h-2zM12 17h3v1h-3zM17 17h1v1h-1zM21 17h3v1h-3zM25 17h1v1h-1zM27 17h3v1h-3zM31 17h1v1h-1zM33 17h1v1h-1zM2 18h5v1h-5zM8 18h2v1h-2zM12 18h1v1h-1zM14 18h1v1h-1zM16 18h2v1h-2zM19 18h1v1h-1zM24 18h2v1h-2zM27 18h1v1h-1zM31 18h2v1h-2zM34 18h1v1h-1zM36 18h1v1h-1zM1 19h1v1h-1zM4 19h2v1h-2zM8 19h1v1h-1zM10 19h2v1h-2zM13 19h1v1h-1zM15 19h2v1h-2zM18 19h3v1h-3zM22 19h2v1h-2zM25 19h2v1h-2zM28 19h1v1h-1zM30 19h2v1h-2zM33 19h1v1h-1zM36 19h1v1h-1zM0 20h2v1h-2zM4 20h3v1h-3zM10 20h4v1h-4zM16 20h2v1h-2zM19 20h2v1h-2zM23 20h2v1h-2zM26 20h8v1h-8zM2 21h2v1h-2zM7 21h1v1h-1zM9 21h1v1h-1zM14 21h2v1h-2zM17 21h3v1h-3zM23 21h1v1h-1zM25 21h3v1h-3zM32 21h1v1h-1zM34 21h1v1h-1zM1 22h4v1h-4zM6 22h1v1h-1zM8 22h3v1h-3zM12 22h5v1h-5zM21 22h1v1h-1zM23 22h1v1h-1zM27 22h1v1h-1zM30 22h2v1h-2zM33 22h1v1h-1zM36 22h1v1h-1zM0 23h1v1h-1zM3 23h1v1h-1zM5 23h1v1h-1zM8 23h2v1h-2zM11 23h2v1h-2zM14 23h1v1h-1zM16 23h1v1h-1zM18 23h1v1h-1zM26 23h2v1h-2zM31 23h4v1h-4zM0 24h2v1h-2zM3 24h2v1h-2zM6 24h1v1h-1zM9 24h1v1h-1zM12 24h1v1h-1zM14 24h1v1h-1zM17 24h1v1h-1zM19 24h4v1h-4zM24 24h1v1h-1zM28 24h1v1h-1zM30 24h2v1h-2zM0 25h4v1h-4zM5 25h1v1h-1zM7 25h2v1h-2zM11 25h2v1h-2zM18 25h2v1h-2zM22 25h1v1h-1zM24 25h6v1h-6zM32 25h1v1h-1zM34 25h1v1h-1zM0 26h3v1h-3zM5 26h2v1h-2zM8 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM15 26h1v1h-1zM22 26h1v1h-1zM25 26h3v1h-3zM30 26h3v1h-3zM35 26h2v1h-2zM0 27h1v1h-1zM2 27h1v1h-1zM4 27h1v1h-1zM8 27h3v1h-3zM12 27h1v1h-1zM14 27h1v1h-1zM16 27h1v1h-1zM19 27h1v1h-1zM22 27h1v1h-1zM28 27h4v1h-4zM33 27h2v1h-2zM36 27h1v1h-1zM0 28h1v1h-1zM2 28h1v1h-1zM4 28h1v1h-1zM6 28h3v1h-3zM12 28h1v1h-1zM15 28h1v1h-1zM19 28h2v1h-2zM22 28h11v1h-11zM34 28h3v1h-3zM8 29h3v1h-3zM14 29h2v1h-2zM17 29h1v1h-1zM19 29h4v1h-4zM28 29h1v1h-1zM32 29h1v1h-1zM34 29h1v1h-1zM0 30h7v1h-7zM8 30h1v1h-1zM10 30h1v1h-1zM13 30h3v1h-3zM17 30h3v1h-3zM23 30h1v1h-1zM25 30h2v1h-2zM28 30h1v1h-1zM30 30h1v1h-1zM32 30h1v1h-1zM35 30h2v1h-2zM0 31h1v1h-1zM6 31h1v1h-1zM8 31h1v1h-1zM10 31h1v1h-1zM12 31h2v1h-2zM21 31h1v1h-1zM23 31h3v1h-3zM28 31h1v1h-1zM32 31h1v1h-1zM35 31h1v1h-1zM0 32h1v1h-1zM2 32h3v1h-3zM6 32h1v1h-1zM8 32h2v1h-2zM12 32h1v1h-1zM14 32h3v1h-3zM18 32h1v1h-1zM20 32h2v1h-2zM24 32h1v1h-1zM26 32h7v1h-7zM36 32h1v1h-1zM0 33h1v1h-1zM2 33h3v1h-3zM6 33h1v1h-1zM8 33h7v1h-7zM20 33h1v1h-1zM22 33h2v1h-2zM25 33h1v1h-1zM27 33h4v1h-4zM34 33h1v1h-1zM36 33h1v1h-1zM0 34h1v1h-1zM2 34h3v1h-3zM6 34h1v1h-1zM9 34h1v1h-1zM17 34h1v1h-1zM21 34h5v1h-5zM27 34h2v1h-2zM32 34h3v1h-3zM36 34h1v1h-1zM0 35h1v1h-1zM6 35h1v1h-1zM9 35h1v1h-1zM13 35h1v1h-1zM15 35h1v1h-1zM17 35h2v1h-2zM23 35h1v1h-1zM29 35h2v1h-2zM32 35h1v1h-1zM34 35h3v1h-3zM0 36h7v1h-7zM8 36h2v1h-2zM12 36h2v1h-2zM16 36h1v1h-1zM19 36h2v1h-2zM22 36h3v1h-3zM28 36h2v1h-2zM31 36h1v1h-1zM33 36h1v1h-1zM36 36h1v1h-1z"/></svg></a>';
  // 폰 앱 받기(2026-12-04 점검 1번): 컴퓨터에서는 QR을 폰 카메라로 비추고, 폰 폭에서는 QR 대신 단추가 보인다(자기 화면은 못 비춘다).
  // cam: 카메라 이야기는 폰 폭에서 숨긴다(.cam)
  const getApp = (cls) => `<a href="${PLAY_APP}" target="_blank" rel="noopener" class="${cls}">${tr('안드메이트 폰 앱 받기')}<span aria-hidden="true"> ↗</span></a>`;
  const qrIn = (title, sub, cam) => `${QR}<p><b class="qr-what">${title}</b><br>${sub || ''}${cam ? `<span class="cam">${sub ? ' · ' : ''}${cam}</span>` : ''}</p>${getApp('btn2 sm getapp')}`;
  const qrBox = (title, sub, cam) => `<div class="qr">${qrIn(title, sub, cam)}</div>`;

  // 메뉴는 로그인 전후 하나다(2026-12-02 사용자 '메뉴 하나로'). 앱마다 하는 일(앱 등록·테스터 모으기·진행판·출시 신청)은
  // '내 앱' 표의 '다음 할 일'과 '+ 새 앱 올리기'로 들어가고, 그 화면들에서는 메뉴의 '내 앱'이 켜진다.
  // 메뉴 셋(2026-12-04 사용자 '메뉴도 셋으로 바꿔'): 오늘(내 앱 쪽) · 모집 중인 앱(전 '둘러보기', 2026-12-07 사용자 '네, 바꿔') · 도움말. 소개는 로고로 간다
  // 출시 가이드는 처음 온 사람이 가장 먼저 찾는 곳이라 메뉴에 되돌렸다(2026-12-04 사용자 '출시 가이드는 왜 뺀 거야?', '누구나 처음 와도 바로 이해')
  // 팁(2026-12-06 사용자 '팁으로 넣어'): 운영자가 쓰는 글(articles/)을 주 메뉴에 둔다. 꼬리에만 있어 찾기 어려웠다. 영어 화면은 짝인 Answers(answers/)
  const MENU = [['my-apps', '오늘', 'my-apps'], ['guide', '출시 가이드', 'guide'], // 영어 'Recruiting apps'는 폰 너비에서 로그인 메뉴 다섯 개가 한 줄을 넘어 'Help'가 잘렸다 → 좁은 화면에선 'Recruiting'만(2026-12-07)
    ['browse', EN ? '<span class="nv-l">Recruiting apps</span><span class="nv-s">Recruiting</span>' : '모집 중인 앱', 'browse'],
    EN ? ['answers', 'Answers', '/answers/'] : ['articles', '팁', '/articles/'], ['help', '도움말', 'help']];
  const UNDER_MY_APPS = ['progress', 'register', 'recruit', 'apply', 'record'];
  const signedIn = () => !live || !!user; // 예시 모드는 로그인한 것처럼 보인다

  // ---------- 로그인 (Supabase) ----------
  // config.js에 연결 값이 있으면 실제 구글 로그인, 없으면 예시 모드(로그인 없이 예시 데이터)로 돈다.
  const CFG = window.ANDMATE_CONFIG || {};
  const live = !!(CFG.supabaseUrl && CFG.supabaseKey && window.supabase);
  // 앱마다 공개 쪽(2026-12-11 사용자 '앱 공개 쪽부터'): andmate.app/apps/<패키지명>. 쪽이 있는 앱은 apps/index.json에 있다
  // (scripts/prod/build-app-pages.js가 만든다, 새 앱은 30분 안에). 있으면 앱 링크·공유 주소를 그 주소로(검색과 링크 미리보기에
  // 앱 이름·소개·아이콘이 나온다), 없으면 늘 쓰던 app?r=. 앱 링크를 그리는 화면에서만 읽는다
  let appPages = new Map();
  const appPagesLoad = live && ['start', 'my-apps', 'progress', 'browse', 'app'].includes(page)
    ? fetch(new URL('apps/index.json', document.baseURI)).then((r) => (r.ok ? r.json() : [])).then((list) => {
      appPages = new Map((Array.isArray(list) ? list : []).filter((x) => x && x.r && x.p).map((x) => [String(x.r), String(x.p)]));
    }).catch(() => {})
    : Promise.resolve();
  const appLink = (rid) => (appPages.has(String(rid)) ? `apps/${appPages.get(String(rid))}` : `app?r=${encodeURIComponent(rid)}`);
  // 그림 속 주소창 글(https:// 없이. app?r=는 요청 id 앞 8자만)
  const appLinkText = (rid) => (appPages.has(String(rid)) ? `andmate.app/apps/${appPages.get(String(rid))}` : `andmate.app/app?r=${String(rid || '').slice(0, 8)}`);
  const sb = live
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
      // 로그인 전 화면(public_browse, public_app)의 서버 문구(기본 이름 'AndMate 회원' 같은 것)는 이 첫 언어를 따른다
      global: { headers: { 'Accept-Language': window.AM_LANG || 'ko' } },
    })
    : null;
  const PROTECTED = ['my-apps', 'register', 'recruit', 'apply', 'progress', 'ops', 'record'];
  let user = null;
  // 로그인 전 머리(소개·둘러보기·이용 순서·자주 묻는 질문)를 쓰는 화면. 도움말은 로그인 전이면 이쪽이다.
  const startLike = () => page === 'start' || ((page === 'browse' || page === 'help' || page === 'app' || page === 'update') && live && !user); // 공개 화면(개발용 안내 줄을 숨긴다)

  // 구글 로그인: 구글에서 ID 토큰을 바로 받아(돌아올 곳 my-apps.html) Supabase에 넘긴다. 폰 앱과 같은 방식이다.
  // Supabase를 거쳐 가면 구글 계정 선택 창에 'xxx.supabase.co(으)로 이동'이 보여서, 우리 주소로 돌아오게 바꿨다(2026-12-02).
  // 구글 클라우드 'AndMate 웹' 클라이언트의 승인된 리디렉션 URI에 각 주소의 my-apps.html이 있어야 한다(docs/SETUP.md).
  // config.js에 googleClientId가 없으면 예전처럼 Supabase를 거쳐 간다.
  const LOGIN_KEY = 'andmate-login';
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
  // 로그인 뒤 돌아갈 화면(앱 상세의 '구글로 시작하고 신청하기'). 구글은 my-apps.html로만 돌려보내서, 시작할 때 거기서 다시 보낸다.
  const AFTER_KEY = 'andmate-after-login';
  // 도움말 문의 칸·새 앱 등록(2026-12-03), 로그인이 필요해 소개로 돌려보낸 화면(신청서·진행판 등, 2026-12-03 폰 '신청서 초안 열기 ↗')
  // 주소는 .html 없이(2026-12-04). 예전 .html 주소로 적어 둔 것도 받는다
  const AFTER_OK = /^(app(?:\.html)?\?r=[0-9a-f-]{36}|update(?:\.html)?\?t=[0-9a-f-]{36}|help(?:\.html)?#ask|register(?:\.html)?|(apply|progress|recruit|register|record)(?:\.html)?\?app=[0-9a-f-]{36}|apply(?:\.html)?)$/;
  // 로그인 안 된 채 신청서 같은 화면을 열면 소개로 보내는데, 그때 열려던 화면을 적어 두고 '구글로 시작하기' 뒤 거기로 간다
  const WANT_KEY = 'andmate-want';
  async function signIn(after) {
    const want = sessionStorage.getItem(WANT_KEY);
    sessionStorage.removeItem(WANT_KEY);
    const go = after || want;
    if (go && AFTER_OK.test(go)) sessionStorage.setItem(AFTER_KEY, go);
    else sessionStorage.removeItem(AFTER_KEY);
    if (!live) { location.href = 'my-apps'; return; }
    if (user) { location.href = 'my-apps'; return; }
    const back = new URL('my-apps.html', document.baseURI).href; // 구글 콘솔에 등록된 돌아올 곳이라 .html 그대로(돌아오면 주소창에서 .html을 지운다)
    if (!CFG.googleClientId) {
      const { error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: back, queryParams: { prompt: 'select_account' } },
      });
      if (error) toast(tr('로그인을 시작하지 못했어요'));
      return;
    }
    const nonce = randomHex(32);
    const state = randomHex(16);
    sessionStorage.setItem(LOGIN_KEY, JSON.stringify({ nonce, state }));
    const hashed = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)));
    const q = new URLSearchParams({
      client_id: CFG.googleClientId, redirect_uri: back, response_type: 'id_token', scope: 'openid email profile',
      nonce: hashed, state, prompt: 'select_account',
    });
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
  }
  // 구글에서 돌아왔을 때(주소 # 뒤에 id_token): 우리가 보낸 state인지 보고 Supabase에 로그인한다. 결과: 'ok' | 'fail' | null(해당 없음)
  async function finishGoogleLogin() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (!h.has('id_token') && !h.has('error')) return null;
    history.replaceState(null, '', location.pathname + location.search);
    const saved = JSON.parse(sessionStorage.getItem(LOGIN_KEY) || 'null');
    sessionStorage.removeItem(LOGIN_KEY);
    if (h.has('error') || !saved || h.get('state') !== saved.state) return 'fail';
    const { error } = await sb.auth.signInWithIdToken({ provider: 'google', token: h.get('id_token'), nonce: saved.nonce });
    if (error) { console.warn('구글 로그인을 마치지 못했어요', error); return 'fail'; }
    return 'ok';
  }
  async function signOut() {
    if (live) await sb.auth.signOut();
    location.href = './';
  }
  document.addEventListener('click', (e) => {
    // ? 단추: 규칙 설명을 판 안에서 열고 닫는다(2026-12-02 글 줄이기, 설명은 눌러야 보인다)
    const q = e.target.closest('.qi[aria-controls]');
    if (q) {
      const open = q.getAttribute('aria-expanded') !== 'true';
      q.setAttribute('aria-expanded', String(open));
      const t = document.getElementById(q.getAttribute('aria-controls'));
      if (t) t.hidden = !open;
      return;
    }
    // 잠긴 체크: 눌러도 아무 말이 없어서 왜 잠겼는지 한 줄로 알린다(2026-12-03 '다 이대로 만들어')
    const off = e.target.closest('label.check.off');
    if (off) {
      const page = off.querySelector('input[data-do="vpage"]');
      toast(tr(page ? '먼저 테스트 페이지 열기를 눌러 주세요' : '먼저 그룹 페이지 열기를 눌러 주세요'));
      return;
    }
    const a = e.target.closest('[data-action]');
    if (!a) return;
    if (a.dataset.action === 'setlang' && window.AM_I18N) { e.preventDefault(); window.AM_I18N.set(a.dataset.to); } // 꼬리의 한국어 · English
    if (a.dataset.action === 'signin') { e.preventDefault(); signIn(a.dataset.after); }
    if (a.dataset.action === 'signout') { e.preventDefault(); signOut(); }
  });

  // 갚을 품앗이·갚는 중에서 그 앱 상세로(2026-12-03 점검: 이름만 있고 누를 수 없었다)
  const swapHref = (rid, demo) => `app?r=${encodeURIComponent(rid)}${live ? '' : `&demo=${demo}`}`;
  // 갚을 시계(2026-12-10 사용자 '네, 추천대로'): 그 사람이 내 앱을 설치하면 2일 안에 그 사람 앱을 설치해서 갚는다.
  // 남은 때 '1일 3시간' · '5시간' · '1시간 안'(숫자만 고정폭). 넘겼으면 ''
  const dueLeft = (at) => {
    const ms = new Date(at) - Date.now();
    if (!(ms > 0)) return '';
    const h = Math.floor(ms / 3600000);
    const m = (n) => `<span class="mono">${n}</span>`;
    if (h < 1) return tr('{n}시간 안', { n: m(1) });
    return h >= 24 ? tr('{d}일 {h}시간', { d: m(Math.floor(h / 24)), h: m(h % 24) }) : tr('{h}시간', { h: m(h) });
  };
  // 다시 할 수 있을 때까지 남은 때를 분까지: '13시간 20분' · '20분'(2026-12-16 사용자 'n분 뒤 새 알림 가능'). 이미 지났으면 ''
  const waitLeft = (at) => {
    const ms = new Date(at) - Date.now();
    if (!(ms > 0)) return '';
    const all = Math.max(1, Math.ceil(ms / 60000));
    const h = Math.floor(all / 60);
    const mi = all % 60;
    const m = (n) => `<span class="mono">${n}</span>`;
    if (!h) return tr('{m}분', { m: m(mi) });
    return mi ? tr('{h}시간 {m}분', { h: m(h), m: m(mi) }) : tr('{h}시간', { h: m(h) });
  };
  // 갚을 차례에 붙이는 한 줄: '1일 3시간 남음' 또는 주황 '기한 넘김'(전 '밀림'). 시계가 없으면(그 사람이 아직 설치 전) ''
  const dueBit = (x) => {
    if (!x || !x.due_at) return '';
    const left = dueLeft(x.due_at);
    return x.late || !left ? `<span class="amber">${tr('기한 넘김')}</span>` : tr('{t} 남음', { t: left });
  };
  const dueAt = (at) => { const d = new Date(at); return `<span class="mono">${mdDot(d)} ${two(d.getHours())}:${two(d.getMinutes())}</span>`; };
  // 갚을 시계 안내 한 줄(오늘 할 일 · 앱 상세). rec: 모집 중인 내 앱이 있는지, who: 갚을 사람 이름
  // 2일을 넘기면 그 사람이 내 앱을 기록 없이 그만둘 수 있다(서버 _free_quit. 2026-12-12 '2번도 만들어'에선 넘긴 지 3일 더였고,
  // 2026-12-13 사용자 '이렇게까지 헷갈리게 할 일이냐'로 2일 한 번에 합침)
  // 안 갚은 사람 3명(2026-12-12, 서버 _hold = 'cap'): 2일 전이라도 내 모집이 멈춘다. 오늘 화면이 app_home의 hold로 사람 수를 적는다
  const OWE_CAP = 3;
  let capOwe = 0;
  const capLine = (n) => `<p class="hint"><span class="amber">${tr('안 갚은 사람이 {n}명이라 내 앱 모집이 멈췄어요', { n })}</span> · ${tr('{k}명 갚으면 다시 열려요', { k: n - OWE_CAP + 1 })}</p>`;
  const dueHint = (x, rec, who) => {
    if (!x || !x.due_at) return '';
    if (x.late || !dueLeft(x.due_at)) {
      const freeLine = !who ? ''
        : `<p class="hint"><span class="amber">${tr('{who}님이 내 앱 테스트를 그만둘 수 있어요 · 내 테스터가 줄어요', { who: own(who) })}</span></p>`;
      return `<p class="hint"><span class="amber">${tr(rec ? '2일을 넘겨 내 앱 모집이 멈췄어요' : '2일을 넘겼어요')}</span> · ${tr(rec ? '기한 넘긴 앱을 다 설치하면 다시 열려요' : '기한 넘긴 앱을 다 설치하면 내 모집·신청이 다시 열려요')}</p>${freeLine}`; // 여럿이면 하나만 설치해선 안 풀린다(2026-12-14 글 점검 P6)
    }
    if (rec && capOwe) return capLine(capOwe) + `<p class="hint">${tr('{d}까지 설치해요', { d: dueAt(x.due_at) })}</p>`;
    return `<p class="hint">${tr(rec ? '{d}까지 설치해요 · 넘기면 내 앱 모집이 멈춰요' : '{d}까지 설치해요 · 넘기면 내 모집·신청이 멈춰요', { d: dueAt(x.due_at) })}</p>`;
  };
  // 폰 앱이 없을 때만 붙이는 한 줄(갚을 차례 · 모집 멈춤 · 신청 잠김 · 새 모집 대기): '설치하면 풀려요'만 보고 깔아도 안 세지는 일을 막는다
  const phoneLine = () => (phoneApp ? '' : `<p class="hint pn"><b>${tr('폰 앱에 로그인해야 설치가 확인돼요')}</b> · ${tr('확인돼야 갚은 걸로 세요')} ${getApp('tlink')}</p>`);
  const putPhoneLine = (el) => {
    if (!el) return;
    const old = el.nextElementSibling;
    if (old && old.classList.contains('pn')) old.remove();
    el.insertAdjacentHTML('afterend', phoneLine());
  };
  // 밀린 갚을 차례 목록(app_home의 owe · testing에서): 출시 신청 할 일 · 내 앱 표가 '먼저 갚아요'로 쓴다
  const lateOf = (H) => [
    ...(H.testing || []).filter((t) => t.late).map((t) => ({ who: t.owner, app: t.app, request_id: t.request_id, joined: true })),
    ...(H.owe || []).filter((o) => o.late).map((o) => ({ who: o.owner, app: o.app, request_id: o.request_id, joined: false })),
  ];

  const oweAllOf = (H) => [
    ...(H.testing || []).filter((t) => t.due_at).map((t) => ({ who: t.owner, app: t.app, request_id: t.request_id, joined: true })),
    ...(H.owe || []).map((o) => ({ who: o.owner, app: o.app, request_id: o.request_id, joined: false })),
  ];

  // 먼저 갚을 품앗이 한 줄(앱 등록 04 · 테스터 모으기). 그 사람 앱을 설치하면 시작된다(2026-12-10)
  const gateText = (gate) => gate.length > 1
    ? tr('{who}님 ‘{app}’ 외 {n}개 설치하면 시작돼요', { who: own(gate[0].who), app: own(gate[0].app_name), n: gate.length - 1 })
    : tr('{who}님 ‘{app}’ 설치하면 시작돼요', { who: own(gate[0].who), app: own(gate[0].app_name) });
  // 테스터 모으기 '먼저 갚을 품앗이' 단추를 그 앱 상세로 바꾼다. todo면 아직 갚으러 가지 않음.
  function oweGo(rid, todo) {
    const a = $('#phone');
    if (!a || !rid) return;
    a.href = swapHref(rid, todo ? 'owe' : 'install');
    // 새 탭으로(2026-12-16 C11: 같은 탭이면 고치던 모집 인원 · 할 말이 저장 없이 사라졌다. 앱 등록과 같다)
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = `${tr(todo ? '갚으러 가기' : '그 앱 보기')}<span aria-hidden="true">↗</span>`;
  }

  // ---------- 머리·꼬리 ----------
  function drawTop() {
    const top = $('#top');
    if (!top) return;
    const cur = UNDER_MY_APPS.includes(page) ? 'my-apps' : page;
    // 로그인 전에는 '오늘'을 빼고 셋만 둔다(2026-12-04 점검 6번: 처음 온 사람에게 뜻 없는 첫 메뉴였고, 구경하려고 누르면 구글 로그인이 떴다).
    // 로그인은 오른쪽 '구글로 시작하기'로 한다.
    const items = MENU.filter(([id]) => id !== 'my-apps' || signedIn()).map(([id, label, href]) =>
      `<a href="${href}" class="navi${id === cur ? ' on' : ''}"${id === cur ? ' aria-current="page"' : ''}>${label}</a>`).join('');
    const email = live ? (user && user.email) || '' : D.me.email;
    const right = signedIn()
      ? `<button type="button" class="who-btn" id="who-btn" aria-expanded="false" aria-controls="who-pop" aria-label="${tr('보이는 이름')}"><span translate="no">${esc(myName())}</span><i aria-hidden="true"><svg width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></i></button>`
      : '<a href="my-apps" class="btn sm" data-action="signin">구글로 시작하기</a>';
    // 계정 창(2026-12-18 사용자 '구성이랑 UI 깔끔하게'): 계정(이름 · 로그인 메일) → 알림 스위치 → 로그아웃, 세 칸으로 나눈다.
    // 이름 첫 글자 네모는 뺐다(같은 날 사용자 '프로필 사진 기능도 없는데 네모는 무슨 의미야' → '네, 빼 줘': 사진 자리처럼 보였다).
    // 전에는 이름 칸 · 설명 두 줄 · 로그인 · 체크 셋 · 날짜 줄 · 로그아웃이 한 줄로 이어져 무엇이 무엇인지 안 읽혔다.
    // 이름 바꾸기는 눌러야 펼친다(자주 안 바꿔서). 처음은 보이는 이름 창(2026-12-03 캔버스 '웹 · 점검 남은 세 가지' 이름 A).
    // 알림 줄: 앞은 무엇(흰 글자), 뒤는 어떻게(회색), 오른쪽 스위치. 켜면 흰색(2026-12-16 C12: 라임은 할 일 · 주요 단추에만)
    const sw = (id, what, how, attr = '', row = '') => `<label class="who-sw"${row}><span class="who-k">${what}</span><span class="who-s">${how}</span>`
      + `<input type="checkbox" role="switch" id="${id}"${attr}></label>`;
    const pop = signedIn()
      ? '<form class="panel who-pop" id="who-pop" hidden>'
        + '<div class="who-id">'
        + `<div class="who-me"><b id="who-show" translate="no">${esc(myName())}</b><span class="mono" translate="no">${esc(email)}</span></div>`
        + '<button type="button" class="who-edit" id="who-edit" aria-expanded="false" aria-controls="who-box">이름 바꾸기</button></div>'
        + '<div class="who-box" id="who-box" hidden><label class="label" for="who-name">보이는 이름</label>'
        + '<div class="who-row"><input class="field" id="who-name" maxlength="30" autocomplete="nickname" translate="no"><button type="submit" class="btn sm">저장</button></div>'
        // 앱 주인 최근 접속(2026-12-11 개선점 9번)도 누구에게 보이는지 여기서 한 줄로(2026-12-16 C12)
        + '<p class="hint">이 이름과 최근 접속일이 다른 사람에게 보여요</p></div>'
        + '<div class="who-sec"><p class="label">알림 받기</p>'
        // 폰 알림 설정 셋(2026-12-13 사용자 '푸시가 많다 · 옵션으로' → '묶기 + 설정 셋', 서버 set_push_notice · push_queue):
        // 할 일 · 진행 소식은 끄면 폰으로만 안 울리고 알림 목록에는 쌓인다. 폰 앱 '내 기록 → 알림 설정'과 같은 값
        + sw('who-push-todo', '할 일', '폰 알림', ' data-push="todo"')
        + '<p class="hint amber" id="who-todo-warn" hidden>갚을 기한을 놓치면 내 모집이 멈출 수 있어요</p>'
        + sw('who-push-news', '진행 소식', '폰 알림', ' data-push="news"')
        // 새 앱 알림 켜고 끄기(2026-12-05): 폰 앱 '내 기록'에도 같은 스위치가 있다. 폰 앱이 없으면 이메일 알림으로 간다
        + sw('who-newapps', '새 앱', '아침에 한 번')
        // 이메일 알림(2026-12-11 사용자 '이메일 알림부터'): 폰 앱이 없는 회원에게만 아침에 한 번 메일로 모아 보낸다(폰 앱이 있으면 푸시만).
        // 폰 앱이 있으면 메일은 안 가서 이 줄을 숨긴다(2026-12-16 C12, whoPhone())
        + sw('who-email', '이메일', '폰 앱이 없을 때', '', ` id="who-email-row"${phoneApp ? ' hidden' : ''}`)
        // 시작 날 안내는 한 줄로(2026-12-16 C12). 시간대(2026-12-15 해외 확장): 아침 메일은 내 아침에, 해외 밤에는 폰 알림을 미룬다
        + `<p class="hint" id="who-when"${whoWhen() ? '' : ' hidden'}>${whoWhen()}</p></div>`
        // 어디서나 여는 의견 보내기(2026-12-21 사용자 '1·2번 만들어'): 어느 화면에서 눌렀는지 도움말 문의 칸에 같이 간다
        + `<a href="${askHref()}" class="who-out who-ask">${tr('의견 보내기')}</a>`
        + '<a href="./" class="who-out" data-action="signout">로그아웃</a></form>'
      : '';
    top.innerHTML = `<div class="wrap"><a href="./" class="logo">${LOGO}<span>AndMate</span></a>`
      + `<nav class="menu" aria-label="주 메뉴">${items}</nav><div class="who">${right}</div>${pop}</div>`;
    wireWho();
  }
  const myName = () => (live ? ownerName() : D.me.name);
  // 이름 창의 시작 날 한 줄(처리방침 7일 전 알림 기간에만): 폰 앱이 있으면 메일 줄은 빼고
  function whoWhen() {
    const mail = !phoneApp && Date.now() < EMAIL_START;
    const tz = Date.now() < TZ_START;
    return mail && tz ? tr('12월 18일부터 이메일 알림 · 12월 22일부터 내 시간대로 보내요')
      : mail ? tr('12월 18일부터 이메일 알림을 보내요')
      : tz ? tr('12월 22일부터 알림이 내 시간대를 따라요') : '';
  }
  // 폰 앱이 있는지 안 뒤에(로그인하면 늦게 안다) 이름 창을 맞춘다
  function whoPhone() {
    const r = $('#who-email-row');
    if (r) r.hidden = phoneApp;
    const w = $('#who-when');
    if (w) { w.textContent = whoWhen(); w.hidden = !w.textContent; }
  }
  // 머리 메뉴 숫자(2026-12-10 사용자 '운영자이면 메뉴를 더 두던 볼 수 있게'): 운영자에게만 맨 끝 '운영'(운영 현황)과 답할 문의 수,
  // 누구나 아직 안 본 문의 답이 있으면 '도움말' 옆 숫자. 서버 web_badges() 한 번으로 읽는다. 운영 현황은 한국어만이라 영어 화면에도 '운영'.
  function navBadge(a, n, title) {
    a.querySelector('.nv-n')?.remove();
    if (n > 0) a.insertAdjacentHTML('beforeend', `<span class="nv-n mono" title="${esc(title)}">${n}</span>`);
  }
  function setBadges(b) {
    const nav = document.querySelector('#top .menu');
    if (!nav || !b) return;
    let op = nav.querySelector('.navi[href^="ops"]');
    nav.classList.toggle('op', b.op != null);
    if (b.op == null) op?.remove();
    else {
      if (!op) {
        nav.insertAdjacentHTML('beforeend', `<a href="ops" class="navi${page === 'ops' ? ' on' : ''}"${page === 'ops' ? ' aria-current="page"' : ''} translate="no">운영</a>`);
        op = nav.querySelector('.navi[href^="ops"]');
      }
      navBadge(op, b.op, '답할 문의');
      op.setAttribute('href', b.op > 0 ? 'ops?tab=ask' : 'ops'); // 답할 문의가 있으면 바로 문의 탭(2026-12-21)
    }
    const help = nav.querySelector('.navi[href="help"]');
    if (help) navBadge(help, page === 'help' ? 0 : b.answers || 0, tr('새 문의 답'));
  }
  async function loadBadges() {
    if (!signedIn()) return;
    const b = live ? await api.webBadges() : D.badges;
    setBadges(b);
    // 규칙 확인 여부(옛 서버라 칸이 없으면 본 것으로 친다). 예시는 주소에 ?rules=0이면 아직 안 본 회원
    const demo = new URLSearchParams(location.search).get('rules') === '0';
    rules.seen = live ? !b || b.rules_seen !== false : !demo;
    rules.now = live ? !!(b && b.rules_now) : demo;
  }
  // 품앗이 규칙 한 번 보기(2026-12-12 사용자 '품앗이 규칙이 눈에 잘 안 보인다 · 사람들이 한 번씩 인지할 수 있게'):
  // 규칙 네 가지를 창으로 한 번 띄우고 '확인했어요'를 누르면 서버에 적어(rules_seen()) 웹 · 폰 어디서도 다시 안 띄운다.
  // 띄우는 때는 셋: 이미 품앗이 중인 회원이 화면을 열 때(web_badges의 rules_now) · 처음 참여할 때 · 처음 앱을 등록할 때.
  // 다시 보기는 [data-rules] 단추(모집 중인 앱 약속 줄 · 오늘 품앗이 판)이고 그때는 적지 않는다. 클래스 앞이름 rs-.
  const rules = { seen: true, now: false };
  const RULE_PAGES = new Set(['my-apps', 'browse', 'app', 'progress', 'register', 'recruit', 'apply', 'update']);
  function openRules(opt = {}) {
    return new Promise((done) => {
      if ($('.dim-bg')) { done(false); return; }
      const first = !opt.again;
      const en = window.AM_LANG === 'en';
      // 왼쪽 큰 숫자(숫자만 고정폭) + 넘겼을 때는 아래 작은 '넘기면', 2일 넘긴 줄만 주황
      const num = (n, ko, eng, late) => `<span class="mono">${n}</span>${en ? eng : ko}${late ? `<small>${tr('넘기면')}</small>` : ''}`;
      const row = (key, text, late) => `<li${late ? ' class="rs-late"' : ''}><b>${key}</b><span>${text}</span></li>`;
      const bg = document.createElement('div');
      bg.className = 'dim-bg rs-bg';
      bg.innerHTML = '<section class="panel dialog rs" role="dialog" aria-modal="true" aria-labelledby="rs-title">'
        + (first ? `<p class="label">${tr('처음 한 번만 보여요')}</p>` : '')
        + `<h2 id="rs-title">${tr('품앗이 규칙 3가지')}</h2>`
        + `<p class="hint">${tr('누가 내 앱을 설치해 주면 나도 그 사람 앱을 설치해 14일 둬요')}</p>`
        + '<ol class="rs-list">'
        + row(num(2, '일', ' days'), tr('안에 그 사람 앱을 설치해 갚아요 · 받은 만큼'))
        + row(num(3, '명', ' people'), tr('안 갚은 사람이 쌓이면 내 앱 모집이 멈춰요'))
        // 2026-12-13 넷째 '5일 넘기면'을 여기로 합침(사용자 '이렇게까지 헷갈리게 할 일이냐')
        + row(num(2, '일', ' days', true), `${tr('모집이 멈추고 카드에 ‘약속 어김’이 남아요')}<br>${tr('내 테스터가 빠질 수 있어요')}`, true)
        + '</ol>'
        + `<p class="rs-foot">${tr('설치는 안드메이트 폰 앱이 확인해요')} · <a href="help#faq-4" class="tlink">${tr('갚기 규칙 전체')}<span aria-hidden="true"> →</span></a></p>`
        + `<button type="button" class="btn" data-rs="ok">${esc(opt.go || tr(first ? '규칙을 확인했어요' : '닫기'))}${first ? '<span aria-hidden="true">✓</span>' : ''}</button>`
        + '</section>';
      document.body.appendChild(bg);
      bg.querySelector('[data-rs="ok"]').focus();
      const close = (ok) => { bg.remove(); document.removeEventListener('keydown', onKey); done(ok); };
      const onKey = (e) => { if (e.key === 'Escape') close(false); };
      document.addEventListener('keydown', onKey);
      bg.addEventListener('click', (e) => {
        if (e.target === bg) { close(false); return; }
        if (!e.target.closest('[data-rs="ok"]')) return;
        if (first) {
          rules.seen = true;
          rules.now = false;
          if (live) api.rulesSeen().catch((err) => console.warn('규칙 확인을 적지 못했어요', err));
        }
        close(true);
      });
    });
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-rules]')) return;
    e.preventDefault();
    openRules({ again: true });
  });
  // 메뉴 '오늘' 옆 할 일 수(2026-12-07 스몰뎁 비교 3-9): 웹만 쓰는 앱 주인도 새 할 일이 생긴 걸 안다.
  // 셈은 오늘 화면과 같은 todayLists. 오늘 화면에서는 drawToday가 직접 단다.
  function setTodoBadge(n) {
    const a = document.querySelector('#top .navi[href="my-apps"]');
    if (!a) return;
    a.querySelector('.nv-n')?.remove();
    if (n > 0) a.insertAdjacentHTML('beforeend', `<span class="nv-n mono" title="${esc(tr('할 일 {n}개', { n }))}">${n}</span>`);
  }
  async function loadTodoBadge() {
    if (!signedIn() || page === 'my-apps') return;
    if (!live) { setTodoBadge(todayLists(sampleApps(), sampleHome(null)).todo.length); return; }
    const [a, o, h] = await Promise.allSettled([api.myApps(), api.pageOks(), api.home()]);
    if (a.status !== 'fulfilled' || h.status !== 'fulfilled') return;
    const okIds = o.status === 'fulfilled' ? new Set(o.value.filter((x) => x.page_ok_at).map((x) => x.id)) : null;
    setTodoBadge(todayLists((a.value || []).map((x) => toRow(x, okIds, closedOf(h.value))), h.value || {}).todo.length);
  }
  function wireWho() {
    const b = $('#who-btn');
    const p = $('#who-pop');
    if (!b || !p) return;
    const input = $('#who-name');
    const edit = $('#who-edit');
    const box = $('#who-box');
    // 이름 바꾸기 칸 펼치고 접기(계정 창, 2026-12-18)
    const editOpen = (on) => {
      box.hidden = !on;
      edit.setAttribute('aria-expanded', String(on));
      edit.textContent = tr(on ? '닫기' : '이름 바꾸기');
      if (on) { input.value = myName(); input.focus(); input.select(); }
    };
    edit.addEventListener('click', () => editOpen(box.hidden));
    const close = () => { p.hidden = true; b.setAttribute('aria-expanded', 'false'); editOpen(false); };
    b.addEventListener('click', () => {
      const open = p.hidden;
      p.hidden = !open;
      b.setAttribute('aria-expanded', String(open));
      if (!open) editOpen(false);
      if (open) {
        edit.focus();
        if (news) news.checked = live ? !me || me.notify_new_apps !== false : D.me.notify_new_apps !== false;
        if (mail) mail.checked = live ? !me || me.notify_email !== false : D.me.notify_email !== false;
        p.querySelectorAll('[data-push]').forEach((c) => {
          const k = 'push_' + c.dataset.push;
          c.checked = live ? !me || me[k] !== false : D.me[k] !== false;
        });
        $('#who-todo-warn').hidden = $('#who-push-todo').checked;
      }
    });
    p.querySelectorAll('[data-push]').forEach((c) => c.addEventListener('change', async () => {
      const on = c.checked;
      const k = 'push_' + c.dataset.push;
      const name = c.dataset.push === 'todo' ? '할 일' : '진행 소식';
      c.disabled = true;
      try {
        if (live) { await run(sb.rpc('set_push_notice', { p_group: c.dataset.push, p_on: on })); if (me) me[k] = on; }
        else D.me[k] = on;
        toast(tr(on ? '폰 알림 · {k}을 켰어요' : '폰 알림 · {k}을 껐어요', { k: tr(name) }));
      } catch (err) {
        c.checked = !on;
        toast(saveError(err, '저장'));
      } finally {
        c.disabled = false;
        $('#who-todo-warn').hidden = $('#who-push-todo').checked;
      }
    }));
    const mail = $('#who-email');
    if (mail) mail.addEventListener('change', async () => {
      const on = mail.checked;
      mail.disabled = true;
      try {
        if (live) { await run(sb.rpc('set_email_notice', { p_on: on })); if (me) me.notify_email = on; }
        else D.me.notify_email = on;
        toast(tr(on ? '이메일 알림을 켰어요' : '이메일 알림을 껐어요'));
      } catch (err) {
        mail.checked = !on;
        toast(saveError(err, '저장'));
      } finally {
        mail.disabled = false;
      }
    });
    const news = $('#who-newapps');
    if (news) news.addEventListener('change', async () => {
      const on = news.checked;
      news.disabled = true;
      try {
        if (live) { await run(sb.rpc('set_new_app_notice', { p_on: on })); if (me) me.notify_new_apps = on; }
        else D.me.notify_new_apps = on;
        toast(tr(on ? '새 앱 알림을 켰어요' : '새 앱 알림을 껐어요'));
      } catch (err) {
        news.checked = !on;
        toast(saveError(err, '저장'));
      } finally {
        news.disabled = false;
      }
    });
    document.addEventListener('click', (e) => { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !p.hidden) { close(); b.focus(); } });
    p.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = input.value.replace(/\s+/g, ' ').trim();
      if (!v) { toast(tr('이름을 적어 주세요')); input.focus(); return; }
      if (v === myName()) { editOpen(false); edit.focus(); return; }
      const save = p.querySelector('button[type="submit"]');
      save.disabled = true;
      try {
        if (live) {
          const saved = await run(sb.rpc('set_name', { p_name: v }));
          if (me) me.name = saved;
        } else D.me.name = v; // 예시 모드는 이 화면에서만 바뀐다
        b.firstElementChild.textContent = myName();
        document.querySelectorAll('bdi[data-me]').forEach((e) => { e.textContent = myName(); });
        $('#who-show').textContent = myName();
        editOpen(false);
        edit.focus();
        toast(tr('이름을 바꿨어요'));
        if (live && user) drawLoginNotice();
      } catch (err) {
        toast(saveError(err, '저장'));
      } finally {
        save.disabled = false;
      }
    });
  }
  // 실제 로그인일 때만 머리 밑에 한 줄: 무엇이 실제고 무엇이 아직 예시인지
  function drawNotice(text) {
    // 개발용 안내라 맥 안 서버에 붙었을 때만 보인다(공개 웹에서는 숨김)
    if (!live || startLike() || !/127\.0\.0\.1|localhost/.test(CFG.supabaseUrl)) return;
    let n = $('#devnote');
    if (!n) {
      n = document.createElement('div');
      n.id = 'devnote';
      n.className = 'devnote';
      $('#top').insertAdjacentElement('afterend', n);
    }
    n.innerHTML = `<div class="wrap"><span class="sq" aria-hidden="true"></span>${esc(text)}</div>`;
  }
  const NOTICE = {
    'my-apps': '내 앱과 품앗이는 실제 기록이에요 · 참여는 폰 앱을 만든 뒤에 생겨요',
    register: '등록하면 실제로 저장돼요',
    recruit: '요청을 올리면 실제로 저장돼요 · 참여는 폰 앱을 만든 뒤에 생겨요',
    apply: '숫자와 의견은 실제 기록이에요 · 테스터 알림은 알림 단계에서 붙여요',
    progress: '출시 진행은 실제 기록이에요',
    record: '테스트 기록은 실제 기록이에요',
    help: '문의는 실제로 저장돼요 · 답은 폰 앱 알림과 내 문의로 와요',
    app: '신청과 테스터 되기는 실제로 저장돼요 · 설치 확인은 폰 앱에서',
    ops: '운영 현황은 실제 기록이에요 · 운영자 표(operators)에 있는 계정만 봐요',
  };
  function drawLoginNotice() {
    drawNotice(me
      ? tr('로그인됨 · {name}님 · {note}', { name: ownerName(), note: NOTICE[page] ? tr(NOTICE[page]) : '' })
      : tr('로그인은 됐어요 · 내 정보 표(profiles)를 아직 못 읽어요'));
  }

  // ---------- 저장 (Supabase) ----------
  // 실제 로그인일 때만 쓴다. 각자 자기 앱과 요청만 읽고 쓸 수 있다(표마다 RLS).
  let me = null; // 내 정보(profiles 한 줄)
  // 이 계정으로 로그인한 안드메이트 폰 앱이 있는지(devices 줄, 폰 앱이 로그인하면 적고 로그아웃하면 지움). 설치 확인은 폰 앱만 해서,
  // 없으면 깔아도 갚은 걸로 안 센다. 2026-12-12 클라우드: 갚을 차례가 있는 10명 중 6명이 폰 앱이 없었다(사용자 '1번 만들어').
  // 모르면(읽기 실패) 있다고 본다. 예시 모드는 주소에 ?phone=0이면 없음
  let phoneApp = live ? true : new URLSearchParams(location.search).get('phone') !== '0';
  // 폰 앱에 로그인한 적이 있는지(2026-12-13 모집 시작 조건, 서버 profiles.phone_at). 옛 서버면 기기 줄로 본다
  const phoneOk = () => (me && 'phone_at' in me ? !!me.phone_at : phoneApp);
  const hasPhone = () => sb.from('devices').select('token', { count: 'exact', head: true }).eq('user_id', user.id)
    .then(({ count, error }) => (error ? true : count > 0), () => true);
  const ownerName = () => (me && (me.name || (me.email || '').split('@')[0])) || tr('나');
  const run = (p) => p.then(({ data, error }) => { if (error) throw error; return data; });
  const APP_COLS = 'id, name, package_name, intro, page_ok_at, icon_path, regions'; // page_ok_at: 앱 주인이 내 테스트 페이지를 확인한 때(확인해야 모집이 시작된다)
  const api = {
    // lang: 서버에 적힌 화면 언어(알림·오류 문구용). 서버에 lang 칸이 아직 없으면 빼고 다시 읽는다.
    profile: () => run(sb.from('profiles').select('name, email, group_joined_at, lang, notify_new_apps, notify_email, phone_at, push_todo, push_news, tz').eq('id', user.id).maybeSingle())
      .catch(() => run(sb.from('profiles').select('name, email, group_joined_at, lang, notify_new_apps, notify_email, phone_at').eq('id', user.id).maybeSingle()))
      .catch(() => run(sb.from('profiles').select('name, email, group_joined_at, lang, notify_new_apps, notify_email').eq('id', user.id).maybeSingle()))
      .catch(() => run(sb.from('profiles').select('name, email, group_joined_at, lang, notify_new_apps').eq('id', user.id).maybeSingle()))
      .catch(() => run(sb.from('profiles').select('name, email, group_joined_at, lang').eq('id', user.id).maybeSingle()))
      .catch(() => run(sb.from('profiles').select('name, email, group_joined_at').eq('id', user.id).maybeSingle())),
    myApps: () => run(sb.rpc('my_apps')), // 테스터 수, 신청 가능일까지 서버가 센다
    poomasi: () => run(sb.rpc('my_poomasi')),
    record: () => run(sb.rpc('app_record')), // 품앗이 + 해 준 테스트(폰 앱 내 기록과 같은 것)
    // update_asks(2026-12-12): 앱 주인이 버전 없이 '새 버전 알리기'를 한 내 테스트. 옛 서버면 빈 목록
    home: async () => {
      const [h, asks] = await Promise.all([run(sb.rpc('app_home')), run(sb.rpc('update_asks')).catch(() => [])]);
      if (h) h.update_asks = asks || [];
      return h;
    }, // 폰 앱 홈과 같은 것: 내가 테스트하는 앱 · 아직 참여 안 한 갚을 차례(웹 오늘이 같이 쓴다)
    gate: () => run(sb.rpc('my_gate')), // 새 요청을 멈추게 하는 갚을 품앗이(없으면 null)
    apply: (requestId) => run(sb.rpc('my_apply', requestId ? { p_request: requestId } : {})), // 신청서에 쓸 기록
    saveAnswers: (requestId, answers) => run(sb.from('requests').update({ apply_answers: answers }).eq('id', requestId).select('id').single()),
    markApplied: (requestId) => run(sb.rpc('mark_applied', { p_request: requestId })),
    markAppliedEarly: (requestId) => run(sb.rpc('mark_applied_early', { p_request: requestId })), // 안드메이트 밖 테스터와 합쳐 먼저 신청(06·07, 2026-12-09)
    undoApplied: (requestId) => run(sb.rpc('undo_applied', { p_request: requestId })), // 잘못 누른 출시 신청 되돌리기(하루 안, 2026-12-15)
    reopenCant: (requestId) => run(sb.rpc('reopen_cant', { p_request: requestId })), // 설치 안 됨 멈춤 다시 열기(2026-12-16)
    cantFixed: (requestId) => run(sb.rpc('notify_cant_fixed', { p_request: requestId })), // 설치 못 한 사람에게 '이제 설치할 수 있어요'(2026-12-16)
    closeRecruit: (requestId, close) => run(sb.rpc('close_recruit', { p_request: requestId, p_close: close })), // 모집 닫기 · 다시 열기(2026-12-13), 정리한 설치 전 참여 수
    markResult: (requestId, passed) => run(sb.rpc('mark_result', { p_request: requestId, p_passed: passed })),
    markLaunched: (requestId, launched) => run(sb.rpc('mark_launched', { p_request: requestId, p_launched: launched })), // 스토어에 떴어요(테스터에게 알림) / 되돌리기
    nudge: (pid) => run(sb.rpc('nudge_install', { p_participation: pid })), // 설치 전 테스터에게 설치 알림(하루 한 번, 새로 갔으면 true)
    app: (id) => run(sb.from('apps').select(APP_COLS).eq('id', id).maybeSingle()),
    latestApp: () => run(sb.from('apps').select(APP_COLS).order('created_at', { ascending: false }).limit(1).maybeSingle()),
    createApp: (row) => run(sb.from('apps').insert(row).select('id').single()),
    updateApp: (id, row) => run(sb.from('apps').update(row).eq('id', id).select('id').single()),
    // 앱 아이콘: 공개 저장소 app-icons/<내 id>/<시각>.png 에 올리고 경로를 돌려준다
    uploadIcon: async (blob) => {
      const path = `${user.id}/${Date.now()}.png`;
      const { error } = await sb.storage.from('app-icons').upload(path, blob, { contentType: 'image/png', upsert: false });
      if (error) throw error;
      return path;
    },
    request: (appId) => run(sb.from('requests').select('id, seats, note, ask, status, started_at, closed_at').eq('app_id', appId).maybeSingle()),
    createRequest: (row) => run(sb.from('requests').insert(row).select('id').single()),
    updateRequest: (id, row) => run(sb.from('requests').update(row).eq('id', id).select('id').single()),
    progress: (appId) => run(sb.rpc('my_progress', { p_app: appId })), // 진행판 한 번에(없거나 남의 앱이면 null)
    testRecord: (appId) => run(sb.rpc('my_test_record', { p_app: appId })), // 테스트 기록 한 장(2026-12-11, 남의 앱이면 null)
    deleteApp: (appId) => run(sb.rpc('delete_app', { p_app: appId })), // 알림을 보낸 테스터 수
    browse: () => run(sb.rpc('public_browse')), // 로그인 전에도 부른다
    appBrowse: () => run(sb.rpc('app_browse')), // 폰 모집 중인 앱과 같은 읽기. 웹은 owe(갚을 차례 판, 2026-12-14)만 쓴다
    launched: () => run(sb.rpc('public_launched')), // 안드메이트로 출시한 앱(로그인 전에도, 2026-12-11)
    publicProgress: () => run(sb.rpc('public_progress')), // (이름 progress는 위 my_progress가 쓴다: 같은 이름이면 뒤의 것이 덮는다) 테스트 진행 중인 앱(모집 멈춤 · 다 참 · 14일 · 심사, 로그인 전에도, 2026-12-13)
    pulse: () => run(sb.rpc('public_pulse')), // 메인 숫자(지금 테스트 중인 사람 수, 모집 앱 주인 수). 로그인 전에도
    publicApp: (requestId) => run(sb.rpc('public_app', { p_request: requestId })), // 앱 상세(로그인 전에도). 없으면 null
    swapGraph: () => run(sb.rpc('public_swap_graph')), // 첫 화면 연결 그림(로그인 전에도, 2026-12-21). 막는 날 전엔 null
    openCount: () => run(sb.rpc('public_open_count')), // 위 '모집 중' 숫자: 누구에게나 같은 모집 중 앱 수(로그인 전 목록 줄 수, 2026-12-17)
    holds: (requestId) => run(sb.rpc('public_holds', requestId ? { p_request: requestId } : {})), // 모집 멈춘 까닭(late · cap · unpaid, 로그인 전에도, 2026-12-15)
    // 웹에서 참여하기(앱 상세). 설치 확인(mark_installed)만 폰 앱에서 한다.
    joinInfo: (requestId) => run(sb.rpc('app_join_info', { p_request: requestId })), // 내 참여 상태·갚을 차례(남의 앱일 때)
    join: (requestId) => run(sb.rpc('join_request', { p_request: requestId })),
    joinRoom: () => run(sb.rpc('my_join_room')), // 폰 앱 로그인 전: 설치 전 참여 수와 한도(2026-12-13, 3개까지)
    groupJoined: () => run(sb.rpc('mark_group_joined')),
    markPageOk: (appId) => run(sb.rpc('mark_page_ok', { p_app: appId })), // 내 테스트 페이지에 '테스터 되기'가 보여요(멈춘 요청이 있으면 바로 시작)
    pageOks: () => run(sb.from('apps').select('id, page_ok_at')), // 내 앱마다 테스트 페이지를 확인했는지
    becameTester: (pid) => run(sb.rpc('mark_became_tester', { p_participation: pid })),
    // feel: ok · confused · bug, ''이면 지움(2026-12-14 써 보니 어땠나요)
    comment: (pid, text, feel) => run(sb.rpc('leave_comment', { p_participation: pid, p_text: text, p_feel: feel ?? null })),
    // 써 보니 어땠나요 B(2026-12-15): 답 전부를 한 번에(모두 비우면 지움). 화면 사진은 저장소 feedback-shots 내 폴더
    feedback: (pid, o) => run(sb.rpc('leave_feedback', {
      p_participation: pid, p_used: o.used || null, p_issues: o.issues && o.issues.length ? o.issues : null,
      p_what: o.what || null, p_text: o.text || null, p_shot: o.shot || null,
    })),
    fbShotUrl: async (path) => (await run(sb.storage.from('feedback-shots').createSignedUrl(path, 600))).signedUrl,
    fbUpload: (path, file) => run(sb.storage.from('feedback-shots').upload(path, file, { contentType: file.type, upsert: false })),
    fbRemove: (path) => run(sb.storage.from('feedback-shots').remove([path])),
    // 한 줄 의견 답장(2026-12-11 사용자 '의견 답장부터'): 앱 주인이 보는 의견 전부와 답장, 답장 달기(빈 글이면 지움, 처음 단 답장만 테스터에게 알림)
    comments: (rid) => run(sb.rpc('my_comments', { p_request: rid })),
    reply: (pid, text) => run(sb.rpc('reply_comment', { p_participation: pid, p_text: text })),
    // 고쳤어요 · 버전(앱 주인, 2026-12-14). on이 false면 표시를 지운다. 처음만 테스터에게 알림
    markFixed: (pid, on, version) => run(sb.rpc('mark_fixed', { p_participation: pid, p_on: on, p_version: version || null })),
    quit: (pid) => run(sb.rpc('quit_participation', { p_participation: pid })), // 14일 전 그만두기(폰 앱과 같은 함수)
    cantInstall: (pid, why, note) => run(sb.rpc('cant_install', { p_participation: pid, p_reason: why, ...(note ? { p_note: note } : {}) })), // 설치가 안 돼요: 설치 전 참여를 이유와 함께 취소(그만둠으로 안 남음)
    cancelJoin: (pid) => run(sb.rpc('cancel_join', { p_participation: pid })), // 참여 취소: 설치 전 참여를 기록 없이 취소(2026-12-11 '이 앱은 안 할래요')
    // 출시 뒤 업데이트 테스트(2026-12-09 사용자 '이 규칙으로 만들어'): 정식 출시한 앱만 · 3일 · 3~12명 · 한 줄 의견, 셈은 업데이트 품앗이(14일과 따로)
    myUpdates: (appId) => run(sb.rpc('my_update_tests', { p_app: appId })), // 앱 주인: 열린 테스트와 참여자 · 갚을 것 · 지난 테스트(남의 앱이면 null)
    openUpdate: (appId, version, note, seats) => run(sb.rpc('open_update_test', { p_app: appId, p_version: version, p_note: note, p_seats: seats })),
    editUpdate: (testId, version, note, seats) => run(sb.rpc('edit_update_test', { p_test: testId, p_version: version, p_note: note, p_seats: seats })),
    closeUpdate: (testId) => run(sb.rpc('close_update_test', { p_test: testId })),
    // 새 버전(2026-12-11): 테스트 중인 앱 주인이 플레이 콘솔에 올린 버전을 알린다(빈 값이면 지움) · 알린 버전과 받은 사람 수
    myVersion: (requestId) => run(sb.rpc('my_version', { p_request: requestId })),
    // 해외 회원 수(2026-12-16 성장 할 일 18번): '한국만' 앱이 안 보이는 사람 수, 출시 진행 06 한 줄
    abroadN: () => run(sb.rpc('abroad_members')),
    askUpdate: (requestId) => run(sb.rpc('ask_update', { p_request: requestId })), // 새 버전 알리기: 버전 없이 설치한 테스터 모두에게 알림(하루 한 번). 2026-12-16부터 30분 뒤에 간다
    cancelUpdateAsk: (requestId) => run(sb.rpc('cancel_update_ask', { p_request: requestId })), // 보내기 전(30분 안) 새 버전 알림 취소(2026-12-16)
    updateNotShown: (pid) => run(sb.rpc('update_not_shown', { p_participation: pid })), // 테스터: 새 버전 알림을 받았는데 스토어에 '업데이트'가 없어요(2026-12-17)
    updates: () => run(sb.rpc('public_updates')), // 참여할 수 있는 업데이트 테스트(로그인 전에도)
    updateInfo: (testId) => run(sb.rpc('update_info', { p_test: testId })), // 업데이트 테스트 한 쪽(로그인 전에도, 없으면 null)
    joinUpdate: (testId) => run(sb.rpc('join_update', { p_test: testId })),
    quitUpdate: (joinId) => run(sb.rpc('quit_update', { p_join: joinId })),
    commentUpdate: (joinId, text) => run(sb.rpc('comment_update', { p_join: joinId, p_text: text })),
    reportApp: (requestId, why, note) => run(sb.rpc('report_request', { p_request: requestId, p_reason: why, ...(note ? { p_body: note } : {}) })), // 이 앱 신고(운영자 문의함으로, 2026-12-11 웹에도)
    replyUpdate: (joinId, text) => run(sb.rpc('reply_update', { p_join: joinId, p_text: text })), // 앱 주인: 업데이트 테스트 의견에 답장 한 줄(빈 글이면 지움, 2026-12-11)
    sendInquiry: (topic, body, shot, page, device) => run(sb.rpc('send_inquiry', { p_topic: topic, p_body: body, p_shot: shot, p_page: page, p_device: device })),
    // 문의 답(2026-12-10): 운영자가 답하거나 답 없이 닫음(null) · 내 문의 · 본 답 적기 · 머리 메뉴 숫자 · 운영자가 문의 사진 열기
    answerInquiry: (id, answer) => run(sb.rpc('answer_inquiry', { p_inquiry: id, p_answer: answer })),
    opsTakedown: (id, answer) => run(sb.rpc('ops_takedown', { p_inquiry: id, p_answer: answer })), // 운영자: 신고한 앱 모집 내리기(2026-12-11)
    myInquiries: () => run(sb.rpc('my_inquiries')),
    seenAnswers: () => run(sb.rpc('seen_inquiry_answers')),
    webBadges: () => run(sb.rpc('web_badges')),
    rulesSeen: () => run(sb.rpc('rules_seen')),
    shotUrl: async (path) => (await run(sb.storage.from('inquiry-shots').createSignedUrl(path, 600))).signedUrl,
    uploadShot: (path, file) => run(sb.storage.from('inquiry-shots').upload(path, file, { contentType: file.type, upsert: false })),
    ops: () => run(sb.rpc('ops_overview')), // 운영 현황(운영자만, 아니면 42501)
    // 운영 · 문의 탭(2026-12-21): 묶음 open · report · done, 주제 idea · bug · etc · report, 이어 보기는 앞 쪽 마지막 줄의 sort_at · id
    opsInquiries: (box, topic, before) => run(sb.rpc('ops_inquiries', { p_box: box, p_topic: topic || null, p_before_at: before ? before.at : null, p_before_id: before ? before.id : null, p_limit: 30 })),
    // 운영 현황 최근 활동(운영자만): 묶음 · 앞 쪽 마지막 줄(at · key)부터 n개 → { items, more }. q는 찾을 글(2026-12-18, 비면 안 보냄)
    opsActivity: (group, before, limit, q) => run(sb.rpc('ops_activity', {
      p_group: group || null, p_before_at: before ? before.at : null, p_before_key: before ? before.key : null, p_limit: limit,
      ...(q ? { p_q: q } : {}),
    })),
  };
  // 저장이 안 됐을 때 보여 줄 말. 같은 값이 이미 있으면(23505) dup을 쓴다.
  function saveError(err, what, dup) {
    console.warn(`${what}하지 못했어요`, err);
    if (err && err.code === '23505' && dup) return tr(dup);
    if (err && err.code === 'P0001' && err.message) return err.message; // 서버가 쉬운 말로 알려 준 까닭(서버가 profiles.lang에 맞춰 보낸다)
    return tr(`${what}하지 못했어요 · 잠시 뒤 다시 해 주세요`); // what은 정해진 몇 가지라 문장째 사전에 있다
  }
  // 주소의 ?app= 은 앱 id(uuid)만 받는다. 아니면 서버에 묻지 않고 없는 것으로 본다(2026-12-07 전수 점검: ?app=xyz가 400 오류를 냈다)
  const appParam = () => {
    const v = new URLSearchParams(location.search).get('app');
    return v && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v) ? v : null;
  };

  // 화면 안 작은 단계·할 일 줄의 표시(2026-12-04 점검 3번): 번호(01~10)는 출시 단계에만 쓰고, 그 밖의 단계는 끝남 ✓ · 지금 ■ · 남음 □
  const stepMk = (st) => `<span class="stepmk ${st}" aria-hidden="true">${st === 'done' ? '✓' : ''}</span>`;
  // ---------- 날짜 ----------
  // 영어 날짜는 'Dec 2', 요일은 'Mon'(docs/I18N.md)
  const WEEK = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['일', '월', '화', '수', '목', '금', '토'];
  const WEEK_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const weekday = (d) => (EN ? WEEK_FULL[d.getDay()] : `${WEEK[d.getDay()]}요일`);
  const two = (n) => String(n).padStart(2, '0');
  const fmtToday = (d) => (EN
    ? `${WEEK[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
    : `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())} ${WEEK[d.getDay()]}`);
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const dayLabel = (d) => (sameDay(d, new Date()) ? trc('오늘', 'mid') : md(d));
  function drawFoot() {
    const f = $('#foot');
    if (!f) return;
    // 2026-12-21 사용자 '그 아래 판도 고급스럽게'(첫 화면 맨 아래 = 꼬리): 한 줄에 점으로 잇던 것을 두 줄로.
    // 위 줄은 작은 로고 · 링크(점 없이 간격), 아래 줄은 흐린 선 아래 © · 언어. 팁 · 영어 질문 쪽 꼬리(build-articles.js · build-answers.js)도 같은 틀
    const sep = '&nbsp;&nbsp;·&nbsp;&nbsp;';
    // 영어 화면에는 영어 질문 페이지(answers/, 2026-12-05), 한국어 화면에는 팁(articles/, 2026-12-06) 링크를 더한다(주 메뉴에도 있다)
    // 언어 바꾸기: 지금 언어는 밝게, 다른 쪽을 누르면 그 언어로 다시 연다(i18n.js를 안 부르는 ops.html에는 없다)
    // 영어판이 따로 있는 공개 쪽은 그 주소(/en · guide.en)로 잇는다: '?lang=en' 링크를 검색엔진이 따로 색인했다(2026-12-22)
    const enPage = window.AM_I18N && (window.AM_I18N.pages || {})[`${(location.pathname.split('/').pop() || 'index').replace(/\.html$/, '')}.html`];
    const langHref = (k) => (k === 'en' && enPage ? `/${enPage.replace(/\.html$/, '')}` : `?lang=${k}`);
    const langs = window.AM_I18N
      ? `<span class="langs" translate="no">${[['ko', '한국어'], ['en', 'English']].map(([k, n]) => (k === window.AM_LANG
        ? `<b lang="${k}" aria-current="true">${n}</b>`
        : `<a href="${langHref(k)}" lang="${k}" hreflang="${k}" data-action="setlang" data-to="${k}">${n}</a>`)).join(sep)}</span>`
      : '';
    f.innerHTML = `<div class="ft-top"><a href="./" class="ft-logo" translate="no">${LOGO.replace('width="28" height="28"', 'width="20" height="20"')}<span>AndMate</span></a>`
      + `<nav class="ft-nav"><a href="guide">출시 가이드</a><a href="launched">출시한 앱</a><a href="help">도움말</a><a href="${PLAY_APP}" target="_blank" rel="noopener">폰 앱</a>${EN ? '<a href="/answers/">Answers</a>' : '<a href="/articles/">팁</a>'}<a href="${askHref()}">${tr('의견 · 문의')}</a><a href="terms">이용 약관</a><a href="privacy">개인정보처리방침</a></nav></div>`
      + `<div class="ft-bot"><span translate="no">© 2026 AndMate</span>${langs}</div>`;
  }
  // 지금 화면(의견 보내기의 보낸 곳): 파일 이름(.html 없이) + 요청 · 앱 · 업데이트 · 보기 열쇠만(2026-12-21)
  function herePage() {
    const name = location.pathname.split('/').pop().replace(/\.html$/, '').replace(/\.en$/, '');
    if (name === 'help') return null;
    const q = new URLSearchParams(location.search);
    const keep = ['r', 'app', 't', 'view'].filter((k) => q.get(k)).map((k) => `${k}=${q.get(k)}`);
    return (name || 'index') + (keep.length ? `?${keep.join('&')}` : '');
  }
  const askHref = () => { const h = herePage(); return h ? `help?from=${encodeURIComponent(h)}#ask` : 'help#ask'; };
  const md = (d) => (window.AM_I18N ? window.AM_I18N.md(d) : `${d.getMonth() + 1}월 ${d.getDate()}일`);
  const mdDot = (d) => (EN ? md(d) : `${d.getMonth() + 1}.${two(d.getDate())}`);
  // 받침에 맞춰 조사를 붙인다: josa('물 한 잔', '을', '를') = '물 한 잔을'
  function josa(w, a, b) {
    const c = String(w).charCodeAt(String(w).length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return w + ((c - 0xAC00) % 28 ? a : b);
    return `${w}${a}(${b})`;
  }
  // 앱 아이콘 자리: 예시 앱은 그림 글자, 실제 앱은 이름 첫 글자
  // 앱 아이콘(2026-12-05 스몰뎁 비교 3-1): 주인이 올린 그림이 있으면 그것, 없으면 이름 첫 글자
  const ICON_BASE = `${CFG.supabaseUrl || ''}/storage/v1/object/public/app-icons/`;
  const iconUrl = (path) => (live && path && /^[0-9a-f-]{36}\/[A-Za-z0-9._-]+$/.test(path) ? ICON_BASE + path : '');
  const tileOf = (name, icon) => (iconUrl(icon) ? `<img src="${iconUrl(icon)}" alt="" loading="lazy">` : '')
    || (!live && D.marks && D.marks[name]) || esc(Array.from(String(name).trim())[0] || '?');
  // 받을 수 있는 나라(2026-12-05 스몰뎁 비교 3-5): 'kr' 한국만 · 'world' 전 세계 · 없으면 안 적음
  const regionText = (r) => (r === 'kr' ? tr('한국만') : r === 'world' ? tr('전 세계') : '');
  // 기기 시간대(IANA). 모르면 ''
  const deviceTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (err) { return ''; } };
  // 들어온 곳(2026-12-15 해외 확장 '재는 법': 채널마다 48시간 안 첫 참여를 본다). 링크의 utm_source · ref(프로덕트 헌트 같은 곳),
  // 없으면 들어오기 전 사이트의 도메인, 둘 다 없으면 direct. 가입 전까지 이 브라우저에만 두고(am_src, 30일, 새 채널이면 바꿈),
  // 가입한 날 로그인하면 서버 set_came_from(12월 22일부터, 가입 하루 안 · 폰 앱 로그인 전 · 한 번만)에 알린다. 처리방침 2 · 15
  const SRC_KEY = 'am_src';
  const SRC_START = Date.parse('2026-12-22T00:00:00+09:00');
  const cleanSrc = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
  const readSrc = () => { try { return JSON.parse(localStorage.getItem(SRC_KEY) || 'null'); } catch (err) { return null; } };
  function noteCameFrom() {
    try {
      const old = readSrc();
      if (old && old.done) return;
      const q = new URLSearchParams(location.search);
      let s = cleanSrc(q.get('utm_source') || q.get('ref'));
      if (!s && document.referrer) {
        const h = new URL(document.referrer).hostname.replace(/^(www|m)\./, '');
        // 내 사이트 · 구글 로그인 · 로그인 서버 · 맥 안 주소는 들어온 곳이 아니다
        if (h && !/(^|\.)(andmate\.app|supabase\.co|localhost)$/.test(h) && !/^(accounts\.google\.|127\.0\.0\.1$)/.test(h)) s = cleanSrc(h);
      }
      const fresh = old && Date.now() - old.at < 30 * 86400000;
      if (s ? !(fresh && old.s === s) : !fresh) localStorage.setItem(SRC_KEY, JSON.stringify({ s: s || 'direct', at: Date.now() }));
    } catch (err) { /* 못 적어도 그대로 */ }
  }
  function sendCameFrom() {
    const o = readSrc();
    if (!o || o.done || !o.s || Date.now() < SRC_START) return;
    const done = () => { try { localStorage.setItem(SRC_KEY, JSON.stringify({ ...o, done: 1 })); } catch (err) { /* 그대로 */ } };
    // 가입하고 하루가 지난 계정은 서버가 안 적으니 묻지 않고 끝낸다
    if (user && user.created_at && Date.now() - Date.parse(user.created_at) > 86400000) { done(); return; }
    sb.rpc('set_came_from', { p_src: o.s }).then(({ error }) => { if (!error) done(); }, () => {});
  }
  // 해외에 있는 사람(2026-12-15 해외 확장): 화면이 한국어가 아니고 기기 시간대도 한국이 아니면. '한국만' 앱을 깔 수 없는 사람으로 본다. 예시 ?abroad=1
  const abroad = () => (new URLSearchParams(location.search).get('abroad') === '1') || (window.AM_LANG !== 'ko' && !!deviceTz() && deviceTz() !== 'Asia/Seoul');

  // ---------- 작은 도구 ----------
  // 고른 그림을 가운데 정사각형으로 잘라 size×size PNG로 만든다(앱 아이콘)
  function squareIcon(file, size) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const side = Math.min(im.naturalWidth, im.naturalHeight);
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, size, size);
        URL.revokeObjectURL(url);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png');
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
      im.src = url;
    });
  }
  let toastTimer;
  // 다음 화면에서 띄울 알림(2026-12-14 등록 절차 점검: 앱 등록 뒤 알림이 0.9초 뜨고 화면이 넘어가 못 읽었다)
  const NEXT_TOAST = 'andmate-next-toast';
  function toastNext(msg, href) {
    try { sessionStorage.setItem(NEXT_TOAST, msg); } catch (err) { /* 못 적어도 넘어간다 */ }
    location.href = href;
  }
  function toast(msg, ms = 2400) {
    let t = $('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, ms);
  }
  // 되돌리기 힘든 단추(심사 결과 · 출시)는 두 번 눌러야 적는다(2026-12-07 전수 점검).
  // 무엇을 적는지 글에 남기고, 옆 단추는 풀고, 5초 안에 다시 안 누르면 저절로 풀린다
  function disarm(b) {
    if (!b.dataset.armed) return;
    delete b.dataset.armed;
    b.classList.remove('armed');
    b.innerHTML = b.dataset.label;
    clearTimeout(b.armTimer);
  }
  // 잘못 누른 출시 신청 되돌리기(2026-12-15 문의 → 사용자 '네, 만들어', 서버 undo_applied): 신청한 지 하루 안이면 '신청 취소'(두 번 눌러야),
  // 지나면 문의로. 출시 진행 09와 출시 신청 04가 같이 쓴다
  const unapplyLine = (at, id) => (at && Date.now() - new Date(at).getTime() < 864e5
    ? `<p class="hint">${tr('잘못 눌렀으면')} · <button type="button" class="tlink" id="${id}">${tr('신청 취소')}</button> · ${tr('신청한 지 하루 안에만')}</p>`
    : `<p class="hint">${tr('잘못 적혔으면')} · <a href="help#ask" class="tlink">${tr('문의하기')}</a></p>`);
  function armTwice(b, group) {
    if (b.dataset.armed) return true;
    (group || []).forEach((o) => { if (o !== b) disarm(o); });
    b.dataset.label = b.innerHTML;
    b.dataset.armed = '1';
    b.classList.add('armed');
    b.textContent = tr('{what} · 한 번 더 누르면 적어요', { what: b.textContent.replace(/[→↗]/g, '').trim() });
    b.armTimer = setTimeout(() => disarm(b), 5000);
    return false;
  }
  // 단계를 넘기면 누른 단추가 숨어 초점이 문서 맨 앞으로 간다. 그때만 새 단계 판으로 옮긴다(키보드, 2026-12-07)
  function keepFocus(box) {
    if (!box || (document.activeElement && document.activeElement !== document.body && box.contains(document.activeElement))) return;
    if (document.activeElement && document.activeElement !== document.body && document.activeElement.offsetParent) return;
    box.setAttribute('tabindex', '-1');
    box.focus({ preventScroll: true });
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast(tr('복사했어요')), () => toast(tr('복사하지 못했어요')));
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast(tr('복사했어요')); } catch (e) { toast(tr('복사하지 못했어요')); }
    ta.remove();
  }
  // 칸 막대: kind 12(테스터) 또는 14(14일), n칸 채움
  function cells(kind, n, color, delay) {
    const p = kind === 12 ? 10 : 11;
    const fill = n > 0 ? `<i class="wipe" style="width:${n * p - 3}px;--n:${n};--c:${color || 'var(--text)'};animation-delay:${delay || '0s'}"></i>` : '';
    return `<div class="cells c${kind}" aria-hidden="true">${fill}</div>`;
  }
  // 자리 막대: 앱이 정한 인원(seats)만큼 칸, 12칸 뒤 세로줄이 구글 기준 12명, 그 뒤 빈 칸은 여유 자리(2026-12-02)
  const sgCols = (n) => `repeat(12,minmax(0,1fr))${n > 12 ? ` 2px repeat(${n - 12},minmax(0,1fr))` : ''}`;
  function seatBar(n, filled, opt = {}) {
    let h = '';
    // 채운 칸에는 순서 --i: 모집 중인 앱 카드가 처음 보일 때 왼쪽부터 한 칸씩 찬다(2026-12-15, CSS .fx-go)
    for (let i = 0; i < 12; i++) h += i < filled ? `<i class="f" style="--i:${i}"></i>` : '<i></i>';
    if (n > 12) {
      h += '<b></b>';
      for (let i = 12; i < n; i++) h += i < filled ? `<i class="x f" style="--i:${i}"></i>` : '<i class="x"></i>';
    }
    const tight = n > 24 ? ' tight' : '';
    let out = `<div class="sg${opt.big ? ' big' : ''}${tight}" aria-hidden="true" style="grid-template-columns:${sgCols(n)}">${h}</div>`;
    if (opt.dims) {
      const extra = n - 12;
      out += `<div class="sgd${tight}" aria-hidden="true" style="grid-template-columns:${sgCols(n)}"><span style="grid-column:1/13">${tr('기준 12명')}</span>`
        + (extra > 0 ? `<span class="x" style="grid-column:14/-1">${extra < 5 ? `+${extra}` : tr('여유 {n}명', { n: extra })}</span>` : '') + '</div>';
    }
    return out;
  }
  // 모집 인원(12~50명)과 테스터에게 할 말 칸. 테스터 모으기와 앱 등록 04가 같이 쓴다(2026-12-04 '04에 넣어').
  // 칸: #dec #count #inc #picks #note #note-count #examples. 바뀔 때마다 onDraw(인원)를 부른다.
  function seatNote(start, onDraw) {
    const MIN = 12;
    const MAX = 50;
    const note = $('#note');
    let count = start;
    // [이름표, 칸에 넣는 문장] (2026-12-02 글 줄이기: 예시는 짧은 이름표로, 누르면 문장이 칸에 들어간다)
    // 구글이 요구하지 않는 일(매일 열기 같은 것)을 시키는 예시는 넣지 않는다.
    const EXAMPLES = [
      ['둘러보기만', '첫 화면만 둘러봐도 괜찮아요. 불편한 점이 있으면 한 줄 남겨 주세요.'],
      ['가입 없이', '회원가입 없이 바로 써 볼 수 있어요. 버튼이 잘 눌리는지 봐 주세요.'],
      ['알림 확인', '알림을 켜 두고, 제때 오는지 봐 주세요.'],
      ['지우지만 말기', '‘지워도 돼요’ 알림이 올 때까지 지우지만 말아 주세요. 고마워요!'], // 14일만 두고 지우면 신청하는 날 12명이 모자랄 수 있다(2026-12-14)
    ].map(([label, text]) => [tr(label), tr(text)]); // 영어 화면이면 영어 문장이 칸에 들어간다
    function draw(typing) {
      if (!typing) $('#count').value = count;
      document.querySelectorAll('#picks button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === count)));
      $('#dec').disabled = count <= MIN;
      $('#inc').disabled = count >= MAX;
      $('#note-count').textContent = `${note.value.length}/200`;
      document.querySelectorAll('#examples .exc').forEach((b) => {
        const on = note.value.includes(EXAMPLES[Number(b.dataset.ex)][1]);
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
        b.querySelector('b').textContent = on ? '✓' : '+';
      });
      onDraw(count);
    }
    const setCount = (n) => { count = Math.min(MAX, Math.max(MIN, n)); draw(); };
    $('#dec').addEventListener('click', () => setCount(count - 1));
    $('#inc').addEventListener('click', () => setCount(count + 1));
    $('#picks').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-n]');
      if (b) setCount(Number(b.dataset.n));
    });
    // 숫자를 바로 쓸 때: 12~50 안이면 바로 반영하고, 칸을 떠날 때 범위 밖이면 가까운 끝으로 맞춘다
    $('#count').addEventListener('input', (e) => {
      const n = parseInt(e.target.value, 10);
      if (n >= MIN && n <= MAX) { count = n; draw(true); }
    });
    $('#count').addEventListener('change', (e) => {
      const n = parseInt(e.target.value, 10);
      setCount(Number.isNaN(n) ? count : n);
    });
    note.addEventListener('input', () => draw());
    // 예시(2026-12-02 '넣고 올려'): 누르면 칸에 넣는다. 이미 쓴 말이 있으면 지우지 않고 뒤에 이어 붙인다(200자까지).
    $('#examples').innerHTML = EXAMPLES.map(([label, t], i) => `<button type="button" class="exc" data-ex="${i}" aria-pressed="false" title="${esc(t)}"><b aria-hidden="true">+</b>${esc(label)}</button>`).join('');
    $('#examples').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-ex]');
      if (!b) return;
      const t = EXAMPLES[Number(b.dataset.ex)][1];
      const cur = note.value.trim();
      if (cur.includes(t)) return;
      const next = cur ? `${cur} ${t}` : t;
      if (next.length > 200) { toast(tr('200자를 넘어 넣지 못했어요 · 조금 지우고 다시 눌러 주세요')); return; }
      note.value = next;
      draw();
      note.focus();
    });
    draw();
    // 테스터에게 물을 것(2026-12-14): 칸이 있는 화면만(앱 등록 04 · 테스터 모으기 · 출시 진행 05). 예시를 누르면 칸을 그 질문으로 바꾼다
    const ask = $('#ask');
    if (ask) {
      const drawAsk = () => {
        $('#ask-count').textContent = `${ask.value.length}/120`;
        document.querySelectorAll('#ask-ex .exc').forEach((b) => {
          const on = ask.value.trim() === tr(ASK_EXAMPLES[Number(b.dataset.ex)][1]);
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', String(on));
          b.querySelector('b').textContent = on ? '✓' : '+';
        });
        onDraw(count);
      };
      $('#ask-ex').innerHTML = ASK_EXAMPLES.map(([label, t], i) => `<button type="button" class="exc" data-ex="${i}" aria-pressed="false" title="${esc(tr(t))}"><b aria-hidden="true">+</b>${esc(tr(label))}</button>`).join('');
      $('#ask-ex').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-ex]');
        if (!b) return;
        ask.value = tr(ASK_EXAMPLES[Number(b.dataset.ex)][1]);
        drawAsk();
        ask.focus();
      });
      ask.addEventListener('input', drawAsk);
      drawAsk();
    }
    return { count: () => count, note: () => note.value.trim(), ask: () => (ask ? ask.value.trim() : '') || null };
  }
  // 시작 예상 칸(#start-label #start-word #start-date #start-month #start-day #start-note). 테스터 모으기와 앱 등록 04가 같이 쓴다.
  function showStart(d, label, text) {
    $('#start-word').hidden = true;
    $('#start-date').hidden = false;
    $('#start-label').textContent = label;
    $('#start-month').textContent = EN ? MON[d.getMonth()] : d.getMonth() + 1; // 영어는 'Dec 14'(월·일 글자는 HTML에서 숨김)
    $('#start-day').textContent = d.getDate();
    $('#start-note').textContent = text;
  }
  // 아직 시작 전인 요청: 갚을 앱 설치 → 내 테스트 페이지 확인 → 오늘 바로
  // 갚을 품앗이는 그 사람 앱을 설치하면 바로 풀린다(2026-12-10 사용자 '갚는 중이면 열기 + 상쇄'). 그래서 날짜 대신 '설치하면 바로'.
  // 폰 앱에 로그인해야 시작한다(2026-12-13): 남은 조건을 차례로 이어 쓴다
  function startWhen(gated, pageOk, phone = phoneOk()) {
    if (gated || !pageOk || !phone) {
      $('#start-label').textContent = tr('시작');
      const left = [gated && tr('갚을 앱 설치'), !pageOk && tr('테스트 페이지 확인'), !phone && tr('폰 앱 로그인')].filter(Boolean);
      // 남은 일이 둘 이상이면 '…하면 바로'라고 크게 쓰지 않는다(2026-12-16 웹 전체 점검 C10: 큰 글은 하나, 작은 글은 둘이라 어긋났다)
      $('#start-word').textContent = left.length > 1 ? tr('아직 시작 전') : tr(gated ? '설치하면 바로' : !pageOk ? '확인하면 바로' : '로그인하면 바로');
      $('#start-word').hidden = false;
      $('#start-date').hidden = true;
      $('#start-note').textContent = left.length > 1 ? tr('남은 일 {n} · {what}', { n: left.length, what: left.join(' · ') }) : tr('{what} 뒤', { what: left.join(' · ') });
    } else {
      const d = new Date();
      showStart(d, tr('시작 예상'), tr('{w} · 오늘 바로', { w: weekday(d) }));
    }
  }
  const since = (iso) => {
    const d = new Date(iso);
    const days = Math.floor((new Date(new Date().toDateString()) - new Date(d.toDateString())) / 86400000);
    return days <= 0 ? tr('오늘 올라옴') : days === 1 ? tr('어제 올라옴') : md(d);
  };
  // 내 앱은 앱 상세(남이 보는 공개 화면) 대신 진행판으로 바로 간다(2026-12-04 사용자 'B로 고쳐': 모집 현황 → 진행판 보기 한 단계가 쓸모없음).
  // my_apps()의 요청 id → 앱 id. 로그인 전이면 비어 있다. 예시 모드는 data.js myApps의 request_id.
  let mineReq = new Map();
  async function loadMine() {
    let rows = D.myApps;
    if (live) {
      rows = [];
      if (user) { try { rows = await api.myApps(); } catch (err) { console.warn('내 앱을 불러오지 못했어요', err); } }
    }
    mineReq = new Map((rows || []).filter((a) => a.request_id).map((a) => [String(a.request_id), a.id]));
  }
  const isMine = (rid) => mineReq.has(String(rid));
  const appHref = (rid) => (isMine(rid)
    ? `progress${live ? `?app=${encodeURIComponent(mineReq.get(String(rid)))}` : ''}`
    : appLink(rid));
  // 둘러보기 카드(앱 상세의 '다른 앱'도 같은 카드). 누르면 앱 상세로, 내 앱이면 진행판으로 간다.
  // 막대 칸이 셋 이하로 찬 앱(아직 많이 모자란 앱)은 라임으로 보여 준다.
  // 앱 주인 최근 접속(2026-12-11 경쟁 비교 개선점 9번): 서버 seen = 한국 날짜로 며칠 전(0 오늘 · 1 어제). 웹이나 폰 앱을 연 날이다.
  // 12월 18일 전이거나 한 번도 안 왔으면 null이라 아무것도 안 보인다. 시각은 서버가 주지 않는다
  const seenText = (n) => (n == null ? '' : n <= 0 ? tr('오늘 접속') : n === 1 ? tr('어제 접속') : tr('<span class="mono">{n}</span>일 전 접속', { n }));
  // 앱 주인 약속 기록 숫자 칸(2026-12-12 사용자 '갚은 비율 용어를 더 괜찮은 걸로 · 위아래로 못생기게 나온다 · 눈에 잘 들어오면서 깔끔하게').
  // 앱 주인 숫자 두 칸 D(2026-12-14 사용자 '디자인은 둘째치고 어떤 값을 나타낼지' → 값 두 가지 → 시안 'D로' · '어긴 적 없음' → '네, 둘 다 해'):
  // 테스터가 카드 앞에서 묻는 두 질문에 칸 하나씩, 주인이 혼자 한 일만 담는다.
  // ① 설치해 준 앱 = 남의 앱을 설치해 둔 수(gave, 14일 채운 것도 셈), 옆에 있을 때만 '14일 채움 k'.
  // ② 약속 기록 = 약속을 어긴 적이 있나: 주황 '약속 어김 n'(갚기 2일 넘김, late) · '그만둠 q'(설치하고 14일 전에 그만둠, quit), 둘 다면 두 줄.
  //    없으면 '✓ 어긴 적 없음'('없음'만 쓰면 '기록 없음'으로 읽혀서). 셋 다 0이면 두 칸 모두 '— 아직 없어요'(막 온 주인).
  // 전에는 서로 설치 · 설치해 준 앱이었다(2026-12-13 A, 12-14 이름): 서로 설치는 상대도 설치해야 늘어 주인 평가에 남의 행동이 섞이고
  // 23명 중 22명은 설치해 준 앱을 따라 움직였으며, 남의 앱 26개를 먼저 설치해 준 주인은 0으로 나빠 보였다. back_n은 서버에 남김.
  // 같은 날 셈도 고쳤다(20261214170000_record_fix.sql): 설치 전에 그만둔 참여 · 되돌린 설치로 생긴 약속 어김은 안 센다(주황 9명 중 5명이 그랬다).
  function ownerStats(o, name) {
    if (o.gave == null) return '';
    const cell = (label, value, tip, cls) => `<div class="ost-c${cls || ''}" title="${esc(tip)}"><span class="ost-l">${label}</span><span class="ost-v">${value}</span></div>`;
    const sm = (t, amber) => `<span class="ost-s${amber ? ' amb' : ''}">${t}</span>`;
    const none = `<b class="mono">—</b>${sm(tr('아직 없어요'))}`;
    const kept = o.kept || 0, quit = o.quit || 0, late = o.late || 0;
    const gave = Math.max(o.gave || 0, kept); // 14일 채운 뒤 지운 앱은 gave에서 빠질 수 있어서 채움보다 작지 않게
    const fresh = gave + late + quit === 0;
    const inst = fresh ? none : `<b class="mono">${gave}</b>${kept ? sm(tr('· 14일 채움 <b class="mono">{n}</b>', { n: kept })) : ''}`;
    const instTip = fresh ? tr('아직 남의 앱을 설치해 준 적이 없어요')
      : tr('남의 앱을 설치해 준 수 {g} · 그중 14일 채움 {k}', { g: gave, k: kept });
    const broke = late + quit > 0;
    const rec = fresh ? none
      : broke ? (late ? `<span class="ost-t amb">${tr('약속 어김 <b class="mono">{n}</b>', { n: late })}</span>` : '')
        + (quit ? `<span class="ost-t amb">${tr('그만둠 <b class="mono">{n}</b>', { n: quit })}</span>` : '')
      : `<span class="ost-t">✓ ${tr('어긴 적 없음')}</span>`;
    const recTip = fresh ? tr('아직 기록이 없어요')
      : broke ? tr('갚기 2일을 넘긴 일 {l}번 · 설치하고 14일 전에 그만둔 앱 {q}개', { l: late, q: quit })
      : (name == null ? tr('갚기 2일을 넘긴 일도, 14일 전에 그만둔 앱도 없어요')
        : tr('{owner}님은 갚기 2일을 넘긴 일도, 14일 전에 그만둔 앱도 없어요', { owner: name }));
    return `<div class="ost">${cell(tr('설치해 준 앱'), inst, instTip, fresh ? ' ost-none' : '')}${cell(tr('약속 기록'), rec, recTip, fresh ? ' ost-none' : '')}</div>`;
  }
  // 참여 중 카드 아래 줄: 내 상태(2026-12-14 사용자 '참여 중 카드에 내 상태도 보이게 해줘', public_browse의 my).
  // 앱 상세 내 차례와 같은 셈: 그룹 가입 → 테스터 되기 → 폰에 설치 → 그대로 두기(폰에서 안 보이면 주황 '다시 설치').
  // 설치한 뒤엔 내 14일(n/14 · 14일 채움) 대신 이 앱이 어디쯤인지(2026-12-17 캔버스 keep14 A, 서버 my의 stop · ready_on · installed. 옛 서버면 그대로 두기만)
  function myLine(m) {
    if (!m) return '';
    if (m.state === 'keeping' || m.state === 'done') {
      if (m.state === 'keeping' && m.missing) return `<span class="pick ac-my amb">${tr('다시 설치해 주세요')} →</span>`;
      return `<span class="pick ac-my">${tr('그대로 두기')}${'stop' in m ? ` · ${appStage(m, true, true)}` : ''}</span>`;
    }
    const grp = me && 'group_joined_at' in me ? !!me.group_joined_at : true;
    return `<span class="pick ac-my todo">${tr('할 일 · {s}', { s: tr(m.became ? '폰에 설치' : grp ? '테스터 되기' : '그룹 가입') })} →</span>`;
  }
  // 갚을 차례 카드(2026-12-15 사용자 '맨 위 판은 오늘 할 일과 겹쳐 헷갈린다' → '네, 바꿔'): 맨 위 따로 된 판 대신 ① 맨 앞 카드에
  // 라임 줄(할 차례) · 딱지 '갚을 차례'(넘겼으면 주황 '기한 넘김') · 아래 '참여하기 · 남은 때'. 다른 앱을 먼저 골라 설치하지 않게 카드 사이에서 눈에 띄게만 한다
  function oweFoot(o) {
    const late = o.late || !dueLeft(o.due_at);
    return `<span class="pick ac-my ${late ? 'amb' : 'todo'}">${tr('참여하기')}${o.due_at ? ` · ${dueBit(o)}` : ''} →</span>`;
  }
  function appCard(b, k) {
    const left = b.seats - b.testers;
    // 자리 막대 · 숫자는 늘 흰색(2026-12-18 사용자 '흰색 하나로': 전에는 참여 3명 이하면 라임이라 할 일처럼 읽혔다. 라임은 할 일 · 주요 단추 · 지금 메뉴만)
    const color = 'var(--text)';
    const mine = isMine(b.request_id);
    const o = b.oweDue; // 갚을 차례면 서버 app_browse()의 owe 한 줄
    const oweLate = o && (o.late || (o.due_at && !dueLeft(o.due_at)));
    // 아래 줄 오른쪽: 나라(한국만) · 앱 주인 최근 접속(2026-12-12 머리 한 줄에서 옮김: 머리가 두 줄이 되면 카드끼리 줄이 어긋나서)
    const foot = [b.regions === 'kr' ? regionText('kr') : '', mine || b.seen == null ? '' : seenText(b.seen)].filter(Boolean).join(' · ');
    // 폰 폭(760 아래) 한 줄(2026-12-21 사용자 '모바일 웹은 앱 카드라 스크롤이 많다' → '네, 줄로 바꿔'): 카드 한 장이 341px이라 한 화면에 2장 반이었다.
    // 폰 앱 A(OwnerSub)처럼 둘째 줄은 '{주인}님 앱 · 약속 어김 n(주황) · ✓ 어긴 적 없음 · 한국만 · 접속', 오른쪽은 참여 n/자리와 얇은 막대.
    // 주인 기록 두 칸 · 소개 · 칸 막대는 폰 폭에서 숨긴다(앱 상세에 다 있음). 넓은 화면은 그대로 카드
    const late = b.late_n || 0, quit = b.quit || 0;
    const rec = mine || b.gave == null ? []
      : late + quit > 0 ? [late ? `<b class="amber">${tr('약속 어김 <b class="mono">{n}</b>', { n: late })}</b>` : '', quit ? `<b class="amber">${tr('그만둠 <b class="mono">{n}</b>', { n: quit })}</b>` : '']
        : Math.max(b.gave || 0, b.kept || 0) > 0 ? [`<span class="ac-ok">✓ ${tr('어긴 적 없음')}</span>`] : [];
    const m2 = [mine ? `${trc('내 앱', 'one')} · ${since(b.started_at)}` : tr('{owner}님 앱', { owner: own(b.owner) }), ...rec, foot].filter(Boolean).join(' · ');
    const mSeat = b.closed ? tr('주인이 닫음') : b.paused ? tr('모집 멈춤') : left > 0 ? '' : tr('다 찼어요');
    const myFoot = (o && oweFoot(o)) || (!mine && b.joined && myLine(b.my)) || '';
    return `<a href="${o && !live ? swapHref(b.request_id, 'owe') : appHref(b.request_id)}" class="panel rise ac${o ? ' now' : ''}${mine ? ' ac-mine' : ''}" style="animation-delay:${(k * 0.06).toFixed(2)}s">`
      // 머리(2026-12-14 모집 중인 앱 점검 4번): 이름은 두 줄까지(1280에서 25개 중 14개가 '뚝딱 대장간: 도...'로 잘렸다), '참여 중' · '첫 테스터'는 이름 옆이 아니라
      // 아래 '…님 앱' 줄 오른쪽에. 머리 높이가 달라도 숫자 띠부터는 카드 아래에 붙어(.ac > .ost) 한 줄의 카드끼리 같은 높이다
      + `<div class="ac-h"><span class="tile">${tileOf(b.app, b.icon_path)}</span><div class="ac-hg">`
      + `<b translate="no" class="ac-name">${esc(b.app)}</b>`
      + `<div class="ac-sub"><span class="muted ac-m2" translate="no">${m2}</span><span class="muted ac-meta">${mine ? `${trc('내 앱', 'one')} · ${since(b.started_at)}` : tr('{owner}님 앱 · {since}', { owner: own(b.owner), since: since(b.started_at) })}</span>`
      + `${o ? `<span class="chip owe${oweLate ? ' amb' : ''}">${tr(oweLate ? '기한 넘김' : '갚을 차례')}</span>`
        : b.joined ? `<span class="chip joined">${tr('참여 중')}</span>` : b.testers === 0 ? `<span class="chip care">${tr('첫 테스터')}</span>` : ''}</div></div></div>`
      // 주인 기록 두 칸 위에 '{주인}님 기록'(2026-12-16 웹 전체 점검 A4: 앱 이름 밑 '설치해 준 앱 0'이 '이 앱을 설치한 사람 0'으로 읽혔다).
      // 내 앱 카드는 남에게 보이는 내 기록이라 뺀다(A3)
      + (mine || b.gave == null ? '' : `<span class="ost-who" translate="no">${tr('{owner}님 기록', { owner: own(b.owner) })}</span>`
        + ownerStats({ gave: b.gave, back_n: b.back_n, back_of: b.back_of, late: b.late_n, kept: b.kept, quit: b.quit }, b.owner))
      // 앱 소개 첫 줄(2026-12-05 스몰뎁 비교: 카드만 보고 무슨 앱인지 알게). 없는 앱도 한 줄 높이는 비워 둔다
      // 2026-12-14 점검 7번: 두 줄까지(.ac .card-intro), 첫 문단이 짧아도 두 줄을 채우게 문단을 이어 붙인다
      + `<p class="card-intro" translate="no">${esc(String(b.intro || '').trim().replace(/\s*\n+\s*/g, ' '))}</p>`
      + `<div class="ac-seat">${seatBar(b.seats, b.testers)}</div>`
      + `<span class="ac-ms"><span class="mono"><span class="cnt" data-n="${b.testers}">${b.testers}</span><span class="dim">/${b.seats}</span></span>`
      + (mSeat ? `<span class="ac-mst">${mSeat}</span>` : `<i class="ac-mbar"><i style="width:${Math.min(100, Math.round(b.testers / Math.max(1, b.seats) * 100))}%"></i></i>`) + '</span>'
      + '<div class="ac-cnt" style="margin-top:10px;display:flex;justify-content:space-between;align-items:baseline">'
      + `<span class="mono" style="font-size:14px"><span style="color:${color}" class="cnt" data-n="${b.testers}">${b.testers}</span><span class="dim">/${b.seats}</span></span>`
      // 참여한 앱은 모집이 멈춰도 목록에 남는다(2026-12-12 '셋 다 고쳐', public_browse): 자리 대신 '모집 멈춤'
      + `<b style="font-size:14px;color:${b.paused || b.closed ? 'var(--muted)' : color}">${b.closed ? tr('주인이 닫음') : b.paused ? (holdWhy(b) ? tr('모집 멈춤 · {why}', { why: holdWhy(b) }) : tr('모집 멈춤 · 규칙')) : left > 0 ? tr('{n}자리 남음', { n: left }) : tr('다 찼어요')}</b></div>`
      + `<div class="ac-foot${myFoot ? ' ac-fmy' : ''}">${myFoot || `<span class="pick">${tr(mine ? '출시 진행 보기 →' : '자세히 보기 →')}</span>`}${foot ? `<span class="ac-fr">${foot}</span>` : ''}</div></a>`;
  }
  // ---------- 움직임(2026-12-15 사용자 '웹 디자인을 좀 더 꾸며 보면 · 애니메이션 · 디테일' → '모집 중인 앱에 먼저') ----------
  // 바탕은 그대로 두고 숫자와 칸만: 처음 보일 때 한 번 칸이 왼쪽부터 차고 숫자가 0부터 올라간다. 다시 그릴 때(정렬 · 보기 바꾸기)는 안 한다.
  // 움직임 줄이기를 켠 사람은 모두 건너뛴다. 숫자는 화면 읽기 프로그램이 처음부터 진짜 값을 읽게 aria-label로 둔다
  const FX_OFF = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cntNum = (n, cls = 'mono') => (Number.isInteger(Number(n)) && Number(n) > 0 && String(n).trim() !== ''
    ? `<span class="${cls} cnt" data-n="${Number(n)}">${n}</span>` : `<span class="${cls}">${n}</span>`);
  function countUp(el, ms = 600, delay = 0) {
    const n = Number(el.dataset.n);
    if (FX_OFF || !(n > 0)) return;
    const pad = Number(el.dataset.pad) || 0;
    const fmt = (v) => (el.dataset.sep ? Number(v).toLocaleString('en-US') : String(v).padStart(pad, '0'));
    el.setAttribute('aria-label', fmt(n));
    el.textContent = fmt(0);
    const t0 = performance.now() + delay;
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      el.textContent = fmt(Math.round(n * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(step);
      else el.removeAttribute('aria-label');
    };
    requestAnimationFrame(step);
  }
  // items가 화면에 들어올 때 한 번 .fx-go(칸 차기)와 숫자 올리기. 카드가 아직 떠오르는 중이면(.rise 늦춤) 그만큼 기다린다
  function fxReveal(items) {
    if (FX_OFF || !('IntersectionObserver' in window) || !items.length) return;
    const t0 = performance.now();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      const wait = Math.max(0, (parseFloat(el.style.animationDelay) || 0) * 1000 - (performance.now() - t0));
      el.style.setProperty('--d', `${Math.round(wait)}ms`);
      el.classList.add('fx-go');
      el.querySelectorAll('.cnt').forEach((c) => countUp(c, 650, wait + 150));
      setTimeout(() => el.classList.remove('fx', 'fx-go'), wait + 1600); // 처음 한 번만: 다시 그릴 때(참여하기 · 체크 뒤)는 그대로
    }), { threshold: 0.2 });
    items.forEach((el) => {
      el.classList.add('fx');
      io.observe(el);
    });
  }
  // ---------- 모집 중인 앱 세 묶음(2026-12-13 사용자 '추천대로 진행', 캔버스 browsestate BS3) ----------
  // ② 출시 준비 중(2026-12-14 전 '12명 모였어요') · ④ 지금은 모집 안 해요: 참여는 끝난 앱을 한 줄 카드로(누르면 앱 상세, 내 앱은 출시 진행). 상태는 회색 글, 모집 멈춤도 주황 아님
  //    (약속 어김은 카드에 이미 보여서). 서버 public_progress가 출시에 가까운 순으로 준다.
  // ③ 출시했어요: 3개부터 최근 8개(누르면 플레이 스토어) + '모두 보기 →' launched. 3개 전에는 ② 맨 앞에 '출시 ✓' 줄로.
  function progRow(p) {
    const st = {
      done: [tr('심사 통과'), tr('정식 출시 전')],
      review: [tr('출시 심사 중'), p.applied_at ? tr('{d} 신청', { d: `<span class="mono">${mdDot(new Date(p.applied_at))}</span>` }) : ''],
      ready: [tr('14일 끝'), tr('출시 신청 전')],
      paused: [tr('모집 멈춤 · 규칙'), [holdWhy(p), tr('참여 {n}', { n: `<span class="mono">${p.testers}/${p.seats}</span>` })].filter(Boolean).join(' · ')],
      full: [tr('자리 다 참'), tr('참여 {n}', { n: `<span class="mono">${p.testers}/${p.seats}</span>` })],
      closed: [tr('모집 닫음 · 주인이 닫음'), tr('참여 {n}', { n: `<span class="mono">${p.testers}/${p.seats}</span>` })],
    }[p.closed && (p.phase === 'full' || p.phase === 'paused') ? 'closed' : p.phase];
    // 14일 테스트: 12명이 설치를 마친 날이 1일째(서버 day는 지난 날 수 0~13, 2026-12-13 사용자 '0/14는 무슨 뜻이냐'), 아래 신청 가능일
    const day = p.phase === 'counting' ? Math.max(1, Math.min(14, (p.day || 0) + 1)) : 0;
    const right = p.phase === 'counting'
      ? `<b>${tr('14일 테스트 · {n}일째', { n: `<span class="mono">${day}</span>` })}</b><span class="bw-d14" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i${i < day ? ` class="f" style="--i:${i}"` : ''}></i>`).join('')}</span>`
        + (p.ready_on ? `<span>${tr('{d} 신청 가능', { d: `<span class="mono">${mdDot(new Date(p.ready_on))}</span>` })}</span>` : '')
      : `<b>${st ? st[0] : ''}</b>${st && st[1] ? `<span>${st[1]}</span>` : ''}`;
    const mine = p.mine || isMine(p.request_id);
    const who = mine ? trc('내 앱', 'one') : tr('{owner}님 앱', { owner: own(p.owner) });
    return `<a href="${appHref(p.request_id)}" class="bw-row"><span class="tile" translate="no">${tileOf(p.app, p.icon_path)}</span>`
      + `<span class="g"><b translate="no">${esc(p.app)}</b><span>${who}${p.joined && !mine ? ` · ✓ ${tr('참여 중')}` : ''}</span></span>`
      + `<span class="r">${right}</span></a>`;
  }
  function launchTile(l) {
    return `<a href="${storeUrl(l.package_name)}" target="_blank" rel="noopener" class="bw-lt"><span class="ar" aria-hidden="true">↗</span><span class="tile" translate="no">${tileOf(l.app, l.icon_path)}</span>`
      + `<b translate="no">${esc(l.app)}</b><span class="s"><span>${tr('{d} 출시', { d: `<span class="mono">${mdDot(new Date(l.launched_at))}</span>` })}</span> · <span>${tr('테스터 {n}', { n: `<span class="mono">${l.testers}</span>` })}</span></span></a>`;
  }
  // 묶음 넷(2026-12-13 사용자 '네, 둘 다'): ① 지금 참여할 수 있어요 ② 출시 준비 중(더 받지 않고 출시로 가는 앱, 2026-12-14 전 '12명 모였어요') ③ 출시했어요(하나여도)
  // ④ 지금은 모집 안 해요(모집 멈춤 · 자리 다 참 · 모집 끝, 맨 아래). 전에는 ②가 '테스트 진행 중'으로 멈춘 앱과 출시한 앱까지 담았다
  const HOLD_PHASES = ['paused', 'full'];
  // 모집 멈춤 까닭(2026-12-15 사용자 'A안으로 바꿔'): 주인이 직접 하는 건 모집 닫기뿐이고 모집 멈춤은 늘 규칙이다.
  // 서버 public_holds의 hold(late 갚기 2일 넘김 · cap 안 갚은 사람 3명)와 unpaid. 못 읽었으면 까닭 없이 '모집 멈춤 · 규칙'만
  // cant(2026-12-16): 설치가 안 된다는 보고가 쌓여 그 앱 모집만 멈춤(public_holds reports)
  const holdWhy = (x) => (x && x.hold === 'cant' ? tr('설치 안 됨 보고 {n}건', { n: x.reports || 3 }) : x && x.hold === 'late' ? tr('갚기 2일 넘김') : x && x.hold === 'cap' ? tr('안 갚은 사람 {n}명', { n: x.unpaid || 3 }) : '');
  const withHolds = (list, holds) => {
    const m = new Map((holds || []).map((h) => [String(h.request_id), h]));
    return (list || []).map((x) => (m.has(String(x.request_id)) ? { ...x, hold: m.get(String(x.request_id)).hold, unpaid: m.get(String(x.request_id)).unpaid, reports: m.get(String(x.request_id)).reports } : x));
  };
  // 묶음을 채우기만 하고 보일지는 돌려준 값으로 보기 고르기(initBrowse의 view)가 정한다(2026-12-14: '참여할 앱' 보기에서는 ②③④를 숨김)
  // ②③④ 줄만 그린다. keep은 찾기(2026-12-15): 맞는 줄만 남기고 묶음마다 보일지를 돌려준다
  function groupRows(prog, launched, keep = () => true) {
    const L = (launched || []).filter(keep);
    const P = (prog || []).filter((p) => !HOLD_PHASES.includes(p.phase) && keep(p));
    const H = (prog || []).filter((p) => HOLD_PHASES.includes(p.phase) && keep(p));
    $('#n-prog').textContent = P.length;
    $('#prog-rows').innerHTML = P.map(progRow).join('');
    $('#n-launch').textContent = L.length;
    if ($('#launch-all')) $('#launch-all').hidden = L.length < 2; // 하나뿐이면 '모두 보기'가 같은 앱 하나로 간다(2026-12-16 점검)
    $('#launch-tiles').innerHTML = L.slice(0, 8).map(launchTile).join('');
    $('#n-hold').textContent = H.length;
    $('#hold-rows').innerHTML = H.map(progRow).join('');
    return { '#prog-list': P.length > 0, '#launch-list': L.length > 0, '#hold-list': H.length > 0, n: P.length + L.length + H.length, c: { prog: P.length, launch: L.length, hold: H.length } };
  }
  function drawGroups(nOpen, prog, launched) {
    const L = launched || [];
    const P = (prog || []).filter((p) => !HOLD_PHASES.includes(p.phase));
    // ①의 머리 숫자(#n-open)는 draw()가 ①에 보이는 카드 수로 적는다. 여기 nOpen은 위 '모집 중'(전체 수)
    // 숫자를 누르면 그 묶음으로(2026-12-14 점검 2번). 0이거나 못 읽었으면 글만
    $('#bw-stat').innerHTML = [[nOpen, '모집 중', '#open-h'], [prog ? P.length : '—', '출시 준비 중', '#prog-list'], [L.length, '출시했어요', '#launch-list']]
      .map(([n, k, to]) => {
        const in_ = `<b class="n${n > 0 ? ' cnt' : ''}" data-n="${n}">${n}</b><span class="k">${tr(k)}</span>`;
        return n > 0 ? `<a href="${to}">${in_}</a>` : `<div>${in_}</div>`;
      }).join('');
    const g = groupRows(prog, launched);
    $('#bw-stat').querySelectorAll('.cnt').forEach((c) => countUp(c, 700));
    fxReveal(document.querySelectorAll('#prog-rows .bw-row'));
    return g;
  }
  // 업데이트 테스트 카드(모집 중인 앱 아래 묶음, 2026-12-09): 앱 · 버전 · 자리 · 3일
  function utCard(u, k) {
    const left = u.seats - u.joined;
    const chip = u.me_joined ? `<span class="chip first joined">${tr('참여 중')}</span>` : u.owe ? `<span class="chip care first">${tr('갚을 차례')}</span>` : '';
    // 폰 폭(760 아래) 한 줄(2026-12-21 사용자 '업데이트 테스트 카드도 줄로 바꿔', 모집 카드 한 줄과 같은 틀): 아이콘 · 이름 + 버전 / '{주인}님 앱 · 날짜' + 딱지,
    // 오른쪽 참여 n/자리와 얇은 막대(다 찼으면 글). 소개 · 칸 막대 · '자세히 보기'는 숨김. 넓은 화면은 카드 그대로
    return `<a href="${utHref(u.test_id)}" class="panel rise utk" style="display:block;animation-delay:${(k * 0.06).toFixed(2)}s">`
      + `<div class="utk-h" style="display:flex;align-items:center;gap:12px"><span class="tile" translate="no">${tileOf(u.app, u.icon_path)}</span><div class="utk-g" style="min-width:0">`
      + `<b translate="no" class="utk-name" style="display:block;font-size:17px;line-height:24px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.app)} <span class="mono ut-cv">${esc(verTag(u.version_name))}</span></b>`
      + `<div class="muted utk-sub" style="font-size:13px;line-height:18px"><span class="utk-meta">${tr('{owner}님 앱 · {since}', { owner: own(u.owner), since: since(u.started_at) })}</span>${chip ? `<span class="utk-mchip">${chip}</span>` : ''}</div></div>`
      + `${chip}</div>`
      + `<p class="card-intro" translate="no">${esc(u.note || String(u.intro || '').split('\n')[0])}</p>`
      + `<div class="sg" aria-hidden="true" style="margin-top:12px;grid-template-columns:repeat(${u.seats},minmax(0,1fr))">${Array.from({ length: u.seats }, (_, i) => `<i${i < u.joined ? ' class="f"' : ''}></i>`).join('')}</div>`
      + `<span class="ac-ms utk-ms"><span class="mono">${u.joined}<span class="dim">/${u.seats}</span></span>`
      + (left > 0 ? `<i class="ac-mbar"><i style="width:${Math.min(100, Math.round(u.joined / Math.max(1, u.seats) * 100))}%"></i></i>` : `<span class="ac-mst">${tr('다 찼어요')}</span>`) + '</span>'
      + '<div class="utk-cnt" style="margin-top:10px;display:flex;justify-content:space-between;align-items:baseline">'
      + `<span class="mono" style="font-size:14px">${u.joined}<span class="dim">/${u.seats}</span></span>`
      + `<b style="font-size:14px">${left > 0 ? tr('{n}자리 남음', { n: left }) : tr('다 찼어요')} · ${tr('3일')}</b></div>`
      + `<span class="pick">${tr('자세히 보기 →')}</span></a>`;
  }
  // ---------- 시작하기 ----------
  // 로그인 없이 내 화면 주소를 열어 소개로 온 사람: 시작 단추 바로 아래에 남아 있는 한 줄(잠깐 떴다 사라지는 알림이 아니라)
  function needLogin() {
    history.replaceState(null, '', location.pathname + location.hash);
    const go = document.querySelector('.hero [data-action="signin"]');
    if (!go || signedIn()) return;
    const want = sessionStorage.getItem(WANT_KEY);
    const p = document.createElement('p');
    p.className = 'need-login';
    p.setAttribute('role', 'status');
    p.innerHTML = `<span class="sq" aria-hidden="true"></span>${tr(want ? '로그인하면 열려던 화면으로 바로 가요' : '로그인하면 볼 수 있는 화면이에요')}`;
    go.parentElement.after(p);
  }
  // 첫 화면 오른쪽 '지금 안드메이트' 전광판(2026-12-18 사용자 '첫 화면만 다른 시안' → 'A로 넣어'). 전에는 '먼저 받고, 받은 만큼 갚아요' 흐름과
  // 출시한 앱 3개부터 '안드메이트로 출시한 앱 n개 →'였다. 실제 앱이 어느 단계에 있는지 여섯 줄: 모집 중(최근 시작 순) → 14일 테스트(많이 센 순) →
  // 출시 신청 전 · 심사 중 · 심사 통과(출시에 가까운 순) → 출시(최근). 단계마다 모자라면 모집 중으로 채운다. 해외 화면에서는 해외에서 못 받는 앱을 뺀다.
  // 바닥은 모집 중 · 출시 준비 중 · 출시했어요 수(0이면 안 보임)와 '모집 중인 앱 →'. 줄을 누르면 앱 상세(내 앱은 출시 진행), 출시한 앱은 플레이 스토어
  function drawNow(open, prog, launched, nOpen, graph, rows) {
    const box = $('#nw-rows');
    if (!box) return;
    const now = new Date();
    $('#nw-t').textContent = `${mdDot(now)} ${two(now.getHours())}:${two(now.getMinutes())}`;
    const cells = (n, f, cur) => {
      let h = '';
      for (let i = 0; i < n; i++) h += `<i${i < f ? ` class="f${cur && i === f - 1 ? ' n' : ''}" style="--i:${i}"` : ''}></i>`;
      return `<span class="nw-c" style="--n:${n}" aria-hidden="true">${h}</span>`;
    };
    const who = (x) => (x.mine || isMine(x.request_id) ? trc('내 앱', 'one') : tr('{owner}님 앱', { owner: own(x.owner) }));
    const row = (href, x, sub, st, ext) => `<a href="${href}" class="nw-r"${ext ? ' target="_blank" rel="noopener"' : ''}>`
      + `<span class="tile" translate="no">${tileOf(x.app, x.icon_path)}</span><span class="nw-n"><b translate="no">${esc(x.app)}</b><span>${sub}</span></span>`
      + `<span class="nw-s">${st}</span></a>`;
    // 단계 글 + 칸 막대(줄 오른쪽). 연결 그림의 비추는 앱 한 줄도 같은 것을 쓴다
    const recSt = (b) => {
      const seats = Math.max(1, Number(b.seats) || 12);
      const n = Math.min(seats, 20);
      const f = Math.round(Math.min(b.testers, seats) / seats * n);
      return `<span class="nw-st rec">${tr('모집 중')} <span class="mono">${b.testers}/${seats}</span></span>${cells(n, f)}`;
    };
    const progSt = (p) => {
      if (p.phase === 'counting') {
        const day = Math.max(1, Math.min(14, (p.day || 0) + 1));
        return `<span class="nw-st">${tr('14일 테스트 · {n}일째', { n: `<span class="mono">${day}</span>` })}</span>${cells(14, day, true)}`;
      }
      const st = { ready: tr('출시 신청 전'), review: tr('출시 심사 중'), done: tr('심사 통과') }[p.phase];
      return `<span class="nw-st">${st}</span>${cells(14, 14)}`;
    };
    const launchSt = (l) => `<span class="nw-st">${tr('출시 ✓')}</span><span class="nw-d">${tr('{d} 출시', { d: `<span class="mono">${mdDot(new Date(l.launched_at))}</span>` })}</span>`;
    const recRow = (b) => row(appHref(b.request_id), b, who(b), recSt(b));
    const progRowNow = (p) => row(appHref(p.request_id), p, who(p), progSt(p));
    const launchRow = (l) => row(storeUrl(l.package_name), l, tr('테스터 {n}', { n: `<span class="mono">${l.testers}</span>` }), launchSt(l), true);
    $('#nw').removeAttribute('aria-busy');
    if (gxWide() && graph && Array.isArray(graph.n) && Array.isArray(graph.e) && graph.e.length && graph.n.some((x) => x[0])) {
      // 연결 그림: 비추는 앱의 지금 단계는 전광판과 같은 목록(public_browse · public_progress · public_launched)에서 찾는다
      const byR = new Map((rows || []).map((b) => [String(b.request_id), b]));
      const pgR = new Map(prog.map((p) => [String(p.request_id), p]));
      const lnP = new Map(launched.map((l) => [String(l.package_name || '').toLowerCase(), l]));
      const stageOf = (x) => {
        const l = x[3] && lnP.get(String(x[3]).toLowerCase());
        if (l) return launchSt(l);
        const p = x[2] && pgR.get(String(x[2]));
        if (p && ['counting', 'ready', 'review', 'done'].includes(p.phase)) return progSt(p);
        const b = x[2] && byR.get(String(x[2]));
        if (b && !b.paused && !b.closed && (b.keep_open || b.testers < b.seats)) return recSt(b);
        if (!b && !p) return '';
        const word = (b && b.closed) || (p && p.closed) ? '모집 끝' : (b && b.paused) || (p && p.phase === 'paused') ? '모집 멈춤' : '자리 다 참';
        return `<span class="nw-st">${tr(word)}</span>`;
      };
      $('#nw').classList.add('gx');
      const hero = $('#nw').closest('.hero');
      if (hero) hero.classList.add('gx-on');
      drawGraph(box, graph, stageOf);
    } else {
      const hero = $('#nw').closest('.hero');
      if (hero) hero.classList.remove('gx-on');
      const counting = prog.filter((p) => p.phase === 'counting').sort((a, b) => (b.day || 0) - (a.day || 0));
      const later = prog.filter((p) => ['ready', 'review', 'done'].includes(p.phase));
      const rec = open.slice().sort((a, b) => new Date(b.started_at || 0) - new Date(a.started_at || 0));
      const pickC = counting.slice(0, 1);
      const pickL = later.slice(0, 1);
      const pickD = launched.slice(0, 1);
      const pickR = rec.slice(0, 6 - pickC.length - pickL.length - pickD.length);
      const html = [...pickR.map(recRow), ...pickC.map(progRowNow), ...pickL.map(progRowNow), ...pickD.map(launchRow)];
      box.innerHTML = html.length ? html.join('') : `<div class="nw-r nw-none">${tr('지금 테스터를 모으는 앱이 없어요')}</div>`;
      box.querySelectorAll('.nw-r').forEach((r, i) => r.style.setProperty('--r', i));
    }
    const nPrep = prog.filter((p) => !['paused', 'full'].includes(p.phase)).length;
    const nums = [[nOpen, '모집 중', 'browse'], [nPrep, '출시 준비 중', 'browse?view=prog'], [launched.length, '출시했어요', 'launched']]
      .filter(([n]) => n > 0)
      .map(([n, k, to]) => `<a href="${to}" class="nw-k">${cntNum(n)}<span>${tr(k)}</span></a>`).join('');
    $('#nw-f').innerHTML = nums + `<a href="browse" class="nw-go">${tr('모집 중인 앱 →')}</a>`;
    $('#nw-f').querySelectorAll('.cnt').forEach((c) => countUp(c, 800, 500));
  }
  // 첫 화면 연결 그림(2026-12-21 사용자 '품앗이를 실제 데이터로 노드와 노드가 얽힌 그림으로' → 캔버스 A → '위 영역과 겹친다 · 하나만' →
  // '합친 안 그려 줘' → '웹에만 적용하고 앱에는 하지마'): 전광판 여섯 줄 자리에 회원끼리 서로 앱을 설치한 선. 서버 public_swap_graph는
  // 막는 날(_graph_from, 12월 21일. 처음엔 처리방침 7일 전 알림에 맞춰 28일이었다) 전엔 null이라 전광판 그대로다. 점 하나가 회원 한 명(앱이 있으면 받은 설치가 가장 많은
  // 앱 아이콘, 없으면 이름 없는 점). 위에 서로 설치한 사이 · 이번 주 설치, 아래 범례 · ‹ ›, 비추는 앱 한 줄(전광판 줄과 같은 단계 글과 칸 막대,
  // 누르면 앱 상세). 서로 설치가 많은 앱 16개를 3.6초씩 한 바퀴만 비추고 멈춘다(긴 첫 화면 연출 X, 움직임 줄이기면 첫 앱만 비춤).
  // 아이콘은 마우스 · 손가락으로만, 키보드는 아래 줄 링크로. 클래스 앞이름 gx-. 예시 모드는 GRAPH_START 뒤나 ?graph=1(data.js swapGraph)
  // 가볍게(2026-12-21 사용자 '최적화해서 쾌적하게'): 그림이 화면 가까이 올 때 채우고(whenNear), 칸은 contain: size라 안이 바뀌어도 페이지를
  // 다시 배치하지 않는다. 움직이는 동안만 그리고(다 멈추면 장면도 멈춤), 화면 밖이면 비추기를 넘기지 않는다
  // 차분하게(같은 날 '더 난잡해 보인다' → '네, 고쳐 봐'): 선 567개가 같은 밝기라 회색 실타래였다. 선은 서로 설치만(한쪽만은 자리 셈에만 씀)
  // 아주 흐리게 깔고, 비추는 앱의 선만 흰색. 아이콘 없는 앱은 글자 없이 회색 네모(첫 글자가 흩어진 글자처럼 보였다), 이름은 아래 줄에
  // 짝 비추기(같은 날 '이 시안이 품앗이 컨셉이랑 어울려?' → 캔버스 pair → '네, 만들어'): 앱 하나와 선 수십 개는 흔한 연결망 그림이고
  // 크기 차이 · 많이 이어진 앱 비추기는 순위처럼 읽혔다. 그래서 크기는 하나, 비추는 것은 서로 설치한 짝 하나(먼저 설치 → 갚음),
  // 간격은 넓이 고르게 펴서 덜 붙게, 아이콘 없는 앱은 다시 첫 글자 칸(크기가 하나라 글자 크기도 하나), 바탕 선은 더 흐리게
  // 애플워치 느낌(2026-12-22 사용자 '애플워치의 UI가 떠올라지는데 스크롤하면 작아지고 커지고, 약간 네이티브한 느낌을 더'): 버튼 64개와 SVG 선이던 것을
  // 캔버스 한 장으로 바꾸고, 자리는 벌집(가운데가 크고 가장자리로 갈수록 작아지는 볼록 렌즈)으로. 렌즈는 화면에 붙어 있고 벌집이 그 밑을 지나가서
  // 끌면 가운데로 온 앱이 커지고 밀려난 앱이 작아진다. 끌기는 손을 놓으면 미끄러지다 가까운 앱에 딱 맞고, 가장자리는 고무줄, 굴리기 · 두 손가락은 확대.
  // 페이지 스크롤은 안 가둔다: 아래로 굴리면 페이지가 내려가며 벌집이 작아지고, 맨 위에서 위로 굴릴 때(더 올라갈 데가 없을 때)만 커진다
  // 벌집 자리: 가운데 칸부터 아이콘 있는 앱 → 글자 칸 앱 → 앱 없는 회원 점. 같은 묶음 안에서 서로 설치한 앱끼리 가까워지게 자리를 맞바꾼다.
  // 같은 데이터면 늘 같은 모양이고, 칸 간격이 1인 자리라 화면 폭이 바뀌어도 가로세로 비가 같으면 그대로 쓴다
  const gxNorm = (x, y) => Math.sqrt(Math.sqrt(x * x * x * x + y * y * y * y)); // 둥근 네모 거리(화면 가장자리가 1)
  function graphHex(g, a) {
    const n = g.n.length, adj = g.n.map(() => []);
    g.e.forEach(([p, q, m]) => { if (m) { adj[p].push(q); adj[q].push(p); } });
    const kind = g.n.map((x) => (!x[0] ? 2 : iconUrl(x[1]) ? 0 : 1));
    const R = Math.ceil(Math.sqrt(n * Math.max(a, 1 / a))) + 2;
    const all = [];
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const x = i + (j & 1 ? 0.5 : 0), y = j * 0.866;
      all.push([x, y, Math.round(gxNorm(x / a, y) * 1e5), ((i * 7 + j * 13) % 11 + 11) % 11]);
    }
    const cell = all.sort((p, q) => p[2] - q[2] || p[3] - q[3]).slice(0, n);
    const at = new Array(n); // 앱 → 칸
    g.n.map((x, i) => i).sort((p, q) => kind[p] - kind[q] || adj[q].length - adj[p].length || p - q).forEach((i, c) => { at[i] = c; });
    const far = cell.map((p) => Float64Array.from(cell, (q) => Math.hypot(p[0] - q[0], p[1] - q[1])));
    for (let it = 0; it < 12; it++) {
      let moved = false;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (kind[p] !== kind[q]) continue;
        const fp = far[at[p]], fq = far[at[q]];
        let d = 0;
        for (const k of adj[p]) if (k !== q) d += fq[at[k]] - fp[at[k]];
        for (const k of adj[q]) if (k !== p) d += fp[at[k]] - fq[at[k]];
        if (d < -1e-6) { const c = at[p]; at[p] = at[q]; at[q] = c; moved = true; }
      }
      if (!moved) break;
    }
    const X = at.map((c) => cell[c][0]), Y = at.map((c) => cell[c][1]);
    const top = (v) => Math.max(1, ...v.map(Math.abs));
    // 바로 옆 칸(많아야 여섯). 가장자리에서 눌릴 때 서로 겹치지 않게 크기를 맞춘다
    const side = X.map((x, i) => X.map((v, j) => j).filter((j) => j !== i && g.n[j][0] && Math.hypot(X[j] - x, Y[j] - Y[i]) < 1.1));
    return { a, adj, side, X, Y, ex: top(X), ey: top(Y), um: Math.max(0.5, cell[n - 1][2] / 1e5) };
  }
  // 폰 폭(760 아래) 웹은 연결 그림 없이 전광판 그대로(2026-12-21 사용자 '모바일 웹에도 해당 그림은 필요없어'). 그림 데이터도 안 읽는다
  const gxWide = () => !window.matchMedia || !matchMedia('(max-width: 760px)').matches;
  // 비출 짝: 서버 p(서로 설치가 된 때 최근 순, [먼저 설치한 점, 갚은 점, 날, 걸린 시간])에서 둘 다 앱이 있는 짝, 한 앱은 한 번만, 16개.
  // 아이콘 있는 앱이 낀 짝부터 고르고 모자라면 나머지로 채운다(둘 다 글자 칸이면 무슨 앱인지 알기 어려워서). 순서는 최근 순 그대로
  const gxPairs = (g) => {
    const p = Array.isArray(g.p) ? g.p : [];
    const ok = (q) => q[0] !== q[1] && g.n[q[0]] && g.n[q[1]] && g.n[q[0]][0] && g.n[q[1]][0];
    const used = new Set(), take = new Set();
    [true, false].forEach((strict) => p.forEach((q, j) => {
      if (take.size >= 16 || take.has(j) || !ok(q) || used.has(q[0]) || used.has(q[1])) return;
      if (strict && !iconUrl(g.n[q[0]][1]) && !iconUrl(g.n[q[1]][1])) return;
      used.add(q[0]); used.add(q[1]); take.add(j);
    }));
    return p.filter((q, j) => take.has(j));
  };
  const gxDay = (day) => {
    const [y, m, d] = String(day || '').split('-').map(Number);
    return y && m && d ? mdDot(new Date(y, m - 1, d)) : '';
  };
  // 화면 가까이(위아래 400px) 오면 한 번 부른다. 폰 폭은 그림이 첫 화면 아래라 그때까지 자리 셈 · 아이콘 받기를 미룬다
  const whenNear = (el, fn) => {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '400px 0px' });
    io.observe(el);
  };
  // 짝이 없으면(옛 서버 · 아직 없음) 전처럼 아이콘을 눌러 보는 그림만
  const gxHint = (len) => `<div class="nw-r gx-hint">${len ? tr('끌면 움직이고, 굴리면 커지고 작아져요') : tr('아이콘을 누르면 그 앱과 이어진 앱이 보여요')}</div>`;
  function drawGraph(box, g, stageOf) {
    const P = gxPairs(g);
    // 틀부터 그린다: 그림 칸은 정사각형 자리만(contain: size라 안을 채워도 페이지를 다시 배치하지 않음)
    // 2026-12-21 사용자 '왼쪽 소개와 높이를 맞추고 테두리를 빼서 현황만': 범례 줄('— 서로 설치')을 뺌(세로 자리를 그림에).
    // 같은 날 '우측 상단 페이지 영역은 지워도 될 것 같다 · 고급스럽게': 쪽 넘김(02 / 16 ‹ ›)도 빼고 숫자 둘을 크게(천 단위 쉼표)
    const big = (n) => (Number(n) > 0 ? `<span class="mono cnt" data-n="${Number(n)}" data-sep="1">${Number(n).toLocaleString('en-US')}</span>` : `<span class="mono">${Number(n) || 0}</span>`);
    box.innerHTML = `<div class="gx-pf"><span>${big(g.mutual)}${tr('서로 설치한 사이')}</span><span>${big(g.week)}${tr('이번 주 설치')}</span></div>`
      + `<div class="gx-g" role="img" aria-label="${esc(tr('회원끼리 서로 앱을 설치한 연결'))}"></div>`
      + `<div class="gx-sel" aria-live="polite">${gxHint(P.length)}</div>`;
    box.querySelectorAll('.gx-pf .cnt').forEach((c) => countUp(c, 900, 300));
    const G = box.querySelector('.gx-g');
    whenNear(G, () => fillGraph(box, G, g, stageOf, P));
  }
  // 렌즈: 가운데는 M배, 가장자리로 갈수록 눌린다. u는 가운데서 잰 거리(가장자리 1), 자리는 u → Mu / (1 + (Mu)^P)^(1/P), 크기는 그 기울기
  const GX_M = 1.5, GX_P = 2.6, GX_Z = 1.9;
  function fillGraph(box, G, g, stageOf, P) {
    const n = g.n.length, len = P.length;
    const sel = box.querySelector('.gx-sel');
    const cv = document.createElement('canvas');
    const c = cv.getContext('2d');
    if (!c) return;
    G.appendChild(cv);
    const font = getComputedStyle(G).fontFamily;
    let W = 0, H = 0, hw = 1, hh = 1, dpr = 1, L = null, U = 1, D = 1, SP = 1;
    // 아이콘 그림: 크기 셋(1 · 1/2 · 1/4)을 한 번 만들어 두고, 매 장면은 그려 둔 것을 놓기만 한다
    const img = new Array(n).fill(null), spr = new Array(n).fill(null);
    const face = (i, S) => {
      const o = document.createElement('canvas');
      o.width = o.height = S;
      const x = o.getContext('2d'), r = S * 0.27;
      x.imageSmoothingQuality = 'high';
      x.beginPath();
      x.moveTo(r, 0); x.arcTo(S, 0, S, S, r); x.arcTo(S, S, 0, S, r); x.arcTo(0, S, 0, 0, r); x.arcTo(0, 0, S, 0, r);
      x.closePath(); x.save(); x.clip();
      x.fillStyle = '#1A1D22'; x.fillRect(0, 0, S, S);
      const m = img[i];
      if (m) {
        const k = S / Math.min(m.naturalWidth || S, m.naturalHeight || S), w = (m.naturalWidth || S) * k, h = (m.naturalHeight || S) * k;
        x.drawImage(m, (S - w) / 2, (S - h) / 2, w, h);
      } else {
        x.fillStyle = '#B4B9C0'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = `600 ${S * 0.4}px ${font}`;
        x.fillText((Array.from(g.n[i][0].trim())[0] || '').toUpperCase(), S / 2, S * 0.52);
      }
      x.restore();
      x.lineWidth = Math.max(1, S * 0.016); x.strokeStyle = m ? 'rgba(255,255,255,.1)' : '#343940'; x.stroke();
      return o;
    };
    const make = (i) => [1, 0.5, 0.25].map((k) => face(i, Math.max(8, Math.round(SP * k))));
    // 자리 · 크기. 칸 간격 1이 화면 U px이고, 벌집의 가장 먼 칸이 화면 가장자리에 온다
    const measure = () => {
      const w = G.clientWidth, h = G.clientHeight;
      if (!w || !h) return false;
      const d = Math.min(3, window.devicePixelRatio || 1);
      if (w === W && h === H && d === dpr) return true;
      W = w; H = h; dpr = d; hw = W / 2; hh = H / 2;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const a = W / H;
      if (!L || Math.abs(a / L.a - 1) > 0.05) L = graphHex(g, a);
      U = hh / L.um * 1.07; D = U * 0.86;
      const s = Math.ceil(D * GX_M * GX_Z * dpr);
      if (Math.abs(s / SP - 1) > 0.1) { SP = s; spr.fill(null); }
      return true;
    };
    if (!measure()) return;

    // 움직임: 카메라 x · y, 확대 z, 페이지 스크롤로 작아지는 정도 s. 모두 출렁이지 않는 용수철(속도를 이어받음)
    const cam = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } }, zoom = { x: FX_OFF ? 1 : 0.72, v: 0 }, shr = { x: 1, v: 0 };
    let tx = 0, ty = 0, tz = 1, ts = 1, wc = 5, wz = 5;
    const spring = (p, to, w, dt, eps) => {
      if (FX_OFF) { p.x = to; p.v = 0; return false; }
      const d = p.x - to, k = p.v + w * d, e = Math.exp(-w * dt);
      p.x = to + (d + k * dt) * e; p.v = (p.v - w * k * dt) * e;
      if (Math.abs(p.x - to) < eps && Math.abs(p.v) < eps * 20) { p.x = to; p.v = 0; return false; }
      return true;
    };
    // 카메라가 갈 수 있는 데까지(다 보일 때는 조금, 확대할수록 끝까지). 넘으면 끄는 동안은 고무줄, 놓으면 안으로
    const reach = (x, y, z) => { const k = Math.min(0.95, 0.5 + (z - 1) * 0.6); return Math.hypot(x / (L.ex * k), y / (L.ey * k)); };
    const inside = (x, y, z) => { const r = reach(x, y, z); return r > 1 ? [x / r, y / r] : [x, y]; };
    const aim = (x, y, z, w) => { [tx, ty] = inside(x, y, z); tz = z; wc = w; wz = w; kick(); };
    // 앱마다: 커짐(비추거나 올린 앱) · 밝기 · 꺾쇠
    const grow = new Float32Array(n), lum = new Float32Array(n).fill(1), brk = new Float32Array(n);
    const sx = new Float32Array(n), sy = new Float32Array(n), sd = new Float32Array(n), bx = new Float32Array(n), by = new Float32Array(n), bd = new Float32Array(n);
    let lit = null, big = [], marks = []; // lit: 밝게 둘 점(없으면 모두), big: 커질 앱, marks: 꺾쇠 달 앱
    let hot = [], hotAt = 0, was = [], wasA = 0, web = 0;
    let raf = 0, last = 0, seen = true;
    const born = performance.now(), came = g.n.map((x) => (x[0] && iconUrl(x[1]) ? Infinity : born)); // came: 아이콘이 온 때(그 전엔 안 그림)
    const ease = (t) => 1 - (1 - t) ** 3;

    const place = (z) => {
      const k = U * z;
      for (let i = 0; i < n; i++) {
        const px = (L.X[i] - cam.x.x) * k, py = (L.Y[i] - cam.y.x) * k;
        const t = (GX_M * gxNorm(px / hw, py / hh)) ** GX_P, f = GX_M * (1 + t) ** (-1 / GX_P);
        const d = D * z * f / (1 + t);
        bx[i] = hw + px * f; by[i] = hh + py * f; bd[i] = d;
      }
      for (let i = 0; i < n; i++) {
        const x = bx[i], y = by[i], e = grow[i];
        let fit = 1;
        for (const j of L.side[i]) {
          const room = (Math.max(Math.abs(bx[j] - x), Math.abs(by[j] - y)) - 1.5) / ((bd[i] + bd[j]) / 2);
          if (room < fit) fit = room;
        }
        const d = bd[i] * Math.max(0.3, fit);
        if (e > 0.002) {
          const to = Math.max(d, D * GX_M * Math.max(0.6, z) * 0.96), m = d + (to - d) * e, q = m / 2 + 8;
          sd[i] = m;
          sx[i] = x + (Math.min(W - q, Math.max(q, x)) - x) * e;
          sy[i] = y + (Math.min(H - q, Math.max(q, y)) - y) * e;
        } else { sx[i] = x; sy[i] = y; sd[i] = d; }
      }
    };
    // 두 점을 잇는 휜 선. t까지만 그린다(선이 뻗어 나가는 움직임)
    const curve = (a, b, t) => {
      const x0 = sx[a], y0 = sy[a], x2 = sx[b], y2 = sy[b], dx = x2 - x0, dy = y2 - y0;
      const x1 = (x0 + x2) / 2 - dy * 0.14, y1 = (y0 + y2) / 2 + dx * 0.14;
      c.moveTo(x0, y0);
      if (t >= 1) { c.quadraticCurveTo(x1, y1, x2, y2); return; }
      const ax = x0 + (x1 - x0) * t, ay = y0 + (y1 - y0) * t, ex = x1 + (x2 - x1) * t, ey = y1 + (y2 - y1) * t;
      c.quadraticCurveTo(ax, ay, ax + (ex - ax) * t, ay + (ey - ay) * t);
    };
    const mesh = g.e.filter((e) => e[2]);
    const paint = (now) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.imageSmoothingQuality = 'medium';
      let more = false;
      if (web > 0.01) { // 바탕 선: 서로 설치한 사이 모두, 아주 흐리게(비출 때는 안 그림)
        c.beginPath();
        mesh.forEach(([a, b]) => curve(a, b, 1));
        c.strokeStyle = `rgba(242,243,245,${(0.075 * web).toFixed(4)})`; c.lineWidth = 0.6; c.stroke();
      }
      if (wasA > 0.01) {
        c.beginPath();
        was.forEach((h) => curve(h.a, h.b, 1));
        c.strokeStyle = `rgba(242,243,245,${(0.5 * wasA).toFixed(3)})`; c.lineWidth = 1; c.stroke();
      }
      if (hot.length) {
        const pair = hot[0].w > 1;
        c.beginPath();
        hot.forEach((h) => {
          const t = FX_OFF ? 1 : Math.min(1, ((now - hotAt) / 1000 - h.d) / 0.55);
          if (t < 1) more = true;
          if (t > 0) curve(h.a, h.b, ease(t));
        });
        c.strokeStyle = pair ? 'rgba(242,243,245,.92)' : 'rgba(242,243,245,.5)'; c.lineWidth = hot[0].w; c.stroke();
      }
      const age = (now - born) / 1000;
      const node = (i) => {
        const u = Math.min(1, Math.hypot(bx[i] / hw - 1, by[i] / hh - 1));
        const t = FX_OFF ? 1 : Math.min(1, Math.max(0, Math.min(age - u * 0.32, (now - came[i]) / 1000) / 0.5));
        if (came[i] === Infinity) return;
        if (t < 1) more = true;
        if (t <= 0) return;
        const e = ease(t);
        if (!g.n[i][0]) {
          const q = Math.min(4, Math.max(1.5, sd[i] * 0.16));
          c.globalAlpha = e * lum[i]; c.fillStyle = '#4A4F57'; c.fillRect(sx[i] - q / 2, sy[i] - q / 2, q, q);
          return;
        }
        const d = sd[i] * (0.6 + 0.4 * e), show = e * Math.min(1, Math.max(0, (sd[i] - 3) / 9));
        if (show <= 0) return;
        const s = spr[i] || (spr[i] = make(i));
        const x = sx[i] - d / 2, y = sy[i] - d / 2, px = d * dpr / SP;
        c.globalAlpha = show * lum[i];
        c.drawImage(s[px > 0.55 ? 0 : px > 0.28 ? 1 : 2], x, y, d, d);
      };
      for (let i = 0; i < n; i++) if (grow[i] <= 0.002 && !(lit && lit.has(i))) node(i);
      for (let i = 0; i < n; i++) if (grow[i] <= 0.002 && lit && lit.has(i)) node(i);
      for (let i = 0; i < n; i++) if (grow[i] > 0.002) node(i);
      c.lineWidth = 2; c.strokeStyle = '#F2F3F5';
      for (let i = 0; i < n; i++) {
        if (brk[i] <= 0.01) continue;
        const h = (sd[i] / 2 + 6) * (1 + (1 - brk[i]) * 0.35), x = sx[i], y = sy[i], q = 9;
        c.globalAlpha = brk[i];
        c.beginPath();
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, r]) => { c.moveTo(x + p * h, y + r * (h - q)); c.lineTo(x + p * h, y + r * h); c.lineTo(x + p * (h - q), y + r * h); });
        c.stroke();
      }
      c.globalAlpha = 1;
      return more;
    };
    const soft = (arr, i, to, k) => {
      const d = to - arr[i];
      if (Math.abs(d) < 0.004 || FX_OFF) { arr[i] = to; return false; }
      arr[i] += d * k;
      return true;
    };
    const frame = (now) => {
      raf = 0;
      const dt = Math.min(0.034, Math.max(0.001, (now - last) / 1000));
      last = now;
      let busy = false;
      if (!drag) { busy = spring(cam.x, tx, wc, dt, 0.002) || busy; busy = spring(cam.y, ty, wc, dt, 0.002) || busy; }
      if (!pinch) busy = spring(zoom, tz, wz, dt, 0.0008) || busy;
      busy = spring(shr, ts, 20, dt, 0.0008) || busy;
      const kg = 1 - Math.exp(-dt * 11), kl = 1 - Math.exp(-dt * 8);
      for (let i = 0; i < n; i++) {
        busy = soft(grow, i, big.includes(i) ? 1 : 0, kg) || busy;
        busy = soft(lum, i, !lit || lit.has(i) ? 1 : 0.34, kl) || busy;
        busy = soft(brk, i, marks.includes(i) ? 1 : 0, kg) || busy;
      }
      const dim = (v, to) => { const d = to - v; if (Math.abs(d) < 0.01 || FX_OFF) return to; busy = true; return v + d * kl; };
      web = dim(web, lit ? 0 : 1); wasA = dim(wasA, 0);
      place(zoom.x * shr.x);
      if (drag && drag.moved) focus();
      if (paint(now)) busy = true;
      if (busy && seen) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && seen) { last = performance.now() - 8; raf = requestAnimationFrame(frame); } };

    // 아래 한 줄과 무엇을 비출지. key: a 앱(올리거나 누름) · p 짝 · f 끄는 동안 가운데 앱 · '' 안내
    let k = -1, hover = -1, pin = -1, foc = -1, shown = null, timer = 0, drag = null, pinch = null;
    const stopAuto = () => { clearTimeout(timer); clearInterval(timer); timer = 0; };
    // 누르면 가는 곳: 앱 상세, 요청 없이 패키지명만 있는 앱(출시한 앱)은 스토어
    const go = (x) => (x[2] ? `href="${appHref(x[2])}"` : x[3] ? `href="${storeUrl(x[3])}" target="_blank" rel="noopener"` : 'href="browse"');
    const took = (h) => (h < 1 ? tr('1시간 안에 갚음') : h < 24 ? tr('{n}시간 만에 갚음', { n: h }) : tr('{n}일 만에 갚음', { n: Math.round(h / 24) }));
    const side = (i, sub) => `<a class="gx-pa" ${go(g.n[i])}><span class="tile" translate="no">${tileOf(g.n[i][0], g.n[i][1])}</span>`
      + `<span class="gx-pt"><b translate="no">${esc(g.n[i][0])}</b><span>${sub}</span></span></a>`;
    const appRow = (s) => {
      const x = g.n[s];
      return `<a ${go(x)} class="nw-r"><span class="tile" translate="no">${tileOf(x[0], x[1])}</span>`
        + `<span class="nw-n"><b translate="no">${esc(x[0])}</b><span>${tr('서로 설치 {a} · 설치해 준 앱 {b}', { a: `<span class="mono">${L.adj[s].length}</span>`, b: `<span class="mono">${Number(x[4]) || 0}</span>` })}</span></span>`
        + `<span class="nw-s">${stageOf(x)}</span></a>`;
    };
    const render = () => {
      const app = hover >= 0 ? hover : pin;
      const key = foc >= 0 ? `f${foc}` : app >= 0 ? `a${app}` : k >= 0 ? `p${k}` : '';
      if (key === shown) return;
      shown = key;
      if (hot.length) { was = hot; wasA = 1; }
      hot = []; lit = null; big = []; marks = []; hotAt = performance.now();
      if (foc >= 0) {
        marks = [foc];
        sel.innerHTML = appRow(foc);
      } else if (app >= 0) {
        lit = new Set([app, ...L.adj[app]]);
        big = [app]; marks = [app];
        hot = L.adj[app].map((q) => ({ a: app, b: q, w: 1, r: Math.hypot(L.X[q] - L.X[app], L.Y[q] - L.Y[app]) })).sort((a, b) => a.r - b.r);
        hot.forEach((h, j) => { h.d = j * 0.018; });
        sel.innerHTML = appRow(app);
      } else if (k >= 0) {
        // 짝: 먼저 설치한 쪽 → 상대로 선, 0.7초 뒤 상대 → 먼저 설치한 쪽으로 선(곡선이 반대로 휘어 두 줄이 된다)
        const [a, b, day, h] = P[k];
        lit = new Set([a, b]); big = [a, b]; marks = [a, b];
        hot = [{ a, b, w: 1.6, d: 0.15 }, { a: b, b: a, w: 1.6, d: 0.85 }];
        sel.innerHTML = `<div class="gx-pr">${side(a, tr('먼저 설치 · {d}', { d: `<span class="mono">${gxDay(day)}</span>` }))}`
          + `<span class="gx-sw" aria-hidden="true">⇄</span>${side(b, took(Number(h) || 0))}</div>`;
      } else sel.innerHTML = gxHint(len);
      kick();
    };
    // 화면 위 한 점에 가장 가까운 앱(작은 앱도 고르기 쉽게 조금 넉넉히)
    const hit = (x, y) => {
      let best = -1, near = 0.78;
      for (let i = 0; i < n; i++) {
        if (!g.n[i][0]) continue;
        const r = Math.hypot(x - bx[i], y - by[i]) / (bd[i] + 8);
        if (r < near) { near = r; best = i; }
      }
      return best;
    };
    const nearest = (x, y) => {
      let best = -1, near = Infinity;
      for (let i = 0; i < n; i++) if (g.n[i][0]) { const r = Math.hypot(L.X[i] - x, L.Y[i] - y); if (r < near) { near = r; best = i; } }
      return best;
    };
    const focus = () => { const i = nearest(cam.x.x, cam.y.x); if (i !== foc) { foc = i; render(); } };
    const free = () => { stopAuto(); k = -1; }; // 손을 대면 짝 비추기는 멈춘다
    const pick = (i) => { free(); pin = i; hover = -1; render(); aim(L.X[i], L.Y[i], tz, 7); };
    const reset = () => { free(); pin = -1; hover = -1; render(); aim(0, 0, 1, 7); };
    const xy = (ev) => { const r = G.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    // 화면 위 한 점이 가운데서 몇 칸 떨어졌는지(렌즈를 거꾸로)
    const under = (x, y, z) => {
      const px = x - hw, py = y - hh, v = Math.min(0.94, gxNorm(px / hw, py / hh));
      const q = 1 / (GX_M * (1 - v ** GX_P) ** (1 / GX_P)) / (U * z);
      return [px * q, py * q];
    };
    const zoomAt = (x, y, z) => {
      const now = zoom.x * shr.x, [ax, ay] = under(x, y, now), [bx1, by1] = under(x, y, z);
      [tx, ty] = z <= 1.001 && pin < 0 ? [0, 0] : inside(cam.x.x + ax - bx1, cam.y.x + ay - by1, z);
      tz = z; wc = 16; wz = 16;
      if (k >= 0) { free(); render(); }
      kick();
    };

    // 끌기 · 누르기 · 두 손가락. 폰 · 태블릿에서 위아래로 미는 건 페이지 스크롤(CSS touch-action: pan-y)
    const fingers = new Map();
    G.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      const [x, y] = xy(ev);
      fingers.set(ev.pointerId, [x, y]);
      if (fingers.size === 2) {
        const [p, q] = [...fingers.values()];
        pinch = { d: Math.max(20, Math.hypot(p[0] - q[0], p[1] - q[1])), z: zoom.x };
        free(); pin = -1; hover = -1; foc = -1; render(); drag = null;
        return;
      }
      if (fingers.size > 2) return;
      drag = { x, y, id: ev.pointerId, moved: false, cx: cam.x.x, cy: cam.y.x, log: [] };
      tx = cam.x.x; ty = cam.y.x; cam.x.v = cam.y.v = 0; // 미끄러지는 중에 짚으면 그 자리에 선다
    });
    G.addEventListener('pointermove', (ev) => {
      const [x, y] = xy(ev);
      if (fingers.has(ev.pointerId)) fingers.set(ev.pointerId, [x, y]);
      if (pinch && fingers.size === 2) {
        const [p, q] = [...fingers.values()];
        const z = pinch.z * Math.hypot(p[0] - q[0], p[1] - q[1]) / pinch.d;
        zoom.x = z < 1 ? 1 - (1 - z) * 0.35 : z > GX_Z ? GX_Z + (z - GX_Z) * 0.25 : z;
        zoom.v = 0; tz = Math.min(GX_Z, Math.max(1, z));
        kick();
        return;
      }
      if (drag && ev.pointerType === 'mouse' && !(ev.buttons & 1)) { drag = null; fingers.clear(); G.classList.remove('grab'); } // 그림 밖에서 손을 뗀 뒤 돌아옴
      if (drag && drag.id === ev.pointerId) {
        if (!drag.moved) {
          if (Math.hypot(x - drag.x, y - drag.y) < 5) return;
          drag.moved = true; drag.x = x; drag.y = y;
          free(); pin = -1; hover = -1;
          G.classList.add('grab');
          try { G.setPointerCapture(ev.pointerId); } catch (err) { /* 이미 놓은 손가락 */ }
        }
        const s = 1 / (U * zoom.x * shr.x * GX_M);
        const wx = drag.cx - (x - drag.x) * s, wy = drag.cy - (y - drag.y) * s, r = reach(wx, wy, tz);
        const e = r > 1 ? (1 + 0.4 * (1 - 1 / (1 + (r - 1) * 1.4))) / r : 1;
        cam.x.x = tx = wx * e; cam.y.x = ty = wy * e;
        drag.log.push([ev.timeStamp, cam.x.x, cam.y.x]);
        while (drag.log.length > 2 && ev.timeStamp - drag.log[0][0] > 90) drag.log.shift();
        kick();
        return;
      }
      if (ev.pointerType !== 'mouse') return;
      const i = hit(x, y);
      G.style.cursor = i >= 0 ? 'pointer' : '';
      if (i !== hover) { hover = i; render(); }
    });
    const drop = (ev) => {
      fingers.delete(ev.pointerId);
      if (pinch) { if (fingers.size < 2) { pinch = null; [tx, ty] = inside(cam.x.x, cam.y.x, tz); wc = wz = 12; kick(); } return; }
      const d = drag;
      if (!d || d.id !== ev.pointerId) return;
      drag = null;
      G.classList.remove('grab');
      if (!d.moved) {
        if (ev.type !== 'pointerup') return;
        const i = hit(d.x, d.y);
        if (i >= 0) pick(i); else reset();
        return;
      }
      // 놓은 빠르기로 어디까지 미끄러질지 재고, 거기서 가장 가까운 앱에 딱 맞춘다(속도는 용수철이 이어받음)
      const a = d.log[0], b = d.log[d.log.length - 1], dt = a && b && ev.timeStamp - b[0] < 60 ? (b[0] - a[0]) / 1000 : 0;
      const cap = (v) => Math.min(30, Math.max(-30, v));
      cam.x.v = dt > 0.004 ? cap((b[1] - a[1]) / dt) : 0; cam.y.v = dt > 0.004 ? cap((b[2] - a[2]) / dt) : 0;
      const [ex, ey] = inside(cam.x.x + cam.x.v * 0.22, cam.y.x + cam.y.v * 0.22, tz);
      const i = nearest(ex, ey);
      foc = -1; pin = i; render();
      aim(i >= 0 ? L.X[i] : ex, i >= 0 ? L.Y[i] : ey, tz, 7.5);
    };
    G.addEventListener('pointerup', drop);
    G.addEventListener('pointercancel', drop);
    G.addEventListener('pointerleave', () => { if (hover >= 0 && !drag) { hover = -1; render(); } });

    // 굴리기: 한 번 굴리는 동안(0.16초 넘게 쉬면 새로) 페이지 것인지 그림 것인지 처음에 정하고 안 바꾼다. 페이지를 내리다 그림을 지나가도 안 걸린다
    let wAt = 0, wMode = '', wMin = 0;
    window.addEventListener('wheel', (ev) => {
      const now = performance.now();
      if (now - wAt > 160) { wMode = G.contains(ev.target) ? '' : 'page'; wMin = 0; }
      wAt = now;
    }, { passive: true, capture: true });
    G.addEventListener('wheel', (ev) => {
      const unit = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1, dx = ev.deltaX * unit, dy = ev.deltaY * unit;
      if (ev.ctrlKey) wMode = 'zoom';
      if (!wMode) {
        if (Math.abs(dx) > Math.abs(dy) * 1.2) wMode = reach(tx + Math.sign(dx) * 0.3, ty, tz) < 1 ? 'pan' : 'page';
        else wMode = dy > 0 ? (tz > 1.02 ? 'zoom' : 'page') : (window.scrollY <= 0 && tz < GX_Z - 0.01 ? 'zoom' : 'page');
      }
      if (wMode === 'page') return;
      const [x, y] = xy(ev);
      if (wMode === 'pan') {
        ev.preventDefault();
        const s = 1 / (U * zoom.x * GX_M);
        free(); pin = -1; hover = -1; render();
        [tx, ty] = inside(tx + dx * s, ty + dy * s, tz); wc = 18; kick();
        return;
      }
      if (tz <= 1 && dy > 0 && !ev.ctrlKey) { // 다 작아졌는데 계속 굴리면 잠깐 뒤 페이지로 넘긴다
        wMin = wMin || performance.now();
        if (performance.now() - wMin > 320) { wMode = 'page'; return; }
      }
      ev.preventDefault();
      if (tz >= GX_Z && dy < 0) zoom.v = Math.max(zoom.v, 0.9); // 끝까지 커졌으면 살짝 밀렸다 돌아온다
      zoomAt(x, y, Math.min(GX_Z, Math.max(1, tz * Math.exp(-dy * (ev.ctrlKey ? 0.011 : 0.0024)))));
    }, { passive: false });

    // 페이지를 내리면 벌집이 가운데로 모이며 작아지고, 올리면 다시 커진다(아래에서 올라와 보일 때도 커지며 들어온다)
    const onScroll = () => {
      if (FX_OFF) return;
      const r = G.getBoundingClientRect(), vh = window.innerHeight || 1, from = Math.min(r.top + window.scrollY, vh * 0.35);
      const out = Math.max((from - r.top) / (r.height * 1.15), (r.bottom - vh) / r.height * 0.9), t = Math.min(1, Math.max(0, out));
      const to = 1 - 0.42 * t * t * (3 - 2 * t);
      if (Math.abs(to - ts) > 0.0005) { ts = to; kick(); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); shr.x = ts;
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (measure()) { onScroll(); place(zoom.x * shr.x); paint(performance.now()); kick(); } }).observe(G);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen) kick(); }).observe(G);

    g.n.forEach((x, i) => {
      const u = x[0] && iconUrl(x[1]);
      if (!u) return;
      const m = new Image();
      m.decoding = 'async';
      m.onload = () => { img[i] = m; came[i] = performance.now(); kick(); };
      m.onerror = () => { came[i] = performance.now(); kick(); }; // 못 받으면 첫 글자 칸
      m.src = u;
    });
    // 글자 칸은 나눠 받는 글꼴이 온 뒤 다시 만든다(캔버스는 글꼴이 와도 스스로 다시 안 그린다)
    if (document.fonts && document.fonts.load) {
      const ch = g.n.map((x) => (x[0] ? Array.from(x[0].trim())[0] || '' : '')).join('');
      document.fonts.load(`600 24px ${font}`, ch).then(() => { spr.forEach((s, i) => { if (s && !img[i]) spr[i] = null; }); kick(); }).catch(() => {});
    }
    render();
    aim(0, 0, 1, 4.5);
    // 비추기: 2.2초 뒤 첫 짝, 3.6초마다 다음, 16개를 한 바퀴 돌면 멈춤. 벌집이 짝 쪽으로 미끄러진다. 마우스를 올린 동안 · 다른 탭 · 화면 밖이면 넘기지 않는다
    if (!len) return;
    const next = () => { const [a, b] = P[k]; render(); aim((L.X[a] + L.X[b]) / 2 * 0.8, (L.Y[a] + L.Y[b]) / 2 * 0.8, 1.06, 4); };
    if (FX_OFF) { k = 0; render(); return; }
    timer = setTimeout(() => {
      k = 0; if (hover < 0) next(); else render();
      timer = setInterval(() => {
        if (hover >= 0 || document.hidden || !seen) return;
        if (k + 1 >= len) { reset(); return; } // 한 바퀴 돌면 모두 켜진 벌집으로
        k += 1; next();
      }, 3600);
    }, 2200);
  }
  // 첫 화면 전광판 읽기(2026-12-18 사용자 '웹 로딩이 느리다'): 모집 중인 앱 · 오늘처럼 boot가 로그인 확인 바로 뒤에 불러
  // 내 정보(profiles · devices)를 기다리지 않고 먼저 시작한다(로그인했을 때 그만큼 늦게 떴다)
  let startEarly = null;
  const startLoads = () => Promise.all([
    api.browse().catch((err) => { console.warn('모집 중인 앱을 불러오지 못했어요', err); return []; }),
    api.pulse().catch((err) => { console.warn('지금 숫자를 불러오지 못했어요', err); return null; }),
    api.launched().catch((err) => { console.warn('출시한 앱을 불러오지 못했어요', err); return []; }),
    api.publicProgress().catch((err) => { console.warn('진행 중인 앱을 불러오지 못했어요', err); return []; }),
    api.openCount().catch((err) => { console.warn('모집 중 숫자를 불러오지 못했어요', err); return null; }),
    gxWide() ? api.swapGraph().catch((err) => { console.warn('연결 그림을 불러오지 못했어요', err); return null; }) : null,
  ]);
  async function initStart() {
    let recruiting = D.recruiting;
    // 2026-12-07 메인 분석 1번: 모집 중인 앱 주인이 한 명뿐이면(운영자 앱만) 'OOO님 앱' 목록이 '혼자 하는 빈 서비스'로 읽혀서,
    // 그동안은 지금 테스트 중인 사람 수와 폰 앱 줄을 보여 준다. 예시 화면은 ?demo=solo로 본다
    const solo = new URLSearchParams(location.search).get('demo') === 'solo';
    let pulse = live ? null : (solo ? { testing: 12, owners: 1 } : { testing: 12, owners: 3 });
    // 안드메이트로 출시한 앱(2026-12-12 사용자 '네, 만들어'): 첫 화면 전광판 맨 아래 줄과 바닥 숫자. 예시 ?demo=solo는 하나
    let launched = live ? [] : (solo ? (D.launched || []).slice(0, 1) : D.launched || []);
    // 전광판(drawNow): 모집 중 줄 · 출시 준비 중 묶음(public_progress) · 모집 중 전체 수(public_open_count)
    let browseRows = live ? [] : (D.browse || []);
    let prog = live ? [] : (D.publicProgress || []);
    let nOpen = null;
    // 연결 그림(2026-12-21): 서버는 막는 날(12월 21일)부터 내보낸다. 예시 모드는 그 뒤나 ?graph=1
    let graph = live ? null : ((Date.now() >= GRAPH_START || new URLSearchParams(location.search).get('graph') === '1') ? D.swapGraph || null : null);
    const mineLoad = loadMine();
    // 그림이 올 화면(넓은 화면 · 막는 날 뒤)이면 읽는 동안에도 그림 틀(테두리 없음 · 왼쪽 높이에 맞춤)로 둔다. 그림이 없으면 drawNow가 되돌림
    const heroEl = $('#nw') && $('#nw').closest('.hero');
    if (heroEl && gxWide() && (live ? Date.now() >= GRAPH_START : graph)) heroEl.classList.add('gx-on');
    if (live) {
      // 둘러보기와 같은 목록(모자란 순)에서 넷
      const [rows, p, ls, pg, no, gr] = await (startEarly || startLoads());
      startEarly = null;
      // 내가 참여해서 남은 앱(멈춤 · 다 참)은 메인 넷에서 뺀다(2026-12-12 public_browse가 참여한 앱을 남겨서)
      recruiting = (rows || []).filter((b) => !(b.joined && (b.paused || b.closed || (!b.keep_open && b.testers >= b.seats)))).slice(0, 4).map((b) => ({ request_id: b.request_id, name: b.app, owner: b.owner, testers: b.testers, seats: b.seats }));
      pulse = p;
      launched = ls || [];
      browseRows = rows || [];
      prog = pg || [];
      nOpen = typeof no === 'number' ? no : null;
      graph = gr || null;
    }
    {
      // 전광판 모집 중 줄: 지금 참여할 수 있는 앱(멈춤 · 닫음 · 다 참 빼고). 해외 화면이면 해외에서 못 받는 앱(한국만 · 나라 보고)을 뺀다
      const away = abroad() || browseRows.some((b) => b.me_abroad);
      const open = browseRows.filter((b) => !b.paused && !b.closed && (b.keep_open || b.testers < b.seats) && !(away && (b.regions === 'kr' || b.kr_only)));
      drawNow(open, prog || [], launched, nOpen != null ? nOpen : open.length, graph, browseRows);
    }
    const heroGo = document.querySelector('.hero [data-action="signin"]');
    if (heroGo && signedIn()) { heroGo.removeAttribute('data-action'); heroGo.firstChild.textContent = tr('오늘 할 일 보기'); } // 로그인했으면 시작 버튼 대신
    await mineLoad;
    if (pulse && pulse.owners < 2) {
      // 지금 테스트 중(5명 이상일 때만) + 폰 앱 줄(2026-12-19 스토어 공개 뒤로는 그룹 가입 없이 받는다)
      setTimeout(() => $('#recruiting').querySelectorAll('.cnt').forEach((c) => countUp(c, 900, 300)));
      $('#recruiting').innerHTML = (pulse.testing >= 5
        ? `<div class="rrow pulse-row">${cntNum(pulse.testing, 'mono pulse-n')}<span>${tr('지금 14일을 채우는 중인 사람')}</span></div>` : '')
        + `<div class="rrow pulse-app"><span><b>${tr('안드메이트 폰 앱')}</b><span class="muted">${tr('설치 확인·14일은 폰에서')}</span></span><span class="chip lime opened">${tr('열림')}</span></div>`;
      return;
    }
    $('#recruiting').innerHTML = recruiting.length ? recruiting.map((a, i) => {
      // 막대는 앱이 정한 인원 기준, 세로줄이 구글 기준 12명
      const left = a.seats - a.testers;
      const color = 'var(--text)'; // 모집 카드와 같이 늘 흰색(2026-12-18)
      return `<a href="${appHref(a.request_id)}" class="rrow"><span title="${esc(a.name)}"><b translate="no">${esc(a.name)}</b><span class="muted">${isMine(a.request_id) ? trc('내 앱', 'one') : tr('{owner}님 앱', { owner: own(a.owner) })}</span></span>`
        + `<span class="bar" aria-hidden="true"><i class="wipe" style="width:${(Math.min(a.testers, a.seats) / a.seats * 100).toFixed(1)}%;background:${color};animation-delay:${(0.6 + i * 0.1).toFixed(2)}s"></i>`
        + `<b class="tick" style="left:${(12 / a.seats * 100).toFixed(1)}%"></b></span>`
        // 줄마다 같은 '■ 열림'은 아무것도 가르지 않아서 뺐고(판 제목이 말함), 자리 글은 흰색(2026-12-16 웹 전체 점검 A11)
        + `<span class="mono num"><span class="cnt" data-n="${a.testers}" data-d="${600 + i * 100}">${a.testers}</span>/${a.seats}</span><span class="seats">${left > 0 ? tr('{n}자리 남음', { n: left }) : tr('다 찼어요')}</span></a>`;
    }).join('')
      : '<div class="rrow"><span class="muted" style="grid-column:1/-1">지금 테스터를 모으는 앱이 없어요</span></div>';
    $('#recruiting').querySelectorAll('.cnt').forEach((c) => countUp(c, 900, Number(c.dataset.d) || 300)); // 막대가 차는 동안 숫자도
  }

  // ---------- 내 앱 ----------
  // registered: 등록만 하고 아직 요청을 올리지 않은 앱. waiting: 갚을 품앗이 때문에 멈춘 요청.
  // done: 심사 통과(정식 출시 준비), launched: 정식 출시함(done + launched_at). 나머지는 요청 상태(기능 문서 '상태 이름 정리')
  // 다음 할 일 링크는 모두 그 앱의 출시 비서(진행판)로 간다(2026-12-04 'C로 만들어': 앱 하나 = 한 쪽)
  const STATUS = {
    registered: { label: '모집 전', color: 'var(--muted)', meter: 'var(--text)', next: '테스터 모으기 →', nextColor: 'var(--lime)', href: 'progress', w: 700 },
    waiting: { label: '시작 전', color: 'var(--muted)', meter: 'var(--text)', next: '갚을 차례 보기 →', nextColor: 'var(--lime)', href: 'progress', w: 700 },
    // unchecked: 요청은 올렸지만 내 테스트 페이지를 아직 확인하지 않아 멈춘 요청(2026-12-03)
    unchecked: { label: '시작 전', color: 'var(--muted)', meter: 'var(--text)', next: '테스트 페이지 확인 →', nextColor: 'var(--lime)', href: 'progress', w: 700 },
    // nophone: 폰 앱에 로그인해야 모집이 시작된다(2026-12-13)
    nophone: { label: '시작 전', color: 'var(--muted)', meter: 'var(--text)', next: '폰 앱 로그인 →', nextColor: 'var(--lime)', href: 'progress', w: 700 },
    ready: { label: '신청 가능', color: 'var(--lime)', meter: 'var(--lime)', next: '출시 신청 →', href: 'progress', w: 700 },
    recruiting: { label: '모집 중', color: 'var(--text)', meter: 'var(--text)', next: '테스터 더 모으기 →', href: 'progress', w: 600 },
    // counting: 12명이 다 차서 14일을 세는 중(요청 상태는 recruiting 그대로). 더 모을 일이 아니라 기다릴 일이다(2026-12-04 점검 2번)
    // closed: 앱 주인이 모집을 닫았고 아직 12명 전(2026-12-13 모집 닫기). 할 일이 아니라 기다리는 줄로
    // 12명 전에 닫으면 기다려도 차지 않는다(2026-12-16 C9): 다시 열기가 할 일
    closed: { label: '모집 끝', color: 'var(--muted)', meter: 'var(--text)', next: '다시 열기 →', nextColor: 'var(--lime)', href: 'progress', w: 700 },
    // info: 할 일이 아니라 상태라서 링크 없이 흐린 글(2026-12-16 C7: 폰에서는 단추처럼 보였다). 앱 이름이 출시 진행으로 간다
    counting: { label: '14일 세는 중', color: 'var(--text)', meter: 'var(--text)', next: '14일 기다리는 중', nextColor: '#8A9099', href: 'progress', w: 500, info: true },
    retest: { label: '추가 테스트', color: 'var(--text)', meter: 'var(--text)', next: '출시 진행 보기 →', href: 'progress', w: 600 },
    review: { label: '심사 중', color: '#8A9099', meter: '#5A6069', next: '결과 기다리는 중', href: 'progress', w: 500, info: true },
    done: { label: '출시 준비', color: '#8A9099', meter: '#5A6069', next: '출시 진행 보기 →', nextColor: 'var(--lime)', href: 'progress', w: 700 },
    launched: { label: '출시함', color: '#8A9099', meter: '#5A6069', next: '스토어에서 보기 ↗', nextColor: 'var(--text-2)', href: '', w: 600 },
  };
  const storeUrl = (pkg) => `https://play.google.com/store/apps/details?id=${encodeURIComponent(pkg)}`;
  // 예상 날짜(2026-12-02 캔버스 '출시 노선 후속' 가): 신청 가능일 + 심사 보통 7일 + 정식 출시 몇 시간~7일
  const REVIEW_DAYS = 7;
  const PROD_DAYS = 7;
  const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
  const range = (a, b) => (EN
    ? (a.getMonth() === b.getMonth() ? `${md(a)}–${b.getDate()}` : `${md(a)}–${md(b)}`)
    : (a.getMonth() === b.getMonth() ? `${mdDot(a)}~${two(b.getDate())}` : `${mdDot(a)}~${mdDot(b)}`));
  const soon = (d) => (d > new Date() ? tr('{d}쯤', { d: mdDot(d) }) : tr('곧'));
  // 14일 채운 테스터에게 이 앱이 언제 출시 신청하는지(2026-12-09 사용자 '네, 고쳐'): 구글은 신청하는 날 12명이 각자 14일을 채워 있어야 해서
  // 먼저 들어온 사람은 14일보다 오래 둔다. x = app_join_info 또는 app_home holding(stop · ready_on · applied_at)
  const holdWhen = (x) => {
    if (x.stop === 9) return tr('심사 중 · 결과 {d}', { d: soon(addDays(new Date(x.applied_at || Date.now()), REVIEW_DAYS)) });
    if (x.stop === 8) return tr('곧 출시 신청');
    if (x.ready_on && new Date(x.ready_on) > new Date()) return tr('{d} 신청 예정', { d: mdDot(new Date(x.ready_on)) });
    return tr('테스터 모으는 중');
  };
  // 이 앱의 14일(2026-12-17 사용자 '추천대로 진행', 캔버스 keep14 A): 구글은 12명이 된 날부터 세서 테스터에게는 내 14일 대신 이 앱 기준만 보인다.
  // 12명 된 날 = 신청 가능일 − 14일(모집 중인 앱 '출시 준비 중' n일째와 같은 셈, 첫날이 1일째). 신청 가능일이 지났으면 14
  const appDay = (readyOn) => (readyOn ? Math.min(14, Math.max(1, 15 - Math.ceil((new Date(readyOn).getTime() - Date.now()) / 86400000))) : 0);
  // 이 앱이 어디쯤인지 한 줄(테스터용): 심사 중 · 곧 출시 신청 · 14일 테스트 n일째 · 테스터 모으는 중 · 설치 n/12
  // x = app_join_info · app_home testing/holding · public_browse my(stop · ready_on · applied_at · installed). html이면 숫자를 고정폭으로
  // short: 모집 카드 아래 한 줄처럼 좁은 곳(2026-12-18 사용자 '글귀가 너무 길어서 잘린다'): '심사 중' · '설치 n/12'만
  const appStage = (x, html, short) => {
    const m = (v) => (html ? `<span class="mono">${v}</span>` : v);
    if (short && x.stop === 9) return tr('심사 중');
    if (x.stop === 9 || x.stop === 8) return holdWhen(x);
    if (x.ready_on && new Date(x.ready_on) > new Date()) return tr('14일 테스트 {n}일째', { n: m(appDay(x.ready_on)) });
    if (x.ready_on) return tr('곧 출시 신청');
    return x.installed != null ? tr(short ? '설치 {n}/12' : '테스터 모으는 중 · 설치 {n}/12', { n: m(x.installed) }) : tr('테스터 모으는 중');
  };
  // my_apps() 한 줄을 화면 줄 모양으로.
  // 테스터: 모집 중에는 참여한 사람(그만둔 사람 빼고), 신청 가능부터는 14일 채운 사람
  // okIds: 테스트 페이지를 확인한 앱 id(모르면 없음)
  // closedIds: 앱 주인이 모집을 닫은 앱 id(app_home mine의 closed, 2026-12-13). 12명 전이면 'closed'(12명이 넘으면 14일 세는 중 그대로)
  const closedOf = (H) => new Set(((H && H.mine) || []).filter((m) => m.closed).map((m) => m.app_id));
  // 설치가 안 된다는 보고가 쌓여 모집이 멈춘 내 앱(2026-12-16, app_home mine cant)
  // 예시 데이터는 앱 id가 없어서 요청 id(request_id)로도 맞춘다
  const cantOf = (H) => new Set(((H && H.mine) || []).filter((m) => m.cant).map((m) => m.app_id || m.request_id).filter(Boolean));
  // app_home mine(모집을 시작한 내 앱: 설치 수 installed · 챙길 사람 care)을 앱 id(예시는 요청 id)로 찾기
  const mineOf = (H) => {
    const M = new Map(((H && H.mine) || []).map((m) => [m.app_id || m.request_id, m]));
    return (a) => M.get(a.id) || M.get(a.request_id) || {};
  };
  // 오늘에서 내 앱 지금 상태 한 줄(2026-12-16 웹 전체 점검 C2): 전에는 단계 이름 '06 테스터 12명'이라 5명인 앱도 12명이 모인 것처럼 읽혔다.
  // 두 자리 단계 번호는 출시 진행(열 칸)에만 남긴다. m = mineOf(H)(a)
  function mineState(a, m) {
    const n = (v) => `<span class="mono">${v}</span>`;
    const inst = m && m.installed != null ? m.installed : a.joined || 0;
    switch (a.status) {
      case 'registered': return tr('모집 전');
      case 'waiting': return tr('시작 전 · 갚은 뒤');
      case 'unchecked': return tr('시작 전 · 테스트 페이지 확인');
      case 'nophone': return tr('시작 전 · 폰 앱 로그인');
      case 'closed': return tr('모집 닫음 · 설치 {n}/12', { n: n(Math.min(inst, 12)) });
      case 'ready': return tr('출시 신청 가능');
      case 'review': return tr('출시 심사 중');
      case 'done': return tr('심사 통과');
      case 'launched': return tr('출시함');
      default: {
        if (a.ready_on) { // 07: 12명이 설치한 날이 1일째(신청 가능일 - 14일)
          const day = Math.min(Math.max(Math.floor((Date.now() - (new Date(a.ready_on).getTime() - 14 * 86400000)) / 86400000) + 1, 1), 14);
          return tr(a.status === 'retest' ? '추가 테스트 · {n}/14일' : '14일 테스트 · {n}/14일', { n: n(day) });
        }
        return tr(a.status === 'retest' ? '추가 테스트 · 설치 {n}/12' : '모집 중 · 설치 {n}/12', { n: n(Math.min(inst, 12)) });
      }
    }
  }
  function toRow(a, okIds, closedIds) {
    const waiting = a.status === 'recruiting' && !a.started_at;
    const unchecked = waiting && okIds && !okIds.has(a.id);
    // nophone: 테스트 페이지는 확인했는데 폰 앱에 로그인한 적이 없어 시작 전(2026-12-13). 갚을 차례가 있어도 폰 앱이 있어야 갚으니 이것부터
    const nophone = waiting && !unchecked && !phoneOk();
    const closed = a.status === 'recruiting' && a.started_at && !a.ready_on && closedIds && closedIds.has(a.id);
    const status = unchecked ? 'unchecked' : nophone ? 'nophone' : waiting ? 'waiting' : closed ? 'closed' : a.status === 'done' && a.launched_at ? 'launched' : a.status;
    const filled = ['ready', 'review', 'done'].includes(a.status);
    return {
      id: a.id, request_id: a.request_id, name: a.name, pkg: a.package_name, status, started_at: a.started_at,
      testers: filled ? a.done : a.testers, joined: a.testers, ready_on: a.ready_on, applied_at: a.applied_at,
      decided_at: a.decided_at, launched_at: a.launched_at, created_at: a.created_at,
      seats: a.seats, page_ok: okIds ? okIds.has(a.id) : false,
    };
  }
  // 노선 칸의 정거장(05~10). 출시한 앱은 10에 체크.
  // 07은 설치 12명부터(2026-12-14 사용자 '설치 수로 세기'): 신청 가능일(ready_on)이 생기는 때와 같다(서버 _stop · public_progress counting)
  const rowStop = (a) => ({ registered: 5, waiting: 5, unchecked: 5, nophone: 5, ready: 8, retest: 7, review: 9, done: 10, launched: 10 }[a.status] || (a.ready_on ? 7 : 6));
  // 예상 칸: [이름, 값, 색]
  function estOf(a) {
    const now = new Date();
    const gray = '#8A9099';
    switch (a.status) {
      case 'registered': return [['신청', '모집 뒤', 'var(--muted)']];
      case 'waiting': return [['신청', '갚은 뒤', 'var(--muted)']];
      case 'unchecked': return [['신청', '확인 뒤', 'var(--muted)']];
      case 'nophone': return [['신청', '로그인 뒤', 'var(--muted)']];
      case 'closed': return [['신청', '다시 열면', 'var(--muted)']]; // 12명 전에 닫았다(2026-12-16 C9)
      case 'ready': return [['신청', '오늘', 'var(--lime)'], ['출시', range(addDays(now, REVIEW_DAYS), addDays(now, REVIEW_DAYS + PROD_DAYS)), 'var(--text-2)']];
      case 'review': {
        const p = new Date(a.applied_at || now);
        return [['신청', `${mdDot(p)} ✓`, gray], ['결과', soon(addDays(p, REVIEW_DAYS)), 'var(--text-2)']];
      }
      case 'done': {
        const d = new Date(a.decided_at || now);
        return [['통과', `${mdDot(d)} ✓`, gray], ['출시', soon(addDays(d, PROD_DAYS)), 'var(--lime)']];
      }
      case 'launched': {
        const l = new Date(a.launched_at);
        const days = Math.max(1, Math.round((l - new Date(a.created_at || l)) / 86400000));
        return [['출시', `${mdDot(l)} ✓`, gray], ['걸린', tr('{n}일', { n: days }), 'var(--text-2)']];
      }
      default: { // recruiting, retest
        if (!a.ready_on) return [['신청', a.joined >= 12 ? '설치 뒤' : '12명 모이면', 'var(--muted)']];
        const r = new Date(a.ready_on);
        const from = r > now ? r : now; // 지난 날이면 오늘부터 센다
        return [['신청', soon(r), 'var(--text)'], ['출시', range(addDays(from, REVIEW_DAYS), addDays(from, REVIEW_DAYS + PROD_DAYS)), 'var(--dim)']];
      }
    }
  }
  // ---------- 오늘(내 앱 맨 위, 2026-12-04 사용자 '오늘 첫 화면도 C로 만들어') ----------
  // 할 일을 설치 → 갚을 차례 → 내 앱 순서로 세우고 하나만 펼친다(처음엔 첫째). 펼친 할 일은 번호 1·2·3,
  // 오른쪽은 같은 번호가 달린 밖의 화면 그림. 나머지 할 일은 한 줄씩(누르면 그 할 일이 펼쳐진다),
  // 그 아래는 기다리기만 하면 되는 것과 끝나는 날. 서버는 폰 앱 홈과 같은 app_home()을 같이 쓴다.
  // H: { testing: 내가 테스트하는 앱(todo 설치 전 · keeping 세는 중), owe: 아직 참여 안 한 갚을 차례 }
  const MINE_TODO = ['unchecked', 'nophone', 'registered', 'ready', 'done', 'closed', 'recruiting'];
  // 기다리기 줄 하나(테스트하는 남의 앱): 내 n/14 · '14일 채움'이 끝처럼 읽혀서(2026-12-17 문의 '0/14로 뜬다' 뒤 → 사용자 '추천대로 진행', 캔버스 keep14 A)
  // 막대는 이 앱의 14일(12명 된 날부터, 12명 전이면 빈 칸), 숫자는 '이 앱 n일째' · '설치 n/12', 오른쪽은 신청 예정 · 심사 중. 끝은 '지워도 돼요' 알림이다.
  // x = app_home testing · holding(stop · ready_on · applied_at · installed). 순서는 끝에 가까운 앱 먼저(심사 중 → 신청 차례 → 신청 가능일 → 모으는 중)
  function appWait(x, kind) {
    const k = x.stop == null ? 6 : x.stop;
    const ready = x.ready_on ? new Date(x.ready_on).getTime() : null;
    const n = appDay(x.ready_on);
    const full = k >= 8 || (ready && ready <= Date.now());
    const counting = !full && k === 7 && !!ready;
    const m = (v) => `<span class="mono">${v}</span>`;
    const cntHtml = full ? tr('이 앱 14일 ✓') : counting ? tr('이 앱 {n}일째', { n: m(n) })
      : x.installed != null ? tr('설치 {n}/12', { n: m(x.installed) }) : tr('모으는 중');
    const when = k >= 8 ? holdWhen(x) : full ? tr('곧 출시 신청') : counting ? tr('{d} 신청 예정', { d: mdDot(new Date(ready)) }) : tr('테스터 모으는 중');
    return {
      name: x.app, who: tr('{owner}님 앱', { owner: own(x.owner) }), kind, tag: tr(kind === 'repay' ? '갚는 중' : '테스트'),
      n: full ? 14 : counting ? n - 1 : 0, of: 14, cntHtml,
      end: k >= 9 ? -2e15 : k === 8 ? -1e15 : ready || Infinity,
      when, href: swapHref(x.request_id, 'days'),
    };
  }
  function todayLists(apps, H) {
    const todo = [];
    const wait = [];
    (H.testing || []).forEach((t) => {
      if (t.state === 'todo') { todo.push({ kind: 'install', x: t }); return; }
      // 깔았던 앱이 폰에서 안 보이면 '다시 설치'를 할 일로(2026-12-10 갚을 시계가 돌 때만 → 2026-12-14 글 점검 W6: 서버는 누구에게나
      // '다시 설치해 주세요'를 보내고 폰 홈도 할 일로 보이는데 웹만 '기다리기만 하면 돼요'에 두었다). 다시 깔면 풀린다
      if (t.missing_at) { todo.push({ kind: 'install', x: t, again: true }); return; }
      wait.push(appWait(t, t.is_repay ? 'repay' : 'test'));
    });
    // 내 14일은 채웠지만 앱이 아직 심사 통과 전(2026-12-09): 세는 중인 줄과 똑같이 이 앱 기준으로(2026-12-17 캔버스 keep14 A)
    (H.holding || []).forEach((h) => wait.push(appWait(h, h.is_repay ? 'repay' : 'test')));
    // 업데이트 테스트(2026-12-09): 받기 전이면 '새 버전 받기', 3일 쓰고 의견 전이면 '한 줄 의견', 쓰는 중이면 기다리기
    (H.updates || []).forEach((u) => {
      if (u.state === 'todo') { todo.push({ kind: 'utget', x: u }); return; }
      if (u.days >= 3 && !u.commented) { todo.push({ kind: 'utnote', x: u }); return; }
      const end = u.got_at ? new Date(new Date(u.got_at).getTime() + 3 * 86400000) : null;
      wait.push({
        name: u.app, who: tr('{owner}님 앱', { owner: own(u.owner) }), kind: 'ut',
        tag: `${tr('업데이트')} <span class="mono" translate="no">${esc(verTag(u.version_name))}</span>`,
        n: Math.min(u.days || 0, 3), of: 3, end: end ? end.getTime() : Infinity,
        when: end ? tr('{d} 끝', { d: mdDot(end) }) : '', href: `${utHref(u.test_id)}${live ? '' : '&demo=using'}`,
      });
    });
    (H.owe || []).forEach((o) => todo.push({ kind: 'owe', x: o }));
    (H.update_owe || []).forEach((o) => todo.push({ kind: 'utowe', x: o }));
    // 새 버전(2026-12-11 사용자 '업데이트 가능한 앱이면 화면에 표기'): 폰 앱이 알려 온 버전이 받을 수 있는 버전보다 이전인 테스트.
    // 폰에서 받으면 폰 앱이 새 버전을 알려 사라진다(폰 홈은 이 폰 버전으로 바로 견준다)
    (H.new_versions || []).filter((n) => n.behind).forEach((n) => todo.push({ kind: 'newver', x: n }));
    // 앱 주인이 버전 없이 알린 것(2026-12-12): 받을 버전 이름이 없다(latest 없음). 폰이 알려 온 버전이 바뀌면 사라진다
    (H.update_asks || []).forEach((n) => todo.push({ kind: 'newver', x: n }));
    // 모집이 멈춘 내 앱(2026-12-16 웹 전체 점검 C1): 전에는 07이면 '기다리기만 하면 돼요'에, 06이면 '밖에 알리기'를 권하는 할 일에 있었다.
    // 설치 안 됨 멈춤은 앱마다 고칠 일이 있어 할 일로(cant), 갚기 멈춤(2일 넘김 · 안 갚은 사람 3명)은 사람 단위라 갚을 차례 할 일을 맨 앞으로 올린다
    const cant = cantOf(H);
    const isCant = (a) => ['recruiting', 'retest'].includes(a.status) && !!a.started_at && (cant.has(a.id) || cant.has(a.request_id));
    const held = H.hold === 'late' || H.hold === 'cap';
    const isPaused = (a) => held && ['recruiting', 'retest'].includes(a.status) && !!a.started_at;
    apps.filter(isCant).forEach((a) => todo.push({ kind: 'cant', x: a }));
    const mOf = mineOf(H);
    // 06 모집 중은 할 것이 있을 때만 할 일(2026-12-16 웹 전체 점검 C8): 설치 전인 사람이 하루 넘게 있거나(챙기기) 시작하고 하루가 지났는데 아무도 없을 때(알리기).
    // 전에는 12명이 설치할 때까지 늘 할 일이라 다 해도 '오늘 할 일' 수와 메뉴 숫자가 줄지 않았다. 나머지는 아래 내 앱 표가 맡는다
    const act06 = (a) => a.status !== 'recruiting' || isPaused(a) || (mOf(a).care || 0) > 0
      || (!(a.joined > 0) && !!a.started_at && Date.now() - new Date(a.started_at).getTime() > 86400000);
    apps.filter((a) => MINE_TODO.includes(a.status) && rowStop(a) !== 7 && !isCant(a) && act06(a))
      .sort((p, q) => MINE_TODO.indexOf(p.status) - MINE_TODO.indexOf(q.status))
      .forEach((a) => todo.push({ kind: 'mine', x: a, m: mOf(a), held: isPaused(a) ? H.hold : '' }));
    // 맨 앞부터: 밀린 갚을 차례(2일 넘김, 내 모집을 멈추게 해서, 2026-12-10) · 안 갚은 사람 3명이라 멈췄을 때의 갚을 차례 ·
    // 설치 안 됨으로 멈춘 내 앱 · 시작 전 내 앱(테스트 페이지 확인, 2026-12-14 등록 절차 점검: 몇 초면 끝나고 안 하면 아무도 못 들어온다).
    // 정렬은 같은 자리끼리 순서를 지킨다
    const rank = (it) => ((it.x && it.x.late) || (H.hold === 'cap' && it.kind === 'owe') ? 3
      : it.kind === 'cant' ? 2 : it.kind === 'mine' && ['unchecked', 'nophone'].includes(it.x.status) ? 1 : 0); // 폰 앱 로그인 전도 앞으로(C4: 모집과 설치 확인을 함께 막는다)
    todo.sort((p, q) => rank(q) - rank(p));
    // 내 앱(시작 전 · 07 · 심사 중)은 기다리기에 넣지 않는다(2026-12-16 웹 전체 점검 C6): 바로 아래 내 앱 표가 같은 날짜를 보여서 한 화면에 내 앱이 세 번 나왔다.
    // 기다리기는 남의 앱(세는 중 · 14일 채움 뒤 · 업데이트)만
    return { todo, wait };
  }
  // 오늘 '이 앱은 안 할래요'(2026-12-11 사용자 '오늘의 할일에서 테스트를 하고 싶지않은 앱이라면' → '네, 셋 다'): 왜 싫은지 골라 그 길로.
  // 갚을 차례: 그 사람 다른 앱으로 갚기(어느 앱이든 갚은 것으로 센다, app_home() owe의 others) · 앱에 문제가 있어요(신고).
  // 참여만 하고 설치 전: 참여 취소(기록 없이, 두 번 눌러 취소) · 설치가 안 돼요(앱 상세 창) · 앱에 문제가 있어요(신고하면 참여도 취소).
  // 그냥 건너뛰기는 두지 않는다(상대는 내 앱을 14일 써 줬다)
  function openOptOut(it) {
    if ($('.dim-bg')) return;
    const x = it.x;
    const owe = it.kind === 'owe';
    const back = owe ? 'owe' : 'tester';
    const opt = (tag, title, sub, attrs) => `<${tag} class="oo-opt" ${attrs}><b>${tr(title)}</b><span>${sub}</span><i aria-hidden="true">→</i></${tag}>`;
    const report = opt('a', '앱에 문제가 있어요', tr(owe ? '신고하면 운영자가 볼 때까지 할 일에서 빠져요' : '신고하면 참여도 취소되고 운영자가 살펴봐요'),
      `href="${swapHref(x.request_id, back)}&report=1"`);
    let html;
    if (owe) {
      const others = x.others || [];
      html = `<div class="oo-sec"><div class="label">${tr('다른 앱으로 갚기')}</div>`
        + (others.length
          ? `<p class="hint">${tr('{owner}님 어느 앱이든 갚은 걸로 세요', { owner: own(x.owner) })}</p><div class="oo-apps">`
            + others.map((o) => `<a class="oo-app" href="${appLink(o.request_id)}"><span class="tile" aria-hidden="true">${tileOf(o.app, o.icon_path)}</span>`
              + `<b translate="no">${esc(o.app)}</b><span class="mono">${o.testers}/${o.seats}</span><i aria-hidden="true">→</i></a>`).join('') + '</div>'
          : `<p class="hint">${tr('{owner}님 앱은 이것 하나예요 · 이 앱으로 갚아요', { owner: own(x.owner) })}</p>`)
        + `</div><div class="oo-list">${report}</div>`;
    } else {
      html = '<div class="oo-list">'
        + opt('button', '참여 취소', tr(x.is_repay ? '기록에 안 남아요 · 갚을 차례와 마감은 그대로예요' : '기록에 안 남아요 · 자리를 돌려줘요'), 'type="button" data-oo="cancel"')
        + opt('a', '설치가 안 돼요', tr('이유를 골라 취소 · 앱 주인에게 알려요'), `href="${swapHref(x.request_id, back)}&cant=1"`)
        + report + '</div>';
    }
    const bg = document.createElement('div');
    bg.className = 'dim-bg';
    bg.innerHTML = '<section class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="oo-title">'
      + `<div class="today"><span class="dot" aria-hidden="true"></span>${tr('이 앱은 안 할래요')}</div>`
      + `<h2 id="oo-title" style="margin-top:12px;font-size:28px;line-height:38px;font-weight:800;letter-spacing:-0.03em" translate="no">${esc(x.app)}</h2>`
      + html
      + `<div style="margin-top:18px"><button type="button" class="btn2" data-oo="keep" style="width:100%">${tr('돌아가기')}</button></div></section>`;
    document.body.appendChild(bg);
    bg.querySelector('.oo-opt, .oo-app, [data-oo="keep"]').focus();
    const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); const o = $('#td-rail [data-optout]'); if (o) o.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    let going = false;
    bg.addEventListener('click', async (e) => {
      if (e.target === bg) { close(); return; }
      const b = e.target.closest('[data-oo]');
      if (!b) return;
      if (b.dataset.oo === 'keep') { close(); return; }
      // 참여 취소: 두 번 눌러야 취소
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.querySelector('b').textContent = tr('한 번 더 누르면 취소해요'); return; }
      if (!live) { toast(tr('예시 화면이에요')); close(); return; }
      if (going) return;
      going = true;
      b.disabled = true;
      try {
        await api.cancelJoin(x.participation_id);
        toast(tr(x.is_repay ? '참여를 취소했어요 · 갚을 차례는 그대로예요' : '참여를 취소했어요'));
        setTimeout(() => location.reload(), 900);
      } catch (err) {
        console.warn('참여를 취소하지 못했어요', err);
        toast(err && err.code === 'P0001' && err.message ? err.message : tr('취소하지 못했어요 · 잠시 뒤 다시 해 주세요'));
        close();
      }
    });
  }
  // 할 일 하나 → { title, who, tag, where, body, pic }
  function todayTask(it, group, gated, ctx = {}) {
    const li = (n, html, ok) => `<li${ok ? ' class="ok"' : ''}><span class="mk mono">${ok ? '✓' : n}</span><div class="grow">${html}</div></li>`;
    const t = (x, sub) => `<div class="t">${x}</div>${sub ? `<div class="s">${sub}</div>` : ''}`;
    const go = (href, label) => `<a href="${href}" class="btn2 sm">${tr(label)}<span aria-hidden="true"> →</span></a>`;
    // 폰 앱이 이미 있으면 '받기' 단추와 QR 대신 작은 표시(2026-12-16 웹 전체 점검 B6: 이미 쓰는 사람에게 한 판에 두세 번 보였다)
    const appGet = () => (phoneApp ? `<div class="s ot-phok">✓ ${tr('폰 앱 로그인됨')}</div>` : getApp('btn2 sm'));
    const qrIf = (html) => (phoneApp ? '' : html);
    // 밖의 화면: 주소 줄 · 앱 이름 · 누를 단추(pin). grow면 남은 높이를 채운다
    // 테스터 되기 · 설치 · 업데이트는 실제 캡처(2026-12-13), 안드메이트 쪽('참여하기' · '남기기')만 그린 그림
    const win = (url, name, btn, pin, grow) => (SHOT_OF[btn] ? shotWin(SHOT_OF[btn], pin, SHOT_OF[btn] === 'test' ? url : '', `td-win${grow ? ' td-grow' : ''}`, 0, '', { name, icon: it.x && it.x.icon_path })
      : `<div class="pc pc-win td-win${grow ? ' td-grow' : ''}" aria-hidden="true"><div class="pc-url mono" translate="no">${esc(url)}</div>`
      + `<div class="pc-page"><div class="pc-tname" translate="no">${esc(name)}</div><div class="as-sk"><i style="width:78%"></i><i style="width:56%"></i></div>`
      + `<div class="pc-row" style="margin-top:20px"><span class="pc-btn fill hl">${tr(btn)}</span>${pinOf(pin)}</div></div></div>`);
    // 새 버전(2026-12-11): 테스트 중인 앱 · 플레이 스토어 '업데이트' → 폰 앱이 버전 확인
    if (it.kind === 'newver') {
      const x = it.x;
      const pkg = x.package_name || 'kr.sample.app';
      const vv = (s) => `<span class="mono" translate="no">${esc(verTag(s))}</span>`;
      return {
        title: x.app, who: tr('{owner}님 앱', { owner: own(x.owner) }), tag: tr('새 버전'), where: tr('폰에서'),
        body: '<ol class="rg-ol">'
          + li(1, t(tr('새 버전이 나왔어요'), x.latest ? tr('지금 폰 {old} → {v}', { old: vv(x.installed), v: vv(x.latest) }) : tr('앱 주인이 최신 빌드를 받아 달라고 알렸어요')))
          + li(2, t(tr('플레이 스토어에서 ‘업데이트’'), x.latest ? tr('{v} 이상 · 안 보이면 몇 시간 뒤에 다시', { v: vv(x.latest) }) : tr('‘업데이트’가 안 보이면 몇 시간 뒤에 다시')) + extA(playStore(pkg), '플레이 스토어 열기', 'btn2 sm'))
          + `<li class="wait"><span class="mk mono">3</span><div class="grow"><div class="t">${tr('버전 확인')} <span class="ot-st">${tr('아직')}</span></div>`
          + `<div class="s">${tr('안드메이트 폰 앱을 열면 바로 확인돼요')}</div>${appGet()}</div></li>`
          + '</ol>'
          // 앱 주인이 버전 없이 알린 것(update_asks)만(2026-12-17 OMI: 내부 테스트에만 올리고 알려 스토어엔 '열기'만 있었다).
          // 누르면 내 할 일에서 빠지고, 받은 사람 둘이 누르면 서버가 알림을 거두고 앱 주인에게 알린다. 테스터 둘이 받은 버전(latest)은 받을 수 있는 게 확인된 것이라 없음
          + (x.latest || !x.participation_id ? '' : `<p class="hint"><button type="button" class="tlink" data-noshow>${tr('‘업데이트’가 안 보여요')}</button></p>`),
        pic: picHead(tr('누를 곳')) + win(`play.google.com/store/apps/details?id=${pkg}`, x.app, '업데이트', 2, true)
          + qrIf(`<div class="td-sp"></div><div class="td-qr">${qrBox(tr('안드메이트 폰 앱'), tr('새 버전을 받았는지 확인해요'), tr('폰 카메라로 비춰 받아요'))}</div>`),
      };
    }
    // 업데이트 테스트(2026-12-09): 새 버전 받기 · 한 줄 의견 · 업데이트 품앗이 갚기
    if (it.kind === 'utget' || it.kind === 'utnote' || it.kind === 'utowe') {
      const x = it.x;
      const pkg = x.package_name || 'kr.sample.app';
      const page = `${utHref(x.test_id)}${live ? '' : `&demo=${{ utget: 'get', utnote: 'note', utowe: 'owe' }[it.kind]}`}`;
      const v = `<span class="mono" translate="no">${esc(verTag(x.version_name))}</span>`;
      const base = { title: x.app, who: tr('{owner}님 앱', { owner: own(x.owner) }) };
      const storeWin = (pin, grow) => win(`play.google.com/store/apps/details?id=${pkg}`, x.app, '업데이트', pin, grow);
      if (it.kind === 'utnote') {
        return {
          ...base, tag: tr('업데이트 테스트'), where: tr('업데이트 테스트 페이지에서'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('새 버전 {v} 3일 씀', { v }), ''), true)
            + li(2, t(tr('한 줄 의견 남기기'), tr('남겨야 끝나요')) + go(page, '의견 남기러 가기'))
            + '</ol>',
          pic: picHead(tr('누를 곳')) + win(`andmate.app/update?t=${String(x.test_id).slice(0, 8)}`, x.app, '남기기', 2, true),
        };
      }
      if (it.kind === 'utowe') {
        return {
          ...base, tag: tr('갚을 차례'), where: tr('업데이트 테스트 페이지에서'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('업데이트 테스트 페이지에서 ‘참여하기’'), tr('{owner}님이 내 업데이트를 테스트해 줬어요', { owner: own(x.owner) })) + go(page, '업데이트 테스트 열기'))
            + li(2, t(tr('플레이 스토어에서 새 버전 {v} 받기', { v }), tr('안드메이트 폰 앱이 버전을 확인해요')))
            + li(3, t(tr('3일 쓰고 한 줄 의견'), tr('남기면 갚은 거예요')))
            + '</ol>',
          pic: picHead(tr('누를 곳')) + win(`andmate.app/update?t=${String(x.test_id).slice(0, 8)}`, x.app, '참여하기', 1) + storeWin(2, true),
        };
      }
      return {
        ...base, tag: tr('업데이트 테스트'), where: tr('폰에서'),
        body: '<ol class="rg-ol">'
          + li(1, t(tr('테스트 페이지에서 ‘테스터 되기’'), tr('이미 테스터면 건너뛰어요')) + extA(playTest(pkg), '테스트 페이지 열기', 'btn2 sm'))
          + li(2, t(tr('플레이 스토어에서 ‘업데이트’'), tr('{v} 이상 · 안 보이면 몇 시간 뒤에 다시', { v })) + extA(playStore(pkg), '플레이 스토어 열기', 'btn2 sm'))
          + `<li class="wait"><span class="mk mono">3</span><div class="grow"><div class="t">${tr('버전 확인')} <span class="ot-st">${tr('아직')}</span></div>`
          + `<div class="s">${x.version ? `${tr('지금 폰: {v}', { v: `<span class="mono" translate="no">${esc(verTag(x.version))}</span>` })} · ` : ''}${tr('안드메이트 폰 앱을 열면 바로 확인돼요')}</div>${appGet()}</div></li>`
          + '</ol>'
          + `<p class="hint">${tr('사흘 안에 새 버전을 받지 않으면 자리를 비워요')} · <a class="tlink" href="${page}">${tr('업데이트 테스트 페이지')}</a></p>`,
        pic: picHead(tr('누를 곳')) + win(`play.google.com/apps/testing/${pkg}`, x.app, '테스터 되기', 1) + storeWin(2, true)
          + qrIf(`<div class="td-sp"></div><div class="td-qr">${qrBox(tr('안드메이트 폰 앱'), tr('새 버전을 받았는지 확인해요'), tr('폰 카메라로 비춰 받아요'))}</div>`),
      };
    }
    if (it.kind === 'install' || it.kind === 'owe') {
      const x = it.x;
      const pkg = x.package_name || 'kr.sample.app';
      const owe = it.kind === 'owe';
      const page = swapHref(x.request_id, owe ? 'owe' : 'tester');
      const waitCheck = (n) => `<li class="wait"><span class="mk mono">${n}</span><div class="grow"><div class="t">${tr('설치 확인')} <span class="ot-st">${tr('아직')}</span></div>`
        + `<div class="s">${tr(phoneApp ? '안드메이트 폰 앱을 열면 바로 확인돼요 · 안 열어도 몇 시간 안에 저절로 돼요' : '폰 앱에 로그인해야 확인돼요 · 확인돼야 14일과 갚기가 세져요')}</div>${appGet()}</div></li>`;
      if (it.again) {
        return {
          title: x.app, who: tr('{owner}님 앱', { owner: own(x.owner) }), tag: tr('다시 설치') + (x.due_at ? ` · ${dueBit(x)}` : ''), where: tr('폰에서'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('플레이 스토어에서 다시 설치'), tr(x.due_at ? '폰에서 안 보여요 · 다시 깔면 갚는 중으로 돌아가요' : '폰에서 안 보여요 · 14일 동안 깔아 둬 주세요')) + extA(playStore(pkg), '플레이 스토어에서 받기', 'btn2 sm'))
            + waitCheck(2) + '</ol>' + dueHint(x, ctx.rec, x.owner),
          pic: picHead(tr('누를 곳')) + win(`play.google.com/store/apps/details?id=${pkg}`, x.app, '설치', 1, true)
            + qrIf(`<div class="td-sp"></div><div class="td-qr dup">${qrBox(tr('안드메이트 폰 앱'), tr('설치를 확인하고 14일을 세요'), tr('폰 카메라로 비춰 받아요'))}${pinOf(2)}</div>`),
        };
      }
      const p0 = owe && !phoneApp ? 1 : 0; // 폰 앱 받기 할 일이 앞에 붙으면 번호를 하나씩 민다
      // 안 갚은 사람 3명이라 내 모집이 멈췄으면 맨 아래 작은 글이 아니라 맨 위에(2026-12-16 웹 전체 점검 C1)
      const capTop = owe && ctx.rec && capOwe && x.due_at && !x.late && dueLeft(x.due_at);
      const body = (capTop ? capLine(capOwe) : '') + '<ol class="rg-ol">'
        + (owe
          ? (p0 ? li(1, t(tr('안드메이트 폰 앱 받고 로그인'), tr('설치는 폰 앱이 확인해요 · 확인돼야 갚은 걸로 세요')) + getApp('btn2 sm')) : '')
            + li(1 + p0, t(tr('안드메이트 앱 상세에서 ‘참여하기’'), tr('{owner}님이 내 앱을 테스트해 줬어요', { owner: own(x.owner) })) + go(page, '앱 상세 열기'))
            + li(2 + p0, t(tr('‘테스터 되기’ 누르기'), tr('테스트 페이지 · 앱 상세에 링크가 있어요')))
            + li(3 + p0, t(tr('폰에 설치'), tr(p0 ? '폰 앱이 확인하면 갚은 거예요 · 14일은 그대로 두기' : '설치하면 갚은 거예요 · 14일은 그대로 두기')))
          // 그림(구글 테스트 페이지)과 같은 곳을 바로 연다(2026-12-16 웹 전체 점검 B9: 단추는 안드메이트 앱 상세로 가서 한 번 더 찾아 눌러야 했다). 첫 단추만 라임
          : li(1, t(tr('‘테스터 되기’ 누르기'), tr('플레이 스토어에 쓰는 계정으로 열어요')) + extA(playTest(pkg), '테스트 페이지 열기', 'btn sm')
            + `<div class="s"><a class="tlink" href="${page}">${tr('안드메이트 앱 상세에서 체크')}<span aria-hidden="true"> →</span></a></div>`)
            + li(2, t(tr('‘설치’ 누르기'), tr('실제 폰 플레이 스토어') + ' · ' + tr('스토어에 뜨기까지 몇 분~몇 시간 걸릴 수 있어요')) + extA(playStore(pkg), '플레이 스토어에서 받기', 'btn2 sm'))
            // 설치 확인은 내가 누를 일이 아니라 저절로 되는 일: 속 빈 번호 + '아직'(2026-12-09, 남의 앱 한 쪽과 같게)
            + waitCheck(3))
        + '</ol>'
        // 하기 싫은 앱(2026-12-11 사용자 '테스트하고 싶지 않은 앱이라면' → '네, 셋 다'): 다른 앱으로 갚기 · 참여 취소 · 설치가 안 돼요 · 신고를 고르는 창.
        // 전에는 설치 할 일에만 '설치가 안 돼요'가 있었고 갚을 차례는 빠지는 길이 없었다
        + `<p class="hint"><button type="button" class="tlink" data-optout>${tr('이 앱은 안 할래요')}</button></p>`
        + (capTop ? `<p class="hint">${tr('{d}까지 설치해요', { d: dueAt(x.due_at) })}</p>` : dueHint(x, ctx.rec, x.owner));
      const pic = picHead(tr('누를 곳'))
        + (owe ? win(appLinkText(x.request_id), x.app, '참여하기', 1 + p0) : '')
        + win(`play.google.com/apps/testing/${pkg}`, x.app, '테스터 되기', owe ? 2 + p0 : 1, owe)
        + (owe ? '' : win(`play.google.com/store/apps/details?id=${pkg}`, x.app, '설치', 2, true))
        + qrIf(`<div class="td-sp"></div><div class="td-qr${owe ? '' : ' dup'}">${qrBox(tr('안드메이트 폰 앱'), tr(owe ? '설치하면 폰 앱이 14일을 세요' : '설치를 확인하고 14일을 세요'), tr('폰 카메라로 비춰 받아요'))}${pinOf(p0 ? 1 : 3)}</div>`);
      // '테스트 · 폰'이 바로 안 읽혀서(2026-12-04 점검 11번) 할 일과 할 곳을 풀어 쓴다
      const due = dueBit(x);
      return { title: x.app, who: tr('{owner}님 앱', { owner: own(x.owner) }), tag: due ? `${tr('갚을 차례')} · ${due}` : tr(owe || x.is_repay ? '갚을 차례' : '테스트해 주기'), where: owe && due ? '' : tr(owe ? '안드메이트 앱 상세에서' : '폰에서'), body, pic };
    }
    const a = it.x;
    const k = rowStop(a);
    const q = a.id ? `?app=${encodeURIComponent(a.id)}` : '';
    // 설치 안 됨으로 모집이 멈춘 내 앱(2026-12-16 웹 전체 점검 C1): 까닭 보기 → 콘솔 확인 → 다시 열기(두 번 눌러야, 출시 진행 06 · 07과 같다)
    if (it.kind === 'cant') {
      return {
        title: a.name, who: trc('내 앱', 'one'), tag: `<span class="amber">${tr('모집 멈춤 · 설치 안 됨')}</span>`, where: tr('플레이 콘솔'),
        body: '<ol class="rg-ol">'
          + li(1, t(tr('설치 안 됨 보고 보기'), tr('테스터가 고른 까닭 · 나라 · 폰 정보')) + go(`progress${q}#people`, '참여자 표 보기'))
          + li(2, t(tr('플레이 콘솔에서 확인'), tr('비공개 테스트 게시 · 국가/지역 · 테스터에 안드메이트 그룹')))
          + li(3, t(tr('고쳤으면 다시 열기'), tr('보고한 사람에게도 알려요 · 누가 설치해도 다시 열려요')))
          + '</ol>'
          + `<button type="button" class="btn rg-next" data-act="reopen">${tr('고쳤어요 · 다시 열기')}<span aria-hidden="true">→</span></button>`,
        pic: picHead(tr('플레이 콘솔에서는 여기예요')) + shotWin('fix', [2, 2], 'play.google.com/console', 'td-win', 0, 'plain'),
      };
    }
    const base = { title: a.name, who: mineState(a, it.m), tag: trc('내 앱', 'one') };
    const next = (label) => `<a href="progress${q}" class="btn rg-next">${tr(label)}<span aria-hidden="true">→</span></a>`;
    // 테스터에게 보이는 카드(모집 인원·참여한 사람)
    const card = (pin) => `<div class="as-pv" aria-hidden="true"><div style="display:flex;align-items:center;gap:14px"><span class="tile" style="width:44px;height:44px;border-radius:12px;font-size:22px">${tileOf(a.name)}</span>`
      + `<div style="min-width:0"><div translate="no" style="font-size:17px;line-height:24px;font-weight:700">${esc(a.name)}</div><div class="muted" style="font-size:13px">${tr('{owner}님 앱', { owner: ownMe() })}</div></div></div>`
      + `<div class="r"><span class="label">${tr('참여')}</span><span class="mono cnt">${a.joined || 0}<span class="dim">/${a.seats || 20}</span></span>${pinOf(pin)}</div>`
      + `<div style="margin-top:8px">${seatBar(a.seats || 20, a.joined || 0)}</div></div>`;
    switch (a.status) {
      // 폰 앱 로그인 전이라 시작 전(2026-12-13): 1 폰 앱 받기 · 2 이 계정으로 로그인 → 바로 시작
      case 'nophone':
        return {
          ...base, where: tr('폰에서'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('안드메이트 폰 앱 받기'), tr('설치 확인은 폰 앱만 해요 · 갚은 것도 폰 앱이 확인해요')) + getApp('btn2 sm'))
            + li(2, t(tr('이 계정으로 로그인'), tr(gated ? '로그인하고 갚을 앱을 설치하면 시작돼요' : '로그인하면 모집이 바로 시작돼요')))
            + '</ol>',
          pic: qrBox(tr('안드메이트 폰 앱'), tr(gated ? '로그인하고 갚을 앱을 설치하면 시작돼요' : '로그인하면 모집이 바로 시작돼요'), tr('폰 카메라로 비춰 받아요')),
        };
      case 'unchecked': {
        let n = 0;
        const items = [];
        if (!group) {
          items.push(li(++n, t(tr('안드메이트 그룹 가입'), tr('내 계정도 그룹에 있어야 테스트 페이지가 열려요'))
            + extA(GROUP_PAGE, '그룹 페이지 열기', 'btn2 sm', 'group') + lockedCheck(sessionStorage.getItem(GROUP_OPENED) === '1', 'vgroup', tr("'그룹 참여'를 눌렀어요"))));
        }
        const pinOpen = ++n;
        items.push(li(pinOpen, t(tr('내 테스트 페이지 열기'), tr('플레이 스토어에 쓰는 계정으로')) + extA(playTest(a.pkg), '테스트 페이지 열기', 'btn2 sm', 'page')));
        const pinCheck = ++n;
        items.push(li(pinCheck, t(tr("'테스터 되기'가 보이면 체크"), tr('안 보이면 아직 검토 중이에요'))
          + lockedCheck(sessionStorage.getItem(PAGE_OPENED) === a.pkg, 'vpage', tr("'테스터 되기'가 보여요"))));
        return {
          ...base, where: tr('테스트 페이지'),
          // 갚을 품앗이가 남았으면 확인해도 바로 시작하지 않는다(서버 _start_waiting, 2026-12-07 전수 점검)
          body: `<ol class="rg-ol">${items.join('')}</ol>${notShown()}<p class="hint" style="margin-top:14px">${tr(gated ? '확인해도 갚을 앱을 설치한 뒤 시작돼요' : !phoneOk() ? '확인하고 폰 앱에 로그인하면 모집이 시작돼요' : '확인하면 바로 모집이 시작돼요')}</p>`,
          pic: !group ? picGroup(1) : picHead(tr('내 테스트 페이지에서는 여기예요')) + picTestPage(a.name, a.pkg, pinOpen, pinCheck, a.icon_path),
        };
      }
      case 'registered':
        return {
          ...base, where: tr('출시 진행'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('내 테스트 페이지 확인'), tr("'테스터 되기'가 보이는지")), a.page_ok)
            + li(2, t(tr('모집 인원'), tr('넉넉하게 · 20명 추천')))
            + li(3, t(tr('모집 시작'), tr('테스터에게 할 말은 선택')))
            + '</ol>' + next('모집 시작하러 가기'),
          pic: picHead(tr('내 테스트 페이지에서는 여기예요'), extA(playTest(a.pkg), '테스트 페이지 열기', 'lime', 'page'))
            + picTestPage(a.name, a.pkg, 0, a.page_ok ? 0 : 1, a.icon_path)
            + `<div class="rg-pic-h as-pic-sub"><span class="label">${tr('테스터에게 이렇게 보여요')}</span></div>${card(2)}`,
        };
      case 'ready': // 3주를 기다린 가장 큰 소식이라 접힌 줄에서도 라임 딱지로(2026-12-04 점검 11번, 순서는 그대로)
        // 밀린 갚을 차례가 있으면 신청 도움은 갚은 뒤에(2026-12-10 갚을 시계 ③)
        if ((ctx.late || []).length) {
          const l = ctx.late[0];
          return {
            ...base, tag: `<span class="td-hot">${tr('신청 가능')}</span> ${base.tag}`, where: tr('갚은 뒤'),
            body: '<ol class="rg-ol">'
              + li(1, t(tr('먼저 갚아요'), tr('{who}님 ‘{app}’ 설치 · 갚으면 신청 답 초안이 열려요', { who: own(l.who), app: own(l.app) }))
                + go(swapHref(l.request_id, l.joined ? 'install' : 'owe'), '갚으러 가기'))
              + '</ol>',
            pic: picApply(a.name),
          };
        }
        return {
          ...base, tag: `<span class="td-hot">${tr('신청 가능')}</span> ${base.tag}`, where: tr('플레이 콘솔'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('대시보드 › ‘프로덕션 신청’'), tr('플레이 콘솔')))
            + li(2, t(tr('질문마다 답 붙여 넣기'), tr('기록으로 만든 답 초안이 있어요')) + go(`apply${q}`, '답 초안 보기'))
            + li(3, t(tr('‘신청’ 누르기'), tr('누르기 전에 나가면 콘솔 답이 지워져요')))
            + '</ol>'
            + `<button type="button" class="btn rg-next" data-act="applied">${tr('신청했어요')}<span aria-hidden="true">→</span></button>`
            + `<p class="hint">${tr('누르면 테스터에게 알림이 가요')}</p>`,
          pic: picApply(a.name),
        };
      // 12명 전에 모집을 닫은 앱(2026-12-16 C9): 닫은 채로는 갚으러 오는 사람만 들어와 12명이 차지 않는다. 다시 열기는 한 번에(출시 진행과 같다)
      case 'closed':
        return {
          ...base, where: tr('출시 진행'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('모집 다시 열기'), tr('다시 열어야 12명이 돼요 · 닫은 동안은 갚으러 오는 사람만 들어와요')))
            + li(2, t(tr('설치 전인 사람 챙기기'), tr('출시 진행의 참여자 표에서 봐요')) + go(`progress${q}#people`, '참여자 표 보기'))
            + '</ol>'
            + `<button type="button" class="btn rg-next" data-act="reopenRecruit">${tr('모집 다시 열기')}<span aria-hidden="true">→</span></button>`,
          pic: picHead(tr('테스터에게 이렇게 보여요')) + card(0),
        };
      case 'done':
        return {
          ...base, where: tr('플레이 콘솔'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('프로덕션 › 새 버전 만들기'), tr('비공개 테스트 버전을 그대로 가져와도 돼요')))
            + li(2, t(tr('국가/지역 · 출시 비율 고르고 검토 보내기'), tr('몇 시간~7일')))
            + li(3, t(tr('스토어에 뜨면 여기서 누르기'), tr('잊어도 하루 안에 저절로 적혀요')))
            + '</ol>'
            + `<button type="button" class="btn rg-next" data-act="launch">${tr('스토어에 떴어요')}</button>`,
          pic: picProd(a.name),
        };
      default: { // 06 모집 중(12명 전)
        // 갚기 멈춤(2일 넘김 · 안 갚은 사람 3명, 2026-12-16 웹 전체 점검 C1): 새 참여를 못 받는데 '밖에 알리기'를 권했다. 갚을 차례 할 일은 맨 앞에 따로 있다
        if (it.held) {
          return {
            ...base, tag: `<span class="amber">${tr('모집 멈춤')}</span> ${base.tag}`, where: tr('갚은 뒤'),
            body: '<ol class="rg-ol">'
              + li(1, t(tr('갚을 차례 먼저'), it.held === 'cap'
                ? tr('안 갚은 사람이 {n}명이라 멈췄어요 · {k}명 갚으면 다시 열려요', { n: capOwe || OWE_CAP, k: Math.max((capOwe || OWE_CAP) - OWE_CAP + 1, 1) })
                : tr('2일을 넘겨 멈췄어요 · 기한 넘긴 앱을 다 설치하면 다시 열려요')))
              + li(2, t(tr('설치 전인 사람 챙기기'), tr('출시 진행의 참여자 표에서 봐요')))
              + '</ol>' + next('출시 진행 열기'),
            pic: picHead(tr('테스터에게 이렇게 보여요')) + card(0),
          };
        }
        const link = a.request_id ? new URL(appLink(a.request_id), document.baseURI).href : '';
        return {
          ...base, where: tr('모집 중'),
          body: '<ol class="rg-ol">'
            + li(1, t(tr('먼저 해 주기'), tr('내 앱을 아직 안 한 사람의 앱을 설치하면 그 사람이 해 줘요')) + go('browse', '모집 중인 앱'))
            + li(2, t(tr('밖에 알리기'), tr('이 주소를 보내면 바로 참여 화면이 열려요'))
              + (link ? `<div class="rg-addr"><div class="field mono" translate="no">${esc(link)}</div><button type="button" class="btn2" data-copylink title="${esc(tr('주소 복사'))}">${COPY}<span>${tr('주소 복사')}</span></button></div>${postBtn()}` : ''))
            + li(3, t(tr('설치 전인 사람 챙기기'), tr('출시 진행의 참여자 표에서 봐요')))
            + '</ol>' + next('출시 진행 열기'),
          // 2번 주소를 열면 보이는 참여 화면
          pic: picHead(tr('테스터에게 이렇게 보여요')) + card(0)
            + win(appLinkText(a.request_id), a.name, '참여하기', 2, true),
        };
      }
    }
  }
  // 할 일이 없을 때: 먼저 테스트해 주기 · 다음 앱 올리기, 오른쪽은 지금 모으는 앱과 폰 앱
  function todayEmpty(newest, first) {
    const li = (n, html) => `<li><span class="mk mono">${n}</span><div class="grow">${html}</div></li>`;
    const body = '<ol class="rg-ol">'
      + li(1, `<div class="t">${tr('먼저 테스트해 주기')}</div><div class="s">${tr('해 준 만큼 내 다음 앱을 해 줘요')}</div><a href="browse" class="btn2 sm">${tr('모집 중인 앱')}<span aria-hidden="true"> →</span></a>`)
      + li(2, `<div class="t">${tr(first ? '내 앱 등록' : '다음 앱 등록')}</div><div class="s">${tr('비공개 테스트가 있으면 5분이면 끝나요')}</div><a href="register" class="btn2 sm">${tr('앱 등록')}<span aria-hidden="true"> →</span></a>`)
      + '</ol>';
    const list = (newest || []).length
      ? newest.slice(0, 6).map((r) => `<a href="${appLink(r.request_id)}" class="mapp"><b translate="no">${esc(r.app)}</b>`
        + `<span class="minibar" aria-hidden="true"><i style="width:${(Math.min(r.testers, r.seats) / r.seats * 100).toFixed(1)}%"></i></span>`
        + `<span class="mono dim">${r.testers}/${r.seats}</span></a>`).join('')
      : `<p class="muted" style="padding:10px 0;font-size:14px">${tr('지금 모으는 앱이 없어요')}</p>`;
    const pic = picHead(tr('지금 테스터를 모으는 앱'), `<a href="browse" class="lime">${tr('전체 보기')}<span aria-hidden="true"> →</span></a>`)
      + `<div style="margin-top:6px">${list}</div>`
      + (phoneApp ? '' : `<div class="td-sp"></div><div class="td-qr">${qrBox(tr('안드메이트 폰 앱'), tr('내 모집 시작 · 설치 확인 · 갚기 확인에 필요해요'), tr('폰 카메라로 비춰 받아요'))}</div>`);
    return { body, pic };
  }
  // 오늘 그리기. ctx: { today, cur(펼친 할 일), group, newest } → 그린 할 일 목록을 ctx.items에 남긴다
  function drawToday(apps, H, ctx) {
    const { todo, wait } = todayLists(apps, H);
    const cur = Math.min(ctx.cur || 0, Math.max(todo.length - 1, 0));
    ctx.items = todo;
    ctx.cur = cur;
    setTodoBadge(todo.length);
    $('#td').hidden = false;
    $('#td-date').textContent = ctx.today;
    $('#td-title').innerHTML = todo.length
      ? tr('{name}님, 오늘 할 일 <span class="lime">{n}개</span>', { name: ownMe(), n: todo.length })
      : tr('오늘 할 일은 없어요');
    $('#td-prog').hidden = !todo.length;
    if (todo.length) {
      // 몇째 할 일을 펼쳤는지: 네모 점만(막대는 진행률처럼 보여서 뺐다, 2026-12-04 점검 3번. '1/4'도 '4개 중 1개 끝냄'으로 읽혀 뺐다, 2026-12-16)
      $('#td-no').textContent = '';
      $('#td-of').textContent = '';
      $('#td-prog').setAttribute('aria-label', tr('할 일 {n}개 중 {k}번째', { n: todo.length, k: cur + 1 }));
      $('#td-route').innerHTML = todo.map((_, i) => `<i class="${i === cur ? 'cur' : ''}"></i>`).join('');
    }
    const views = todo.map((it) => todayTask(it, ctx.group, ctx.gate, ctx));
    const row = (v, i) => `<button type="button" class="rg-row" data-task="${i}">${stepMk('ahead')}`
      + `<b class="rg-t"><span translate="no">${esc(v.title)}</span><span class="td-who">${v.who}</span></b><span class="rg-sum">${v.tag}</span></button>`;
    const grp = (from, to) => (to > from ? `<section class="panel rg-step as-grp td-more rise">${views.slice(from, to).map((v, j) => row(v, from + j)).join('')}</section>` : '');
    let html;
    let pic;
    if (todo.length) {
      const v = views[cur];
      html = grp(0, cur)
        + `<section class="panel rg-step now rise" tabindex="-1"><div class="rg-row">${stepMk('now')}`
        + `<b class="rg-t"><span translate="no">${esc(v.title)}</span><span class="td-who">${v.who}</span></b><span class="rg-sum">${v.tag}${v.where ? ` · ${v.where}` : ''}</span></div>`
        + `<div class="rg-body">${v.body}</div></section>`
        + grp(cur + 1, todo.length);
      pic = v.pic;
    } else {
      const e = todayEmpty(ctx.newest, !apps.length);
      html = `<section class="panel rg-step now rise"><div class="rg-row"><b class="rg-t">${tr('기다리는 동안')}</b></div><div class="rg-body">${e.body}</div></section>`;
      pic = e.pic;
    }
    $('#td-rail').innerHTML = html;
    $('#td-pic').innerHTML = pic;
    drawWait(wait, ctx);
  }
  // 기다리기만 하면 돼요(2026-12-16 사용자 '누를 곳 영역이 너무 휑하다'): 전에는 할 일 아래 왼쪽 칸에 한 줄씩 이어 붙여서
  // 45개면 왼쪽만 2,800px이 되고 오른쪽 그림 판이 그만큼 늘어 비었다. 넷부터는 할 일 · 그림 아래 너비 전체 판에 여러 칸으로,
  // 셋까지는 전처럼 왼쪽 칸에(넓은 판에 하나만 있으면 그 판이 비어 보여서). 줄마다 14일 칸 막대를 단다.
  // 16개부터는 12개만 보이고 '나머지 n개 보기'. 순서는 끝에 가까운 앱 먼저(appWait의 end)
  // '나머지 n개 보기'를 누른 뒤: 새로 보인 첫 줄을 단추가 있던 자리에 두고 그 줄로 포커스를 옮긴다(2026-12-21 사용자 '포커스가 아래에 유지된 채 열린다 ·
  // 보통은 잘린 부분으로 가지 않나'). 브라우저 스크롤 고정이 아래 묶음을 붙잡아 목록 끝이 보였다. top = 누르기 전 단추의 화면 위치
  function showFrom(top, el) {
    if (!el) return;
    if (!el.matches('a[href], button, input, textarea, [tabindex]')) el.tabIndex = -1;
    const y = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, y - top), behavior: 'instant' });
    el.focus({ preventScroll: true });
  }
  const WAIT_SHOW = 12;
  const WAIT_RAIL = 3;
  function drawWait(wait, ctx) {
    const box = $('#td-wait'); // 브라우저에 옛 my-apps.html이 남아 있으면 없다: 그때는 왼쪽 칸에
    const list = wait.slice().sort((p, q) => p.end - q.end);
    const inRail = !box || list.length <= WAIT_RAIL;
    if (box) { box.hidden = inRail; box.innerHTML = ''; }
    if (!list.length) return;
    const clip = list.length > WAIT_SHOW + 3 && !ctx.waitOpen;
    const cnt = {};
    list.forEach((w) => { cnt[w.kind] = (cnt[w.kind] || 0) + 1; });
    const sum = inRail ? '' : [['test', '테스트'], ['repay', '갚는 중'], ['ut', '업데이트']]
      .filter(([k]) => cnt[k]).map(([k, t]) => `<span>${tr(t)} <b class="mono">${cnt[k]}</b></span>`).join('');
    const bar = (w) => `<span class="d14${w.of === 3 ? ' ut-d' : ''}" aria-hidden="true">${Array.from({ length: w.of }, (_, i) => `<i${i < w.n ? ` class="f" style="--i:${i}"` : ''}></i>`).join('')}</span>`;
    const inner = `<div class="tw-h"><h2 class="ptitle">${tr('기다리기만 하면 돼요')}<span class="mono dim">${list.length}</span></h2>${sum ? `<span class="tw-sum">${sum}</span>` : ''}</div>`
      + `<div class="tw-g">${list.map((w, i) => `<a class="tw${clip && i >= WAIT_SHOW ? ' tw-x' : ''}" href="${w.href}">`
        + `<span class="tw-l"><b class="tw-t" translate="no">${esc(w.name)}</b><span class="tw-when">${w.when}</span></span>`
        + `<span class="tw-l"><span class="tw-who"><span class="tw-k">${w.tag}</span> · ${w.who}</span><span class="tw-m">${bar(w)}${w.cntHtml ? `<span class="tw-c">${w.cntHtml}</span>` : `<span class="mono">${w.cnt || `${w.n}/${w.of}`}</span>`}</span></span></a>`).join('')}</div>`
      + (clip ? `<div class="tw-more"><button type="button" class="tlink" data-wait-all>${tr('나머지 {n}개 보기', { n: list.length - WAIT_SHOW })} <span aria-hidden="true">↓</span></button></div>` : '');
    let el = box;
    if (inRail) {
      $('#td-rail').insertAdjacentHTML('beforeend', `<section class="panel td-wait in-rail rise" aria-label="${tr('기다리기만 하면 돼요')}">${inner}</section>`);
      el = $('#td-rail .td-wait');
    } else box.innerHTML = inner;
    if (!ctx.waitFx) { ctx.waitFx = true; fxReveal([el]); } // 처음 한 번: 칸이 왼쪽부터 찬다
  }
  // 오늘의 단추: 할 일 고르기 · 그룹/테스트 페이지 체크 · 주소 복사 · 신청했어요 · 스토어에 떴어요(두 번)
  function wireToday(apps, H, ctx) {
    const rail = $('#td-rail');
    $('#td').addEventListener('click', (e) => {
      const all = e.target.closest('[data-wait-all]');
      if (!all) return;
      ctx.waitOpen = true;
      const top = all.getBoundingClientRect().top;
      const xs = [...all.closest('.td-wait').querySelectorAll('.tw-x')];
      xs.forEach((el) => el.classList.remove('tw-x'));
      all.closest('.tw-more').remove();
      showFrom(top, xs[0]);
    });
    const curIt = () => (ctx.items || [])[ctx.cur];
    const done = (msg) => { toast(tr(msg)); setTimeout(() => location.reload(), 900); };
    rail.addEventListener('click', async (e) => {
      const pick = e.target.closest('[data-task]');
      if (pick) {
        ctx.cur = Number(pick.dataset.task);
        ctx.redraw();
        // 누른 줄이 다시 그려져 사라지므로 펼친 할 일로 초점을 옮긴다(키보드로 쓸 때 맨 앞으로 튀지 않게, 2026-12-07)
        const nowEl = rail.querySelector('.rg-step.now');
        if (nowEl) nowEl.focus({ preventScroll: true });
        const top = (nowEl || rail).getBoundingClientRect().top; // 좁은 화면에선 rail이 상자가 아니다(display: contents)
        if (top < 0) window.scrollBy({ top: top - 24, behavior: 'smooth' }); // 펼친 할 일이 화면 위로 숨었으면 보이게
        return;
      }
      const it = curIt();
      if (!it) return;
      if (e.target.closest('[data-optout]')) { openOptOut(it); return; }
      const ns = e.target.closest('[data-noshow]');
      if (ns) {
        if (!live) { toast(tr('예시 화면이에요')); return; }
        ns.disabled = true;
        try { await api.updateNotShown(it.x.participation_id); done('앱 주인에게 알렸어요 · 이 할 일은 뺐어요'); }
        catch (err) { ns.disabled = false; toast(saveError(err, '저장')); }
        return;
      }
      verifyOpen(e, rail, it.x.pkg || '');
      const a = it.x;
      if (e.target.closest('[data-share], [data-copylink]')) {
        const link = new URL(appLink(a.request_id), document.baseURI).href;
        if (e.target.closest('[data-copylink]')) copyText(link);
        else sendPost(shareText({ name: a.name }, { seats: a.seats || 20, testers: a.joined || 0 }, link));
        return;
      }
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      if (b.dataset.act === 'launch' && !b.dataset.armed) {
        b.dataset.armed = '1';
        b.classList.add('armed');
        b.textContent = tr('한 번 더 누르면 출시로 적어요');
        return;
      }
      // 닫은 모집 다시 열기(2026-12-16 C9): 한 번에(출시 진행 '다시 열기'와 같다)
      if (b.dataset.act === 'reopenRecruit') {
        if (!live) { toast(tr('예시 화면이에요')); return; }
        b.disabled = true;
        try { await api.closeRecruit(a.request_id, false); done('모집을 다시 열었어요'); }
        catch (err) { b.disabled = false; toast(saveError(err, '저장')); }
        return;
      }
      // 설치 안 됨 멈춤 다시 열기(2026-12-16): 두 번 눌러야
      if (b.dataset.act === 'reopen') {
        if (!armTwice(b, [b])) return;
        if (!live) { disarm(b); toast(tr('예시 화면이에요')); return; }
        b.disabled = true;
        try { await api.reopenCant(a.request_id); done('모집을 다시 열었어요'); }
        catch (err) { b.disabled = false; disarm(b); toast(saveError(err, '저장')); }
        return;
      }
      if (!live) { // 예시 모드는 화면에서만 다음 정거장으로
        if (b.dataset.act === 'applied') { a.status = 'review'; a.applied_at = new Date().toISOString(); } else { a.status = 'launched'; a.launched_at = new Date().toISOString(); }
        toast(tr('예시 화면이에요'));
        ctx.redraw();
        return;
      }
      b.disabled = true;
      try {
        if (b.dataset.act === 'applied') { await api.markApplied(a.request_id); done('적었어요 · 결과를 기다려요'); } else { await api.markLaunched(a.request_id, true); done('출시를 적었어요'); }
      } catch (err) {
        b.disabled = false;
        toast(saveError(err, '저장'));
      }
    });
    // 오른쪽 그림 머리의 '그룹 페이지 열기'·'테스트 페이지 열기'도 왼쪽 체크를 푼다(2026-12-07 전수 점검: 그림은 rail 밖이라 안 풀렸다)
    $('#td-pic').addEventListener('click', (e) => { const it = curIt(); if (it) verifyOpen(e, rail, it.x.pkg || ''); });
    rail.addEventListener('change', async (e) => {
      const c = e.target.closest('input[type="checkbox"][data-do]');
      if (!c || !c.checked) return;
      const it = curIt();
      if (!it) return;
      if (c.dataset.do === 'vgroup') {
        if (!(await verifyGroup(c))) return;
        ctx.group = true;
        toast(tr('적었어요 · 이제 테스트 페이지를 열어요'));
        ctx.redraw();
        return;
      }
      if (c.dataset.do !== 'vpage') return;
      if (!live) { it.x.status = 'recruiting'; it.x.started_at = new Date().toISOString(); toast(tr('예시 화면이에요')); ctx.redraw(); return; }
      c.disabled = true;
      try {
        await api.markPageOk(it.x.id);
        done(ctx.gate ? '확인했어요 · 갚을 앱을 설치하면 시작돼요' : !phoneOk() ? '확인했어요 · 폰 앱에 로그인하면 시작돼요' : '확인했어요 · 모집을 시작해요');
      } catch (err) {
        c.checked = false;
        c.disabled = false;
        toast(saveError(err, '저장'));
      }
    });
  }

  // 앱이 하나도 없을 때(2026-12-03 캔버스 '처음 온 사람' C → 2026-12-04 사용자 '내 앱도 바꿔'): 앱 등록처럼 출시까지 네 단계 중
  // 지금 단계만 펼치고, 오른쪽은 그 단계에서 볼 화면 그림(왼쪽과 같은 번호) + 모으는 앱 + 폰 앱 받기.
  // 01 그룹 가입(딱 한 번) → 02 내 앱 올리기 → 03 서로 테스트 → 04 14일 · 출시 신청. 03·04는 앱을 올리면 내 앱 표에서 이어진다.
  // 예시 모드: my-apps.html?demo=empty(그룹 가입 전) · joined(가입 뒤)
  function drawStart(rows, today, joined, helped) {
    const group = joined || (live ? !!(me && me.group_joined_at) : new URLSearchParams(location.search).get('demo') === 'joined');
    const cur = group ? 2 : 1;
    $('#start').hidden = false;
    $('#st-date').textContent = today;
    $('#st-title').innerHTML = group ? tr('이제 <span class="lime">내 앱</span>을 등록해요') : tr('먼저, 안드메이트 그룹에<br><span class="lime">한 번</span> 가입해요');
    $('#st-no').textContent = cur;
    $('#st-segs').innerHTML = [1, 2, 3, 4].map((n) => `<i class="${n < cur ? 'on' : n === cur ? 'half' : ''}"></i>`).join('');
    const li = (n, html) => `<li><span class="mk mono">${n}</span><div class="grow">${html}</div></li>`;
    const t = (x, sub) => `<div class="t">${tr(x)}</div>${sub ? `<div class="s">${tr(sub)}</div>` : ''}`;
    const body = cur === 1
      ? '<ol class="rg-ol">'
        + li(1, `<a href="${GROUP_PAGE}" target="_blank" rel="noopener" class="btn sm" data-open="group">그룹 페이지 열기<span aria-hidden="true">↗</span></a>`)
        + li(2, t('‘그룹 참여’ 누르기', '가입하면 모든 앱 테스트가 열려요'))
        + li(3, lockedCheck(sessionStorage.getItem(GROUP_OPENED) === '1', 'vgroup', "'그룹 참여'를 눌렀어요"))
        + '</ol>'
      : '<ol class="rg-ol">'
        + li(1, t('비공개 테스트가 있는지 보기', '대시보드 › 테스트 트랙 표시'))
        + li(2, t('패키지명 보기', '앱 이름 아래 · 등록할 때 적어요'))
        + '</ol>'
        + `<a href="register" class="btn rg-next">${tr('앱 등록')}<span aria-hidden="true">→</span></a>`
        // 모집이 시작되는 조건(2026-12-16 웹 전체 점검 C4: 등록만 하고 시작된 줄 아는 주인이 있었다)
        + `<p class="hint">${tr(phoneApp ? '모집은 등록하고 내 테스트 페이지를 확인하면 시작돼요' : '모집은 등록 · 내 테스트 페이지 확인 · 폰 앱 로그인 뒤 시작돼요')}</p>`
        // 테스트는 해 줬는데 내 앱이 없는 사람: 해 준 만큼 받는다는 것과 운영자 첫 테스터 약속(2026-12-06 첫 사람 모으기)
        + `<p class="first-t"><span>${helped > 0
          ? tr('테스트해 준 앱 <span class="mono">{n}</span>개만큼 받아요 · 운영자도 첫 테스터로 참여해요', { n: helped })
          : tr('등록하면 운영자가 첫 테스터로 참여해요')}</span></p>`
        + `<p class="hint">${tr('아직 비공개 테스트가 없으면')} <a href="guide#s01" class="tlink">${tr('출시 가이드')}<span aria-hidden="true"> →</span></a></p>`;
    // [이름, 아직·지금일 때, 끝났을 때]
    const STEPS = [['그룹 가입', '딱 한 번', '가입함'], ['내 앱 등록', '비공개 테스트가 있으면'], ['서로 테스트', '온 사람만큼 나도 해 줘요'], ['14일 · 출시 신청', '테스터 12명']];
    $('#st-rail').innerHTML = STEPS.map(([title, sub, doneSub], i) => {
      const n = i + 1;
      const st = n < cur ? 'done' : n === cur ? 'now' : 'ahead';
      return `<section class="panel rg-step ${st} rise" aria-label="${esc(tr(title))}" style="animation-delay:${(i * 0.05).toFixed(2)}s">`
        + `<div class="rg-row">${stepMk(st)}<b class="rg-t">${tr(title)}</b>`
        + `<span class="rg-sum">${tr(st === 'done' ? doneSub : sub)}</span></div>`
        + (st === 'now' ? `<div class="rg-body">${body}</div>` : '') + '</section>';
    }).join('');
    // 오른쪽: 01은 그룹 페이지, 02는 플레이 콘솔 비공개 테스트(누를 곳·볼 곳에 왼쪽과 같은 번호)
    const pic = cur === 1
      ? shotWin('group', 2, GROUP_PAGE.replace(/^https:\/\//, ''), 'st-win', 0, 'plain')
      : shotWin('dash', [1, 2], CONSOLE_BAR, 'st-win', 0, 'app');
    const list = rows.length
      ? rows.slice(0, 2).map((r) => `<a href="${appLink(r.request_id)}" class="mapp"><b translate="no">${esc(r.app)}</b>`
        + `<span class="minibar" aria-hidden="true"><i style="width:${(Math.min(r.testers, r.seats) / r.seats * 100).toFixed(1)}%"></i></span>`
        + `<span class="mono dim">${r.testers}/${r.seats}</span></a>`).join('')
      : `<p class="muted" style="padding:10px 0;font-size:14px">${tr('지금 모으는 앱이 없어요')}</p>`;
    $('#st-pic').innerHTML = `<div class="rg-pic-h"><span class="label">${tr(cur === 1 ? '그룹 페이지에서는 여기예요' : '플레이 콘솔에서는 여기예요')}</span>`
      + (cur === 2 ? '<a href="https://play.google.com/console" target="_blank" rel="noopener" class="lime">플레이 콘솔 열기<span aria-hidden="true"> ↗</span></a>' : '') + '</div>'
      + pic
      + `<div class="start-wait"><div class="start-wait-head"><span class="label">${tr(cur === 1 ? '가입하면 열리는 앱' : '기다리는 동안 먼저 테스트해 주기')}</span><a href="browse" class="tlink" style="font-weight:600">${tr('모집 중인 앱')} →</a></div>`
      + `<div style="margin-top:6px">${list}</div></div>`
      + (phoneApp ? '' : `<div class="st-qr">${qrBox(tr('안드메이트 폰 앱'), tr('내 앱 모집도 폰 앱에 로그인해야 시작돼요'), tr('폰 카메라로 비춰 받아요'))}</div>`);
    const now = $('#st-rail .rg-step.now');
    if (now) pointAt(now.querySelector('.rg-next, a.btn'), `st:${cur}`);
  }

  // 예시 모드에서 맨 위 판 상태를 바꿔 보기: my-apps.html?demo=passed · launched · empty
  function sampleApps() {
    const demo = new URLSearchParams(location.search).get('demo');
    const apps = D.myApps.map((a) => toRow({ ...a }));
    if (demo === 'empty' || demo === 'joined' || demo === 'tester') return []; // 처음 온 사람(그룹 가입 전 · 뒤) · 내 앱 없이 테스트만
    // 테스트 페이지 확인 전이라 멈춘 요청(맨 위에 하나 더)
    if (demo === 'none') return apps.filter((a) => ['recruiting', 'review'].includes(a.status)); // 할 일 없이 기다리기만
    if (demo === 'verify' || demo === 'nogroup') apps.unshift(toRow({ id: null, name: D.newApp.name, package_name: D.newApp.pkg, status: 'recruiting', started_at: null, testers: 0, done: 0 }, new Set()));
    // 테스트 페이지는 확인했고 폰 앱 로그인 전(2026-12-13): ?demo=nophone&phone=0
    if (demo === 'nophone') apps.unshift(toRow({ id: null, name: D.newApp.name, package_name: D.newApp.pkg, status: 'recruiting', started_at: null, testers: 0, done: 0 }, new Set([null])));
    // 모집을 닫은 앱(2026-12-13): 12명 전인 모집 중 앱을 닫은 것으로
    if (demo === 'closed') apps.forEach((a) => { if (a.status === 'recruiting') Object.assign(a, { status: 'closed', joined: 9, testers: 9, ready_on: null }); });
    // 06 모집 중(2026-12-16 C8): 참여 7 · 설치 5 · 챙길 사람 1이라 할 일. gather0 은 챙길 사람이 없어 표에만
    if (demo === 'gather' || demo === 'gather0') apps.forEach((a) => { if (a.status === 'recruiting') Object.assign(a, { joined: 7, testers: 7, ready_on: null }); });
    if (demo === 'passed' || demo === 'launched') {
      const ready = apps.find((a) => a.status === 'ready');
      if (ready) apps.splice(apps.indexOf(ready), 1);
      if (demo === 'launched') {
        const p = apps.find((a) => a.status === 'done');
        if (p) { p.status = 'launched'; p.launched_at = new Date(Date.now() - 3600000).toISOString(); }
      }
    }
    return apps;
  }
  // 예시 오늘(app_home 모양): 설치 전 하나 · 세는 중 하나 · 갚을 차례 하나
  function sampleHome(demo) {
    if (['none', 'empty', 'joined'].includes(demo)) return { testing: [], owe: [], newest: D.browse.slice(0, 6) };
    const iso = (d) => new Date(Date.now() + d * 86400000).toISOString();
    if (demo === 'tester') { // 내 앱 없이 남의 앱만 테스트하는 사람(갚을 차례는 없다)
      return {
        testing: [
          { request_id: 's3', app: '오늘 뭐 먹지', owner: '가을', package_name: 'kr.sample.lunch', state: 'todo', days: 0, ends_at: null, is_repay: false },
          { request_id: 's8', app: '영수증 정리', owner: '별', package_name: 'kr.sample.receipt', state: 'keeping', days: 3, ends_at: iso(11), is_repay: false, stop: 6, installed: 8 },
        ],
        // 14일은 채웠고 앱은 아직 신청 전(2026-12-09)
        holding: [{ request_id: 's9', app: '걷기 기록', owner: '바람', package_name: 'kr.sample.walk', stop: 7, ready_on: iso(5), applied_at: null }],
        owe: [], newest: D.browse.slice(0, 6), helped: 2,
        // 새 버전(2026-12-11): 세는 중인 앱에 받을 수 있는 새 버전
        new_versions: [{ request_id: 's8', app: '영수증 정리', owner: '별', package_name: 'kr.sample.receipt', latest: '1.1.0', installed: '1.0.9', behind: true }],
      };
    }
    // 기다리기만 하면 돼요가 긴 사람(2026-12-16): ?demo=wait 는 테스트 중인 남의 앱 24개 · 14일 채움 2개 · 업데이트 하나
    const many = demo === 'wait' ? D.browse.concat(D.browse, D.browse).slice(0, 24).map((b, i) => ({
      request_id: `w${i}`, app: b.app, owner: b.owner, package_name: b.package_name || `kr.sample.w${i}`, state: 'keeping',
      days: 13 - Math.floor(i / 2), ends_at: iso(1 + Math.floor(i / 2)), is_repay: i % 3 === 1,
      // 앱 단계(2026-12-17): 모으는 중 · 신청 예정 · 곧 신청 · 심사 중을 섞어 보임
      stop: [6, 7, 8, 9][i % 4], ready_on: i % 4 === 1 ? iso(4 + (i % 5)) : null, applied_at: i % 4 === 3 ? iso(-1) : null,
      installed: i % 4 === 0 ? 4 + (i % 7) : 13, // 이 앱 설치 수(2026-12-17 keep14 A: 12명 전이면 '설치 n/12')
    })) : [];
    return {
      testing: [
        { request_id: 's3', app: '오늘 뭐 먹지', owner: '가을', package_name: 'kr.sample.lunch', state: 'todo', days: 0, ends_at: null, is_repay: false },
        { request_id: 's8', app: '영수증 정리', owner: '별', package_name: 'kr.sample.receipt', state: 'keeping', days: 3, ends_at: iso(11), is_repay: true, stop: 7, ready_on: iso(6), installed: 12 },
        ...many,
      ],
      holding: demo === 'wait' ? [
        { request_id: 's9', app: '걷기 기록', owner: '바람', package_name: 'kr.sample.walk', stop: 7, ready_on: iso(5), applied_at: null, installed: 14 },
        { request_id: 's10', app: '하루 한 줄', owner: '솔', package_name: 'kr.sample.oneline', stop: 9, ready_on: iso(-3), applied_at: iso(-2), installed: 15 },
      ] : [],
      // 갚을 시계(2026-12-10): 보통은 1일 5시간 남음, ?demo=late 는 2일을 넘겨 내 모집이 멈춘 때
      owe: [{ request_id: 's7', app: '독서 타이머', owner: '나무', package_name: 'kr.sample.reading', seats: 20, testers: 9,
        due_at: iso(demo === 'late' ? -0.2 : 1.21), late: demo === 'late',
        // 그 사람 다른 앱(2026-12-11 '이 앱은 안 할래요' → 다른 앱으로 갚기)
        others: [{ request_id: 's7b', app: '산책 기록', package_name: 'kr.sample.stroll', icon_path: null, testers: 6, seats: 15 }] },
      // 안 갚은 사람 3명(2026-12-12): ?demo=cap 은 갚을 차례가 셋이라 2일 전인데도 내 모집이 멈춘 때
      ...(demo === 'cap' ? [
        { request_id: 's5', app: '가계부 한 줄', owner: '달', package_name: 'kr.sample.ledger', seats: 15, testers: 10, due_at: iso(1.6), late: false, others: [] },
        { request_id: 's6', app: '타자 연습', owner: '하람', package_name: 'kr.sample.typing', seats: 20, testers: 11, due_at: iso(1.9), late: false, others: [] },
      ] : [])],
      hold: demo === 'late' ? 'late' : demo === 'cap' ? 'cap' : null,
      // 설치 안 됨 멈춤(2026-12-16): ?demo=cant 는 모집 중인 첫 내 앱이 멈춘 때
      mine: D.myApps.filter((a) => a.status === 'recruiting' && a.started_at).map((a, i) => ({
        app_id: a.id, request_id: a.request_id, cant: demo === 'cant' && i === 0,
        installed: ['gather', 'gather0'].includes(demo) ? 5 : demo === 'closed' ? 7 : a.ready_on ? Math.max(a.testers, 12) : a.testers,
        care: demo === 'gather' ? 1 : 0,
      })),
      newest: [],
      // 업데이트 테스트(2026-12-09): 받기 전 하나 · 3일 쓰는 중 하나
      updates: demo === 'wait' ? [
        { join_id: 'j2', test_id: 'u2', app: '물 마시기', package_name: 'kr.sample.drink', owner: '구름', version_name: '2.1.0', state: 'using', days: 1, got_at: iso(-1), version: '2.1.0', commented: false, is_repay: false },
      ] : demo === 'update' ? [
        { join_id: 'j1', test_id: 'u1', app: '출근 알람', package_name: 'kr.sample.alarm', owner: '바다', version_name: '1.4.0', state: 'todo', days: 0, version: '1.3.2', commented: false, is_repay: false },
        { join_id: 'j2', test_id: 'u2', app: '물 마시기', package_name: 'kr.sample.drink', owner: '구름', version_name: '2.1.0', state: 'using', days: 1, version: '2.1.0', commented: false, is_repay: false },
      ] : [],
      update_owe: [],
      // 새 버전(2026-12-11): ?demo=newver
      new_versions: demo === 'newver' ? [{ request_id: 's8', app: '영수증 정리', owner: '별', package_name: 'kr.sample.receipt', latest: '1.1.0', installed: '1.0.9', behind: true }] : [],
      // 앱 주인이 버전 없이 알린 새 버전(2026-12-12): ?demo=newask
      update_asks: demo === 'newask' ? [{ participation_id: 'p-s8', request_id: 's8', app: '영수증 정리', owner: '별', package_name: 'kr.sample.receipt', installed: '1.0.9', asked_at: new Date(Date.now() - 3 * 36e5).toISOString() }] : [],
    };
  }
  // 오늘 읽기(2026-12-18 사용자 '웹 로딩이 느리다'): 모집 중인 앱처럼 boot가 로그인 확인 바로 뒤에 불러
  // 내 정보(profiles · devices)와 apps/index.json을 기다리지 않고 먼저 시작한다
  let myAppsEarly = null;
  const myAppsLoads = () => Promise.allSettled([api.myApps(), api.record(), api.pageOks(), api.home(), api.gate()]);
  async function initMyApps() {
    let apps;
    let failed = false;
    let P = D.poomasi;
    let H = { testing: [], owe: [], newest: [] }; // 오늘(app_home)
    let today = D.today;
    let browseRows = D.recruiting.map((r) => ({ request_id: r.request_id, app: r.name, testers: r.testers, seats: r.seats }));
    let gated = false; // 새 모집을 멈추게 하는 갚을 품앗이가 있는지(my_gate)
    // 읽는 동안 빈칸 대신 회색 자리(2026-12-15 사용자 '오늘·앱 상세도'): 오늘 판 · 내 앱 줄 둘 · 품앗이 칸 넷. 다 읽으면 지우고 그린다
    const qd = new URLSearchParams(location.search).get('demo');
    if (live || qd === 'loading') {
      $('#td').insertAdjacentHTML('beforebegin', '<div id="td-sk" class="sk-today" aria-hidden="true"><div class="sk-lines"><i class="s"></i><i></i></div>'
        + '<div class="sk-grid"><div class="panel sk-box"><i class="s"></i><i></i><i></i><i class="s"></i></div><div class="panel sk-box"></div></div></div>');
      $('#app-rows').innerHTML = '<div class="sk-rows" aria-hidden="true"><i></i><i></i></div>';
      $('#poomasi').innerHTML = '<div class="sk-lines" aria-hidden="true"><i class="s"></i></div><div class="sk-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
      if (qd === 'loading') return;
    }
    if (live) {
      const [appsRes, poomasiRes, okRes, homeRes, gateRes] = await (myAppsEarly || myAppsLoads());
      myAppsEarly = null;
      gated = gateRes.status === 'fulfilled' && Array.isArray(gateRes.value) && gateRes.value.length > 0;
      if (homeRes.status === 'fulfilled' && homeRes.value) H = homeRes.value;
      else console.warn('오늘 할 일을 불러오지 못했어요', homeRes.reason);
      const okIds = okRes.status === 'fulfilled' ? new Set(okRes.value.filter((x) => x.page_ok_at).map((x) => x.id)) : null;
      if (appsRes.status === 'fulfilled') apps = appsRes.value.map((a) => toRow(a, okIds, closedOf(H)));
      else { console.warn('내 앱을 불러오지 못했어요', appsRes.reason); toast(tr('내 앱을 불러오지 못했어요')); apps = []; failed = true; }
      if (poomasiRes.status === 'fulfilled') P = poomasiRes.value;
      else { console.warn('품앗이를 불러오지 못했어요', poomasiRes.reason); P = { owe: [], receive: [], repaying: [], finished: [], kept: 0, quit: 0 }; }
      today = fmtToday(new Date());
      if (apps.length && !todayLists(apps, H).todo.length) {
        const mine = new Set(apps.map((a) => a.request_id).filter(Boolean));
        // 이미 참여한 앱은 빼기(2026-12-07 전수 점검)
        try { H.newest = ((await api.browse()) || []).filter((r) => !mine.has(r.request_id) && !r.joined); } catch (err) { console.warn('모으는 앱을 불러오지 못했어요', err); }
      }
      if (appsRes.status === 'fulfilled' && !apps.length) {
        try { browseRows = ((await api.browse()) || []).filter((r) => !r.joined); } catch (err) { console.warn('모으는 앱을 불러오지 못했어요', err); browseRows = []; }
      }
    } else {
      apps = sampleApps();
      H = sampleHome(new URLSearchParams(location.search).get('demo'));
      today = fmtToday(new Date()); // 예시 날짜도 오늘 기준이라 맞춘다
      const demo = new URLSearchParams(location.search).get('demo');
      if (['empty', 'joined'].includes(demo)) P = { owe: [], receive: [], repaying: [], finished: [], kept: 0, quit: 0 };
      else if (demo === 'tester') P = { ...D.poomasi, owe: [], repaying: [] };
      else if (demo === 'late') P = { ...D.poomasi, owe: D.poomasi.owe.map((o) => ({ ...o, due_at: new Date(Date.now() - 0.2 * 86400000).toISOString(), late: true })) };
    }
    if (new URLSearchParams(location.search).get('from') === 'apply') toast(tr('신청서는 테스터 모으기 요청을 올린 앱부터 볼 수 있어요'));
    const sk = $('#td-sk'); // 읽는 동안 회색 자리는 여기서 지운다(아래 시작하기도 오늘도 그 뒤에 그림)
    if (sk) sk.remove();
    // 내 앱은 없어도 테스트해 주는 앱(설치 전 · 세는 중 · 갚을 차례)이 있으면 시작하기 대신 오늘을 보여 준다
    // (2026-12-07 사용자 '남긴 두 가지도 고쳐줘': 앱이 없는 사람은 설치 할 일이 안 보였다). 내 앱 표는 비었다고 적고 등록으로
    const testerOnly = !apps.length && !failed && ((H.testing || []).length + (H.owe || []).length > 0);
    if (testerOnly) H.newest = live ? browseRows : H.newest;
    if (!apps.length && !failed && !testerOnly) {
      // 처음: 앱이 없으면 시작점만 보여 준다
      $('#apps-sec').hidden = true;
      drawStart(browseRows, today, false, H.helped || 0);
      // 그룹 페이지를 열면 체크가 풀리고, 체크하면 내 정보에 적은 뒤 02 '내 앱 올리기'로 넘어간다
      const sm = $('#st-rail');
      sm.addEventListener('click', (e) => verifyOpen(e, sm, ''));
      sm.addEventListener('change', async (e) => {
        const c = e.target.closest('input[type="checkbox"][data-do="vgroup"]');
        if (!c || !c.checked || !(await verifyGroup(c))) return;
        toast(tr('적었어요 · 이제 내 앱을 등록해요'));
        drawStart(browseRows, today, true, H.helped || 0);
      });
      return;
    }
    const late = lateOf(H);
    // 2일 전이라도 안 갚은 사람이 3명이면 모집이 멈춘다(2026-12-12). 내 앱 표의 '먼저 갚아요'는 밀린 것, 없으면 갚을 차례 전부
    const capL = H.hold === 'cap' ? oweAllOf(H) : [];
    capOwe = capL.length;
    const stopL = late.length ? late : capL;
    const ctx = {
      today, cur: 0, newest: H.newest || [], gate: gated, late,
      rec: apps.some((a) => ['recruiting', 'retest'].includes(a.status) && a.started_at),
      group: live ? !!(me && me.group_joined_at) : new URLSearchParams(location.search).get('demo') !== 'nogroup',
      redraw: () => { drawToday(apps, H, ctx); drawRows(); },
    };
    wireToday(apps, H, ctx);
    function drawRows() {
      const mOfH = mineOf(H);
      $('#app-count').textContent = apps.length;
      $('#app-rows').innerHTML = !apps.length
        ? '<div class="trow" role="row"><div role="cell" class="muted" style="grid-column:1/-1">내 앱을 불러오지 못했어요 · 잠시 뒤 다시 열어 주세요</div></div>'
        : apps.map((a, i) => {
        const sk = a.status === 'recruiting' && rowStop(a) === 7 ? 'counting' : a.status;
        const s0 = STATUS[sk] || STATUS.registered;
        // 여유 모집(2026-12-14): 12명이 모여도 모집 인원까지 받는다(목록에서도 다른 앱과 똑같이 보인다). 이름은 '더 받는 중'(2026-12-16 C7, '여유 모집'은 안의 말)
        const s = sk === 'counting' && a.joined < a.seats && !closedOf(H).has(a.id)
          ? { ...s0, nextT: tr('더 받는 중 {n}/{m}', { n: `<span class="mono">${a.joined}</span>`, m: a.seats }) } : s0;
        // 모집 중에는 설치 수로(07로 넘어가는 셈과 같다, app_home mine installed). 12를 넘으면 12/12 옆에 +n(2026-12-16 C7)
        const mi = mOfH(a);
        const tn = ['recruiting', 'retest', 'closed'].includes(a.status) && mi.installed != null ? mi.installed : a.testers;
        const plus = tn > 12 ? `<span class="tplus mono">+${tn - 12}</span>` : '';
        const q = a.id ? `?app=${encodeURIComponent(a.id)}` : '';
        const nc = s.nextColor || s.color;
        const href = a.status === 'launched' ? storeUrl(a.pkg) : s.href && s.href.startsWith('#') ? s.href : s.href && `${s.href}${q}`;
        const ext = a.status === 'launched' ? ' target="_blank" rel="noopener"' : '';
        // 밀린 갚을 차례가 있으면 모집 중인 앱은 멈춤, 신청 가능한 앱은 갚은 뒤(2026-12-10)
        // 출시 신청(ready)은 2일을 넘겼을 때만 잠긴다(안 갚은 사람 3명은 모집만 멈춤)
        const held = (late.length && ((['recruiting', 'retest'].includes(a.status) && a.started_at) || a.status === 'ready'))
          || (capL.length && ['recruiting', 'retest'].includes(a.status) && a.started_at);
        const cantH = !held && ['recruiting', 'retest'].includes(a.status) && cantOf(H).has(a.id || a.request_id); // 설치 안 됨 멈춤(2026-12-16): 출시 진행에서 까닭을 보고 고친 뒤 다시 열기
        const next = held
          ? `<a href="${swapHref(stopL[0].request_id, stopL[0].joined ? 'install' : 'owe')}" class="tnext" style="color:var(--amber);font-weight:700">${tr(a.status === 'ready' ? '먼저 갚아요' : '모집 멈춤 · 먼저 갚아요')} →</a>`
          : cantH
          ? `<a href="progress${q}" class="tnext" style="color:var(--amber);font-weight:700">${tr('모집 멈춤 · 설치 안 됨')} →</a>`
          : href && !s.info
          ? `<a href="${href}"${ext} class="tnext${nc === 'var(--lime)' ? ' act' : ''}" style="color:${nc};font-weight:${s.w}">${s.nextT || tr(s.next)}</a>`
          : `<span class="tnext tinfo">${s.nextT || tr(s.next)}</span>`;
        // '출시 단계' 칸은 뺐다(2026-12-06 사용자 '칸 빼줘': 줄마다 거의 같은 값이고 테스터·다음 할 일 칸과 겹쳤다). 단계는 위 오늘 카드와 출시 진행에 있다
        const est = estOf(a).map(([n, v, c]) => `<div><span class="k">${tr(n)}</span><span class="v${/^[\d.~\-–/ ]+$/.test(v) ? ' mono' : ''}" style="color:${c}">${tr(v)}</span></div>`).join('');
        // 앱 이름을 누르면 진행판(예시 모드는 예시 진행판)
        const nameHtml = `<a href="progress${q}" title="${esc(tr('출시 진행 보기'))}" translate="no">${esc(a.name)}</a>`;
        return `<div class="trow" role="row">`
          + `<div role="cell"><div class="tname">${nameHtml}</div><div class="mono tpkg" translate="no">${esc(a.pkg)}</div></div>`
          + `<div role="cell"><div class="mono tnum" style="color:${s.color}"><b class="cnt" data-n="${Math.min(tn, 12)}" data-d="${500 + i * 120}">${Math.min(tn, 12)}</b><span>/12</span>${plus}</div>${cells(12, Math.min(tn, 12), s.meter, (0.5 + i * 0.12).toFixed(2) + 's')}</div>`
          + `<div role="cell" class="est">${est}</div>`
          + `<div role="cell">${next}</div></div>`;
      }).join('');
    }
    ctx.redraw();
    $('#app-rows').querySelectorAll('.cnt').forEach((c) => countUp(c, 700, Number(c.dataset.d) || 0)); // 처음 한 번
    if (testerOnly) {
      // 테스트만 해 주고 내 앱은 아직: 빈 표 대신 '+ 새 앱 등록' 상자가 판을 채우고, 해 준 만큼 받는다는 것과
      // 운영자 첫 테스터 약속(시작하기 02와 같은 글)을 함께 적는다
      const sec = $('#apps-sec');
      sec.querySelector('[role="table"]').hidden = true;
      const add = sec.querySelector('a.add');
      add.classList.add('add-first');
      add.innerHTML = `<b class="add-t">${tr('아직 등록한 앱이 없어요')}</b>`
        + `<span class="first-t"><span>${(H.helped || 0) > 0
          ? tr('테스트해 준 앱 <span class="mono">{n}</span>개만큼 받아요 · 운영자도 첫 테스터로 참여해요', { n: H.helped })
          : tr('등록하면 운영자가 첫 테스터로 참여해요')}</span></span>`
        + `<span class="lime add-go">${tr('+ 새 앱 등록')}</span>`;
    }
    // 품앗이 판(2026-12-10 갚을 시계와 함께, 폰 내 기록과 같은 말): 숫자 칸 넷(갚을 차례 · 갚는 중 · 받을 차례 · 해 준 테스트).
    // 칸을 누르면 그 목록이 아래에 펼쳐진다(처음엔 비지 않은 첫 칸). 갚을 차례·갚는 중(설치 전)에는 남은 때나 주황 '기한 넘김'.
    // 전에는 네 묶음 목록에 '내가 해 줄 차례 · 나에게 해 줄 차례'처럼 긴 이름이 몰려 있었다(2026-12-09 판).
    const none = (t) => `<div class="prow"><span class="dim pm-none">${tr(t)}</span></div>`;
    const fin = P.finished || [];
    const owes = P.owe || [];
    const repaying = P.repaying || [];
    const receive = P.receive || [];
    // 모집 중인 내 앱이 있으면 받을 차례는 지금 갚을 차례다(2일 시계). 없으면 다음 앱을 올릴 때(2026-12-14 글 점검 W5)
    const recvNow = apps.some((a) => ['recruiting', 'counting', 'closed', 'paused', 'full'].includes(a.status));
    // 받을 차례도 갚을 차례처럼(2026-12-21 사용자 '받을 차례 숫자도 같은 방식으로'): 칸은 지금 내 앱으로 갚을 수 있는 사람(서버 receive의 now)만,
    // 나머지는 아래 흐린 한 줄. now가 없는 옛 서버면 모집 중인 내 앱이 있을 때 모두를 지금으로 본다
    const recvOk = receive.filter((x) => (x.now == null ? recvNow : x.now));
    const recvWait = receive.length - recvOk.length;
    // 갚는 중도 같은 방식(같은 날 사용자 '갚는 중 숫자도 같은 방식으로'): 칸은 지금 할 일이 있는 것(설치 전 · 다시 설치)만,
    // 설치해 두고 14일을 세는 것은 아래 한 줄(오늘 '기다리기만 하면 돼요'에 같은 줄이 있다)
    const repNow = repaying.filter((t) => t.state === 'todo' || t.missing || t.due_at);
    const repKeep = repaying.length - repNow.length;
    // 칸 숫자는 지금 갚을 수 있는 사람(그 사람 앱이 모집 중이라 갚을 앱이 있는 줄)만 센다(2026-12-21 사용자 '갚을 차례 26은 왜 26이야?' → '네, 바꿔').
    // 전에는 남은 설치를 모두 더해 운영자 계정이 26이었는데 지금 갚을 수 있는 건 1명이었다. 앱이 없는 사람은 목록 아래 흐린 한 줄
    const oweNow = owes.filter((o) => o.app);
    const oweWait = owes.length - oweNow.length;
    const oweN = oweNow.length;
    const keptN = P.kept != null ? P.kept : fin.length;
    const pmLists = {
      owe: () => owes.filter((o) => o.app).map((o) => `<div class="prow"><span class="pm-who"><b>${own(o.who)}${o.count > 1 ? ` <span class="mono dim">×${o.count}</span>` : ''}</b>`
          + (o.request_id
            ? `<a class="lime" href="${swapHref(o.request_id, 'owe')}" style="font-weight:700"><span translate="no">${esc(o.app)}</span> →</a>`
            : `<b class="lime" translate="no">${esc(o.app)}</b>`) + `</span><span class="pm-st">${dueBit(o)}</span></div>`).join('')
        + (oweN ? '' : none('지금 갚을 차례가 없어요'))
        // 지금 갚을 앱이 없는 사람은 흐린 한 줄로만(그 사람이 새 앱을 올리면 그때 갚을 차례, 칸 숫자에는 안 셈)
        + (oweWait ? `<div class="prow"><span class="dim pm-none">${tr('다음 앱이 생기면 · {n}명', { n: oweWait })}</span></div>` : ''),
      repaying: () => repNow.map((t) => `<div class="prow"><span class="pm-who"><b translate="no">${esc(t.app)}</b><span class="dim">${own(t.who)}</span></span>`
          + (t.state === 'todo' || t.due_at
            ? `<a href="${swapHref(t.request_id, 'install')}" class="pm-st">${t.due_at ? dueBit(t) : tr('설치 전')} →</a>`
            : `<a href="${swapHref(t.request_id, 'days')}" class="pm-st"><span class="mono">${Math.min(t.days || 0, 14)}/14</span> →</a>`) + '</div>'
          + (t.state === 'todo' ? '' : `<div class="prow pm-bar">${cells(14, Math.min(t.days || 0, 14), 'var(--text)', '.9s')}</div>`)).join('')
        + (repNow.length ? '' : none('지금 설치할 앱이 없어요'))
        + (repKeep ? `<div class="prow"><span class="dim pm-none">${tr('설치해 두고 14일 세는 중 · {n}개', { n: repKeep })}</span></div>` : ''),
      receive: () => (recvOk.length
        ? recvOk.map((x) => `<div class="prow"><b>${own(x.who)}${x.count > 1 ? ` <span class="mono dim">×${x.count}</span>` : ''}</b><span class="pm-st"><span class="muted">${tr('내 앱을 설치할 차례')}</span>${x.due_at ? ` · ${dueBit(x)}` : ''}</span></div>`).join('')
        : none('지금 받을 차례가 없어요'))
        + (recvWait ? `<div class="prow"><span class="dim pm-none">${tr('내 다음 앱이 생기면 · {n}명', { n: recvWait })}</span></div>` : ''),
      // 해 준 테스트(2026-12-11 사용자 '남은 작은 기능'): 그 앱이 스토어에 출시했으면 '출시 ↗'(플레이 스토어), 다섯 넘으면 '나머지 n개 보기'(서버는 최근 20개)
      kept: () => (fin.some((f) => f.launched) ? `<div class="prow"><span class="muted pm-none">${tr('그중 <b class="mono">{n}</b>개가 출시했어요', { n: fin.filter((f) => f.launched).length })}</span></div>` : '')
        + (pmAll ? fin : fin.slice(0, 5)).map((f, i) => `<div class="prow"${i === 5 ? ' data-pm-first' : ''}><span class="pm-who"><b translate="no">${esc(f.app)}</b><span class="dim">${own(f.owner)}</span></span>`
          + `<span class="pm-st muted">${f.launched && f.package_name ? extA(playStore(f.package_name), trc('출시', 'rec'), 'tlink pm-out') + ' · ' : ''}<span class="mono">${mdDot(new Date(f.done_at))}</span> ✓</span></div>`).join('')
        + (fin.length > 5 ? `<div class="prow"><button type="button" class="tlink pm-none" data-pm-all>${pmAll ? tr('접기') : tr('나머지 {n}개 보기', { n: fin.length - 5 })}</button></div>` : '')
        + (pmAll && keptN > fin.length ? `<div class="prow"><span class="dim pm-none">${tr('그 밖에 {n}개', { n: keptN - fin.length })}</span></div>` : '')
        + (fin.length ? '' : none('14일을 채우면 여기에 쌓여요'))
        + (P.quit ? `<div class="prow"><span class="dim pm-none">${tr('중간에 그만둔 테스트 {n}개', { n: P.quit })}</span></div>` : ''),
    };
    const pmTiles = [['owe', '갚을 차례', oweN], ['repaying', '갚는 중', repNow.length], ['receive', '받을 차례', recvOk.length], ['kept', '해 준 테스트', keptN]];
    let pmOn = (pmTiles.find(([, , n]) => n > 0) || pmTiles[0])[0];
    let pmAll = false; // 해 준 테스트 모두 보기
    const oweTone = owes.some((o) => o.late) ? ' late' : oweN ? ' due' : '';
    function drawPm() {
      $('#poomasi').innerHTML = `<div class="pm-top"><h2 class="ptitle">품앗이</h2><button type="button" class="tlink rs-again" data-rules>${tr('규칙 3가지 보기')}</button></div>`
        + `<div class="pm-tiles" role="tablist" aria-label="${esc(tr('품앗이'))}">${pmTiles.map(([k, label, n]) => `<button type="button" role="tab" class="pm-tile${k === 'owe' ? oweTone : ''}${k === pmOn ? ' on' : ''}" data-pm="${k}" aria-selected="${k === pmOn}">`
          + `<b class="mono" data-n="${n}">${n}</b><span>${tr(label)}</span></button>`).join('')}</div>`
        + `<div class="pm-list" role="tabpanel">${pmLists[pmOn]()}</div>`
        // 폰 앱 받기는 판 바닥에(2026-12-03 빈 곳 없이: 왼쪽 표가 길면 품앗이 판 아래가 비었다). 이미 있으면 뺀다(2026-12-16 B6)
        + (phoneApp ? '' : `<div class="pend">${qrBox(tr('안드메이트 폰 앱'), tr('내 모집 시작 · 설치 확인 · 갚기 확인에 필요해요'))}</div>`);
    }
    drawPm();
    $('#poomasi').querySelectorAll('.pm-tile b[data-n]').forEach((c) => countUp(c, 700, 300)); // 처음 한 번(판이 .3s 늦게 떠오름)
    $('#poomasi').addEventListener('click', (e) => {
      const pa = e.target.closest('[data-pm-all]');
      if (pa) {
        const top = pa.getBoundingClientRect().top;
        pmAll = !pmAll;
        drawPm();
        const nb = $('#poomasi [data-pm-all]');
        if (pmAll) showFrom(top, $('#poomasi [data-pm-first]'));
        else if (nb) nb.focus();
        return;
      }
      const b = e.target.closest('[data-pm]');
      if (!b || b.dataset.pm === pmOn) return;
      pmOn = b.dataset.pm;
      drawPm();
      const nb = $(`#poomasi [data-pm="${pmOn}"]`);
      if (nb) nb.focus();
    });
  }

  // ---------- 앱 등록 ----------
  const PKG = /^(?=.{3,150}$)[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/; // 서버도 150자까지(2026-12-07)
  // ---------- 내 테스트 페이지 확인 (앱 등록 03 · 테스터 모으기, 2026-12-03 '이대로 만들어') ----------
  // 그룹 주소 넣기는 본인 체크라 실제로 넣었는지 모른다. 앱 주인도 서비스 그룹에 가입하면 내 테스트 페이지를 열어 볼 수 있으니,
  // '테스터 되기'가 보이는 걸 확인한 앱만 모집을 시작한다(서버 mark_page_ok). 그룹·테스트 페이지를 열기 전엔 체크를 잠근다.
  const PAGE_OPENED = 'andmate-page-opened'; // 테스트 페이지를 연 앱의 패키지명
  // '테스터 되기'가 안 보일 때 볼 것(2026-12-10 멈춘 앱 셋 점검: 하나는 하루가 지나도 테스트 페이지가 'App not available'이었다).
  // 앱 등록 03(register.html에 같은 글) · 오늘 · 출시 진행 05 · 테스터 모으기에서 확인 전일 때만
  const notShown = () => `<details class="warn1"><summary>${tr("'테스터 되기'가 안 보이면")}<b>${tr('자세히 ›')}</b></summary><p>${tr('플레이 검토 중이면 보통 하루, 길면 7일 걸려요 · 나중에 확인해도 돼요. 오래 안 보이면 플레이 콘솔 비공개 테스트 ‘테스터’에 안드메이트 그룹이 있는지, 그룹에 가입한 계정으로 열었는지 봐요.')}</p></details>`;
  const vurl = (pkg) => `<div class="vurl mono" translate="no">play.google.com/apps/testing/${esc(pkg)}</div>`;
  // 잠긴 동안은 옆에 왜 잠겼는지 작게 적는다(2026-12-04 점검 12번: 이미 가입한 사람이 체크부터 누르려다 멈췄다). 풀리면 CSS가 숨긴다
  const lockedCheck = (open, key, text) => `<label class="check${open ? '' : ' off'}"><input type="checkbox" data-do="${key}"${open ? '' : ' disabled'}>${text}`
    + `<span class="lock-why">${tr(/page/.test(key) ? '테스트 페이지를 열면 풀려요' : '그룹 페이지를 열면 풀려요')}</span></label>`;
  // 두 줄: ① 그룹 가입 ② 테스트 페이지 열기 (v: { group, pageOk, pkg })
  function verifyRows(v) {
    const pkgOk = PKG.test(v.pkg || '');
    const g = v.group
      ? '<li class="st4 done"><span class="node mono">✓</span><div><div class="stitle">그룹 가입</div><div class="sdesc">가입함</div></div></li>'
      : '<li class="st4 cur"><span class="node mono">1</span><div><div class="stitle">그룹 가입</div><div class="sdesc">내 계정도 그룹에 있어야 열려요</div>'
        + `<div class="vact"><a href="${GROUP_PAGE}" target="_blank" rel="noopener" class="btn sm" data-open="group">그룹 페이지 열기<span aria-hidden="true">↗</span></a>`
        + lockedCheck(sessionStorage.getItem(GROUP_OPENED) === '1', 'vgroup', "'그룹 참여'를 눌렀어요") + '</div></div></li>';
    let p;
    if (v.pageOk) {
      p = `<li class="st4 done"><span class="node mono">✓</span><div><div class="stitle">테스트 페이지 열기</div><div class="sdesc">'테스터 되기'가 보였어요</div>${pkgOk ? vurl(v.pkg) : ''}</div></li>`;
    } else if (!v.group || !pkgOk) {
      p = '<li class="st4 wait"><span class="node mono">2</span><div><div class="stitle">테스트 페이지 열기</div><div class="sdesc">\'테스터 되기\'가 보이면 끝</div></div></li>';
    } else {
      p = '<li class="st4 cur"><span class="node mono">2</span><div><div class="stitle">테스트 페이지 열기</div><div class="sdesc">\'테스터 되기\'가 보이면 끝 · 누르지 않아도 돼요</div>'
        + `<div class="vact"><a href="${playTest(v.pkg)}" target="_blank" rel="noopener" class="btn sm" data-open="page">테스트 페이지 열기<span aria-hidden="true">↗</span></a>`
        + lockedCheck(sessionStorage.getItem(PAGE_OPENED) === v.pkg, 'vpage', "'테스터 되기'가 보여요") + `</div>${vurl(v.pkg)}</div></li>`;
    }
    return g + p;
  }
  // 그룹·테스트 페이지 링크를 누르면 그 체크를 푼다(링크는 그대로 새 탭에서 열린다)
  function verifyOpen(e, root, pkg) {
    const a = e.target.closest('a[data-open]');
    if (!a) return;
    const isGroup = a.dataset.open === 'group';
    sessionStorage.setItem(isGroup ? GROUP_OPENED : PAGE_OPENED, isGroup ? '1' : pkg);
    const c = root.querySelector(`input[data-do="${isGroup ? 'vgroup' : 'vpage'}"]`);
    if (c) { c.disabled = false; c.closest('.check').classList.remove('off'); }
  }
  // '그룹 가입'을 눌렀어요 → 내 정보에 적는다(예시 모드는 화면에서만)
  async function verifyGroup(c) {
    if (!live) return true;
    c.disabled = true;
    try {
      await api.groupJoined();
      if (me) me.group_joined_at = new Date().toISOString();
      return true;
    } catch (err) {
      c.checked = false;
      c.disabled = false;
      toast(saveError(err, '저장'));
      return false;
    }
  }

  async function initRegister() {
    const name = $('#app-name');
    const pkg = $('#app-pkg');
    const saved = $('#saved');
    const finish = $('#finish');
    const intro = $('#app-intro'); // 앱 소개(선택, 300자). 앱 상세에 보인다
    // 아이콘(선택): 고른 그림은 192px PNG로 줄여 두었다가 저장할 때 올린다. path는 저장된 것
    const icon = { path: null, blob: null, url: '' };
    let region = null; // 받을 수 있는 나라(선택): 'world' · 'kr'
    let editId = null; // ?app=… 이면 그 앱 정보를 고친다
    // 2026-12-04 사용자 'C로 만들어': 네 단계 중 지금 단계(cur)만 펼치고, 오른쪽 그림도 그 단계 것을 보인다.
    // 01 앱 정보 → 02 플레이 콘솔에 그룹 주소 → 03 내 테스트 페이지 확인(건너뛸 수 있음) → 04 모집 시작
    // 04에서 모집 인원·할 말을 정하고 누르면 앱 등록과 요청 올리기를 한 번에 한다(2026-12-04 '04에 넣어'). 테스터 모으기 화면은 요청을 고칠 때 쓴다.
    // 03 내 테스트 페이지 확인. 새 앱이나 패키지명을 바꾼 앱은 04 '등록하고 모집 시작'을 누를 때 확인을 같이 적는다.
    // 예시 모드: register.html?step=2 · demo=page(그룹 가입 뒤, 03) · done(다 끝, 04). 04의 갚을 품앗이는 &gate=0이면 없음
    const params = new URLSearchParams(location.search);
    const demo = live ? null : params.get('demo');
    let group = live ? !!(me && me.group_joined_at) : demo === 'page' || demo === 'done';
    let savedPkg = null; // 고치는 앱의 저장된 패키지명
    let okPkg = demo === 'done' ? D.newApp.pkg : null; // 서버에 확인이 적힌 패키지명
    let heldPkg = null; // 저장 전에 확인한 패키지명
    let cur = 1;
    let gate = null; // 새 요청을 멈추게 하는 갚을 품앗이(04)
    $('#pv-owner').innerHTML = tr('{owner}님 앱', { owner: ownMe() });
    if (live) {
      const id = appParam();
      if (id) {
        let a = null;
        try { a = await api.app(id); } catch (err) { console.warn('앱을 불러오지 못했어요', err); }
        if (a) {
          editId = a.id;
          savedPkg = a.package_name;
          if (a.page_ok_at) okPkg = a.package_name;
          name.value = a.name;
          pkg.value = a.package_name;
          intro.value = a.intro || '';
          icon.path = a.icon_path || null;
          region = a.regions || null;
          saved.checked = true;
          $('.ttl').textContent = tr('앱 정보 고치기');
          document.title = tr('안드메이트 · 앱 정보 고치기');
          // 고칠 때는 01에서 바로 저장한다. 04(모집)와 진행 막대는 숨긴다
          $('#next1').firstChild.textContent = tr('고친 내용 저장');
          $('#s4').hidden = true;
          $('#rg-prog').hidden = true;
          $('#del-row').hidden = false;
          // 확인 창을 그리기 전 기록을 읽는 동안 잠가 창이 두 개 뜨지 않게(2026-12-07)
          $('#del-open').addEventListener('click', async (e) => {
            const b = e.currentTarget;
            if (b.disabled) return;
            b.disabled = true;
            try { await openDelete(a); } finally { b.disabled = false; }
          });
        } else {
          toast(tr('앱을 찾지 못했어요 · 새로 등록해요'));
        }
      } else if (params.has('app')) { // 앱 id 모양이 아닌 주소
        toast(tr('앱을 찾지 못했어요 · 새로 등록해요'));
      } else if (params.get('from') === 'recruit') {
        toast(tr('테스터를 모으려면 먼저 앱을 등록해 주세요'));
      }
      if (!editId) {
        try { gate = await api.gate(); } catch (err) { console.warn('갚을 품앗이를 불러오지 못했어요', err); }
      }
    } else {
      const o = D.recruit.owe;
      if (params.get('gate') !== '0') gate = [{ who: o.who, app_name: o.app, days: o.days, request_id: o.request_id, ends_at: null, joined: false }];
      name.value = D.newApp.name;
      pkg.value = D.newApp.pkg;
      intro.value = D.newApp.intro || '';
      if (demo === 'page' || demo === 'done') saved.checked = true;
      cur = demo === 'done' ? 4 : demo === 'page' ? 3 : Math.min(4, Math.max(1, Number(params.get('step')) || 1));
      if (cur > 2) saved.checked = true;
    }
    if (intro.value.trim()) $('#intro-box').open = true;
    // ---------- 아이콘·나라 ----------
    const plus = $('#ico-pick').innerHTML;
    const pvDef = $('#pv-ico').innerHTML;
    const drawIcon = () => {
      const src = icon.url || iconUrl(icon.path);
      const img = src ? `<img src="${esc(src)}" alt="">` : '';
      $('#ico-pick').innerHTML = img || plus;
      $('#ico-pick').classList.toggle('set', !!img);
      $('#ico-del').hidden = !img;
      $('#pv-ico').innerHTML = img ? `<span class="tile" style="width:52px;height:52px;border-radius:12px">${img}</span>` : pvDef;
      const shotIco = $('#pc-turl') && $('#pc-turl').parentElement.querySelector('.sa-ico'); // 03 테스트 페이지 그림 속 아이콘(2026-12-14)
      if (shotIco) shotIco.innerHTML = img || esc(Array.from(name.value.trim() || tr('내 앱'))[0]);
      drawDash();
    };
    // 01 패키지명 그림: 적은 이름 · 패키지명 · 고른 아이콘을 따라간다(2026-12-18)
    const drawDash = () => {
      const p = pkg.value.trim();
      $('#pc-dshot').innerHTML = dashShot(name.value.trim() || tr('내 앱'), PKG.test(p) ? p : '', icon.url || iconUrl(icon.path));
    };
    $('#ico-pick').addEventListener('click', () => $('#ico-file').click());
    $('#ico-file').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (f.size > 10 * 1024 * 1024) { toast(tr('10MB 아래 그림을 골라 주세요')); return; }
      try {
        const blob = await squareIcon(f, 192);
        if (icon.url) URL.revokeObjectURL(icon.url);
        icon.blob = blob;
        icon.url = URL.createObjectURL(blob);
        drawIcon();
      } catch (err) {
        console.warn('그림을 읽지 못했어요', err);
        toast(tr('그림을 읽지 못했어요 · PNG나 JPG로 골라 주세요'));
      }
    });
    $('#ico-del').addEventListener('click', () => {
      if (icon.url) URL.revokeObjectURL(icon.url);
      icon.path = null;
      icon.blob = null;
      icon.url = '';
      drawIcon();
    });
    const regionBtns = Array.from(document.querySelectorAll('#region button'));
    const drawRegion = () => {
      regionBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === region)));
      // '한국만'이면 해외 회원 목록에서 빠진다(2026-12-15 해외 확장). 콘솔 '국가/지역'과 같게 고르면 된다
      $('#region-hint').textContent = region === 'kr' ? tr('해외 회원에게는 모집 중인 앱에 안 보여요 · 테스터가 줄어요') : '';
    };
    regionBtns.forEach((b) => b.addEventListener('click', () => {
      region = region === b.dataset.v ? null : b.dataset.v; // 한 번 더 누르면 안 적음으로
      drawRegion();
    }));
    drawIcon();
    drawRegion();
    $('#group-email').textContent = D.groupEmail;
    $('#pc-cshot').outerHTML = shotImg('testers', [1, 2, 3]); // 실제 캡처(2026-12-13)
    $('#pc-gurl').textContent = GROUP_PAGE.replace(/^https:\/\//, '');
    $('#pc-gshot').outerHTML = shotImg('group', 1); // 실제 캡처(2026-12-13)
    $('#pc-tshot').outerHTML = shotImg('test', 2, { name: name.value.trim() || tr('내 앱') });
    drawIcon(); // 그림 속 아이콘도 고른 아이콘으로
    $('#copy-group').addEventListener('click', () => copyText(D.groupEmail));
    // 04 먼저 갚을 품앗이: 있으면 그 사람 앱을 설치한 뒤 모집이 시작된다(2026-12-10, 전에는 14일 뒤).
    // joined면 참여는 했고 설치만 남았다. 맨 앞은 아직 참여하지 않은 것
    const gated = !!(gate && gate.length);
    if (gated) {
      const g = gate[0];
      $('#owe').hidden = false;
      $('#owe-text').innerHTML = gateText(gate);
      putPhoneLine($('#owe-text'));
      const go2 = $('#owe-go'); // 등록 중인 글이 날아가지 않게 새 탭으로 연다
      go2.href = swapHref(g.request_id, g.joined ? 'install' : 'owe');
      go2.firstChild.textContent = tr(g.joined ? '그 앱 보기' : '갚으러 가기');
    }
    // 04 모집 인원·할 말. 오른쪽 카드의 자리 막대도 같이 바뀐다(새 요청은 20명)
    const seats = seatNote(20, (n) => {
      $('#pv-seats').textContent = n;
      $('#pv-bar').innerHTML = seatBar(n, 0, { dims: cur === 4 });
    });
    const PIC = { 1: ['#pic1', '테스터에게 이렇게 보여요'], 2: ['#pic2', '플레이 콘솔에서는 여기예요'], 3: ['#pic3', '이렇게 보이면 돼요'], 4: ['#pic1', '이렇게 올라가요'] };
    const ok1Now = () => name.value.trim().length > 0 && PKG.test(pkg.value.trim());
    // 갈 수 있는 가장 먼 단계: 01이 덜 됐으면 01, 02 체크 전이면 02, 그다음은 04까지(03은 건너뛸 수 있다)
    const maxStep = () => (!ok1Now() ? 1 : !saved.checked ? 2 : 4);
    function update() {
      const n = name.value.trim();
      const p = pkg.value.trim();
      const pkgOk = PKG.test(p);
      const ok1 = n.length > 0 && pkgOk;
      const max = maxStep();
      if (cur > max) cur = max; // 이름·패키지명을 지우거나 02 체크를 풀면 그 단계로 돌아간다
      $('#pkg-hint').textContent = p && !pkgOk ? tr('점으로 나눈 영어 이름이에요. 플레이 콘솔의 패키지명과 똑같이 적어요') : ''; // 틀렸을 때만 보인다
      $('#pkg-hint').style.color = p && !pkgOk ? 'var(--lime)' : '';
      $('#pv-name').textContent = n || tr('앱 이름');
      $('#pc-turl').textContent = `play.google.com/apps/testing/${pkgOk ? p : 'kr.sample.app'}`;
      const shotNm = $('#pc-turl').parentElement.querySelector('.sa-nm'); // 03 테스트 페이지 그림 속 앱 이름(2026-12-14)
      if (shotNm) shotNm.textContent = n || tr('내 앱');
      const shotIc = shotNm && shotNm.closest('.pc-shot-in').querySelector('.sa-ico');
      if (shotIc && !shotIc.querySelector('img')) shotIc.textContent = Array.from(n || tr('내 앱'))[0];
      drawDash();
      const say = intro.value.trim();
      $('#intro-count').textContent = `${intro.value.length}/300`;
      $('#pv-intro').textContent = say;
      $('#pv-intro').hidden = !say;
      const okPage = pkgOk && (p === okPkg || p === heldPkg);
      const done = [null, ok1, saved.checked, okPage, false];
      for (let i = 1; i <= 4; i++) {
        const s = $('#s' + i);
        const open = i === cur;
        s.classList.toggle('now', open);
        s.classList.toggle('ahead', !open && i > max);
        const row = s.querySelector('.rg-row');
        row.disabled = open || i > max;
        row.setAttribute('aria-expanded', String(open));
        s.querySelector('.rg-body').hidden = !open;
        const no = $('#no' + i);
        no.className = `stepmk ${open ? 'now' : done[i] ? 'done' : 'ahead'}`;
        no.textContent = done[i] && !open ? '✓' : '';
        const seg = $('#seg' + i);
        seg.className = done[i] ? 'on' : open ? 'half' : '';
      }
      $('#sum1').innerHTML = cur !== 1 && ok1 ? own(n) : '';
      $('#sum2').textContent = cur !== 2 && saved.checked ? tr('넣음') : '';
      $('#sum3').textContent = cur === 3 ? '' : okPage ? tr('열림 확인') : cur === 4 ? tr('나중에') : '';
      $('#rg-no').textContent = cur;
      // 앱 정보 고치기: 패키지명을 그대로 두면 02 그룹 주소 · 03 확인(이미 됐으면)은 할 일이 없어 숨긴다(2026-12-16 웹 전체 점검 C 작은 것)
      if (editId) {
        const same = p === savedPkg;
        $('#s2').hidden = same;
        $('#s3').hidden = same && okPage;
      }
      // 03: 그룹 가입 → 테스트 페이지 열기. 확인 전이면 '나중에 할게요' 링크로 넘어갈 수 있다
      $('#verify').innerHTML = verifyRows({ group, pageOk: okPage, pkg: p });
      $('#verify-hint').hidden = okPage;
      // 확인 전이면 큰 단추 대신 '확인해야 모집이 시작돼요 · 나중에 할게요' 작은 링크(2026-12-14 등록 절차 점검:
      // '다음'과 같은 크기의 '나중에 할게요'가 그냥 넘어가는 길처럼 보여 확인 없이 등록한 주인이 있었다)
      const n3 = $('#next3');
      const later = !okPage && !editId;
      n3.hidden = later;
      $('#later3').hidden = !later;
      n3.firstChild.textContent = tr(editId ? '고친 내용 저장' : '다음');
      // 오른쪽 그림
      const [pic, title] = PIC[cur];
      ['#pic1', '#pic2', '#pic3'].forEach((q) => { $(q).hidden = q !== pic; });
      $('#pic-title').textContent = tr(title);
      $('#pic-link').hidden = cur !== 2;
      $('#pic1b').hidden = cur !== 1 || !!editId; // 앱 정보 고치기에서는 패키지명이 이미 맞다
      $('#pic-when').hidden = cur !== 4;
      const rulesRight = gated || !phoneOk(); // 왼쪽에 갚을 차례 · 폰 앱 받기가 더해져 길 때만 오른쪽으로
      $('#pic-rules').hidden = cur !== 4 || !!editId || !rulesRight;
      $('#swap-rules-l').hidden = rulesRight;
      $('#pv-bar').innerHTML = seatBar(seats.count(), 0, { dims: cur === 4 }); // 04에서만 '기준 12명' 눈금
      // 04: 갚을 품앗이가 있거나 03을 미뤘으면 요청만 올려 두고, 아니면 바로 모집
      startWhen(gated, okPage);
      // 바로 시작하지 않으면 단추 이름을 '등록만 해 두기'로, 바로 위에 아직 시작 전인 까닭을 한 줄(2026-12-14 등록 절차 점검:
      // 단계 이름 '모집 시작' · 그림 '이렇게 올라가요' 사이에서 '요청 올려 두기'만 달라 모집이 시작된 줄 알았다)
      const startsNow = !gated && okPage && phoneOk();
      finish.firstChild.textContent = tr(startsNow ? '등록하고 모집 시작' : '등록만 해 두기');
      const left = [gated && tr('갚을 앱 설치'), !okPage && tr('테스트 페이지 확인'), !phoneOk() && tr('폰 앱 로그인')].filter(Boolean);
      $('#held-t').hidden = startsNow;
      $('#held-left').textContent = left.length ? tr('{what} 뒤에 시작돼요', { what: left.join(' · ') }) : '';
      $('#held-go').hidden = okPage;
      // 폰 앱 로그인 전이면 QR · 폰 앱 받기(폰 폭은 단추만). 폰 앱이 있으면 테스트 페이지 확인도 폰 홈에서 하고 시작 전 알림도 푸시로 받는다
      const hp = $('#held-phone');
      hp.hidden = phoneOk();
      if (!phoneOk()) {
        const why = !okPage ? '로그인해 두면 테스트 페이지 확인도 폰에서 하고 알림도 받아요' : gated ? '로그인해 두면 알림도 폰으로 받아요' : '로그인하면 모집이 바로 시작돼요'; // 갚을 차례 칸이 이미 '폰 앱이 설치를 확인해요'를 말한다
        const html = qrBox(tr('안드메이트 폰 앱 받기'), tr(why), tr('폰 카메라로 비춰 받아요'));
        if (hp.innerHTML !== html) hp.innerHTML = html;
      }
      $('#first-t').hidden = !startsNow;
      // 맨 위 모집 시작 조건 셋(2026-12-17): 끝난 것 ✓ · 남은 것 회색 네모. 고칠 때는 모집과 상관없어 숨긴다
      $('#rg-cond').hidden = !!editId;
      if (!editId) {
        const mk = (ok, t, more) => {
          const html = `<span class="stepmk ${ok ? 'done' : 'ahead'}" aria-hidden="true">${ok ? '✓' : ''}</span><span>${tr(t)}</span>${more || ''}`;
          return { html, ok, label: `${tr(t)} · ${tr(ok ? '끝남' : '남음')}` };
        };
        [['#rgc-page', mk(okPage, '테스트 페이지 확인')],
          ['#rgc-phone', mk(phoneOk(), '폰 앱 로그인', phoneOk() ? '' : `<a href="${PLAY_APP}" target="_blank" rel="noopener" class="tlink">${tr('받기')}<span aria-hidden="true"> ↗</span></a>`)],
          ['#rgc-gate', mk(!gated, gated ? '갚을 앱 설치' : '갚을 차례 없음')]].forEach(([q, v]) => {
          const el = $(q);
          if (el.innerHTML !== v.html) el.innerHTML = v.html;
          el.classList.toggle('ok', v.ok);
          el.setAttribute('aria-label', v.label);
        });
      }
      finish.setAttribute('aria-disabled', String(!(ok1 && saved.checked)));
    }
    function go(n) {
      if (n === cur) return;
      if (n > maxStep()) {
        toast(tr(maxStep() === 1 ? '앱 이름과 패키지명을 먼저 적어 주세요' : '플레이 콘솔에 그룹 주소를 넣고 체크해 주세요'));
        return;
      }
      cur = n;
      update();
      // 펼친 단계가 화면 밖이면 그 단계 머리로(폰에서 '다음'을 누르면 아래 단계가 열린다)
      const r = $('#s' + n).getBoundingClientRect();
      if (r.top < 0 || r.top > innerHeight - 160) $('#s' + n).scrollIntoView({ block: 'start' });
      if (n === 1 && !name.value.trim()) name.focus({ preventScroll: true });
      else keepFocus($('#s' + n));
    }
    // 플레이 주소를 붙여 넣으면 패키지명만 남긴다(2026-12-05 스몰뎁 비교): …/details?id=kr.x.y · …/apps/testing/kr.x.y
    pkg.addEventListener('input', () => {
      const m = pkg.value.match(/[?&]id=([A-Za-z0-9._]+)/) || pkg.value.match(/\/apps\/(?:testing|internaltest\/\d+)\/([A-Za-z0-9._]+)/);
      if (m) pkg.value = m[1];
    });
    [name, pkg, intro].forEach((el) => el.addEventListener('input', update));
    [name, pkg].forEach((el) => el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#next1').click(); }
    }));
    saved.addEventListener('change', update);
    document.querySelectorAll('.rg-row').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));
    $('#next1').addEventListener('click', (e) => {
      e.preventDefault();
      if (editId) { save(); return; }
      if (!ok1Now()) {
        toast(tr('앱 이름과 패키지명을 먼저 적어 주세요'));
        (name.value.trim() ? pkg : name).focus();
        return;
      }
      go(2);
    });
    $('#next2').addEventListener('click', (e) => {
      e.preventDefault();
      if (!saved.checked) { toast(tr('넣고 나서 ‘셋 다 했어요’를 체크해 주세요')); return; }
      go(3);
    });
    $('#next3').addEventListener('click', (e) => { e.preventDefault(); if (editId) save(); else go(4); });
    $('#skip3').addEventListener('click', (e) => { e.preventDefault(); go(4); });
    $('#held-go').addEventListener('click', () => go(3));
    const step3 = $('#s3');
    step3.addEventListener('click', (e) => verifyOpen(e, step3, pkg.value.trim()));
    step3.addEventListener('change', async (e) => {
      const c = e.target.closest('input[type="checkbox"][data-do]');
      if (!c || !c.checked) return;
      const p = pkg.value.trim();
      if (c.dataset.do === 'vgroup') {
        if (!(await verifyGroup(c))) return;
        group = true;
        toast(tr('적었어요 · 이제 테스트 페이지를 열어 봐요'));
      } else if (live && editId && p === savedPkg) {
        // 이미 등록한 앱(패키지명 그대로)은 바로 적는다
        c.disabled = true;
        try {
          await api.markPageOk(editId);
          okPkg = p;
          toast(tr('확인했어요'));
        } catch (err) {
          c.checked = false;
          c.disabled = false;
          toast(saveError(err, '저장'));
          return;
        }
      } else {
        heldPkg = p;
      }
      update();
    });
    // 저장 전에 확인한 것을 적는다. 못 적어도 등록은 그대로(테스터 모으기에서 다시 확인할 수 있다). 적었으면 true
    const markHeld = async (id, p) => {
      if (heldPkg !== p) return false;
      try { await api.markPageOk(id); return true; } catch (err) { console.warn('테스트 페이지 확인을 적지 못했어요', err); return false; }
    };
    // 요청을 올린 뒤 알림: 갚을 품앗이 → 테스트 페이지 확인 → 오늘부터. '오늘'에 가서 6초 보인다(시작 전이면 그 할 일이 맨 위에 펼쳐져 있다)
    const postedSay = (pageOk) => tr(gated ? '등록했어요 · 모집은 갚을 앱을 설치하면 시작돼요'
      : !pageOk ? '등록했어요 · 모집은 테스트 페이지를 확인하면 시작돼요'
      : !phoneOk() ? '등록했어요 · 모집은 폰 앱에 로그인하면 시작돼요' : '등록했어요 · 오늘부터 모집해요');
    let busy = false;
    async function save() {
      if (!(ok1Now() && saved.checked)) {
        toast(tr(ok1Now() ? '플레이 콘솔에 그룹 주소를 넣고 체크해 주세요' : '앱 이름과 패키지명을 먼저 적어 주세요'));
        return;
      }
      // 처음 앱을 등록하는 회원은 품앗이 규칙을 한 번 보고 등록한다(2026-12-12)
      if (!editId && !rules.seen && !(await openRules({ go: tr('규칙을 확인했어요 · 등록하기') }))) return;
      if (!live) {
        toastNext(postedSay(heldPkg === pkg.value.trim() || okPkg === pkg.value.trim()), 'my-apps');
        return;
      }
      if (busy) return;
      busy = true;
      const row = { name: name.value.trim(), package_name: pkg.value.trim(), intro: intro.value.trim(), regions: region };
      try {
        // 새로 고른 아이콘은 저장할 때 내 폴더에 올린다
        if (icon.blob) {
          icon.path = await api.uploadIcon(icon.blob);
          icon.blob = null;
        }
        row.icon_path = icon.path;
        if (editId) {
          await api.updateApp(editId, row);
          await markHeld(editId, row.package_name);
          toast(tr('고친 내용을 저장했어요'));
          setTimeout(() => { location.href = 'my-apps'; }, 900);
        } else {
          const made = await api.createApp(row);
          const pageOk = await markHeld(made.id, row.package_name);
          // 앱은 등록됐는데 요청을 못 올렸으면 테스터 모으기에서 다시 올린다
          try {
            await api.createRequest({ app_id: made.id, seats: seats.count(), note: seats.note(), ask: seats.ask() });
          } catch (err) {
            console.warn('요청을 올리지 못했어요', err);
            toast(tr('등록했어요 · 요청은 테스터 모으기에서 다시 올려 주세요'));
            setTimeout(() => { location.href = `recruit?app=${encodeURIComponent(made.id)}`; }, 1400);
            return;
          }
          toastNext(postedSay(pageOk), 'my-apps');
        }
      } catch (err) {
        toast(saveError(err, editId ? '저장' : '등록', '이미 등록된 패키지명이에요'));
        busy = false;
      }
    }
    finish.addEventListener('click', (e) => { e.preventDefault(); save(); });
    update();
  }

  // ---------- 앱 지우기 (앱 정보 고치기 아래) ----------
  // 확인 창: 알림이 갈 테스터 수와 지우면 생기는 일을 먼저 보여 준다. 큰 버튼은 '그대로 두기'.
  async function openDelete(app) {
    let P = null;
    try { P = await api.progress(app.id); } catch (err) { console.warn('진행을 불러오지 못했어요', err); }
    const req = P && P.request;
    const ps = (P && P.participants) || [];
    const notify = req && req.status !== 'done' ? ps.filter((p) => p.state !== 'quit').length : 0;
    const unfinished = ps.filter((p) => p.state === 'todo' || p.state === 'keeping').length;
    const lines = [];
    if (notify) lines.push(tr('테스터 <b class="mono">{n}</b>명이 참여 중이에요. 지우면 이분들에게 <b>\'지워도 돼요\'</b> 알림이 가요.', { n: notify }));
    else if (req) lines.push(tr('지금 참여 중인 테스터는 없어요.'));
    if (unfinished) {
      lines.push(unfinished === notify
        ? tr('테스터들이 채운 날은 해 준 테스트로 세지 않아요. 미리 알려 주세요.')
        : tr('아직 14일을 못 채운 {n}명은 채운 날을 해 준 테스트로 세지 않아요. 미리 알려 주세요.', { n: unfinished }));
    }
    lines.push(tr(req ? '올린 요청과 신청서 초안도 함께 지워져요. 되돌릴 수 없어요.' : '지우면 되돌릴 수 없어요.'));
    lines.push(tr("패키지명을 잘못 적었다면 지우지 말고 '앱 정보 고치기'에서 고쳐도 돼요."));
    const bg = document.createElement('div');
    bg.className = 'dim-bg';
    bg.innerHTML = '<section class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="del-title">'
      + '<div class="today"><span class="dot" aria-hidden="true"></span>앱 지우기</div>'
      + `<h2 id="del-title" style="margin-top:12px;font-size:28px;line-height:38px;font-weight:800;letter-spacing:-0.03em">${tr('{app}{p} 지울까요?', { app: own(app.name), p: particle(app.name, '을', '를') })}</h2>`
      + `<ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>`
      + '<div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:12px">'
      + '<button type="button" class="btn" data-del="keep">그대로 두기</button><button type="button" class="btn2" data-del="go">지우기</button></div></section>';
    document.body.appendChild(bg);
    const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); $('#del-open').focus(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    let busy = false;
    bg.addEventListener('click', async (e) => {
      if (e.target === bg) { close(); return; }
      const b = e.target.closest('[data-del]');
      if (!b) return;
      if (b.dataset.del === 'keep') { close(); return; }
      if (busy) return;
      busy = true;
      try {
        await api.deleteApp(app.id);
        toast(tr('{app}{p} 지웠어요', { app: app.name, p: particle(app.name, '을', '를') }));
        setTimeout(() => { location.href = 'my-apps'; }, 900);
      } catch (err) {
        console.warn('지우지 못했어요', err);
        toast(err && err.code === 'P0001' && err.message ? err.message : tr('지우지 못했어요 · 잠시 뒤 다시 해 주세요'));
        busy = false;
      }
    });
    bg.querySelector('[data-del="keep"]').focus();
  }

  // ---------- 테스터 모으기 ----------
  async function initRecruit() {
    const R = D.recruit;
    // 모집 인원은 12~50명, 새 요청은 20명(추천). '다 차도 계속 받기'는 뺐다(2026-12-02 '이대로 만들어').
    const note = $('#note');
    let count;
    let testers = null; // 이미 모집 중이면 지금 참여한 사람 수
    let app = { name: D.newApp.name, package_name: D.newApp.pkg };
    let req = null; // 이미 올린 요청이 있으면 고친다
    let gate = null; // 새 요청을 멈추게 하는 갚을 품앗이
    let gated = false; // 갚을 앱을 설치해야 시작된다
    // 내 테스트 페이지 확인(2026-12-03): 확인 전엔 요청을 올려도 모집이 시작되지 않는다. 예시 모드는 recruit.html?demo=verify
    const demo = live ? null : new URLSearchParams(location.search).get('demo');
    let pageOk = demo !== 'verify';
    let group = live ? !!(me && me.group_joined_at) : true;
    if (live) {
      const id = appParam();
      try { app = id ? await api.app(id) : await api.latestApp(); } catch (err) { console.warn('앱을 불러오지 못했어요', err); app = null; }
      if (!app) { location.replace('register?from=recruit'); return; }
      // 갚을 품앗이를 먼저 본다(멈춰 있던 요청을 이제 시작할 수 있으면 이때 시작된다). 그다음 요청을 읽는다.
      try { gate = await api.gate(); } catch (err) { console.warn('갚을 품앗이를 불러오지 못했어요', err); }
      try { req = await api.request(app.id); } catch (err) { console.warn('요청을 불러오지 못했어요', err); toast(tr('올린 요청을 불러오지 못했어요')); }
      count = req ? req.seats : 20;
      if (req && req.started_at) {
        try {
          const row = (await api.myApps()).find((m) => m.id === app.id);
          if (row) testers = row.testers;
        } catch (err) { console.warn('참여한 사람 수를 불러오지 못했어요', err); }
      }
      note.value = req ? req.note : '';
      $('#ask').value = (req && req.ask) || '';
      if (req) $('#post').firstChild.textContent = tr('고친 내용 저장');
      if (req && req.started_at) {
        // 이미 모집 중
        const d = new Date(req.started_at);
        // 모집을 닫았으면 '모집 끝'(2026-12-13, 닫기 · 다시 열기는 출시 진행 06 · 07에서)
        showStart(d, tr('모집 시작한 날'), `${weekday(d)} · ${tr(req.status === 'recruiting' && req.closed_at ? '모집 끝' : (STATUS[req.status] || STATUS.recruiting).label)}`);
      }
      if (gate && gate.length && !(req && req.started_at)) {
        // 갚을 품앗이가 남아 새 요청이 멈춤: 그 사람 앱을 설치하면 바로 시작(2026-12-10, 전에는 14일 뒤).
        // 맨 앞은 아직 참여하지 않은 것, joined면 참여는 했고 설치만 남음
        const g = gate[0];
        $('#owe-text').innerHTML = gateText(gate);
      putPhoneLine($('#owe-text'));
        $('#owe-bar').hidden = true;
        gated = true;
        oweGo(g.request_id, !g.joined);
      } else if (req && req.started_at) {
        // 이미 모집 중이면 '먼저 갚을 품앗이'는 상관없어 판을 숨긴다(2026-12-07 전수 점검: 갚을 게 남았는데 '없어요'로 보였다)
        $('#owe-panel').hidden = true;
      } else {
        // 갚을 품앗이가 없음 → 올리면 바로 모집
        $('#owe-panel').classList.remove('now');
        $('#owe-st').className = 'st done';
        $('#owe-st').textContent = tr('✓ 없음');
        $('#owe-text').textContent = tr('갚을 차례가 없어요');
        $('#owe-bar').hidden = true;
        $('#phone').hidden = true;
      }
      pageOk = !!app.page_ok_at;
    } else if (demo === 'verify') {
      count = R.count;
      note.value = R.note;
      $('#ask').value = R.ask || '';
      $('#owe-panel').hidden = true;
    } else {
      count = R.count;
      note.value = R.note;
      $('#ask').value = R.ask || '';
      $('#owe-text').innerHTML = gateText([{ who: R.owe.who, app_name: R.owe.app }]);
      putPhoneLine($('#owe-text'));
      $('#owe-bar').hidden = true;
      oweGo(R.owe.request_id, true);
      gated = true; // 예시도 갚을 차례가 있으니 단추는 '올려만 두기'
      startWhen(true, true);
    }
    $('#app-name').textContent = app.name;
    $('#app-pkg').textContent = app.package_name;
    $('#crumb-app').textContent = app.name;
    const started = !!(req && req.started_at);
    // 시작 예상 칸: 갚을 품앗이 → 내 테스트 페이지 확인 → 오늘 바로
    function drawStart() {
      // 새 요청 단추: 바로 시작하면 '모집 시작', 아니면 '올려만 두기'(2026-12-16 C10: 앱 등록 04처럼. 전에는 늘 '요청 올려 두기'였다)
      if (!req) $('#post').firstChild.textContent = tr(!gated && pageOk && phoneOk() ? '모집 시작' : '올려만 두기');
      if (started || !live && demo !== 'verify') return; // 이미 모집 중이거나 예시(위에서 채움)
      if (gated || !pageOk || !phoneOk() || !req) startWhen(gated, pageOk);
    }
    function drawVerify() {
      const show = !pageOk && !started;
      $('#verify-panel').hidden = !show;
      if (!show) return;
      const pkg = app.package_name;
      const say = '<p style="margin-top:16px;font-size:17px;line-height:26px;font-weight:600">테스트 페이지가 열려야 모집이 시작돼요</p>';
      $('#verify-body').innerHTML = group
        ? '<div style="margin-top:16px;display:flex;align-items:center;gap:16px 24px;flex-wrap:wrap">'
          + `<div style="flex:1;min-width:260px">${say.replace('margin-top:16px;', '')}${vurl(pkg)}</div>`
          + `<a href="${playTest(pkg)}" target="_blank" rel="noopener" class="btn2" data-open="page">테스트 페이지 열기<span aria-hidden="true">↗</span></a></div>`
          + `<div class="vact" style="margin-top:16px">${lockedCheck(sessionStorage.getItem(PAGE_OPENED) === pkg, 'vpage', "'테스터 되기'가 보여요")}</div>`
        : say + `<ol class="steps4">${verifyRows({ group, pageOk: false, pkg })}</ol>`; // 그룹 가입 전이면 두 줄로
      $('#verify-body').insertAdjacentHTML('beforeend', notShown());
    }
    const vp = $('#verify-panel');
    vp.addEventListener('click', (e) => verifyOpen(e, vp, app.package_name));
    vp.addEventListener('change', async (e) => {
      const c = e.target.closest('input[type="checkbox"][data-do]');
      if (!c || !c.checked) return;
      if (c.dataset.do === 'vgroup') {
        if (!(await verifyGroup(c))) return;
        group = true;
        toast(tr('적었어요 · 이제 테스트 페이지를 열어 봐요'));
        drawVerify();
        return;
      }
      if (live) {
        c.disabled = true;
        try {
          await api.markPageOk(app.id);
          app.page_ok_at = new Date().toISOString();
        } catch (err) {
          c.checked = false;
          c.disabled = false;
          toast(saveError(err, '저장'));
          return;
        }
        // 멈춰 있던 요청은 이때 시작된다(갚을 품앗이가 없으면)
        if (req) {
          try {
            req = await api.request(app.id);
            if (req && req.started_at) { // 모집 시작한 날로 다시 그린다
              toast(tr('확인했어요 · 오늘부터 모집해요'));
              setTimeout(() => location.reload(), 900);
              return;
            }
          } catch (err) { console.warn('요청을 다시 불러오지 못했어요', err); }
        }
      }
      pageOk = true;
      drawVerify();
      drawStart();
      toast(tr('확인했어요'));
    });
    drawVerify();
    drawStart();
    // 모집 인원·할 말 칸(seatNote)이 바뀔 때마다 게이지와 오른쪽 요약을 다시 그린다
    seatNote(count, (n) => {
      count = n;
      $('#gauge').innerHTML = seatBar(n, testers || 0, { big: true, dims: true });
      const fill = $('#fill');
      fill.hidden = testers === null;
      if (testers !== null) {
        const left = n - testers;
        fill.innerHTML = `<span>${tr('<span class="mono">{n}</span>명 참여 중', { n: `<span class="cnt" data-n="${testers}">${testers}</span>` })}</span><b>${left > 0 ? tr('{n}자리 남음', { n: left }) : tr('다 찼어요 · 모집 중인 앱에서 빠져요')}</b>`;
      }
      // 오른쪽: 모집 중인 앱 카드 모양 그대로(2026-12-16 웹 전체 점검 C11: 전에는 빈 큰 상자와 왼쪽을 되풀이하는 '있음/없음' 표였다)
      $('#rc-card').innerHTML = `<div style="display:flex;align-items:center;gap:14px"><span class="tile" style="width:52px;height:52px;border-radius:12px;font-size:24px">${tileOf(app.name, app.icon_path)}</span>`
        + `<div style="min-width:0"><div translate="no" style="font-size:18px;line-height:26px;font-weight:700">${esc(app.name)}</div><div class="muted" style="font-size:14px;line-height:20px">${tr('{owner}님 앱', { owner: ownMe() })}</div></div></div>`
        + (app.intro ? `<p class="rc-intro" translate="no">${esc(app.intro)}</p>` : '')
        + `<div class="pv-foot"><div style="display:flex;align-items:baseline;justify-content:space-between"><span class="label">${tr('참여')}</span><span class="mono" style="font-size:15px">${testers || 0}<span class="dim">/${n}</span></span></div>`
        + `<div style="margin-top:8px">${seatBar(n, testers || 0)}</div><div class="pv-pick">${tr('자세히 보기 →')}</div></div>`;
    });
    fxReveal([$('#gauge'), $('#fill')].filter(Boolean)); // 처음 한 번: 자리 막대가 차고 참여 수가 올라감
    let busy = false;
    $('#post').addEventListener('click', async (e) => {
      e.preventDefault();
      if (!live) { toast(demo === 'verify' ? tr('요청을 올려 뒀어요 · 테스트 페이지를 확인하면 시작돼요') : tr('요청을 올려 뒀어요 · {who}님 앱을 설치하면 시작돼요', { who: R.owe.who })); return; }
      if (busy) return;
      busy = true;
      const row = { seats: count, note: note.value.trim(), ask: ($('#ask') && $('#ask').value.trim()) || null };
      try {
        if (req) {
          await api.updateRequest(req.id, row);
          toast(tr('고친 내용을 저장했어요'));
          busy = false;
        } else {
          await api.createRequest({ app_id: app.id, ...row });
          toast(tr(gate && gate.length ? '요청을 올려 뒀어요 · 갚을 앱을 설치하면 시작돼요'
            : !pageOk ? '요청을 올려 뒀어요 · 테스트 페이지를 확인하면 시작돼요'
            : !phoneOk() ? '요청을 올려 뒀어요 · 폰 앱에 로그인하면 시작돼요' : '요청을 올렸어요 · 오늘부터 모집해요'));
          setTimeout(() => { location.href = 'my-apps'; }, 900);
        }
      } catch (err) {
        toast(saveError(err, '저장', '이미 요청을 올린 앱이에요'));
        busy = false;
      }
    });
  }

  // ---------- 신청서 ----------
  // 실제 로그인이면 기록(my_apply)으로 답 초안을 만든다. 사실만 넣고, 알 수 없는 것은 '직접 쓰기'로 남긴다.
  const APPLY_STATE = {
    ready: { line: '신청 가능', title: '신청서 답 초안이 준비됐어요' },
    review: { line: '심사 중', title: '심사 결과를 기다리고 있어요' },
    done: { line: '심사 통과', title: '심사를 통과했어요' },
    recruiting: { line: '신청 가능 전', title: '신청서 답 초안을 미리 볼 수 있어요' },
    retest: { line: '추가 테스트 중', title: '14일 더 테스트하고 다시 신청해요' },
  };
  const writeQ = (ko, en, srcKo = '', srcEn = '') => ({
    write: true,
    ko: { q: ko, ph: '직접 써 주세요', src: srcKo },
    en: { q: en, ph: 'Write this yourself', src: srcEn },
  });
  const TIP_FEATURES = { ko: '콘솔은 테스터가 써 본 기능도 물어요 · 붙여 넣은 뒤 한 줄 덧붙여요', en: 'The console also asks which features testers used · Add a line after pasting' };
  // cms: 받은 의견과 내 답장(my_comments, 2026-12-11). 답장 수는 '받은 의견' 답에, 답장은 '테스트 뒤 고친 점' 아래 참고로 넣는다
  // 써 보니 어땠나요(2026-12-14): 고르기만 남긴 답도 받은 의견으로 세고, 고르기 수 · '고쳤어요'로 적은 의견을 답에 넣는다
  function applyFromRecord(rec, cms = []) {
    const replied = cms.filter((c) => c.reply && c.comment);
    const rn = cms.filter((c) => c.reply).length;
    const n = rec.testers;
    const m = rec.done;
    const k = cms.length || rec.comments; // 답한 사람(고르기 · 한 줄 가운데 하나라도)
    const d = rec.test_days || 0;
    const g = rec.gather_days;
    const texts = cms.filter((c) => c.comment).map((c) => c.comment);
    const quotes = (texts.length ? texts : rec.comment_list || []).slice(0, 2);
    // 써 보니 어땠나요 B(2026-12-15): 문제 고르기 수(사람마다 여럿) · 주요 기능을 끝까지 쓰거나 여러 번 쓴 사람 · 무엇을 하다가 예시
    const fc = { none: 0, confused: 0, slow: 0, bug: 0 };
    cms.forEach((c) => issuesOf(c).forEach((i) => { if (fc[i] != null) fc[i] += 1; }));
    const deep = cms.filter((c) => c.used === 'one' || c.used === 'many').length;
    const usedN = cms.filter((c) => c.used).length;
    const feelKo = [fc.none && `${fc.none}명은 문제가 없었다고`, fc.bug && `${fc.bug}명은 오류나 멈춤이 있었다고`, fc.slow && `${fc.slow}명은 느리거나 버벅였다고`, fc.confused && `${fc.confused}명은 헷갈린 곳이 있었다고`].filter(Boolean);
    const feelEn = [fc.none && `${fc.none} had no problems`, fc.bug && `${fc.bug} hit an error or freeze`, fc.slow && `${fc.slow} found it slow or laggy`, fc.confused && `${fc.confused} found something confusing`].filter(Boolean);
    const whats = cms.filter((c) => c.what).map((c) => c.what).slice(0, 2);
    const andEn = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0] || '');
    const fixed = cms.filter((c) => c.fixed_at);
    const vers = [...new Set(fixed.map((c) => c.fixed_version).filter(Boolean))];
    const fixedQ = fixed.filter((c) => c.comment).slice(0, 2);
    const ask = rec.ask;
    const fromRec = (ko, en) => ({ ko: `기록에서 가져온 내용이에요 · ${ko}`, en: `From your records · ${en}` });
    const s1 = fromRec('테스터 수, 참여 기간', 'tester count, test period');
    const s2 = fromRec('설치 기록, 한 줄 의견', 'installs, one-line comments');
    const s5 = fromRec('모집 기간', 'recruiting period');
    const questions = [
      {
        key: 'recruit',
        ko: { q: '테스터는 어떻게 모았나요?', a: `안드로이드 개발자들이 서로의 앱을 테스트해 주는 서비스(안드메이트)에서 테스터 ${n}명을 모았어요. ${d}일 동안 이어서 비공개 테스트를 했어요.`, src: s1.ko },
        en: { q: 'How did you recruit testers?', a: `We recruited ${n} testers through AndMate, a service where Android developers test each other's apps. The closed test ran for ${d} days in a row.`, src: s1.en },
      },
      {
        key: 'took_part',
        // 콘솔은 '모든 기능을 써 봤는지, 실제 사용자와 어떻게 달랐는지'도 묻는다(구글 14151465). 안드메이트는 모르니 덧붙일 것만 한 줄로(tip, 2026-12-09)
        ko: { q: '테스터들은 어떻게 참여했나요?', a: (k ? `${n}명 가운데 ${m}명은 14일 내내 앱을 설치해 두었고, ${k}명은 써 본 뒤 어땠는지 답했어요.` : `${n}명 가운데 ${m}명은 14일 내내 앱을 설치해 두었어요.`)
          + (usedN ? ` 얼마나 써 봤는지 답한 ${usedN}명 가운데 ${deep}명은 주요 기능을 끝까지 쓰거나 여러 번 썼어요.` : ''), src: s2.ko, tip: TIP_FEATURES.ko },
        en: { q: 'How did testers take part?', a: (k ? `${m} of the ${n} testers kept the app installed for all 14 days, and ${k} told us how it went after trying it.` : `${m} of the ${n} testers kept the app installed for all 14 days.`)
          + (usedN ? ` Of the ${usedN} who said how much they used it, ${deep} used a main feature end to end or used it several times.` : ''), src: s2.en, tip: TIP_FEATURES.en },
      },
      k ? {
        key: 'feedback',
        // 묻는 방법 · 고르기 수 · 한 줄 예시 · 답장 수(2026-12-14). 구글은 의견을 어떻게 모았는지와 무엇을 받았는지를 본다
        ko: {
          q: '테스터에게서 어떤 의견을 받았나요?',
          a: `테스트 중에 안드메이트 테스트 화면으로 써 보니 어땠는지 물었고${ask ? `(앱에 맞춘 질문 '${ask}'도 함께)` : ''}, ${k}명이 답했어요.`
            + (feelKo.length ? ` 그 가운데 ${feelKo.join(', ')} 답했어요.` : '')
            + (whats.length ? ` 문제가 생긴 곳으로는 ${whats.map((c) => `'${c}'`).join(', ')} 같은 것을 알려 줬어요.` : '')
            + (quotes.length ? ` 남긴 의견으로는 ${quotes.map((c) => `'${c}'`).join(', ')} 같은 것이 있었어요.` : '')
            + (rn ? ` 의견 ${rn}개에는 직접 답장했어요.` : ''),
          src: `받은 의견 ${k}개에서 가져왔어요`,
        },
        en: {
          q: 'What feedback did you receive?',
          a: `During the test, AndMate's test page asked testers how the app went${ask ? ` (along with our own question, "${ask}")` : ''}, and ${k} answered.`
            + (feelEn.length ? ` ${andEn(feelEn)}.` : '')
            + (whats.length ? ` Where things went wrong, they told us: ${whats.map((c) => `"${c}"`).join(' and ')}.` : '')
            + (quotes.length ? ` Comments included ${quotes.map((c) => `"${c}"`).join(' and ')}.` : '')
            + (rn ? ` We replied to ${rn} of them.` : ''),
          src: `From the ${k} answers you received`,
        },
      } : { key: 'feedback', ...writeQ('테스터에게서 어떤 의견을 받았나요?', 'What feedback did you receive?', '아직 받은 한 줄 의견이 없어요', 'No one-line comments yet') },
      // 출시 진행에서 '고쳤어요'로 적은 의견이 있으면 그것으로 답 초안을 만든다(무엇을 어떻게 고쳤는지는 한 줄 덧붙이기)
      fixed.length ? {
        key: 'fix',
        ko: {
          q: '테스트 뒤에 무엇을 고쳤나요?',
          a: `테스터 의견 ${fixed.length}개를 보고 앱을 고쳤어요${vers.length ? `(${vers.join(', ')}에 반영)` : ''}.`
            + (fixedQ.length ? ` 고친 의견은 ${fixedQ.map((c) => `'${c.comment}'`).join(', ')} 같은 것이었어요.` : ''),
          src: `'고쳤어요'로 적은 의견 ${fixed.length}개에서 가져왔어요`,
          tip: '무엇을 어떻게 고쳤는지 한 줄 덧붙이면 좋아요',
        },
        en: {
          q: 'What did you change after the test?',
          a: `We fixed ${fixed.length} issue${fixed.length > 1 ? 's' : ''} raised by testers${vers.length ? ` (shipped in ${vers.join(', ')})` : ''}.`
            + (fixedQ.length ? ` For example: ${fixedQ.map((c) => `"${c.comment}"`).join(' and ')}.` : ''),
          src: `From the ${fixed.length} comment${fixed.length > 1 ? 's' : ''} you marked as fixed`,
          tip: 'Add a line on what you changed and how',
        },
      } : { key: 'fix', ...writeQ('테스트 뒤에 무엇을 고쳤나요?', 'What did you change after the test?', '받은 의견을 보고 고친 점을 직접 써 주세요 · 출시 진행에서 의견마다 \'고쳤어요\'를 적으면 여기 채워져요', "AndMate can't know what you changed, so write it yourself. Mark comments as fixed on the release progress page and they'll show up here."), refs: replied.slice(0, 3) },
      // 콘솔에서 고르는 칸(복사할 답 없음). 모집 기간은 고를 때 참고로만 보인다
      {
        key: 'ease',
        choice: true,
        ko: { q: '테스터를 모으기는 얼마나 쉬웠나요?', a: g != null ? `요청을 올린 뒤 ${g === 0 ? '하루 안에' : `${g}일 만에`} 테스터 12명이 모였어요` : '', src: s5.ko },
        en: { q: 'How easy was it to recruit testers?', a: g != null ? `12 testers joined ${g === 0 ? 'within a day' : `within ${g} days`} of posting the request` : '', src: s5.en },
      },
      { key: 'who', ...writeQ('누구를 위한 앱인가요?', 'Who is the app for?') },
      { key: 'help', ...writeQ('사람들에게 어떤 도움이 되나요?', 'How does it help people?') },
      { key: 'installs', choice: true, ko: { q: '첫해에 설치가 몇 번쯤 될까요?', a: '' }, en: { q: 'How many installs do you expect in the first year?', a: '' } },
      { key: 'ready', ...writeQ('출시할 준비가 됐다고 어떻게 판단했나요?', 'How did you decide it is ready to launch?') },
    ];
    const stats = [
      { label: { ko: '테스터', en: 'Testers' }, num: n, unit: { ko: '명', en: '' } },
      { label: { ko: '이어서 테스트한 날', en: 'Days in a row' }, num: d, unit: { ko: '일', en: '' } },
      { label: { ko: '14일 내내 설치해 둔 사람', en: 'Kept it all 14 days' }, num: m, unit: { ko: '명', en: '' } },
      { label: { ko: '받은 의견', en: 'Feedback answers' }, num: k, unit: { ko: '개', en: '' } },
    ];
    return { app: rec.app, stats, questions };
  }

  // 출시 신청(2026-12-04 사용자 '출시 신청부터'): 앱 등록처럼 지금 단계만 펼치고, 오른쪽은 그 단계의 콘솔 신청서 그림.
  // 01~03은 콘솔 신청서 세 쪽(테스트 정보 · 앱 정보 · 출시할 준비, 구글 도움말 기준)과 같은 순서로 질문을 나누고 그림 칸에 같은 번호를 단다.
  // 04는 '신청했어요'와 심사 결과. 예시 모드: apply?demo=review(심사 중) · done(통과) · recruiting(신청 가능 전) · retest(추가 테스트)
  const AP_PAGES = [['recruit', 'ease', 'took_part', 'feedback'], ['who', 'help', 'installs'], ['fix', 'ready']];
  // 콘솔 그림의 칸 이름(짧게)
  const AP_FIELD = { recruit: '테스터 모집 방법', ease: '모집 난이도', took_part: '테스터 참여', feedback: '받은 의견', who: '대상 사용자', help: '앱이 주는 가치', installs: '첫해 예상 설치 수', fix: '테스트 뒤 고친 점', ready: '출시 준비 판단' };
  async function initApply() {
    let A = D.apply;
    let rec = null; // 실제 기록(my_apply)
    let lang = EN ? 'en' : 'ko'; // 답 초안 언어. 영어 화면이면 영어 초안부터
    let typed = {}; // 직접 쓴 답. 실제 로그인이면 요청에 저장한다
    let saveTimer;
    const copied = new Set(); // 이번에 복사한 답(key). 콘솔은 '신청' 전에 나가면 답이 지워져서 한 번에 넣는다
    const demo = live ? null : new URLSearchParams(location.search).get('demo');
    if (live) {
      const appId = appParam();
      let rid = null;
      let askOf = null; // 앱 주인 질문(2026-12-14, 받은 의견 답에 넣는다)
      if (appId) {
        try { const r = await api.request(appId); rid = r && r.id; askOf = r && r.ask; } catch (err) { console.warn('요청을 불러오지 못했어요', err); }
      }
      // ?app=을 적었는데 그 앱의 요청을 못 찾으면 서버가 고른 다른 앱 신청서를 보이지 않는다(2026-12-07 전수 점검)
      if (new URLSearchParams(location.search).has('app') && !rid) { location.replace('my-apps?from=apply'); return; }
      try { rec = await api.apply(rid); } catch (err) { console.warn('신청서 기록을 불러오지 못했어요', err); }
      if (!rec) { location.replace('my-apps?from=apply'); return; }
      let cms = [];
      // 구글 플레이 검토 계정이 남긴 의견은 신청서 초안에 넣지 않는다(서버 bot, 2026-12-14)
      try { cms = ((await api.comments(rec.request_id)) || []).filter((c) => !c.bot); } catch (err) { console.warn('한 줄 의견을 불러오지 못했어요', err); }
      A = applyFromRecord({ ...rec, ask: askOf }, cms);
      typed = { ...(rec.answers || {}) };
    }
    const status = () => (rec ? rec.status : APPLY_STATE[demo] ? demo : 'ready');
    const sent = () => ['review', 'done'].includes(status()); // 콘솔에 이미 신청함
    // 2일을 넘긴 갚을 차례가 있으면 답 초안은 갚은 뒤에 열린다(2026-12-10 사용자 '네, 추천대로'). 예시는 ?demo=late
    const lateL = (rec && rec.late) || (demo === 'late' ? [{ who: '나무', app: '독서 타이머', request_id: 's7', joined: false }] : []);
    const locked = () => lateL.length > 0 && !sent();
    const lockHtml = () => `<li><span class="mk mono">1</span><div class="grow"><div class="t">${tr('먼저 갚아요')}</div>`
      + `<div class="s">${tr('2일을 넘긴 갚을 차례가 있어요 · 설치하면 답 초안이 바로 열려요')}</div>`
      + `<div class="as-owe">${lateL.map((l) => `<div class="row"><b>${own(l.who)}</b><span class="muted" translate="no">${esc(l.app)}</span>`
        + `<span class="amber">${tr('기한 넘김')}</span><a href="${swapHref(l.request_id, l.joined ? 'install' : 'owe')}" class="lime">${tr(l.joined ? '설치하러 가기' : '갚으러 가기')} →</a></div>`).join('')}</div>${phoneLine()}</div></li>`;
    const items = (p) => AP_PAGES[p - 1].map((k) => A.questions.find((q) => q.key === k)).filter(Boolean);
    const copyable = (p) => items(p).filter((q) => !q.choice);
    const pageDone = (p) => sent() || copyable(p).every((q) => copied.has(q.key));
    let cur = sent() ? 4 : 1;
    // 머리: 앱 · 지금 상태 한 줄과 제목
    function drawHead() {
      const stv = status();
      const st = APPLY_STATE[stv] || APPLY_STATE.recruiting;
      let line = tr(st.line);
      if (rec) {
        if (stv === 'ready' && rec.ready_on && sameDay(new Date(rec.ready_on), new Date())) line = tr('오늘 신청 가능');
        if (stv === 'review' && rec.applied_at) line = tr('심사 중 · {d} 신청함', { d: dayLabel(new Date(rec.applied_at)) });
        if (stv === 'retest' && rec.ready_on) line = tr('추가 테스트 중 · {d} 다시 신청 가능(예상)', { d: dayLabel(new Date(rec.ready_on)) });
        if (stv === 'recruiting' && rec.ready_on) line = tr('{d}부터 신청 가능 · 숫자는 그날 다시 맞춰져요', { d: dayLabel(new Date(rec.ready_on)) });
      } else if (stv === 'ready') line = tr('오늘 신청 가능');
      else if (stv === 'recruiting') line = tr('{d}부터 신청 가능 · 숫자는 그날 다시 맞춰져요', { d: dayLabel(addDays(new Date(), 9)) });
      // 아직 신청할 수 없을 때는 복사 단추를 흐리게(2026-12-16 D12: 지금 숫자로 복사해 두면 그날 숫자와 달라진다)
      document.body.classList.toggle('ap-pre', ['recruiting', 'retest'].includes(stv));
      // 흐린 복사도 눌린다. 밖의 테스터와 합쳐 먼저 신청하는 주인에게만 한 줄(2026-12-18, 추가 테스트는 먼저 적는 길이 없어 뺌)
      $('#ap-early').hidden = stv !== 'recruiting' || locked();
      $('#apply-state').textContent = locked() ? tr('2일을 넘긴 갚을 차례가 있어요') : line;
      $('#apply-title').textContent = locked() ? tr('갚으면 답 초안이 열려요') : tr(st.title);
    }
    const copyBtn = (q) => (copied.has(q.key)
      ? `<button type="button" class="btn2 sm on" data-copy="${esc(q.key)}">✓ ${tr('복사함')}</button>`
      : `<button type="button" class="btn2 sm" data-copy="${esc(q.key)}">${COPY}${tr('복사')}</button>`);
    // 왼쪽 질문 한 줄: 번호(그림과 같음) · 질문 · 답(기록에서 / 직접 쓰기 / 콘솔에서 고르기)
    function itemHtml(q, i) {
      const t = q[lang];
      const ui = EN ? 'en' : 'ko';
      let body;
      if (q.choice) {
        body = `<div class="ap-pick"><span class="st auto">${tr('콘솔에서 골라요')}</span>${t.a ? `<span translate="no" lang="${lang}">${esc(t.a)}</span>` : ''}</div>`;
      } else if (q.write) {
        body = `<textarea class="area" data-q="${esc(q.key)}" aria-label="${esc(t.q)}" maxlength="2000" translate="no" lang="${lang}" placeholder="${esc(t.src || t.ph)}">${esc(typed[q.key] || '')}</textarea>`
          // 테스트 뒤 고친 점: 내가 단 답장(최근 셋)을 참고로(2026-12-11)
          + (q.refs && q.refs.length ? `<div class="ap-refs"><div class="label">${tr('내 답장 · 참고')}</div>${q.refs.map((x) => `<p><span class="dim" translate="no">“${esc(x.comment)}”</span> → <span translate="no">${esc(x.reply)}</span></p>`).join('')}</div>` : '')
          + `<div class="ap-act"><span class="st now"><span class="sq" aria-hidden="true"></span>${tr('직접 쓰기')}</span>${copyBtn(q)}</div>`;
      } else {
        body = `<p class="answer" translate="no" lang="${lang}">${esc(t.a)}</p>`
          + (q[ui].tip ? `<p class="hint ap-tip">${esc(q[ui].tip)}</p>` : '')
          + `<div class="ap-act"><span class="srctag" title="${esc(q[ui].src || '')}">${tr('기록에서')}</span>${copyBtn(q)}</div>`;
      }
      return `<li><span class="mk mono">${i + 1}</span><div class="grow"><div class="t" translate="no" lang="${lang}">${esc(t.q)}</div>${body}</div></li>`;
    }
    // 오른쪽 콘솔 그림의 칸
    function fieldHtml(q, i) {
      const dots = (n) => `<div class="ap-dots">${'<span class="r"></span>'.repeat(n)}</div>`;
      const ctl = q.key === 'ease' ? dots(5) : q.key === 'installs' ? dots(4) : '<div class="ap-box"></div>';
      return `<div class="ap-f"><div class="ap-fl"><span class="pin mono">${i + 1}</span>${esc(tr(AP_FIELD[q.key]))}</div><div class="hl">${ctl}</div></div>`;
    }
    function update() {
      const stv = status();
      drawHead();
      const done = [null, pageDone(1), pageDone(2), pageDone(3), sent()];
      for (let i = 1; i <= 4; i++) {
        const sec = $('#s' + i);
        const open = i === cur;
        sec.classList.toggle('now', open);
        const row = sec.querySelector('.rg-row');
        row.disabled = open;
        row.setAttribute('aria-expanded', String(open));
        sec.querySelector('.rg-body').hidden = !open;
        const no = $('#no' + i);
        no.className = `stepmk ${open ? 'now' : done[i] ? 'done' : 'ahead'}`;
        no.textContent = done[i] && !open ? '✓' : '';
        $('#seg' + i).className = done[i] ? 'on' : open ? 'half' : '';
      }
      // 접힌 단계 오른쪽 한 줄: 복사한 수 → 다 복사함 / 이미 신청했으면 신청함
      for (let p = 1; p <= 3; p++) {
        const all = copyable(p);
        const c = all.filter((q) => copied.has(q.key)).length;
        $('#sum' + p).textContent = p === cur ? '' : sent() ? tr('신청함') : !c ? '' : c === all.length ? tr('다 복사함') : tr('{c}/{t} 복사', { c, t: all.length });
      }
      $('#sum4').textContent = cur === 4 ? '' : tr({ review: '심사 중', done: '통과', retest: '추가 테스트', recruiting: '신청 가능 전' }[stv] || '');
      $('#rg-no').textContent = cur;
      for (let p = 1; p <= 3; p++) $('#qs' + p).innerHTML = locked() ? lockHtml() : items(p).map(itemHtml).join('');
      document.querySelectorAll('#s1 .rg-next, #s2 .rg-next, #s3 .rg-next').forEach((b) => { b.hidden = locked(); });
      // 04: 상태마다 한 줄과 단추
      const say = {
        ready: '콘솔에서 ‘신청’을 눌렀으면 여기서도 눌러 주세요',
        recruiting: '12명이 14일을 채우면 눌러요',
        retest: '14일을 더 채우면 다시 눌러요',
        review: '심사 결과가 나오면 골라 주세요',
        // 안드메이트 폰 앱 자체는 테스터에게 '지워도 돼요'를 보내지 않는다(서버 _keep_pkg, 2026-12-14)
        done: rec && rec.package_name === SELF_PKG ? '심사를 통과했어요 · 이 앱은 테스터에게 ‘지워도 돼요’를 보내지 않아요' : '심사를 통과했어요 · 테스터에게 ‘지워도 돼요’ 알림이 갔어요',
      }[stv];
      $('#say4').textContent = say ? tr(say) : '';
      $('#applied').hidden = sent();
      // 신청 가능 전(모집 중)에도 먼저 신청했으면 적는다(출시 진행 '이미 신청했어요'와 같은 mark_applied_early, 두 번 눌러야). 추가 테스트 중은 그대로 잠김
      const early = stv === 'recruiting';
      $('#applied').setAttribute('aria-disabled', String(stv !== 'ready' && !early));
      $('#applied-desc').hidden = stv !== 'ready' && !early;
      $('#applied-desc').textContent = tr(early ? '밖의 테스터와 합쳐 먼저 신청했으면 지금 눌러도 돼요 · 모집이 닫히고 테스터에게 알림이 가요' : '누르면 테스터에게 알림이 가요');
      $('#result').hidden = stv !== 'review';
      const nx = $('#next10'); // 통과하면 다음은 10 정식 출시(출시 진행)
      nx.hidden = stv !== 'done' || !!(rec && rec.launched_at);
      nx.href = live && appParam() ? `progress?app=${encodeURIComponent(appParam())}` : 'progress';
      // 잘못 누른 신청 되돌리기(하루 안, 2026-12-15). 예시는 방금 신청한 것으로. 바뀔 때만 다시 그린다(두 번 누르기 도중에 풀리지 않게)
      const ubox = $('#unapply-box');
      const uh = stv === 'review' ? unapplyLine(rec ? rec.applied_at : new Date().toISOString(), 'unapply') : '';
      if (ubox.dataset.h !== uh) { ubox.innerHTML = uh; ubox.dataset.h = uh; }
      // 04 그림의 지금 자리: 신청 전 1 · 심사 중 2 · 통과면 다 ✓
      const at = { ready: 1, review: 2, done: 4 }[stv] || 0;
      document.querySelectorAll('#pic-after li').forEach((li, i) => {
        li.classList.toggle('done', i + 1 < at);
        li.classList.toggle('cur', i + 1 === at);
        li.querySelector('.mk').textContent = i + 1 < at ? '✓' : String(i + 1);
      });
      // 오른쪽 그림: 01~03 콘솔 신청서 그 쪽, 04 신청 뒤에 일어나는 일
      const form = cur <= 3;
      $('#pic-form').hidden = !form;
      $('#pic-after').hidden = form;
      $('#pic-link').hidden = !form;
      $('#pic-title').textContent = form ? tr('플레이 콘솔 신청서 {p}/3쪽', { p: cur }) : tr('신청 뒤에는');
      if (form) {
        document.querySelectorAll('#pc-tabs span').forEach((t) => t.classList.toggle('on', Number(t.dataset.p) === cur));
        $('#pc-fields').innerHTML = items(cur).map(fieldHtml).join('');
        $('#pc-btn').textContent = tr(cur === 3 ? '신청' : '다음');
        $('#pc-warn').hidden = cur !== 3;
      }
      const ui = EN ? 'en' : 'ko';
      $('#stats').innerHTML = A.stats.map((x) => `<div><div class="label">${esc(x.label[ui])}</div>`
        + `<div class="statv">${cntNum(x.num)}<span class="muted">${esc(x.unit[ui])}</span></div></div>`).join('');
      document.querySelectorAll('#lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.alang === lang)));
      $('#apply-app').textContent = A.app;
      $('#crumb-app').textContent = A.app;
      $('#pc-app').textContent = A.app;
    }
    function go(n) {
      if (n === cur) return;
      cur = n;
      update();
      const r = $('#s' + n).getBoundingClientRect();
      if (r.top < 0 || r.top > innerHeight - 160) $('#s' + n).scrollIntoView({ block: 'start' });
      keepFocus($('#s' + n));
    }
    async function reload(msg) {
      rec = await api.apply(rec.request_id);
      A = applyFromRecord(rec);
      if (sent()) cur = 4;
      update();
      toast(msg);
    }
    document.querySelectorAll('.rg-row').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));
    document.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); go(Number(b.dataset.next)); }));
    const rail = $('.rg-rail');
    rail.addEventListener('click', (e) => {
      const b = e.target.closest('[data-copy]');
      if (!b) return;
      const q = A.questions.find((x) => x.key === b.dataset.copy);
      const text = q.write ? (typed[q.key] || '').trim() : q[lang].a;
      if (!text) { toast(tr('먼저 써 주세요')); return; }
      copyText(text);
      copied.add(q.key);
      update();
    });
    // 직접 쓴 답 저장: 쓰다 멈추면 0.8초 뒤, 칸을 떠나거나 화면을 나갈 때는 바로(2026-12-07 전수 점검: 쓰자마자 나가면 끝 글이 사라졌다)
    const saveNow = () => {
      clearTimeout(saveTimer);
      saveTimer = null;
      return api.saveAnswers(rec.request_id, typed)
        .catch((err) => toast(err && err.code === '23514' ? tr('답이 너무 길어요 · 조금 줄여 주세요') : saveError(err, '직접 쓴 답을 저장')));
    };
    rail.addEventListener('input', (e) => {
      const key = e.target.dataset.q;
      if (!key) return;
      typed[key] = e.target.value;
      if (!live) return;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveNow, 800);
    });
    rail.addEventListener('change', (e) => { if (live && e.target.dataset.q && saveTimer) saveNow(); });
    addEventListener('pagehide', () => { if (live && saveTimer) saveNow(); });
    $('#lang').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-alang]');
      if (b) { lang = b.dataset.alang; update(); }
    });
    if (EN) $('#lang').prepend($('#lang [data-alang="en"]')); // 영어 화면은 English 단추가 앞
    // 적는 동안 단추를 잠그고, 적은 뒤 다시 읽기만 실패하면 화면을 새로 연다(2026-12-07 전수 점검: 실패 글이 떠서 또 눌렀다)
    const markThen = async (b, write, msg) => {
      b.disabled = true;
      try { await write(); } catch (err) { b.disabled = false; toast(saveError(err, '저장')); return; }
      try { await reload(msg); } catch (err) { toast(msg); setTimeout(() => location.reload(), 900); return; }
      b.disabled = false;
    };
    $('#applied').addEventListener('click', () => {
      const b = $('#applied');
      if (status() === 'recruiting') { // 밖의 테스터와 합쳐 먼저 신청함(2026-12-18)
        if (b.disabled || !armTwice(b, [b])) return;
        if (!live) { disarm(b); toast(tr('예시 화면이라 아직 알림을 보내지 않아요')); return; }
        disarm(b);
        markThen(b, () => api.markAppliedEarly(rec.request_id), tr('신청했다고 적었어요 · 모집을 닫았어요'));
        return;
      }
      if (status() !== 'ready') return;
      if (!live) { toast(tr('예시 화면이라 아직 알림을 보내지 않아요')); return; }
      markThen(b, () => api.markApplied(rec.request_id), tr('신청했다고 적었어요 · 결과가 나오면 골라 주세요'));
    });
    // 통과·떨어짐은 테스터에게 알림이 가고 되돌릴 수 없어 두 번 눌러야 적는다(출시 진행과 같게)
    $('#result').addEventListener('click', (e) => {
      const b = e.target.closest('[data-result]');
      if (!b || b.disabled) return;
      if (!armTwice(b, Array.from(document.querySelectorAll('#result [data-result]')))) return;
      if (!live) { disarm(b); toast(tr('예시 화면이에요')); return; }
      const passed = b.dataset.result === 'pass';
      markThen(b, () => api.markResult(rec.request_id, passed),
        tr(passed ? '심사 통과를 적었어요' : '떨어진 것을 적었어요 · 오늘부터 14일 더 테스트하고 다시 신청해요. 테스터들에게 부탁 알림을 보냈어요'));
    });
    $('#unapply-box').addEventListener('click', (e) => {
      const b = e.target.closest('#unapply');
      if (!b || b.disabled || !armTwice(b, [b])) return;
      if (!live) { disarm(b); toast(tr('예시 화면이에요')); return; }
      markThen(b, () => api.undoApplied(rec.request_id), tr('신청을 취소했어요 · 다시 모집 중이에요'));
    });
    update();
    if ($('#stats')) fxReveal([$('#stats')]); // 처음 한 번: 숫자가 올라감
  }

  // ---------- 밖의 화면 그림(출시 비서 · 오늘이 같이 쓴다) ----------
  // 누를 곳에 왼쪽 할 일과 같은 번호(pin)를 단다
  const CONSOLE = 'https://play.google.com/console';
  const pinOf = (x) => (x ? `<span class="pin mono">${x}</span>` : '');
  const extA = (href, label, cls, open) => `<a href="${href}" target="_blank" rel="noopener" class="${cls}"${open ? ` data-open="${open}"` : ''}>${tr(label)}<span aria-hidden="true"> ↗</span></a>`;
  // 한 번 짚기(2026-12-12 사용자 'C+E로 만들어', 폰 pointRing과 같게): 다음 누를 곳 둘레를 라임 선이 0.8초씩 두 번 짚고 멈춘다.
  // 같은 열쇠는 이 탭에서 한 번(화면을 다시 그려도 다시 안 움직임). 판이 올라오는 움직임(.rise)이 끝난 뒤, 탭이 보일 때만.
  // 애니메이션 줄이기면 안 한다. 단추는 모서리를 잘라 내서(clip-path) 둘레 선을 몸 위 따로 놓인 칸(.pt-ring)으로 그린다
  function pointAt(el, key) {
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const k = `am_pt:${key}`;
    if (sessionStorage.getItem(k)) return;
    setTimeout(() => {
      if (!el.isConnected || document.hidden || $('.dim-bg')) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      sessionStorage.setItem(k, '1');
      const d = document.createElement('div');
      d.className = 'pt-ring';
      d.setAttribute('aria-hidden', 'true');
      Object.assign(d.style, { left: `${r.left + scrollX - 7}px`, top: `${r.top + scrollY - 7}px`, width: `${r.width + 14}px`, height: `${r.height + 14}px` });
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 1700);
    }, 750);
  }
  const picHead = (label, linkHtml) => `<div class="rg-pic-h"><span class="label">${label}</span>${linkHtml || ''}</div>`;
  const pathHtml = (parts) => `<div class="path as-path">${parts.map((p, i) => (i ? '<i aria-hidden="true">›</i>' : '') + `<span${i === parts.length - 1 ? ' class="last"' : ''}>${tr(p)}</span>`).join('')}</div>`;
  const consoleHead = () => picHead(tr('플레이 콘솔에서는 여기예요'), extA(CONSOLE, '플레이 콘솔 열기', 'lime'));
  // 밖의 화면 실제 캡처(2026-12-13 사용자 '실제 화면과 언어도 안 맞고 실제와 다르면 오히려 더 혼동 · 실제 화면을 캡처해서' → '네, 바꿔').
  // 그린 그림(그룹 'andmate-testers' · '그룹 가입', 스토어 '설치' · '업데이트')을 실제 화면으로 바꿨다. 화면 언어에 맞는 캡처(-ko · -en, assets/shots/).
  // group: 회원이 아닌 계정으로 본 그룹 페이지 머리(이름만 실제 그룹 이름 'AndMate 테스터'로, 가입 단추는 실제 글 '그룹 참여' · 'Join group')
  // install · update: 에뮬레이터 플레이 스토어 앱(폰 앱이 여는 화면, 단추가 파랗다). test: 테스트 페이지는 계정 언어를 따라 영어 캡처뿐.
  // 계정 사진 · 이메일은 잘랐다. [파일, 너비, 높이, 누를 단추 자리 %(왼 · 위 · 너비 · 높이)]
  const SHOT = {
    group: { ko: ['group-join-ko', 760, 220, [46.8, 56.9, 23.5, 27.6]], en: ['group-join-en', 760, 220, [46.8, 56.9, 27.8, 27.6]] },
    test: { en: ['tester-mini', 760, 410, [6.3, 74.6, 39.1, 20.5]] },
    install: { ko: ['ps-install-ko', 760, 333, [4.6, 63, 78.6, 22.8]], en: ['ps-install-en', 760, 322, [4.6, 63.8, 78.6, 24]] },
    update: { ko: ['ps-update-ko', 760, 565, [51.4, 60.5, 44.1, 13.5]], en: ['ps-update-en', 760, 565, [51.4, 60.4, 44.1, 13.2]] },
    // 플레이 콘솔(2026-12-13, 운영자 콘솔을 760 폭으로 찍어 왼쪽 메뉴 · 계정 그림 · 다른 그룹 · 의견 메일 칸을 뺐다). 고리가 여럿이면 번호도 그 순서
    dash: { ko: ['pc-dash-ko', 695, 256, [[0.7, 74.2, 16.5, 23.4], [12.2, 58.6, 20.9, 10.9]]], en: ['pc-dash-en', 695, 254, [[0.7, 74.8, 18, 22.8], [12.2, 59.1, 20.9, 11]]] },
    testers: { ko: ['pc-testers-ko', 695, 426, [[23, 16.7, 12.2, 8.9], [8.3, 69.5, 44.9, 10.6], [87.6, 87.3, 11.8, 10.8, 'c']]], en: ['pc-testers-en', 695, 471, [[34.2, 15.1, 12.2, 8.1], [8.3, 66.5, 44.9, 9.6], [86.6, 88.5, 12.8, 9.8, 'c']]] },
    // 설치 안 됨 멈춤에서 고칠 곳(2026-12-16 웹 전체 점검 C1): 국가/지역 · 테스터 탭과 그룹 칸. 저장 단추에는 고리를 달지 않는다
    fix: { ko: ['pc-testers-ko', 695, 426, [[12.7, 16.7, 22.6, 8.9], [8.3, 69.5, 44.9, 10.6]]], en: ['pc-testers-en', 695, 471, [[13.4, 15.1, 33.2, 8.1], [8.3, 66.5, 44.9, 9.6]]] },
    apply: { ko: ['pc-prodreq-ko', 695, 345, [1.3, 84.1, 20, 14.5, 'c']], en: ['pc-prodreq-en', 695, 365, [1.3, 84.9, 29.1, 13.7, 'c']] }, // 'c': 번호를 고리 오른쪽 위 모서리에(옆 링크를 덮지 않게)
    result: { ko: ['pc-retest-ko', 695, 460, [1.9, 27.2, 91.2, 38]], en: ['pc-retest-en', 695, 500, [1.9, 28, 91.2, 35.4]] },
    prod: { ko: ['pc-prod-ko', 695, 185, [73.4, 3.2, 20, 24.9]], en: ['pc-prod-en', 695, 252, [49.6, 22.6, 27.1, 17.9]] },
  };
  // 캡처 속 앱 자리(2026-12-14 사용자 '샘플 앱으로 포토 디톡스를 해 놓으면 사용자가 더 헷갈리지 않을까' → '네, 바꿔'):
  // 운영자 앱(OMI · 포토 디톡스 · AndMate)으로 찍어서 할 일과 그림의 앱이 달랐다. 캡처에서 앱 아이콘 · 이름 · 개발자 줄을 흰색으로 지우고
  // 그 자리에 지금 그 할 일의 앱(아이콘 · 이름)을 얹는다. ico · name: [왼 · 위 · 너비 · 높이 %], name 뒤는 [글자 cqw, 줄 수, 'c' 가운데, 줄 높이]
  const UP_APP = { ico: [4.21, 18.94, 18.42, 24.78], name: [28.68, 20.35, 68.68, 23.89, 5.79, 2, '', 1.5] };
  const SHOT_APP = {
    'tester-mini': { ico: [42.63, 2.93, 14.74, 27.32], name: [5.26, 36.59, 89.47, 16.1, 6.05, 1, 'c', 1.3] },
    'tester-after-badge': { name: [3.95, 4.02, 92.1, 50.57, 6.84, 2, 'c', 1.18] },
    'ps-install-ko': { ico: [4.21, 26.43, 12.37, 28.23] },
    'ps-install-en': { ico: [4.21, 26.4, 12.37, 29.19] },
    'ps-update-ko': UP_APP,
    'ps-update-en': UP_APP,
  };
  const pct = ([l, t, w, h]) => `left:${l}%;top:${t}%;width:${w}%;height:${h}%`;
  // 앱 등록 01 '패키지명은 콘솔 대시보드에 있어요'(2026-12-18 사용자 '앱 등록할 때 오른쪽이 휑하다'): 운영자 앱 대시보드 캡처(pc-dash)의
  // 아이콘 · 이름 · 패키지명을 흰 칸으로 덮고 적은 앱을 얹는다(2026-12-14 캡처 속 앱 자리와 같은 까닭). 패키지명에 고리
  const DASH_AT = { ko: [256, 42.97, 59.38], en: [254, 43.31, 59.84] };
  const dashShot = (name, pkg, src) => {
    const lang = window.AM_LANG === 'en' ? 'en' : 'ko';
    const [h, nt, pt] = DASH_AT[lang];
    const ico = src ? `<img src="${esc(src)}" alt="">` : esc(Array.from(name)[0] || '');
    return `<div class="pc-shot"><div class="pc-shot-in pc-wide"><img src="assets/shots/pc-dash-${lang}.png" width="695" height="${h}" alt="" loading="lazy">`
      + `<span class="sa-cov" style="${pct([1.87, nt, 8.92, +(62 / h * 100).toFixed(2)])}"><span class="sa-ico" translate="no" style="font-size:4cqw">${ico}</span></span>`
      + `<span class="sa-name sa-wh" style="${pct([12.66, nt, 56.4, +(36 / h * 100).toFixed(2)])};font-size:3.74cqw;line-height:1.38"><span class="sa-nm" translate="no" style="-webkit-line-clamp:1">${esc(name)}</span></span>`
      + `<span class="sa-name sa-wh sa-pkg" style="${pct([12.66, pt, 56.4, +(26 / h * 100).toFixed(2)])};font-size:2.02cqw;line-height:1.5"><span class="sa-ring" translate="no">${pkg ? esc(pkg) : '<i class="sa-sk" style="margin:.3em 0"></i>'}</span></span>`
      + '</div></div>';
  };
  const shotApp = (f, app) => {
    const s = SHOT_APP[f];
    if (!s) return '';
    const name = (app && String(app.name || '').trim()) || '';
    const ico = s.ico ? `<span class="sa-ico" translate="no" style="${pct(s.ico)};font-size:${(s.ico[2] * 0.45).toFixed(2)}cqw">${name ? tileOf(name, app.icon) : ''}</span>` : '';
    const n = s.name;
    return ico + (n ? `<span class="sa-name${n[6] === 'c' ? ' c' : ''}" style="${pct(n)};font-size:${n[4]}cqw;line-height:${n[7] || 1.3}"><span class="sa-nm" translate="no" style="-webkit-line-clamp:${n[5]}">${name ? esc(name) : `<i class="sa-sk"></i>`}</span></span>` : '');
  };
  // pin: 고리마다 번호(0이면 번호 없이 고리만), null이면 고리도 없다. app: { name, icon } 캡처 속 앱 자리에 얹을 앱
  const shotImg = (kind, pin, app) => {
    const s = SHOT[kind];
    const [f, w, h, r] = s[window.AM_LANG === 'en' ? 'en' : 'ko'] || s.en;
    const pins = [].concat(pin);
    const wide = f.startsWith('pc-'); // 플레이 콘솔 캡처: 판 폭 그대로, 번호는 고리 오른쪽 가운데
    return `<div class="pc-shot"><div class="pc-shot-in${wide ? ' pc-wide' : ''}"><img src="assets/shots/${f}.png" width="${w}" height="${h}" alt="" loading="lazy">${shotApp(f, app)}`
      + (pin === null ? [] : Array.isArray(r[0]) ? r : [r]).map(([l, t, rw, rh, at], i) => {
        const side = wide && at !== 'c';
        return `<i class="pc-shot-ring" style="left:${l}%;top:${t}%;width:${rw}%;height:${rh}%"></i>`
          + (pins[i] ? `<span class="pc-shot-pin at${side ? ' pc-side' : ''}" style="left:${l + rw}%;top:${side ? +(t + rh / 2).toFixed(1) : t}%">${pinOf(pins[i])}</span>` : '');
      }).join('') + '</div></div>';
  };
  const SHOT_OF = { '테스터 되기': 'test', '설치': 'install', '업데이트': 'update' };
  const realCap = () => `<p class="pc-cap">${tr('실제 화면이에요')}</p>`; // 앱 자리는 지금 앱으로 바꿔 넣어서 '앱 이름만 달라요'는 뺐다(2026-12-14)
  // 창 하나: 위 줄은 브라우저 주소(bar) 또는 폰 플레이 스토어 앱(bar 없음), barPin은 그 줄에 다는 번호
  const shotWin = (kind, pin, bar, cls, barPin, cap, app) => `<div class="pc pc-win pc-real${cls ? ` ${cls}` : ''}" aria-hidden="true">`
    + (bar ? `<div class="pc-url mono" translate="no"${barPin ? ' style="gap:10px"' : ''}><span${barPin ? ' class="hl"' : ''}>${esc(bar)}</span>${pinOf(barPin)}</div>`
      : `<div class="pc-url pc-uapp"><span${barPin ? ' class="hl"' : ''}>${tr('폰 · 플레이 스토어 앱')}</span>${pinOf(barPin)}</div>`)
    + shotImg(kind, pin, app) + (cap === 'app' || cap === 'plain' ? realCap() : cap ? `<p class="pc-cap">${tr('실제 화면이에요')} · ${tr(cap)}</p>` : '') + '</div>';
  // 그룹 페이지('그룹 참여'에 pin, 주소 줄에 pinOpen)
  const picGroup = (pin, pinOpen) => picHead(tr('그룹 페이지에서는 여기예요'), extA(GROUP_PAGE, '그룹 페이지 열기', 'lime', 'group'))
    + `<div class="pc pc-win as-win pc-real" aria-hidden="true"><div class="pc-url mono" style="gap:10px"><span class="${pinOpen ? 'hl' : ''}" translate="no">${esc(GROUP_PAGE.replace(/^https:\/\//, ''))}</span>${pinOf(pinOpen)}</div>`
    + shotImg('group', pin) + realCap() + '</div>';
  // 내 테스트 페이지(주소 줄에 pinOpen, '테스터 되기'에 pinCheck)
  // 구글 테스트 페이지 그림은 실제 화면 캡처다(2026-12-12 사용자 '실제 문구 사진을 보여 주면서 · 실제 캡처 같은 걸': 그린 그림의 '테스터 되기'와
  // 실제 단추 'Become a tester'가 달라 다른 것처럼 보였다). 운영자 앱의 테스트 페이지를 폰 폭으로 찍어 이메일 줄만 잘랐다(assets/shots/).
  // 주소 줄은 그 앱 것 그대로, 단추 자리에 라임 점선과 번호. 2026-12-14부터 안내 문단을 뺀 캡처(tester-mini)에 그 앱 아이콘 · 이름을 얹는다
  const shotNote = () => `<p class="pc-cap">${tr('실제 화면이에요')} · ${tr('계정 언어에 따라 한국어로 보여요')}</p>`;
  const picTestPage = (name, pkg, pinOpen, pinCheck, icon) => `<div class="pc pc-win as-win pc-real" aria-hidden="true"><div class="pc-url mono" style="gap:10px"><span class="${pinOpen ? 'hl' : ''}" translate="no" style="overflow:hidden;text-overflow:ellipsis">play.google.com/apps/testing/${esc(pkg)}</span>${pinOf(pinOpen)}</div>`
    + shotImg('test', pinCheck || null, { name, icon }) + shotNote() + '</div>';
  // 08 · 09 · 10 콘솔 그림은 실제 캡처다(2026-12-13 사용자 '실제와 다르면 더 혼동 · 실제 화면을 캡처해서'). 주소 줄은 콘솔 주소
  const CONSOLE_BAR = 'play.google.com/console';
  // 08 출시 신청: 대시보드 '프로덕션 신청' 단추(1). 신청서 쪽은 14일을 채운 앱이 있어야 열려서 아직 못 찍었다
  const picApply = () => consoleHead() + shotWin('apply', 1, CONSOLE_BAR, 'as-win', 0, '14일을 채우면 단추가 켜져요') + pathHtml(['대시보드', '프로덕션 신청']);
  // 09 심사 결과: 대시보드(주소 줄 1) · 결과 칸(2). 추가 테스트가 필요할 때 화면
  const picResult = () => consoleHead() + shotWin('result', 2, CONSOLE_BAR, 'as-win', 1, '추가 테스트가 필요할 때') + pathHtml(['대시보드', '프로덕션 액세스 신청']);
  // 10 정식 출시: 프로덕션 › 새 버전 만들기(1)
  const picProd = () => consoleHead() + shotWin('prod', 1, CONSOLE_BAR, 'as-win', 0, 'plain') + pathHtml(['테스트 및 출시', '프로덕션']);

  // ---------- 내 앱 진행판 = 출시 비서 ----------
  const P_STATE = {
    todo: { label: '설치 전', color: 'var(--text)' }, // '할 일'은 앱 주인이 할 일처럼 읽혀서(2026-12-04 점검 9번). 설치 전만으로는 문제가 아니라 흰색, 문제는 이름 옆 주황 표시가 맡는다(2026-12-07 B)
    keeping: { label: '유지 중', color: 'var(--text)' },
    done: { label: '끝', color: 'var(--text-2)' },
    quit: { label: '그만둠', color: 'var(--faint)' },
  };
  // 설치가 안 돼요(2026-12-10 사용자 '네, 만들어'): 테스터가 고르는 이유와, 앱 주인 표·참여 화면에 보이는 짧은 이름
  // 이 앱 신고 이유(서버 report_request: spam · bad · fake · other, 폰 ReportSheet와 같은 말)
  const REPORT_WHY = [['spam', '광고·도배'], ['bad', '불쾌한 내용'], ['fake', '남의 앱·가짜'], ['other', '그 밖에']];
  const CANT_WHY = [['not_available', '‘App not available’이 떠요'], ['not_found', '‘항목을 찾을 수 없습니다’가 떠요'], ['country', '내 나라에서는 받을 수 없대요'], ['device', '내 폰과 맞지 않는대요'], ['other', '그 밖에']];
  const CANT_SHORT = { not_available: '테스트 버전 없음', not_found: '항목을 찾을 수 없음', country: '이 나라에서 안 됨', device: '폰과 안 맞음', other: '그 밖에' };
  const d14 = (n, lime) => `<div class="d14${lime ? ' l' : ''}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="f" style="--i:${i}"></i>`).join('')}${'<i></i>'.repeat(14 - n)}</div>`;
  // 출시 비서(2026-12-04 사용자 'C로 만들어', 캔버스 assistc): 앱 하나 = 한 쪽. 위에 출시까지 열 정거장,
  // 끝난 정거장은 ✓ 한 줄로 묶고 지금 정거장만 펼쳐 할 일 번호(1·2·3), 오른쪽은 지금 볼 화면 그림(같은 번호).
  // 아래는 참여자 표 · 한 줄 의견 · 받을 품앗이(예전 진행판). 01~04(콘솔 준비)는 서버가 모르니, 안드메이트에 올린 앱은 04까지 끝난 것으로 본다.
  // 예시 모드: progress?demo=new(요청 전) · nogroup(그룹 가입 전) · verify(테스트 페이지 확인 전) · owe(갚을 품앗이) · gather(모으는 중)
  //           · (없음) 14일 · retest · ready · review · done · launched
  const STOP_TIME = ['', '하루', '1시간', '1시간', '몇 시간~7일', '5분', '며칠', '14일', '30분', '보통 7일 안', '몇 시간~7일'];
  // 모집 글(2026-12-15): 앱 링크로 와서 참여한 지인 11명 중 10명이 폰 앱이 없어 설치에서 멈춰서 안드로이드 폰 · 폰 앱을 미리 말한다.
  // 링크에 utm_source=share를 붙여 운영 현황 '들어온 곳별 · 48시간 안 참여'에 share로 센다(주소 복사는 보이는 주소 그대로)
  function shareText(app, r, link) {
    const left = r.seats - r.testers;
    return tr('[비공개 테스트 품앗이] {app} · {seats}\n안드로이드 폰에 설치해 14일 두면 돼요. 저도 테스트해 드려요!\n설치 확인은 안드메이트 폰 앱으로 해요\n{link}', {
      app: app.name, link: link + (link.includes('?') ? '&' : '?') + 'utm_source=share',
      seats: left > 0 ? tr('테스터 {n}자리 남았어요', { n: left }) : tr('테스터 자리가 다 찼어요'),
    });
  }
  // 지금 정거장(05~10). 출시했으면 11(다 끝남)
  function asStop(r, launched) {
    if (!r || r.status === 'waiting') return 5;
    if (r.status === 'recruiting') return r.ready_on ? 7 : 6; // 07은 설치 12명부터(2026-12-14, rowStop과 같음)
    return { retest: 7, ready: 8, review: 9, done: launched ? 11 : 10 }[r.status] || 6;
  }
  // 예시 모드 업데이트 테스트 판(출시 진행 ?demo=launched&ut=open · wait, 없으면 열기 전)
  function sampleUt(mode) {
    const ago = (d) => new Date(Date.now() - d * 86400000 - 3600000).toISOString();
    const U = { launched: true, gate: [], open: null, short_receive: 2, short_owe: 0,
      past: [{ id: 's-p1', version_name: '1.2.0', closed_at: ago(20), done: 4, comments: 4 }] };
    if (mode === 'late') { // 14일 갚을 차례를 2일 넘김(2026-12-10)
      U.late = [{ who: '나무', app: '독서 타이머', request_id: 's7', joined: false }];
    } else if (mode === 'wait') {
      U.short_owe = 1;
      U.gate = [{ who: '바다', app: '출근 알람', test_id: 'u1', repaying: false }];
      U.open = { id: 's-u1', version_name: '1.3.0', note: '', seats: 5, started_at: null, created_at: ago(0), joins: [] };
    } else if (mode === 'open') {
      U.open = { id: 'u1', version_name: '1.3.0', note: '새로 바꾼 설정 화면을 봐 주세요', seats: 5, started_at: ago(4), created_at: ago(4), joins: [
        { id: 's-j1', who: '나무', state: 'done', days: 3, version: '1.3.0', comment: '설정이 한눈에 보여요. 글씨만 조금 키워 주세요', is_repay: false, joined_at: ago(4) },
        { id: 's-j2', who: '별', state: 'done', days: 3, version: '1.3.0', comment: '알림 끄기가 바로 보여서 좋아요', reply: '고마워요! 1.3.1에서 글씨도 키웠어요', replied_at: ago(1), is_repay: true, joined_at: ago(4) },
        { id: 's-j3', who: '노을', state: 'using', days: 1, version: '1.3.1', comment: null, is_repay: false, joined_at: ago(2) },
        { id: 's-j4', who: '루나', state: 'todo', days: 0, version: '1.2.0', comment: null, is_repay: false, joined_at: ago(0) },
      ] };
    }
    return U;
  }
  function sampleProgress(demo) {
    const P = JSON.parse(JSON.stringify(D.progress));
    const r = P.request;
    const iso = (days) => new Date(Date.now() + days * 86400000).toISOString();
    const s = { P, pageOk: true, group: true, gate: [], row: { created_at: '2026-11-20T10:00:00+09:00' } };
    const none = () => { r.status = 'waiting'; r.started_at = null; r.testers = 0; r.ready_on = null; P.participants = []; P.comments = []; P.comment_count = 0; };
    const filled = () => { // 14일 채움
      r.testers = 13; r.done = 12; r.ready_on = iso(-1);
      P.participants.forEach((p) => { if (p.state !== 'quit') { p.state = p.who === '소라' ? 'keeping' : 'done'; p.days = p.who === '소라' ? 9 : 14; p.care = false; if (p.state === 'done') { p.install = null; p.blocked_at = null; } } });
    };
    switch (demo) {
      case 'new': P.request = null; P.participants = []; P.comments = []; P.comment_count = 0; break;
      case 'nogroup': none(); s.pageOk = false; s.group = false; break;
      case 'verify': none(); s.pageOk = false; break;
      case 'owe': none(); s.gate = [{ who: '나무', app_name: '독서 타이머', request_id: 's7', days: 0, ends_at: null, joined: true }];
        P.owe = [{ who: '나무', app: '독서 타이머', request_id: 's7', due_at: iso(1.21), late: false, joined: true }]; break;
      case 'gather': r.testers = 9; r.ready_on = null; P.participants = P.participants.slice(0, 9); break;
      // '한국만' 앱(2026-12-16): 06에 '해외 회원 n명에게 안 보여요'
      case 'kr': r.testers = 9; r.ready_on = null; P.participants = P.participants.slice(0, 9); s.region = 'kr'; s.abroadN = 8; break;
      // 나라 막힘(2026-12-18): '전 세계'인데 나라 때문에 못 받은 사람이 있으면 06에 같은 줄
      case 'ctry': r.testers = 9; r.ready_on = null; P.participants = P.participants.filter((p, i) => i < 9 || p.cant); s.region = 'world'; s.abroadN = 8; break;
      // 모집 닫기(2026-12-13): 9명에서 닫음
      case 'closed': r.testers = 9; r.ready_on = null; P.participants = P.participants.slice(0, 9); r.closed_at = iso(-0.3); break;
      case 'retest': r.status = 'retest'; r.retest_from = iso(-3); r.ready_on = iso(11); r.done = 0; break;
      case 'ready': filled(); r.status = 'ready'; break;
      case 'review': filled(); r.status = 'review'; r.applied_at = iso(-2); break;
      case 'applied': filled(); r.status = 'review'; r.applied_at = iso(-0.2); break; // 방금 신청(하루 안이라 '신청 취소'가 보임, 2026-12-15)
      case 'done': filled(); r.status = 'done'; r.applied_at = iso(-9); s.row.decided_at = iso(-1); break;
      case 'launched': filled(); r.status = 'done'; r.applied_at = iso(-12); s.row.decided_at = iso(-4); s.row.launched_at = iso(-0.1); break;
      case 'readylate': filled(); r.status = 'ready'; break;
      default: break; // 12명 모임 · 14일 세는 중
    }
    // 갚을 시계(2026-12-10): 나무님이 내 앱을 설치하고 2일이 지났는데 아직 갚지 않음 → 모집 멈춤 · 08 잠금
    // 안 갚은 사람 3명(2026-12-12): ?demo=cap 은 2일 전인데 갚을 차례가 셋이라 모집이 멈춘 때
    // 설치 안 됨 멈춤(2026-12-16): ?demo=cant 는 설치가 안 된다는 보고 4건으로 모집이 멈춘 때
    if (demo === 'cant' && r.status === 'recruiting') r.cant_hold = { at: iso(-0.3), reports: 4 };
    if (demo === 'cap') {
      P.hold = 'cap';
      P.owe = [
        { who: '나무', app: '독서 타이머', request_id: 's7', joined: false, due_at: iso(1.21), late: false }, // 오늘 예시와 같은 때(1일 5시간, 점검 13)
        { who: '달', app: '가계부 한 줄', request_id: 's5', joined: true, due_at: iso(1.6), late: false },
        { who: '하람', app: '타자 연습', request_id: 's6', joined: false, due_at: iso(1.9), late: false },
      ];
      r.paused = r.status === 'recruiting';
    }
    if (demo === 'late' || demo === 'readylate') {
      const l = { who: '나무', app: '독서 타이머', request_id: 's7', joined: false, due_at: iso(-0.2) };
      P.late = [l];
      r.paused = r.status === 'recruiting';
      P.participants.forEach((p) => { if (p.who === l.who) Object.assign(p, { swap: 'late', swap_at: l.due_at }); });
      // 내가 2일 넘게 안 갚아서 기록 없이 그만둔 사람(2026-12-12): 그만둔 가람을 그렇게
      P.participants.forEach((p) => { if (p.who === '가람') p.unpaid = true; });
    }
    return s;
  }
  async function initProgress() {
    const demo = live ? null : new URLSearchParams(location.search).get('demo');
    let P;
    let pageOk = true; // 내 테스트 페이지를 확인했는지(모르면 확인한 것으로)
    let group = true; // 앱 주인이 그룹에 가입했는지
    let gate = []; // 새 요청을 멈추게 하는 갚을 품앗이
    let row = {}; // my_apps() 한 줄(등록한 날 · 심사 통과 · 출시한 날)
    let region = null; // 받을 수 있는 나라('kr' 한국만 · 'world' 전 세계, 앱 줄에서)
    let abroadN = 0; // 해외 회원 수(서버 abroad_members): '한국만' 앱이 안 보이는 사람
    // 읽는 동안 빈칸 대신 회색 자리(2026-12-15 사용자 '출시 진행도'): 앱 이름 · 열 칸 · 지금 단계 판 · 그림 · 참여자 줄. 다 읽으면 그 자리에 그린다
    if (live || new URLSearchParams(location.search).get('demo') === 'loading') {
      $('#app-tile').classList.add('sk-tile');
      $('#app-chip').hidden = true; // 빈 상태 칸의 네모만 남지 않게
      $('#app-name').innerHTML = '<i class="sk-name" aria-hidden="true"></i>';
      $('#as-route').innerHTML = '<div><i></i><span></span></div>'.repeat(10);
      $('#as-rail').innerHTML = '<section class="panel sk-box" aria-hidden="true"><i class="s"></i><i></i><i></i><i class="s"></i></section>';
      $('#as-pic').innerHTML = '<div class="sk-lines" aria-hidden="true"><i class="s"></i><i></i><i></i></div>';
      $('#p-rows').innerHTML = '<div class="sk-rows" aria-hidden="true"><i></i><i></i><i></i></div>';
      if (!live) return;
    }
    if (live) {
      const id = appParam();
      if (!id) { location.replace('my-apps'); return; }
      group = !!(me && me.group_joined_at);
      // 갚을 품앗이를 먼저 본다(멈춰 있던 요청은 이때 시작될 수 있다). 그다음 진행판을 읽는다.
      try { gate = (await api.gate()) || []; } catch (err) { console.warn('갚을 품앗이를 불러오지 못했어요', err); }
      const [pr, ar, mr, nr] = await Promise.allSettled([api.progress(id), api.app(id), api.myApps(), api.abroadN()]);
      if (pr.status === 'fulfilled') P = pr.value;
      else { console.warn('진행판을 불러오지 못했어요', pr.reason); toast(tr('출시 진행을 불러오지 못했어요')); }
      if (!P) { location.replace('my-apps'); return; }
      if (ar.status === 'fulfilled' && ar.value) { pageOk = !!ar.value.page_ok_at; region = ar.value.regions || null; }
      if (nr.status === 'fulfilled') abroadN = Number(nr.value) || 0;
      if (mr.status === 'fulfilled') row = (mr.value || []).find((m) => m.id === id) || {};
      $('#app-tile').classList.remove('sk-tile');
      $('#app-chip').hidden = false;
    } else {
      const s = sampleProgress(demo);
      ({ P, pageOk, group, gate, row } = s);
      if (s.region) ({ region, abroadN } = s);
    }
    const app = P.app;
    const r = P.request;
    const pkg = app.package_name;
    const q = live ? `?app=${encodeURIComponent(app.id)}` : '';
    const k = asStop(r, !!row.launched_at);
    document.title = `${tr('안드메이트')} · ${app.name}`;
    $('#crumb-app').textContent = app.name;
    $('#app-tile').innerHTML = tileOf(app.name);
    // 아이콘은 진행판 데이터에 없어서 앱 줄에서 따로 읽는다
    if (live) api.app(app.id).then((a) => { if (a && a.icon_path) $('#app-tile').innerHTML = tileOf(app.name, a.icon_path); }).catch(() => {});
    $('#app-name').textContent = app.name;
    $('#app-pkg').textContent = pkg;
    const sk = k > 10 ? 'launched' : !r ? 'registered' : r.status === 'waiting' ? (!pageOk ? 'unchecked' : !phoneOk() ? 'nophone' : 'waiting') : r.status === 'recruiting' && k === 7 ? 'counting'
      : r.status === 'recruiting' && r.closed_at ? 'closed' : r.status;
    const s = STATUS[sk] || STATUS.recruiting;
    // cant_hold(2026-12-16): 설치가 안 된다는 보고가 쌓여 멈춤. 옛 폰 앱 때문에 paused와 따로 온다
    const cantHold = r && r.status === 'recruiting' && r.cant_hold;
    $('#app-chip').textContent = tr(r && (r.paused || cantHold) ? '모집 멈춤' : s.label);
    $('#app-chip').style.color = r && (r.paused || cantHold) ? 'var(--amber)' : s.color;
    // 테스터에게 보이는 화면(앱 상세). 둘러보기에서 내 앱을 누르면 여기로 바로 오니, 남이 보는 모습은 이 링크로 본다(2026-12-04 B)
    const pub = $('#app-public');
    pub.hidden = !(r && r.id && r.started_at);
    if (!pub.hidden) pub.href = appLink(r.id);
    // 테스트 기록 한 장(2026-12-11 개선점 8번): 모집을 시작한 앱만. 날마다 유지 수 · 테스터 · 의견과 답장을 복사하거나 PDF로
    $('#app-actions').innerHTML = (r && r.started_at ? `<a href="record${q}" class="btn2">${tr('테스트 기록')}</a>` : '')
      + `<a href="register${q}" class="btn2">${tr('앱 정보 고치기')}</a>`;

    // ---- 머리: 출시까지 0n/10과 열 칸 ----
    $('#as-title').textContent = k > 10 ? tr('정식 출시 ✓') : `${two(k)} ${tr(STOP_SHORT[k])}`;
    $('#as-no').textContent = two(Math.min(k, 10));
    Object.assign($('#as-no').dataset, { n: Math.min(k, 10), pad: 2 });
    $('#as-no').classList.add('cnt');
    $('#as-route').innerHTML = Array.from({ length: 10 }, (_, i) => {
      const n = i + 1;
      // 칸에 마우스를 올리면 단계 이름이 보인다(숫자만으로는 무슨 단계인지 몰라서, 2026-12-04)
      return `<div class="${n < k ? 'd' : n === k ? 'cur' : ''}" title="${esc(`${two(n)} ${tr(STOP_SHORT[n])}`)}"><i class="${n < k ? 'on' : n === k ? 'half' : ''}" style="--i:${i}"></i><span>${two(n)}</span></div>`;
    }).join('');

    const people = (P.participants || []).filter((p) => p.state !== 'quit');
    const link = r ? new URL(appLink(r.id), document.baseURI).href : '';
    const now = new Date();
    let seats = r ? r.seats : 20;
    const li = (n, html, ok) => `<li${ok ? ' class="ok"' : ''}><span class="mk mono">${ok ? '✓' : n}</span><div class="grow">${html}</div></li>`;
    const t = (x, sub) => `<div class="t">${x}</div>${sub ? `<div class="s">${sub}</div>` : ''}`;
    const addr = () => `<div class="rg-addr"><div class="field mono" translate="no">${esc(link)}</div>`
      + `<button type="button" class="btn2" data-copylink title="${esc(tr('주소 복사'))}">${COPY}<span>${tr('주소 복사')}</span></button></div>`
      + postBtn(); // 주소 옆 그림 단추는 주소만, 이 단추는 모집 글(2026-12-05, 폰 브라우저는 공유 창 2026-12-15)
    const meter = (label, n, lime) => `<div class="as-meter"><div class="rg-sub"><span class="flabel">${tr(label)}</span><span class="mono"><b class="cnt" data-n="${n}">${n}</b><span class="dim">/12</span></span></div>`
      + `<div class="as-bar"><i${lime ? ' class="l"' : ''} style="width:${(Math.min(n, 12) / 12 * 100).toFixed(1)}%"></i></div></div>`;
    // 출시 예상(남은 정거장 줄): 신청 가능일 + 심사 보통 7일 + 정식 출시 몇 시간~7일
    function launchEst() {
      if (!r) return '';
      const from = r.status === 'ready' ? now : r.status === 'review' && r.applied_at ? new Date(r.applied_at) : r.ready_on && ['recruiting', 'retest'].includes(r.status) ? new Date(r.ready_on) : null;
      if (!from) return '';
      return tr('출시 {d}', { d: range(addDays(from, REVIEW_DAYS), addDays(from, REVIEW_DAYS + PROD_DAYS)) });
    }

    // 테스터에게 보이는 카드(둘러보기 · 앱 상세 모집 현황). pinNo가 있으면 모집 인원에 할 일 번호
    const pvCard = (pinNo) => `<div class="as-pv" aria-hidden="true"><div style="display:flex;align-items:center;gap:14px"><span class="tile" style="width:44px;height:44px;border-radius:12px;font-size:22px">${tileOf(app.name)}</span>`
      + `<div style="min-width:0"><div translate="no" style="font-size:17px;line-height:24px;font-weight:700">${esc(app.name)}</div><div class="muted" style="font-size:13px">${tr('{owner}님 앱', { owner: ownMe() })}</div></div></div>`
      + `<div class="r"><span class="label">${tr('참여')}</span><span class="mono cnt"><span id="pv-n" class="cnt" data-n="${r ? r.testers : 0}">${r ? r.testers : 0}</span><span class="dim">/<span id="pv-seats">${seats}</span></span></span>${pinNo ? `<span class="pin mono">${pinNo}</span>` : ''}</div>`
      + `<div style="margin-top:8px" id="as-pv-bar">${seatBar(seats, r ? r.testers : 0)}</div></div>`;
    // 갚을 차례의 남은 때(2026-12-16 D11): my_gate에는 마감이 없어 my_progress owe(사람마다 due_at)에서 찾는다
    const gateDue = (g) => {
      const o = (P.owe || []).find((x) => x.request_id === g.request_id) || (P.owe || []).find((x) => x.who === g.who);
      return o && o.due_at ? dueBit(o) : '';
    };
    // ---- 정거장마다: [할 일 html, 오른쪽 그림 html] ----
    function stop5() {
      const items = [];
      let n = 0;
      let pinOpen = 0;
      let pinCheck = 0;
      let pinSeats = 0;
      let after = '';
      if (!pageOk) {
        if (!group) {
          items.push(li(++n, t(tr('안드메이트 그룹 가입'), tr('내 계정도 그룹에 있어야 테스트 페이지가 열려요'))
            + `<a href="${GROUP_PAGE}" target="_blank" rel="noopener" class="btn2 sm" data-open="group">${tr('그룹 페이지 열기')}<span aria-hidden="true"> ↗</span></a>`
            + lockedCheck(sessionStorage.getItem(GROUP_OPENED) === '1', 'vgroup', tr("'그룹 참여'를 눌렀어요"))));
        }
        items.push(li(pinOpen = ++n, t(tr('내 테스트 페이지 열기'), tr('플레이 스토어에 쓰는 계정으로'))
          + extA(playTest(pkg), '테스트 페이지 열기', 'btn2 sm', 'page')));
        items.push(li(pinCheck = ++n, t(tr("'테스터 되기'가 보이면 체크"), tr('안 보이면 아직 검토 중이에요'))
          + lockedCheck(sessionStorage.getItem(PAGE_OPENED) === pkg, 'vpage', tr("'테스터 되기'가 보여요"))));
      } else {
        items.push(li(++n, t(tr('내 테스트 페이지 확인'), tr("'테스터 되기'가 보였어요")), true));
      }
      // 폰 앱에 로그인해야 모집이 시작된다(2026-12-13): 설치 확인 · 갚기 확인을 폰 앱만 해서
      if (!phoneOk()) {
        items.push(li(++n, t(tr('안드메이트 폰 앱에 로그인'), tr(gate.length ? '갚은 것도 폰 앱이 확인해요' : '로그인하면 모집이 바로 시작돼요 · 갚은 것도 폰 앱이 확인해요')) + getApp('btn2 sm')));
      }
      if (!r) {
        items.push(li(pinSeats = ++n, t(tr('모집 인원'), tr('넉넉하게 · 20명 추천'))
          + '<div class="rg-seats"><div style="display:flex;align-items:center"><button type="button" class="stp" id="dec" aria-label="한 명 줄이기">−</button><input class="count" id="count" type="number" inputmode="numeric" min="12" max="50" step="1" aria-label="모집 인원(12~50명)"><button type="button" class="stp" id="inc" aria-label="한 명 늘리기">+</button></div><span class="mono dim" style="font-size:13px" aria-hidden="true">12–50</span></div>'
          + '<div class="seg2" id="picks" role="group" aria-label="모집 인원 빠르게 고르기" style="margin-top:14px"><button type="button" data-n="15">15명</button><button type="button" data-n="20">20명 · 추천</button><button type="button" data-n="25">25명</button><button type="button" data-n="30">30명</button></div>'
          + '<details class="rg-more" id="note-box" style="margin-top:18px"><summary><span aria-hidden="true">+</span>테스터에게 할 말 <span class="dim">(선택)</span></summary>'
          + '<textarea class="area" id="note" maxlength="200" aria-label="테스터에게 할 말" placeholder="참여한 사람에게 부탁하고 싶은 것을 한두 줄로 써 주세요" style="margin-top:10px"></textarea>'
          + '<div class="rg-cnt"><span>앱 화면에 누구나 보이게 올라가요</span><span class="mono" id="note-count"></span></div>'
          + '<div class="exchips" id="examples" role="group" aria-label="예시" style="margin-top:12px"></div></details>'
          + '<details class="rg-more" id="ask-box" style="margin-top:12px"><summary><span aria-hidden="true">+</span>테스터에게 물을 것 <span class="dim">(선택)</span></summary>'
          + '<input class="field" id="ask" maxlength="120" aria-label="테스터에게 물을 것" placeholder="써 본 뒤 답해 줬으면 하는 질문 하나" style="margin-top:10px">'
          + '<div class="rg-cnt"><span>설치 3일째에 테스터에게 물어요 · 비우면 &#39;써 보니 어땠나요?&#39;</span><span class="mono" id="ask-count"></span></div>'
          + '<div class="exchips" id="ask-ex" role="group" aria-label="질문 예시" style="margin-top:12px"></div></details>'));
        after = `<button type="button" class="btn rg-next" id="as-post">${tr('모집 시작')}<span aria-hidden="true">→</span></button>`
          + (gate.length ? `<p class="hint">${tr('갚을 앱을 설치하면 시작돼요')}</p>` : !pageOk ? `<p class="hint">${tr('테스트 페이지를 확인하면 모집이 시작돼요')}</p>`
            : !phoneOk() ? `<p class="hint">${tr('폰 앱에 로그인하면 모집이 시작돼요')}</p>` : '');
      } else if (gate.length) {
        items.push(li(++n, t(tr('갚을 차례 먼저'), tr('그 앱을 설치하면 모집이 저절로 시작돼요'))
          + `<div class="as-owe">${gate.map((g) => `<div class="row"><b>${own(g.who)}</b><span class="muted" translate="no">${esc(g.app_name)}</span>`
            + `<span class="dim">${tr(g.joined ? '설치 전' : '참여 전')}</span>${gateDue(g) ? `<span>${gateDue(g)}</span>` : ''}<a href="${swapHref(g.request_id, g.joined ? 'install' : 'owe')}" class="lime">${tr(g.joined ? '그 앱 보기' : '갚으러 가기')} →</a></div>`).join('')}</div>`));
      } else if (!pageOk) {
        after = `<p class="hint" style="margin-top:14px">${tr(phoneOk() ? '확인하면 바로 모집이 시작돼요' : '확인하고 폰 앱에 로그인하면 모집이 시작돼요')}</p>`;
      }
      const body = `<ol class="rg-ol">${items.join('')}</ol>${pageOk ? '' : notShown()}${after}`;
      // 그림: 그룹 가입 전이면 그룹 페이지, 아니면 내 테스트 페이지 + 테스터에게 보이는 카드
      let pic;
      if (!pageOk && !group) {
        pic = picGroup(1);
      } else if (r && gate.length && pageOk) {
        // 갚을 차례가 남았으면 그림도 갚을 앱(2026-12-16 D11: 전에는 이미 끝낸 '내 테스트 페이지' 그림이었다)
        const g = gate[0];
        pic = picHead(tr('먼저 갚을 앱'), `<a href="${swapHref(g.request_id, g.joined ? 'install' : 'owe')}" class="lime">${tr(g.joined ? '그 앱 보기' : '갚으러 가기')}<span aria-hidden="true"> →</span></a>`)
          + `<div class="as-pv" aria-hidden="true"><div style="display:flex;align-items:center;gap:14px"><span class="tile" style="width:44px;height:44px;border-radius:12px;font-size:22px">${tileOf(g.app_name)}</span>`
          + `<div style="min-width:0"><div translate="no" style="font-size:17px;line-height:24px;font-weight:700">${esc(g.app_name)}</div><div class="muted" style="font-size:13px">${tr('{owner}님 앱', { owner: own(g.who) })}</div></div></div>`
          + (gateDue(g) ? `<div class="r"><span class="label">${tr('갚을 기한')}</span><span>${gateDue(g)}</span></div>` : '') + '</div>'
          + (phoneOk() ? '' : qrBox(tr('안드메이트 폰 앱'), tr('로그인하고 갚을 앱을 설치하면 시작돼요'), tr('폰 카메라로 비춰 받아요')))
          + `<div class="rg-pic-h as-pic-sub"><span class="label">${tr('테스터에게 이렇게 보여요')}</span></div>${pvCard(pinSeats)}`;
      } else if (pageOk && !phoneOk()) {
        pic = qrBox(tr('안드메이트 폰 앱'), tr(gate.length ? '로그인하고 갚을 앱을 설치하면 시작돼요' : '로그인하면 모집이 바로 시작돼요'), tr('폰 카메라로 비춰 받아요'))
          + `<div class="rg-pic-h as-pic-sub"><span class="label">${tr('테스터에게 이렇게 보여요')}</span></div>${pvCard(pinSeats)}`;
      } else {
        pic = picHead(tr('내 테스트 페이지에서는 여기예요'), extA(playTest(pkg), '테스트 페이지 열기', 'lime', 'page'))
          + picTestPage(app.name, pkg, pinOpen, pinCheck, app.icon_path)
          + `<div class="rg-pic-h as-pic-sub"><span class="label">${tr('테스터에게 이렇게 보여요')}</span></div>${pvCard(pinSeats)}`;
      }
      return [body, pic];
    }
    // 06·07 그림(2026-12-04 사용자 '응, 합쳐': 참여자가 오른쪽 그림과 아래 표에 두 번 나와서, 사람 목록은 아래 표 하나로).
    // 오른쪽은 할 일에 필요한 것만: 테스터에게 보이는 카드와 주소를 열면 보이는 참여 화면(참여하기에 pinOpen),
    // 맨 아래 챙길 사람 수(pinCare)와 참여자 표로 가는 링크
    function gatherPic(pinOpen, pinCare, careN, careLabel, tone = 'lime', careSub = '') {
      return picHead(tr('테스터에게 이렇게 보여요')) + pvCard(0)
        + `<div class="pc pc-win as-win" aria-hidden="true"><div class="pc-url mono" translate="no">${esc(r && r.id ? appLinkText(r.id) : 'andmate.app/app?r=')}</div>`
        + `<div class="pc-page"><div class="pc-tname" translate="no">${esc(app.name)}</div><div class="as-sk"><i style="width:78%"></i><i style="width:56%"></i></div>`
        // 모집을 닫았으면 참여 단추 대신 '모집 끝'(2026-12-13)
        // 모집이 멈췄으면 회색 '모집 멈춤'(2026-12-16 웹 전체 점검 D1: 멈춘 동안에도 '참여하기'를 보였다)
        + `<div class="pc-row" style="margin-top:26px">${closed ? `<b style="color:#8A9099">${tr('모집 끝')}</b>` : heldNow() ? `<b style="color:#8A9099">${tr('모집 멈춤')}</b>` : `<span class="pc-btn fill hl">${tr('참여하기')}</span>${pinOf(pinOpen)}`}</div>`
        + '<div class="as-sk" style="margin-top:30px;padding-top:20px;border-top:1px solid #DADDE2"><i style="width:48%"></i><i style="width:62%"></i></div></div></div>'
        + '<div class="as-care">'
        + (people.length
          ? `<span class="label">${tr(careLabel)}</span><b class="mono${careN ? ' ' + tone : ''}">${careN}</b><span>${careN && careSub ? careSub : tr('참여 {n}명 중', { n: people.length })}</span>`
            + `<a href="#people">${tr('참여자 표')} ↓</a>${careN && pinCare ? pinOf(pinCare) : ''}`
          : `<span>${tr('아직 참여한 사람이 없어요')}</span>`)
        + '</div>';
    }
    // 2일을 넘긴 갚을 차례(2026-12-10 사용자 '네, 추천대로'): 모집이 잠깐 멈추고(둘러보기에서 빠짐) 08 신청 도움이 잠긴다.
    // 그 사람 앱을 설치하면 바로 풀린다. 06·07 판 맨 위와 08 할 일 1에 보인다
    const lateL = P.late || [];
    const lateRows = () => `<div class="as-owe">${lateL.map((l) => `<div class="row"><b>${own(l.who)}</b><span class="muted" translate="no">${esc(l.app)}</span>`
      + `<span class="amber">${tr('기한 넘김')}</span><a href="${swapHref(l.request_id, l.joined ? 'install' : 'owe')}" class="lime">${tr(l.joined ? '설치하러 가기' : '갚으러 가기')} →</a></div>`).join('')}</div>${phoneLine()}`;
    // 안 갚은 사람 3명(2026-12-12, my_progress hold = 'cap'): 2일 전이라도 모집이 멈춘다. 갚을 차례 전부와 남은 때, 출시 신청 도움은 안 잠김
    const capL = !lateL.length && P.hold === 'cap' ? P.owe || [] : [];
    const capRows = () => `<div class="as-owe">${capL.map((l) => `<div class="row"><b>${own(l.who)}</b><span class="muted" translate="no">${esc(l.app)}</span>`
      + `<span>${dueBit(l)}</span><a href="${swapHref(l.request_id, l.joined ? 'install' : 'owe')}" class="lime">${tr(l.joined ? '설치하러 가기' : '갚으러 가기')} →</a></div>`).join('')}</div>${phoneLine()}`;
    const lateBox = () => (lateL.length
      ? `<div class="as-late"><b class="amber">${tr(r && r.paused ? '모집이 멈췄어요' : '갚을 기한이 지났어요')}</b><span>${tr(r && r.paused ? '아래 앱을 다 설치하면 다시 열려요' : '아래 앱을 다 설치하면 풀려요')}</span>${lateRows()}</div>`
      : capL.length && r && r.paused
      ? `<div class="as-late"><b class="amber">${tr('모집이 멈췄어요')}</b><span>${tr('안 갚은 사람 {n}명 · {k}명 갚으면 다시 열려요', { n: capL.length, k: capL.length - OWE_CAP + 1 })}</span>${capRows()}</div>` : '');
    // 안드메이트 밖 테스터와 합쳐 12명을 채워 먼저 출시 신청한 앱 주인용(2026-12-09). 두 번 눌러야 적히고, 모집이 닫혀 09 심사 결과로 간다.
    // 이게 없으면 그런 앱의 안드메이트 테스터는 '아직 지우지 마세요'에 묶였다.
    // 먼저 신청하려는 주인이 답 초안을 찾지 못했다(2026-12-18 사용자: 다른 품앗이 테스터와 합쳐 안드메이트 날짜보다 먼저 신청했는데 '답 초안 보기'가 08에만 있었다).
    // 06은 여기(다른 경우)에, 07은 판 아래 '14일을 채우면 …' 줄에 '답 초안 미리 보기'를 단다. 신청서는 신청 가능일 전에도 지금 숫자로 열린다
    const preApply = live ? `apply${q}` : 'apply?demo=recruiting';
    const earlyLine = (draft) => (draft
      ? `<p class="hint">${tr('안드메이트 밖 테스터와 합쳐 먼저 신청할 때')} · <a href="${preApply}" class="tlink">${tr('답 초안 보기')}</a><br>${tr('신청했으면')} · <button type="button" class="tlink" id="as-early">${tr('이미 신청했어요')}</button></p>`
      : `<p class="hint">${tr('안드메이트 밖 테스터와 합쳐 신청했으면')} · <button type="button" class="tlink" id="as-early">${tr('이미 신청했어요')}</button></p>`);
    // 설치를 확인한 사람(유지 중 · 14일 채움): 07로 넘어가는 셈
    const instN = people.filter((p) => p.state === 'keeping' || p.state === 'done').length;
    // 모집 닫기(2026-12-13 사용자 '앱을 올린 사람이 직접 모집을 종료하는 기능' → '네, 만들어'): 새 참여만 막는다.
    // 설치한 테스터는 14일 그대로, 갚으러 오는 참여는 받고, 설치 전 참여는 풀리고 알림이 간다. 닫기는 두 번 눌러야, 다시 열기는 한 번
    const closed = !!(r && r.closed_at);
    // 누르면 설치 전 참여(갚으러 온 사람 빼고, 서버 close_recruit와 같음)가 풀린다는 걸 미리 말한다(2026-12-14 글 점검 W4).
    // my_progress는 갚으러 온 참여인지 주지 않아서 수는 쓰지 않는다
    const closeLine = () => {
      if (closed) return '';
      const todo = people.some((p) => p.state === 'todo');
      return `<p class="hint">${tr('더 받지 않으려면')} · <button type="button" class="tlink" id="as-close">${tr('모집 닫기')}</button>`
        + (todo ? ` · ${tr('설치 전 참여는 풀려요')}` : '') + '</p>';
    };
    // 드문 일(모집 닫기 · 이미 신청했어요)은 접어 둔다(2026-12-16 웹 전체 점검 D7: 판 맨 아래 작은 줄 셋이 늘 보였다)
    const otherCases = (draft) => `<details class="rg-more as-other"><summary><span aria-hidden="true">+</span>${tr('다른 경우')}</summary>${closeLine()}${earlyLine(draft)}</details>`;
    // 설치 안 됨 멈춤(2026-12-16 사용자 '모집 멈춤 + 다시 열기'): 보고가 3건 쌓이면 모집이 멈추고 설치 전 참여가 풀린다.
    // 콘솔에서 고친 뒤 '고쳤어요 · 다시 열기'(두 번 눌러야). 누가 설치해도 저절로 열린다. 까닭은 아래 참여자 표의 '설치 안 됨' 줄
    const cantBox = () => (cantHold
      ? `<div class="as-late"><b class="amber">${tr('모집이 멈췄어요')}</b><span>${tr('설치가 안 된다는 보고 {n}건', { n: `<span class="mono">${cantHold.reports || 3}</span>` })} · <a href="#people" class="tlink">${tr('참여자 표')} ↓</a></span>`
        + `<p class="hint">${tr('콘솔에서 확인: 비공개 테스트 게시 · 국가/지역 · 테스터에 안드메이트 그룹')}</p>`
        + `<p class="hint"><button type="button" class="tlink" id="as-cantok">${tr('고쳤어요 · 다시 열기')}</button> · ${tr('보고한 사람에게도 알려요')} · ${tr('누가 설치해도 다시 열려요')}</p></div>` : '');
    const closedBox = () => (closed
      ? `<div class="as-late as-closed"><b>${tr('모집을 닫았어요')}</b><span>${tr('설치한 테스터는 14일 그대로')} · <button type="button" class="tlink" id="as-reopen">${tr('다시 열기')}</button></span>`
        // 12명 전에 닫았으면 출시 신청을 못 한다는 것을 주황으로(D7)
        + (instN < 12 ? `<p class="amber as-short">${tr('설치 {n}/12 · 12명이 안 되면 출시 신청을 못 해요', { n: `<span class="mono">${instN}</span>` })}</p>` : '') + '</div>' : '');
    // 모집이 멈춘 동안(2026-12-16 웹 전체 점검 D1): 전에는 위에 주황 판을 붙이고 할 일은 평소대로 '기다리기 · 모집 글 복사'였다.
    // 멈춘 동안 할 일은 다시 여는 일 하나라 할 일 번호를 그것으로 바꾸고, 위에는 까닭 한 줄만 둔다. 주소 · 모집 닫기 · 이미 신청했어요는 숨긴다
    const heldNow = () => !closed && !!(cantHold || (r && r.paused && (lateL.length || capL.length)));
    const heldHead = () => `<div class="as-late"><b class="amber">${tr('모집이 멈췄어요')}</b><span>${cantHold
      ? `${tr('설치가 안 된다는 보고 {n}건', { n: `<span class="mono">${cantHold.reports || 3}</span>` })} · <a href="#people" class="tlink">${tr('참여자 표')} ↓</a>`
      : lateL.length ? tr('갚을 기한이 지났어요 · 아래 앱을 다 설치하면 다시 열려요')
      : tr('안 갚은 사람 {n}명 · {k}명 갚으면 다시 열려요', { n: capL.length, k: capL.length - OWE_CAP + 1 })}</span></div>`;
    const heldItems = (from) => {
      let n = from;
      const out = [];
      if (cantHold) {
        out.push(li(++n, t(tr('콘솔에서 고치기'), `<span class="as-fix">· ${tr('비공개 테스트가 게시됐는지')}<br>· ${tr('국가/지역에 테스터 나라가 있는지')}<br>· ${tr('테스터 목록에 안드메이트 그룹이 있는지')}</span>`)));
        out.push(li(++n, t(tr('다시 열기'), tr('보고한 사람에게도 알려요 · 누가 설치해도 다시 열려요'))
          + `<button type="button" class="btn sm" id="as-cantok">${tr('고쳤어요 · 다시 열기')}</button>`));
      }
      if (lateL.length) out.push(li(++n, t(tr('기한 넘긴 앱 설치하기'), tr('다 설치하면 모집이 다시 열려요')) + lateRows()));
      else if (capL.length) {
        const k = Math.max(capL.length - OWE_CAP + 1, 1);
        out.push(li(++n, t(tr('{k}명 갚기', { k }), tr('{k}명만 설치하면 모집이 다시 열려요', { k })) + capRows()));
      }
      return out.join('');
    };
    // '한국만' 앱(2026-12-16 성장 할 일 18번): 모집 중인 앱은 해외 회원에게 '한국만' 앱을 빼서(2026-12-15) 그만큼 테스터를 못 받는다.
    // 주인은 그걸 알 길이 없어서 06에 한 줄. 넓히려면 콘솔 국가/지역부터 넓히고(안 그러면 해외 테스터가 '거주 국가에서…'에 막힘) 여기서 '전 세계'로
    // 2026-12-18 나라 막힘: '한국만'이 아니어도 해외 회원이 '나라 때문에 설치가 안 돼요'를 알렸고 아직 '이제 설치돼요'를 안 알렸으면
    // 해외 회원에게 안 보인다(서버 kr_only). 콘솔에서 넓힌 뒤 참여자 판의 '이제 설치돼요 알리기'를 누르면 다시 보인다
    const ctryN = (P.participants || []).filter((p) => p.cant === 'country' && !p.cant_told).length;
    const countryA = () => `<a href="${window.AM_LANG === 'ko' ? 'articles/country-not-available' : 'answers/closed-testing-country-not-available'}" class="tlink">${tr('1 콘솔에서 국가 넓히기')}</a> · `;
    const krLine = () => (abroadN > 0 && region === 'kr'
      ? `<p class="hint as-kr">${tr('한국만 받는 앱이라 해외 회원 {n}명에게 안 보여요', { n: `<span class="mono">${abroadN}</span>` })}<br>`
        + countryA() + `<a href="register${q}" class="tlink">${tr('2 여기서 ‘전 세계’로 바꾸기')}</a></p>`
      : abroadN > 0 && ctryN
        ? `<p class="hint as-kr">${tr('나라 때문에 못 받은 사람이 있어 해외 회원 {n}명에게 안 보여요', { n: `<span class="mono">${abroadN}</span>` })}<br>`
          + countryA() + `<a href="#cfix" class="tlink">${tr('2 ‘이제 설치돼요’ 알리기')}</a></p>`
        : '');
    function stop6() {
      const todo = people.filter((p) => p.state === 'todo').length;
      // 07은 설치 12명부터(2026-12-14 사용자 '설치 수로 세기'): 막대는 참여 수가 아니라 설치를 확인한 사람(유지 중 · 14일 채움)
      const inst = people.filter((p) => p.state === 'keeping' || p.state === 'done').length;
      if (closed) { // 닫았으면 모으는 할 일 없이 지금 수와 설치 전(갚으러 온 사람)만
        // 설치 전인 사람은 할 것이 없어 번호 없이 한 줄(D7)
        return [lateBox() + cantBox() + closedBox() + meter('설치한 테스터', inst)
          + (todo ? `<p class="hint">${tr('설치 전 {n}명 · 알림은 저절로 가요', { n: `<span class="mono">${todo}</span>` })}</p>` : '')
          + otherCases(true), gatherPic(0, 0, todo, '설치 전')];
      }
      if (heldNow()) {
        const w = (cantHold ? 2 : 0) + (lateL.length || capL.length ? 1 : 0) + 1; // 설치 전 챙기기 번호(위 할 일 수 + 1)
        return [heldHead() + meter('설치한 테스터', inst) + '<ol class="rg-ol">' + heldItems(0)
          + (todo ? `<li class="wait"><span class="mk mono">${w}</span><div class="grow"><div class="t">${tr('설치 전인 사람 챙기기')}</div><div class="s">${tr('{n}명 · 알림은 저절로 가요', { n: todo })}</div></div></li>` : '')
          + '</ol>'
          + `<p class="hint" style="margin-top:14px">${tr('12명이 설치하면 07 14일 테스트로 넘어가요')}</p>`, gatherPic(0, todo ? w : 0, todo, '설치 전')];
      }
      const body = lateBox() + cantBox() + meter('설치한 테스터', inst)
        + `<p class="as-sub2">${tr('참여 {n} · 그중 설치 {k}', { n: `<span class="mono">${people.length}</span>`, k: `<span class="mono">${inst}</span>` })}</p>`
        + '<ol class="rg-ol">'
        + li(1, t(tr('먼저 해 주기'), tr('내 앱을 아직 안 한 사람의 앱을 설치하면 그 사람이 해 줘요')) + `<a href="browse" class="btn2 sm">${tr('모집 중인 앱')}<span aria-hidden="true"> →</span></a>`)
        + li(2, t(tr('밖에 알리기'), tr('이 주소를 보내면 바로 참여 화면이 열려요')) + addr())
        + li(3, t(tr('설치 전인 사람 챙기기'), todo ? tr('{n}명 · 알림은 저절로 가요', { n: todo }) : tr('설치 전인 사람이 없어요')))
        + '</ol>'
        + krLine()
        + `<p class="hint" style="margin-top:14px">${tr('12명이 설치하면 07 14일 테스트로 넘어가요')} · <a href="recruit${q}" class="tlink">${tr('모집 인원·할 말 고치기')}</a></p>`
        + otherCases(true);
      return [body, gatherPic(2, 3, todo, '설치 전')];
    }
    function stop7() {
      const care = people.filter((p) => p.care || p.install === 'missing' || p.blocked_at).length;
      // 무엇이 문제인지 쪼개서(2026-12-16 D4: '챙길 사람 3'인데 표의 '챙길 사람' 표시는 한 명이었다)
      const careSub = [[people.filter((p) => p.care).length, '설치 전 3일+'], [people.filter((p) => p.install === 'missing').length, '폰에서 안 보임'],
        [people.filter((p) => p.blocked_at).length, '스토어에서 안 보임']].filter(([c]) => c).map(([c, l]) => `${tr(l)} <span class="mono">${c}</span>`).join(' · ');
      const retest = r.status === 'retest';
      const n = retest ? people.filter((p) => p.round_days != null && p.round_days >= 14).length : r.done;
      // 12명 된 날 = 신청 가능일 − 14일(2026-12-10 사용자 '응, 보여 줘'). 플레이 콘솔이 12명이 된 날부터 세는 것과 맞춰 보게.
      // 신청 가능일(_ready_on)이 사람마다 끝나는 날(p_round_end = 테스터 된 날 + 14일)의 12번째라 −14일이 12번째로 테스터 된 날이다.
      // 추가 테스트면 검토일부터 다시 센 날이다.
      const from = r.ready_on
        ? `<div class="as-from">= ${tr(retest ? '다시 센 날 {d} + 14일' : '12명 된 날 {d} + 14일', { d: `<span class="mono">${mdDot(addDays(new Date(r.ready_on), -14))}</span>` })}</div>`
        : '';
      // 남은 날을 크게(2026-12-16 D3: '14일 채운 사람 0/12' 막대는 첫 사람이 14일을 채울 때까지 일주일 내내 0이었다). 14일 채운 사람은 작은 한 줄
      const dl = r.ready_on ? Math.ceil((new Date(r.ready_on) - now) / 86400000) : null;
      const big = `<div class="as-big"><div><div class="label">${tr(retest ? '다시 신청까지(예상)' : '신청 가능까지')}</div>`
        + `<div class="v">${dl == null ? '<span class="mono">—</span>' : dl > 0 ? `<span class="mono">D-${dl}</span>` : tr('곧')}</div>`
        + (r.ready_on ? `<div class="as-from">${tr('{d} 신청 가능', { d: `<span class="mono">${mdDot(new Date(r.ready_on))}</span>` })}</div>` : '') + `${from}</div>`
        + `<div class="as-donen">${tr(retest ? '추가 14일 채운 사람' : '14일 채운 사람')} <span class="mono">${n}<span class="dim">/12</span></span></div></div>`;
      if (heldNow()) {
        const items = heldItems(0);
        // 갚기 멈춤이면 14일은 그대로 세니 '기다리기'도 남긴다(속 빈 번호: 내가 누를 일이 아니다)
        const wait = cantHold ? '' : `<li class="wait"><span class="mk mono">${(lateL.length || capL.length ? 1 : 0) + 1}</span><div class="grow"><div class="t">${tr('기다리기')}</div><div class="s">${tr(retest ? '검토일부터 14일 다시 세요' : '폰 앱이 설치를 확인하고 날을 세요')}</div></div></li>`;
        return [heldHead() + big + '<ol class="rg-ol">' + items + wait + '</ol>'
          + `<p class="hint" style="margin-top:14px">${tr('14일을 채우면 08 출시 신청이 열려요')}</p>`, gatherPic(0, 0, care, '문제 있는 사람', 'amber', careSub)];
      }
      const body = lateBox() + cantBox() + closedBox() + big
        + '<ol class="rg-ol">'
        + li(1, t(tr('기다리기'), tr(retest ? '검토일부터 14일 다시 세요' : '폰 앱이 설치를 확인하고 날을 세요')))
        // 여유 모집(2026-12-14): 12명이 모여도 모집 인원까지 받는다(목록에서도 다른 앱과 똑같이 보인다)
        + li(2, t(tr('12명 아래로 줄지 않게'), closed ? tr('빠지는 사람이 있으면 모집을 다시 열어요')
          : r.testers < r.seats ? tr('더 받는 중 {n}/{m}', { n: `<span class="mono">${r.testers}</span>`, m: `<span class="mono">${r.seats}</span>` })
          : tr('빠지는 사람이 있으면 더 모아요')) + (r.testers < r.seats && !closed ? addr() : ''))
        + '</ol>'
        + `<p class="hint" style="margin-top:14px">${tr('14일을 채우면 08 출시 신청이 열려요')} · <a href="${preApply}" class="tlink">${tr('답 초안 미리 보기')}</a></p>`
        + otherCases();
      return [body, gatherPic(2, 0, care, '문제 있는 사람', 'amber', careSub)]; // 챙길 사람은 주인이 할 일이 없어 할 일에서 빼고 그림의 숫자로만(2026-12-04 점검 9번)
    }
    function stop8() {
      const num = (v, label) => `<div><b class="mono">${v}</b><span>${tr(label)}</span></div>`;
      // 지난 신청 가능일은 뺐다(2026-12-16 D13: 이미 신청할 수 있는데 지난 날짜가 보였다)
      const nums = `<div class="as-nums n3">${num(r.testers, '참여')}${num(r.done, '14일 채운 사람')}${num(P.comment_count || 0, '받은 의견')}</div>`;
      // 밀린 갚을 차례가 있으면 답 초안은 갚은 뒤에(2026-12-10). 콘솔에서 이미 신청했으면 적을 수는 있다
      if (lateL.length) {
        return [nums + '<ol class="rg-ol">'
          + li(1, t(tr('먼저 갚아요'), tr('2일을 넘긴 갚을 차례가 있어요 · 설치하면 바로 풀려요')) + lateRows())
          + li(2, t(tr('질문마다 답 붙여 넣기'), tr('답 초안은 갚으면 열려요')))
          + li(3, t(tr('‘신청’ 누르기'), tr('플레이 콘솔')))
          + '</ol>'
          + `<p class="hint">${tr('이미 신청했으면')} · <button type="button" class="tlink" id="as-applied">${tr('신청했어요')}</button></p>`, picApply(app.name)];
      }
      const body = nums
        + '<ol class="rg-ol">'
        + li(1, t(tr('대시보드 › ‘프로덕션 신청’'), tr('플레이 콘솔')))
        + li(2, t(tr('질문마다 답 붙여 넣기'), tr('기록으로 만든 답 초안이 있어요')) + `<a href="apply${q}" class="btn2 sm">${tr('답 초안 보기')}<span aria-hidden="true"> →</span></a>`)
        + li(3, t(tr('‘신청’ 누르기'), tr('누르기 전에 나가면 콘솔 답이 지워져요')))
        + '</ol>'
        + `<button type="button" class="btn rg-next" id="as-applied">${tr('신청했어요')}<span aria-hidden="true">→</span></button>`
        + `<p class="hint">${tr('누르면 테스터에게 알림이 가요')}</p>`;
      const pic = picApply(app.name);
      return [body, pic];
    }
    function stop9() {
      const applied = r.applied_at ? new Date(r.applied_at) : now;
      const body = `<div class="as-big"><div><div class="label">${tr('결과 예상')}</div><div class="v mono">${mdDot(addDays(applied, REVIEW_DAYS))}</div></div>${meter('14일 채운 사람', r.done)}</div>`
        + '<ol class="rg-ol">'
        + li(1, t(tr('결과 메일이 오면 대시보드 열기'), tr('플레이 콘솔 › 대시보드')))
        + li(2, t(tr('프로덕션 액세스 결과 보기'), tr('승인됨 · 추가 테스트 필요 중 하나')))
        + li(3, t(tr('여기서 같은 것 고르기'))
          + `<div class="as-two"><button type="button" class="btn" data-result="pass">${tr('통과했어요')}<span aria-hidden="true">→</span></button>`
          + `<button type="button" class="btn2" data-result="retest">${tr('추가 테스트가 필요해요')}</button></div>`)
        + '</ol>'
        + `<p class="hint" style="margin-top:14px">${tr('떨어져도 처음부터가 아니에요 · 검토일부터 14일 다시 세요')}</p>`
        + unapplyLine(r.applied_at, 'as-unapply');
      const pic = picResult(app.name);
      return [body, pic];
    }
    function stop10() {
      const body = '<ol class="rg-ol">'
        + li(1, t(tr('프로덕션 › 새 버전 만들기'), tr('비공개 테스트 버전을 그대로 가져와도 돼요')))
        + li(2, t(tr('국가/지역 · 출시 비율 고르고 검토 보내기'), tr('몇 시간~7일')))
        + li(3, t(tr('스토어에 뜨면 여기서 누르기'), tr('잊어도 하루 안에 저절로 적혀요')))
        + '</ol>'
        + `<button type="button" class="btn rg-next" id="as-launch">${tr('스토어에 떴어요')}</button>`;
      const pic = picProd(app.name);
      return [body, pic];
    }
    // 배지(2026-12-11 경쟁 비교 개선점 4번 → 사용자 '네, 작게 만들어'): 출시한 앱 주인이 블로그·깃허브·홈페이지에 붙이는 그림.
    // 누르면 '안드메이트로 출시한 앱' 쪽(launched)으로 온다. 플레이 스토어 설명에는 그림이 안 들어가서 글 한 줄을 따로 복사한다.
    // 그림 주소(badge-ko.svg · badge-en.svg)는 밖에 박히니 바꾸지 않는다
    const BADGE = {
      ko: { src: 'badge-ko.svg', w: 220, alt: 'AndMate에서 테스트했어요', link: 'https://andmate.app/launched', text: 'AndMate(andmate.app)에서 구글 플레이 비공개 테스트를 했어요.' },
      en: { src: 'badge-en.svg', w: 186, alt: 'Tested on AndMate', link: 'https://andmate.app/launched?lang=en', text: 'Closed-tested on AndMate (andmate.app).' },
    };
    const badgeBox = () => `<div class="bdg" id="as-badge"><div class="bdg-h"><span class="label">${tr('배지')}</span>`
      + `<div class="seg2 bdg-lang" role="group" aria-label="${esc(tr('배지 언어'))}" translate="no"><button type="button" data-bl="ko" aria-pressed="false">한국어</button><button type="button" data-bl="en" aria-pressed="false">English</button></div></div>`
      + '<img class="bdg-img" alt="" width="220" height="44">'
      + `<div class="bdg-acts"><button type="button" class="btn2 sm" data-bc="html">${tr('HTML 복사')}</button><button type="button" class="btn2 sm" data-bc="md">${tr('마크다운 복사')}</button>`
      + `<button type="button" class="btn2 sm" data-bc="text">${tr('스토어 설명 글 복사')}</button></div>`
      + `<p class="hint">${tr('블로그·깃허브·홈페이지에 붙여요 · 누르면 출시한 앱 쪽으로 와요')}</p></div>`;
    function wireBadge(box) {
      let lang = EN ? 'en' : 'ko';
      const img = box.querySelector('.bdg-img');
      const show = () => {
        const b = BADGE[lang];
        img.src = b.src;
        img.alt = b.alt;
        img.width = b.w;
        box.querySelectorAll('[data-bl]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.bl === lang)));
      };
      show();
      box.addEventListener('click', (e) => {
        const l = e.target.closest('[data-bl]');
        if (l) { lang = l.dataset.bl; show(); return; }
        const c = e.target.closest('[data-bc]');
        if (!c) return;
        const b = BADGE[lang];
        const src = `https://andmate.app/${b.src}`;
        copyText({
          html: `<a href="${b.link}"><img src="${src}" alt="${b.alt}" width="${b.w}" height="44"></a>`,
          md: `[![${b.alt}](${src})](${b.link})`,
          text: b.text,
        }[c.dataset.bc]);
      });
    }
    function launched() {
      const l = new Date(row.launched_at);
      const days = Math.max(1, Math.round((l - new Date(row.created_at || l)) / 86400000));
      const url = storeUrl(pkg);
      const body = `<div class="rg-addr" style="margin-top:0"><div class="field mono" translate="no">${esc(url.replace('https://', ''))}</div>`
        + `<button type="button" class="btn2" id="as-store-copy" title="${esc(tr('복사'))}">${COPY}<span>${tr('복사')}</span></button></div>`
        + `<div class="as-two" style="margin-top:18px"><a href="${url}" target="_blank" rel="noopener" class="btn">${tr('스토어에서 보기')}<span aria-hidden="true">↗</span></a><a href="register" class="btn2">${tr('다음 앱 등록')}</a></div>`
        + `<p class="hint" style="margin-top:14px">${tr('테스터들에게 알렸어요')} · <button type="button" class="tlink" id="as-unlaunch">${tr('잘못 적혔어요')}</button></p>`
        + badgeBox();
      const stat = (v, u, label) => `<div><b class="mono">${v}${u ? `<small class="muted" style="font-size:15px;font-weight:500">${u}</small>` : ''}</b><span>${tr(label)}</span></div>`;
      const pic = picHead(tr('이 앱의 기록'))
        + `<div class="as-stats">${stat(days, unit(days, '일'), '등록부터 출시까지')}${stat(r.done, unit(0, '명'), '14일 채운 테스터')}`
        + `${stat(P.comment_count || 0, unit(0, '개'), '받은 한 줄 의견')}${stat(people.length, unit(0, '명'), '참여한 테스터')}</div>`; // 그만둔 사람 빼고. 전 '받을 차례'는 모든 앱을 합친 수였다(2026-12-14 글 점검 W5)
      return [body, pic];
    }

    // ---- 왼쪽 열: 끝난 정거장 묶음 → 지금 정거장 → 남은 정거장 ----
    function draw() {
      const cur = Math.min(k, 10);
      const [body, pic] = k > 10 ? launched() : [null, stop5, stop6, stop7, stop8, stop9, stop10][cur - 4]();
      const doneTo = k > 10 ? 9 : cur - 1;
      // 끝난 정거장 오른쪽 날: 그 정거장을 끝낸 날을 아는 것만
      const when = { 4: row.created_at, 5: r && r.started_at, 7: r && ['ready', 'review', 'done'].includes(r.status) && r.ready_on, 8: r && r.applied_at, 9: row.decided_at }[doneTo];
      const grp = (rows, ahead) => `<section class="panel rg-step ${ahead ? 'ahead ' : ''}as-grp rise">${rows.map(([no, title, sum]) => `<div class="rg-row">`
        + `<span class="stepno mono${ahead ? ' dim' : ''}">${ahead ? '' : '✓ '}${no}</span><b class="rg-t">${title}</b><span class="rg-sum"${ahead ? ' style="color:var(--dim)"' : ''}>${sum || ''}</span></div>`).join('')}</section>`;
      const doneTitle = doneTo === 4 ? tr('개발자 계정부터 첫 검토까지') : tr('개발자 계정부터 {stop}까지', { stop: tr(STOP_SHORT[doneTo]) });
      const doneRows = [[`01–${two(doneTo)}`, doneTitle, when ? mdDot(new Date(when)) : '']];
      if (r && r.status === 'retest' && r.retest_from) doneRows.push(['08–09', tr('출시 신청 · 추가 테스트 필요'), mdDot(new Date(r.retest_from))]);
      let html = grp(doneRows);
      // 판 머리 오른쪽(2026-12-16 D13): '여기 · 5분' · '모집 중 · 며칠'은 무엇의 시간인지 안 읽혔고, 07은 머리 칩 · 단계 이름과 겹쳐 남은 날로
      const where = { 5: '안드메이트', 8: '플레이 콘솔', 9: '기다리기', 10: '플레이 콘솔' }[cur];
      const left7 = cur === 7 && r && r.ready_on ? Math.ceil((new Date(r.ready_on) - now) / 86400000) : null;
      const nowSum = k > 10 ? `✓ ${mdDot(new Date(row.launched_at))}` : cur === 6 && closed ? tr('모집 끝') : cur === 6 ? tr('보통 며칠')
        // 07 판 안에 남은 날이 크게 있어서 머리는 며칠째(12명 된 날이 1일째)
        : cur === 7 ? (left7 != null && left7 > 0 ? tr('{n}/14일째', { n: `<span class="mono">${Math.min(Math.max(15 - left7, 1), 14)}</span>` }) : tr('곧 신청 가능'))
        : `${tr(where)} · ${tr(STOP_TIME[cur])}`;
      html += `<section class="panel rg-step now rise" style="animation-delay:.05s" aria-label="${esc(`${two(cur)} ${tr(STOP_SHORT[cur])}`)}">`
        + `<div class="rg-row"><span class="stepno mono">${two(cur)}</span><b class="rg-t">${tr(STOP_SHORT[cur])}</b><span class="rg-sum">${nowSum}</span></div>`
        + `<div class="rg-body">${body}</div></section>`;
      if (k < 10) {
        const rows = [[two(k + 1), tr(STOP_SHORT[k + 1]), tr(STOP_TIME[k + 1])]];
        if (k + 2 === 10) rows.push(['10', tr(STOP_SHORT[10]), launchEst() || tr(STOP_TIME[10])]);
        else if (k + 2 < 10) rows.push([`${two(k + 2)}–10`, tr('{stop}부터 정식 출시까지', { stop: tr(STOP_SHORT[k + 2]) }), launchEst()]);
        html += grp(rows, true);
      }
      $('#as-rail').innerHTML = html;
      $('#as-pic').innerHTML = pic;
      wire();
    }

    // ---- 누르는 곳 ----
    const reload = (msg) => { toast(msg); setTimeout(() => location.reload(), 900); };
    const demoSay = () => toast(tr('예시 화면이에요'));
    // 두 번 눌러야 적는 단추(테스터에게 알림이 가서 실수를 막는다): 심사 결과 둘 · 스토어에 떴어요
    const resultBtns = () => Array.from(document.querySelectorAll('#as-rail [data-result]'));
    const armed = (b) => armTwice(b, resultBtns());
    function wire() {
      if (!r && k === 5) {
        seatNote(seats, (n) => {
          seats = n;
          const ps = $('#pv-seats');
          if (ps) ps.textContent = n;
          const pb = $('#as-pv-bar'); // 자리 막대도 같이(2026-12-07 전수 점검: 숫자만 바뀌었다)
          if (pb) pb.innerHTML = seatBar(n, 0);
        });
        let busy = false;
        $('#as-post').addEventListener('click', async () => {
          if (!live) { demoSay(); return; }
          if (busy) return;
          busy = true;
          try {
            await api.createRequest({ app_id: app.id, seats, note: $('#note').value.trim(), ask: ($('#ask') && $('#ask').value.trim()) || null });
            reload(tr(gate.length ? '요청을 올려 뒀어요 · 갚을 앱을 설치하면 시작돼요'
              : !pageOk ? '요청을 올려 뒀어요 · 테스트 페이지를 확인하면 시작돼요'
              : !phoneOk() ? '요청을 올려 뒀어요 · 폰 앱에 로그인하면 시작돼요' : '요청을 올렸어요 · 오늘부터 모집해요'));
          } catch (err) {
            toast(saveError(err, '저장', '이미 요청을 올린 앱이에요'));
            busy = false;
          }
        });
      }
      const ap = $('#as-applied');
      if (ap) ap.addEventListener('click', async () => {
        if (!live) { demoSay(); return; }
        ap.disabled = true;
        try { await api.markApplied(r.id); reload(tr('신청했다고 적었어요 · 결과가 나오면 골라 주세요')); }
        catch (err) { ap.disabled = false; toast(saveError(err, '저장')); }
      });
      document.querySelectorAll('#as-rail [data-result]').forEach((b) => b.addEventListener('click', async () => {
        if (b.disabled || !armed(b)) return;
        if (!live) { disarm(b); demoSay(); return; }
        b.disabled = true;
        const passed = b.dataset.result === 'pass';
        try {
          await api.markResult(r.id, passed);
          reload(tr(passed ? '심사 통과를 적었어요' : '떨어진 것을 적었어요 · 오늘부터 14일 더 테스트하고 다시 신청해요. 테스터들에게 부탁 알림을 보냈어요'));
        } catch (err) { b.disabled = false; toast(saveError(err, '저장')); }
      }));
      const cr = $('#as-close');
      if (cr) cr.addEventListener('click', async () => {
        if (cr.disabled) return;
        if (!cr.dataset.armed && instN < 12) { // 12명 전에 닫으면 출시 신청을 못 할 수 있다(D7)
          armTwice(cr, [cr]);
          cr.textContent = tr('설치 {n}/12 · 닫으면 12명을 못 채울 수 있어요 · 한 번 더 누르면 닫아요', { n: instN });
          return;
        }
        if (!armTwice(cr, [cr])) return;
        if (!live) { disarm(cr); demoSay(); return; }
        cr.disabled = true;
        try {
          const n = await api.closeRecruit(r.id, true);
          reload(n ? tr('모집을 닫았어요 · 설치 전 {n}명은 참여가 풀렸어요', { n }) : tr('모집을 닫았어요'));
        } catch (err) { cr.disabled = false; disarm(cr); toast(saveError(err, '저장')); }
      });
      const co = $('#as-cantok');
      if (co) co.addEventListener('click', async () => {
        if (co.disabled || !armTwice(co, [co])) return;
        if (!live) { disarm(co); demoSay(); return; }
        co.disabled = true;
        try { await api.reopenCant(r.id); reload(tr('모집을 다시 열었어요')); }
        catch (err) { co.disabled = false; disarm(co); toast(saveError(err, '저장')); }
      });
      const ro = $('#as-reopen');
      if (ro) ro.addEventListener('click', async () => {
        if (ro.disabled) return;
        if (!live) { demoSay(); return; }
        ro.disabled = true;
        try { await api.closeRecruit(r.id, false); reload(tr('모집을 다시 열었어요')); }
        catch (err) { ro.disabled = false; toast(saveError(err, '저장')); }
      });
      const ea = $('#as-early');
      if (ea) ea.addEventListener('click', async () => {
        if (ea.disabled || !armTwice(ea, [ea])) return;
        if (!live) { disarm(ea); demoSay(); return; }
        ea.disabled = true;
        try { await api.markAppliedEarly(r.id); reload(tr('신청했다고 적었어요 · 모집을 닫았어요')); }
        catch (err) { ea.disabled = false; disarm(ea); toast(saveError(err, '저장')); }
      });
      const ua = $('#as-unapply');
      if (ua) ua.addEventListener('click', async () => {
        if (ua.disabled || !armTwice(ua, [ua])) return;
        if (!live) { disarm(ua); demoSay(); return; }
        ua.disabled = true;
        try { await api.undoApplied(r.id); reload(tr('신청을 취소했어요 · 다시 모집 중이에요')); }
        catch (err) { ua.disabled = false; disarm(ua); toast(saveError(err, '저장')); }
      });
      const la = $('#as-launch');
      if (la) la.addEventListener('click', async () => {
        if (la.disabled || !armed(la)) return;
        if (!live) { disarm(la); demoSay(); return; }
        la.disabled = true;
        try { await api.markLaunched(r.id, true); reload(tr('출시로 적었어요')); }
        catch (err) { la.disabled = false; toast(saveError(err, '출시를 적지')); }
      });
      const un = $('#as-unlaunch');
      if (un) un.addEventListener('click', async () => {
        if (!live) { demoSay(); return; }
        un.disabled = true;
        try { await api.markLaunched(r.id, false); reload(tr('되돌렸어요')); }
        catch (err) { un.disabled = false; toast(saveError(err, '되돌리지')); }
      });
      const sc = $('#as-store-copy');
      if (sc) sc.addEventListener('click', () => copyText(storeUrl(pkg)));
      const bb = $('#as-badge');
      if (bb) wireBadge(bb);
    }
    // 열 안·그림에서 그룹·테스트 페이지 링크를 누르면 그 체크를 풀고, 체크하면 적는다(한 번만 단다)
    const rail = $('#as-rail');
    rail.addEventListener('click', (e) => {
      verifyOpen(e, rail, pkg);
      if (e.target.closest('[data-copylink]')) copyText(link);
      else if (e.target.closest('[data-share]')) sendPost(shareText(app, r, link));
    });
    $('#as-pic').addEventListener('click', (e) => verifyOpen(e, rail, pkg));
    rail.addEventListener('change', async (e) => {
      const c = e.target.closest('input[type="checkbox"][data-do]');
      if (!c || !c.checked) return;
      if (c.dataset.do === 'vgroup') {
        if (!(await verifyGroup(c))) return;
        group = true;
        toast(tr('적었어요 · 이제 테스트 페이지를 열어 봐요'));
        const note = $('#note') ? $('#note').value : ''; // 다시 그려도 이미 쓴 '테스터에게 할 말'은 남긴다(2026-12-07)
        draw();
        if (note && $('#note')) $('#note').value = note;
        return;
      }
      if (!live) { pageOk = true; toast(tr('확인했어요')); draw(); return; }
      c.disabled = true;
      try {
        await api.markPageOk(app.id);
        // 멈춰 있던 요청은 이때 시작된다. 갚을 품앗이가 남았으면 시작하지 않는다(2026-12-07 전수 점검)
        reload(tr(!r ? '확인했어요' : gate.length ? '확인했어요 · 갚을 앱을 설치하면 시작돼요' : !phoneOk() ? '확인했어요 · 폰 앱에 로그인하면 시작돼요' : '확인했어요 · 오늘부터 모집해요'));
      } catch (err) {
        c.checked = false;
        c.disabled = false;
        toast(saveError(err, '저장'));
      }
    });
    draw();
    if (k > 10) drawUt().catch((err) => console.warn('업데이트 테스트를 불러오지 못했어요', err));

    // ---- 업데이트 테스트(2026-12-09 사용자 '이 규칙으로 만들어'): 정식 출시한 앱만 ----
    // 새 버전을 비공개 테스트에 올리고(테스터는 안드메이트 그룹 그대로) 검토를 통과하면 연다. 참여한 사람이 새 버전을 받으면
    // 폰 앱이 버전을 확인하고, 3일 쓰고 한 줄 의견을 남기면 끝. 받은 만큼 짧은 테스트로 갚는다(업데이트 품앗이, 14일 품앗이와 따로)
    async function drawUt() {
      const box = $('#ut');
      if (!box) return;
      const U = live ? await api.myUpdates(app.id) : sampleUt(new URLSearchParams(location.search).get('ut'));
      if (!U || !U.launched) return;
      const O = U.open;
      let utEdit = null; // 답장을 쓰는 참여 id
      let ucHtml = () => '';
      const gate = U.gate || [];
      const help = `<button type="button" class="qi" aria-expanded="false" aria-controls="ut-help" aria-label="${esc(tr('업데이트 테스트 자세히'))}">?</button>`;
      const helpP = `<p class="qpop" id="ut-help" hidden>${tr('참여한 사람이 플레이 스토어에서 새 버전을 받으면 안드메이트 폰 앱이 버전을 확인해요. 3일 쓰고 한 줄 의견을 남기면 끝나요. 받은 만큼 다른 사람의 업데이트 테스트로 갚아요(14일 품앗이와 따로 세요).')}</p>`;
      const short = `<p class="ut-short">${tr('업데이트 품앗이')} · ${tr('받을 <span class="mono">{r}</span> · 갚을 <span class="mono">{o}</span>', { r: U.short_receive || 0, o: U.short_owe || 0 })}</p>`;
      // 갚을 업데이트 품앗이가 있으면 열어도 기다린다(갚을 사람의 업데이트 테스트로 가는 길)
      const gateLine = gate.length
        ? `<p class="ut-gate">${tr(O ? '먼저 갚으면 시작돼요' : '열면 갚은 뒤에 시작돼요')} · ${gate.map((g) => `<a class="tlink" href="${utHref(g.test_id)}">${tr('{who}님 {app}', { who: own(g.who), app: own(g.app) })}${g.repaying ? ` · ${tr('갚는 중')}` : ''}</a>`).join(' · ')}</p>`
        : '';
      // 14일 갚을 차례를 2일 넘겼으면 새 업데이트 테스트는 갚은 뒤에 시작(2026-12-10 갚을 시계). 이미 시작한 테스트는 그대로
      const lateU = U.late || [];
      const lateLine = lateU.length && (!O || !O.started_at)
        ? `<p class="ut-gate"><span class="amber">${tr('갚을 기한이 지났어요')}</span> · ${tr(O ? '먼저 갚으면 시작돼요' : '열면 갚은 뒤에 시작돼요')} · ${lateU.map((l) => `<a class="tlink" href="${swapHref(l.request_id, l.joined ? 'install' : 'owe')}">${tr('{who}님 {app}', { who: own(l.who), app: own(l.app) })}</a>`).join(' · ')}</p>`
        : '';
      const past = (U.past || []).length
        ? `<div class="ut-past"><span class="label">${tr('지난 테스트')}</span>${U.past.map((x) => `<span><b class="mono" translate="no">${esc(verTag(x.version_name))}</b> ${mdDot(new Date(x.closed_at))} · ${tr('끝 <span class="mono">{d}</span> · 의견 <span class="mono">{c}</span>', { d: x.done, c: x.comments })}</span>`).join('')}</div>`
        : '';
      // 버전 이름 · 인원(3~12) · 봐 줬으면 하는 것 칸(열기와 고치기가 같이 쓴다)
      const form = (v, n, note, btn) => '<div class="ut-form">'
        + `<label class="ut-f"><span class="label">${tr('테스트 버전')}</span><input class="field mono" id="ut-ver" maxlength="40" placeholder="1.3.0" autocomplete="off" spellcheck="false" translate="no" value="${esc(v || '')}"></label>`
        + `<div class="ut-f"><span class="label" id="ut-n-l">${tr('인원')} <span class="dim">3~12</span></span><div class="ut-step"><button type="button" class="stp" id="ut-dec" aria-label="${esc(tr('한 명 줄이기'))}">−</button>`
        + `<input class="count ut-count" id="ut-n" type="number" inputmode="numeric" min="3" max="12" step="1" value="${n}" aria-labelledby="ut-n-l"><button type="button" class="stp" id="ut-inc" aria-label="${esc(tr('한 명 늘리기'))}">+</button></div></div>`
        + `<label class="ut-f grow"><span class="label">${tr('봐 줬으면 하는 것')} <span class="dim">${tr('선택')}</span></span><input class="field" id="ut-note" maxlength="200" placeholder="${esc(tr('예: 새로 바꾼 설정 화면'))}" value="${esc(note || '')}"></label>`
        + `<button type="button" class="btn ut-go" id="ut-save">${tr(btn)}</button></div>`;
      let html;
      if (!O) {
        html = `<div class="phead"><h2 class="ptitle">${tr('업데이트 테스트')}</h2>${help}</div>${helpP}`
          + `<p class="ut-lead">${tr('새 버전을 출시 전에 3~12명이 3일 써 봐요 · 한 줄 의견')}</p>`
          + `<p class="ut-pre">${stepMk('now')}${tr('비공개 테스트에 새 버전을 올리고 검토를 통과하면 열어요 · 테스터는 안드메이트 그룹 그대로')}</p>`
          + form('', 5, '', '업데이트 테스트 열기') + gateLine + lateLine + past + short;
      } else {
        const js = O.joins || [];
        const got = js.filter((j) => j.state === 'using' || j.state === 'done').length;
        const said = js.filter((j) => j.comment).length;
        const waiting = !O.started_at;
        const stOf = (j) => (j.state === 'done' ? `<span class="chip" style="color:var(--text-2)">${tr('끝')} ✓</span>`
          : j.state === 'using' && j.days >= 3 && !j.comment ? `<span class="chip">${tr('의견 기다림')}</span>`
          : j.state === 'using' ? `<span class="chip">${tr('쓰는 중')}</span> <span class="mono muted">${j.days}/3</span>`
          : `<span class="chip">${tr('받기 전')}</span>`);
        // 의견에 답장 한 줄(2026-12-11 사용자 '남은 작은 기능 구현해줘', 14일 한 줄 의견 답장과 같은 모양 .rp · .rp-form): 처음 단 답장만 테스터에게 알림
        ucHtml = (j) => {
          if (!j.comment) return '<span class="dim">—</span>';
          const said = `<span translate="no">“${esc(j.comment)}”</span>`;
          if (!j.id) return said;
          if (utEdit === j.id) {
            return said + `<div class="rp-form"><input class="field" id="urp-in" maxlength="100" value="${esc(j.reply || '')}" placeholder="${esc(tr('{who}님에게 보낼 답장 한 줄', { who: j.who }))}" aria-label="${esc(tr('답장'))}">`
              + `<button type="button" class="btn2 sm" data-urp-send="${esc(j.id)}" disabled>${tr(j.reply ? '고치기' : '보내기')}</button>`
              + `<button type="button" class="tlink" data-urp-cancel>${tr('취소')}</button></div>`;
          }
          if (j.reply) {
            return said + `<div class="rp"><div class="rp-h"><b>${tr('내 답장')}</b>${j.replied_at ? ` · ${md(new Date(j.replied_at))}` : ''}`
              + `<button type="button" class="tlink" data-urp-open="${esc(j.id)}">${tr('고치기')}</button></div><p translate="no">${esc(j.reply)}</p></div>`;
          }
          return said + ` <button type="button" class="tlink utc-rp" data-urp-open="${esc(j.id)}">${tr('답장')}</button>`;
        };
        const rows = js.length ? js.map((j) => '<div class="utr row" role="row">'
          + `<span role="cell" class="who">${own(j.who)}${j.is_repay ? `<span class="chip" style="color:var(--muted)">${tr('갚는 중')}</span>` : ''}</span>`
          + `<span role="cell">${stOf(j)}</span>`
          + `<span role="cell" class="mono pver" translate="no">${j.version ? esc(verTag(j.version)) : '<span class="dim">—</span>'}</span>`
          + `<span role="cell" class="utc"${j.id ? ` data-uc="${esc(j.id)}"` : ''}>${ucHtml(j)}</span></div>`).join('')
          : `<div class="utr row" role="row"><span role="cell" class="muted" style="grid-column:1/-1">${tr(waiting ? '갚은 뒤 시작하면 참여한 사람이 여기에 보여요' : '아직 참여한 사람이 없어요 · 주소를 보내면 바로 참여 화면이 열려요')}</span></div>`;
        const link = new URL(utHref(O.id), document.baseURI).href;
        html = `<div class="phead"><h2 class="ptitle">${tr('업데이트 테스트')} <span class="mono" translate="no">${esc(verTag(O.version_name))}</span></h2>`
          + `<span class="chip" style="color:${waiting ? 'var(--text-2)' : 'var(--lime)'}">${tr(waiting ? '기다리는 중' : '모집 중')}</span>${help}`
          + `<a class="tlink ut-pub" href="${utHref(O.id)}" target="_blank" rel="noopener">${tr('테스터에게 보이는 화면')} ↗</a></div>${helpP}`
          + `<div class="ut-stat"><span>${trc('참여', 'n')} <b class="mono">${js.length}</b><span class="mono dim">/${O.seats}</span></span><span>${tr('받음')} <b class="mono">${got}</b></span><span>${tr('의견')} <b class="mono">${said}</b></span>`
          + `<div class="sg ut-bar" aria-hidden="true" style="grid-template-columns:repeat(${O.seats},minmax(0,1fr))">${Array.from({ length: O.seats }, (_, i) => `<i${i < js.length ? ' class="f"' : ''}></i>`).join('')}</div></div>`
          + (O.note ? `<p class="ut-note"><span class="label">${tr('봐 줬으면 하는 것')}</span><span translate="no">${esc(O.note)}</span></p>` : '')
          + gateLine + lateLine
          + `<div role="table" aria-label="${esc(tr('업데이트 테스트 참여자'))}" class="ut-table"><div class="utr head" role="row"><span role="columnheader" class="th">${tr('이름')}</span><span role="columnheader" class="th">${tr('상태')}</span><span role="columnheader" class="th">${tr('버전')}</span><span role="columnheader" class="th">${tr('한 줄 의견')}</span></div>${rows}</div>`
          + `<div class="rg-addr ut-addr"><div class="field mono" translate="no">${esc(link)}</div><button type="button" class="btn2" id="ut-copy" title="${esc(tr('주소 복사'))}">${COPY}<span>${tr('주소 복사')}</span></button></div>`
          + `<div class="ut-acts"><button type="button" class="tlink" id="ut-edit" aria-expanded="false">${tr('고치기')}</button><button type="button" class="tlink" id="ut-close">${tr('닫기')}</button><span class="hint" style="margin:0">${tr('닫으면 새로 참여할 수 없어요 · 새 버전을 받은 사람은 그대로 마쳐요')}</span></div>`
          + `<div id="ut-edit-box" hidden>${form(O.version_name, O.seats, O.note, '저장')}</div>`
          + past + short;
      }
      box.innerHTML = html;
      box.hidden = false;
      // 인원 3~12
      const nIn = $('#ut-n');
      const setN = (n) => { const v = Math.min(12, Math.max(3, Number.isNaN(n) ? 5 : n)); nIn.value = v; $('#ut-dec').disabled = v <= 3; $('#ut-inc').disabled = v >= 12; };
      setN(Number(nIn.value));
      $('#ut-dec').addEventListener('click', () => setN(Number(nIn.value) - 1));
      $('#ut-inc').addEventListener('click', () => setN(Number(nIn.value) + 1));
      nIn.addEventListener('change', () => setN(parseInt(nIn.value, 10)));
      let busy = false;
      $('#ut-save').addEventListener('click', async () => {
        const v = $('#ut-ver').value.trim();
        if (!/\d/.test(v)) { toast(tr('버전 이름을 적어 주세요(예: 1.2.0)')); $('#ut-ver').focus(); return; }
        if (!live) { demoSay(); return; }
        if (busy) return;
        busy = true;
        try {
          if (O) { await api.editUpdate(O.id, v, $('#ut-note').value.trim(), Number(nIn.value)); reload(tr('고쳤어요')); }
          else {
            await api.openUpdate(app.id, v, $('#ut-note').value.trim(), Number(nIn.value));
            reload(tr(gate.length ? '열어 뒀어요 · 업데이트 품앗이를 갚으면 시작돼요' : '업데이트 테스트를 열었어요 · 모집 중인 앱에 보여요'));
          }
        } catch (err) { busy = false; toast(saveError(err, '저장')); }
      });
      if (!O) return;
      $('#ut-copy').addEventListener('click', () => copyText(new URL(utHref(O.id), document.baseURI).href));
      // 답장 쓰기 · 보내기(Enter) · 취소(Esc)
      const ujs = O.joins || [];
      const paintUc = (id) => {
        const j = ujs.find((x) => x.id === id);
        const cell = j && box.querySelector(`[data-uc="${CSS.escape(id)}"]`);
        if (cell) cell.innerHTML = ucHtml(j);
      };
      const openUc = (id) => {
        const was = utEdit;
        utEdit = id;
        if (was) paintUc(was);
        paintUc(id);
        const inp = $('#urp-in');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      };
      const closeUc = () => { const was = utEdit; utEdit = null; if (was) paintUc(was); };
      const sendUc = async () => {
        const j = ujs.find((x) => x.id === utEdit);
        const inp = $('#urp-in');
        const b = box.querySelector('[data-urp-send]');
        if (!j || !inp || !b || b.disabled) return;
        const text = inp.value.trim();
        const first = !j.reply;
        b.disabled = true;
        try {
          if (live) await api.replyUpdate(j.id, text);
          j.reply = text || null;
          j.replied_at = text ? new Date().toISOString() : null;
          closeUc();
          toast(!text ? tr('답장을 지웠어요') : first ? tr('답장을 보냈어요 · {who}님에게 알렸어요', { who: j.who }) : tr('답장을 고쳤어요'));
        } catch (err) {
          b.disabled = false;
          console.warn('reply_update', err);
          toast(saveError(err, '저장'));
        }
      };
      box.addEventListener('click', (e) => {
        const o = e.target.closest('[data-urp-open]');
        if (o) { openUc(o.dataset.urpOpen); return; }
        if (e.target.closest('[data-urp-cancel]')) { closeUc(); return; }
        if (e.target.closest('[data-urp-send]')) sendUc();
      });
      box.addEventListener('input', (e) => {
        if (e.target.id !== 'urp-in') return;
        const j = ujs.find((x) => x.id === utEdit);
        const b = box.querySelector('[data-urp-send]');
        if (!j || !b) return;
        const v = e.target.value.trim();
        b.disabled = v === (j.reply || '');
        b.textContent = j.reply && !v ? tr('지우기') : tr(j.reply ? '고치기' : '보내기');
      });
      box.addEventListener('keydown', (e) => {
        if (e.target.id !== 'urp-in') return;
        if (e.key === 'Escape') closeUc(); else if (e.key === 'Enter' && !e.isComposing) sendUc();
      });
      const ed = $('#ut-edit');
      ed.addEventListener('click', () => {
        const b = $('#ut-edit-box');
        b.hidden = !b.hidden;
        ed.setAttribute('aria-expanded', String(!b.hidden));
        if (!b.hidden) $('#ut-ver').focus();
      });
      const cl = $('#ut-close');
      cl.addEventListener('click', async () => {
        if (cl.disabled || !armTwice(cl, [cl])) return;
        if (!live) { disarm(cl); demoSay(); return; }
        cl.disabled = true;
        try { await api.closeUpdate(O.id); reload(tr('닫았어요')); }
        catch (err) { cl.disabled = false; disarm(cl); toast(saveError(err, '저장')); }
      });
    }

    // ---- 아래: 참여자 표 · 한 줄 의견 · 받을 품앗이 (예전 진행판) ----
    const ps = P.participants || [];
    let all = false;
    const SHOW = 9;
    // 설치 표시(2026-12-03 B): 폰 앱이 열렸는데 안 깔려 있던 사람. 표시만 하고 상태는 그대로.
    // '본인 체크'(폰 앱이 못 본 설치) 표시는 2026-12-14에 뺐다: 본인 체크 설치를 막고 남은 것도 설치 전으로 되돌려서(사용자 '본인 체크 표시도 빼 줘')
    const installMark = (p) => (p.install === 'missing'
      ? `<span class="chip care" title="${esc(tr('{d}부터 테스터 폰에서 이 앱이 안 보여요', { d: mdDot(new Date(p.missing_at)) }))}">${tr('폰에서 안 보임')}</span>`
      : '')
      // 설치를 본 기기가 에뮬레이터(가상 폰). 2026-12-13부터 에뮬레이터 설치는 세지 않아서(사용자 '에뮬레이터는 사용하지 못하게끔'), 남은 것은 그 전에 확인된 설치뿐이다
      + (p.emulator ? `<span class="chip care" style="color:var(--muted)" title="${esc(tr('12월 13일 전에 에뮬레이터(가상 폰)로 확인된 설치예요 · 그대로 세요'))}">${tr('에뮬레이터')}</span>` : '')
      // 테스터가 '스토어에서 안 보여요'를 알림(폰 앱, 2026-12-05). 설치 전일 때만 온다
      + (p.blocked_at ? `<span class="chip care" title="${esc(tr('{d}에 테스터가 알렸어요 · 테스트 트랙에 안드메이트 그룹이 있는지 확인해 주세요', { d: mdDot(new Date(p.blocked_at)) }))}">${tr('스토어에서 안 보임')}</span>` : '');
    // 이전 빌드 버전(2026-12-09 사용자 '이전 빌드버전으로 받고 있으면 푸시알림'): 이 앱 테스터 폰에서 본 가장 새 버전보다 이전이면 회색 '이전 버전'.
    // 하루가 지나도 그대로면 서버가 그 테스터 폰에 업데이트 알림을 보낸다(_update_notices). 견주는 법은 서버 _ver_key와 같다(숫자를 차례로)
    const verKey = (v) => (String(v || '').match(/\d+/g) || []).map(Number);
    const verCmp = (a, b) => {
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const x = i < a.length ? a[i] : -1;
        const y = i < b.length ? b[i] : -1;
        if (x !== y) return x < y ? -1 : 1;
      }
      return 0;
    };
    const vTag = (v) => (/^v/i.test(v) ? v : 'v' + v);
    let latestVer = '';
    let availVer = ''; // 받을 수 있는 버전(서버 my_version avail: 앱 주인이 알렸거나 테스터 둘 이상이 받음). 있으면 이것으로 견준다
    const oldMark = (p) => (latestVer && p.version && verKey(p.version).length && verCmp(verKey(p.version), verKey(latestVer)) < 0
      ? `<span class="chip care" style="color:var(--muted)" title="${esc(tr('최신 {v} · 테스터 화면에 새 버전 할 일로 떠요', { v: vTag(latestVer) }))}">${tr('이전 버전')}</span>`
      : '');
    // 챙길 사람(설치 전 사흘째부터)에게 '알려 주기'(2026-12-07 스몰뎁 비교 8-2 라): 하루(한국 날짜)에 한 번, 폰에 설치 알림이 간다
    const kstDay = (d) => new Date(new Date(d).getTime() + 9 * 3600e3).toISOString().slice(0, 10);
    const nudgeMark = (p) => (!p.care || !p.id ? ''
      : p.nudged_at && kstDay(p.nudged_at) === kstDay(Date.now())
      ? `<span class="chip" style="color:var(--muted)">${tr('오늘 알렸어요')}</span>`
      : `<button type="button" class="nudge" data-pid="${esc(p.id)}" title="${esc(tr('테스터 폰에 설치 알림을 보내요 · 하루 한 번'))}">${tr('알려 주기')}</button>`);
    // 맞품앗이 칸(2026-12-10 갚을 시계): 이 사람이 내 앱을 설치하면 2일 안에 내가 그 사람 앱을 설치해서 갚는다.
    // 갚음 ✓ · 갚을 차례(남은 때, 라임 링크) · 기한 넘김(주황 링크) · 갚을 것 없음 —. 화면 말은 '갚을 차례'(2026-12-12 점검 7, 전 '내 차례')
    const swapCell = (p) => {
      if (p.state === 'quit' || !p.swap) return '<span class="dim">—</span>';
      if (p.swap === 'done') return `<span class="muted">✓ ${tr('내가 갚음')}</span>`; // 누가 갚았는지(D5)
      const href = swapHref(p.swap_req || '', p.swap_joined ? 'install' : 'owe');
      const left = p.swap === 'late' ? '' : dueLeft(p.swap_at);
      return left
        ? `<a href="${href}" class="lime" style="font-weight:700">${tr('내가 갚을 차례 · {t}', { t: left })} →</a>`
        : `<a href="${href}" class="amber" style="font-weight:700">${tr('기한 넘김')} →</a>`;
    };
    function drawPeople() {
      // 위 '참여한 사람'과 같게 그만둔 사람은 빼고 세고, 있으면 뒤에 따로 적는다(2026-12-03 점검: 13 vs 12)
      const quitN = ps.filter((p) => p.state === 'quit' && !p.cant).length;
      const cantN = ps.filter((p) => p.state === 'quit' && p.cant).length; // 설치가 안 돼 취소한 사람(그만둠과 따로)
      // 숫자만 고정폭(2026-12-12 점검 9: 머리 전체가 고정폭이라 '그만둠'이 벌어져 보였다)
      const nm = (n) => `<span class="mono">${n}</span>`;
      $('#p-count').innerHTML = nm(ps.length - quitN - cantN) + (quitN ? ' ' + tr('· 그만둠 {n}', { n: nm(quitN) }) : '')
        + (cantN ? ' ' + tr('· 설치 안 됨 {n}', { n: nm(cantN) }) : '');
      // 문제 있는 사람부터(2026-12-16 웹 전체 점검 D2): 전에는 참여한 순이라 모집 멈춤의 까닭인 '설치 안 됨' 줄이 '나머지 n명 보기' 뒤에 숨었다.
      // 설치 안 됨(아직 안 알림) → 챙길 사람 · 폰에서 안 보임 · 스토어에서 안 보임 → 설치 안 됨(알림 보냄) → 갚을 차례 → 설치 전 → 유지 중 → 14일 채움 → 그만둠. 같은 자리는 참여한 순
      const rankP = (p) => (p.cant && !p.cant_told ? 0 : p.care || p.install === 'missing' || p.blocked_at ? 1 : p.cant ? 2
        : p.state === 'quit' ? 7 : p.swap && p.swap !== 'done' ? 3 : ({ todo: 4, keeping: 5, done: 6 })[p.state] ?? 5);
      const sorted = ps.slice().sort((x, y) => rankP(x) - rankP(y));
      const list = all ? sorted : sorted.slice(0, SHOW);
      latestVer = availVer || ps.filter((p) => p.state !== 'quit' && p.version && verKey(p.version).length)
        .reduce((m, p) => (!m || verCmp(verKey(p.version), verKey(m)) > 0 ? p.version : m), '');
      $('#p-rows').innerHTML = list.length ? list.map((p) => {
        // 설치가 안 돼 취소한 사람은 '설치 안 됨 · 이유'(주황, 앱 주인이 고칠 문제)
        const st = p.cant ? { label: '설치 안 됨', color: 'var(--amber)' } : P_STATE[p.state] || P_STATE.todo;
        const extra = r && r.status === 'retest' && p.round_days != null && p.state !== 'quit' && p.state !== 'todo';
        const days = p.state === 'todo' || p.cant
          ? '<span class="dim">—</span>'
          : extra // 추가 테스트 중에는 검토일부터 며칠째인지
          ? `<div style="display:flex;align-items:center;gap:10px">${d14(Math.min(p.round_days, 14))}<span class="mono muted" style="font-size:13px">+${p.round_days}/14</span></div>`
          : `<div style="display:flex;align-items:center;gap:10px">${d14(Math.min(p.days, 14))}<span class="mono muted" style="font-size:13px">${p.days}/14</span></div>`;
        return `<div class="ptr row${p.state === 'quit' && !p.cant ? ' off' : ''}" role="row">`
          + `<div role="cell" class="who">${own(p.who)}${p.care ? `<span class="chip care">${tr('설치 전 3일+')}</span>` : ''}${installMark(p)}${oldMark(p)}${nudgeMark(p)}</div>`
          + `<span role="cell" class="sub">${md(new Date(p.joined_at))}</span>`
          // 설치된 버전(2026-12-05): 폰 앱이 본 버전 이름. 새 버전을 올렸을 때 누가 받았는지 보인다
          + `<span role="cell" class="pvst"><span class="chip st-${p.state}" style="color:${st.color}">${tr(st.label)}</span>${p.cant ? `<span class="pwhy">${tr(CANT_SHORT[p.cant] || '')}${p.cant_note ? ` · <span translate="no">${esc(p.cant_note)}</span>` : ''}${p.cant_told ? ` · ${tr('{d} 알림 보냄', { d: md(new Date(p.cant_told)) })}` : ''}</span>` : ''}${p.unpaid ? `<span class="pwhy">${tr('안 갚아서')}</span>` : ''}${p.version ? `<span class="mono pver" translate="no" title="${esc(tr('설치된 버전'))}">${esc(vTag(p.version))}</span>` : ''}</span>`
          + `<div role="cell">${days}</div>`
          + `<span role="cell" style="font-size:14px;color:${p.commented ? 'var(--lime)' : 'var(--dim)'}"><span class="ml">${tr('의견')}</span>${p.commented ? '✓' : '—'}</span>`
          + `<span role="cell" class="swap"><span class="ml">${tr('맞품앗이')}</span>${swapCell(p)}</span>`
          // '설치가 안 돼요'를 누른 테스터 폰(2026-12-14): 좁은 칸에서 꺾이지 않게 상태 칸부터 줄 끝까지 한 줄
          + (p.cant && p.cant_device ? `<span role="cell" class="pdev"><span class="pdev-k">${tr('테스터 폰')}</span><span translate="no">${esc(devLine(p.cant_device))}</span></span>` : '')
          + '</div>';
      }).join('')
        : `<div class="ptr row" role="row"><span role="cell" class="muted" style="grid-column:1/-1">${tr(!r || r.status === 'waiting' ? '모집을 시작하면 참여한 테스터가 여기에 보여요.' : k === 6 ? '아직 참여한 테스터가 없어요 · 위 06의 주소로 알려 보세요' : '참여한 테스터가 없어요')}</span></div>`;
      const more = $('#p-more');
      more.hidden = ps.length <= SHOW;
      more.innerHTML = all ? `${tr('접기')} <span aria-hidden="true">↑</span>` : `${tr('나머지 {n}명 보기', { n: ps.length - SHOW })} <span aria-hidden="true">↓</span>`;
      drawCfix();
    }
    $('#p-more').addEventListener('click', () => { all = !all; drawPeople(); });
    // 설치 못 한 사람에게 '이제 설치할 수 있어요'(2026-12-16 문의: 콘솔 국가를 넓힌 뒤 알릴 길이 없어 새 버전 알리기를 눌렀다).
    // 아직 안 알린 '설치 안 됨' 줄이 있고 모집 중(닫음 · 멈춤 아님)일 때만. 두 번 눌러야 간다. 설치 안 됨 멈춤은 위 '다시 열기'가 같이 보낸다
    const cfixOpen = !!(r && ['recruiting', 'counting', 'ready', 'retest'].includes(r.status) && !closed && !r.paused && !cantHold);
    function drawCfix() {
      const box = $('#cfix');
      if (!box) return;
      const n = ps.filter((p) => p.state === 'quit' && p.cant && !p.cant_told).length;
      box.hidden = !(cfixOpen && n);
      if (box.hidden) return;
      box.innerHTML = `<div class="newv-row"><span class="label">${tr('설치 안 됨')}</span><span class="newv-st">${tr('설치 못 한 {n}명 · 고쳤으면 다시 참여하라고 알려요', { n: `<span class="mono">${n}</span>` })}</span>`
        + `<button type="button" class="btn2 sm" id="cfix-go">${tr('이제 설치돼요 알리기')}</button></div>`;
      const go = $('#cfix-go');
      go.addEventListener('click', async () => {
        if (go.dataset.armed !== '1') {
          go.dataset.armed = '1';
          go.classList.add('armed');
          go.textContent = tr('한 번 더 누르면 {n}명에게 알림이 가요', { n });
          setTimeout(() => { if (go.isConnected && !go.disabled) drawCfix(); }, 5000);
          return;
        }
        const mark = () => { const at = new Date().toISOString(); ps.forEach((p) => { if (p.state === 'quit' && p.cant && !p.cant_told) p.cant_told = at; }); };
        if (!live) { mark(); demoSay(); drawPeople(); return; }
        go.disabled = true;
        try {
          const sent = await api.cantFixed(r.id);
          mark();
          toast(tr('{n}명에게 이제 설치할 수 있다고 알렸어요', { n: sent }));
        } catch (err) {
          toast(err && err.code === 'P0001' && err.message ? err.message : saveError(err, '저장'));
        }
        drawPeople();
      });
    }
    $('#p-rows').addEventListener('click', async (e) => {
      const b = e.target.closest('button.nudge');
      if (!b) return;
      const p = ps.find((x) => x.id === b.dataset.pid);
      if (!p) return;
      b.disabled = true;
      try {
        const sent = live ? await api.nudge(p.id) : true;
        toast(tr(sent ? '설치 알림을 보냈어요' : '오늘 이미 알렸거나 설치를 마쳤어요'));
        p.nudged_at = new Date().toISOString();
        drawPeople();
      } catch (err) {
        b.disabled = false;
        console.warn('nudge', err);
        toast(err && err.code === 'P0001' && err.message ? err.message : tr('알림을 보내지 못했어요 · 잠시 뒤 다시 해 주세요'));
      }
    });
    drawPeople();
    fxReveal([document.querySelector('.as-head'), $('#as-rail'), $('#as-pic'), $('#people')].filter(Boolean)); // 처음 한 번: 칸이 차고 숫자가 올라감
    // 새 버전 알리기(2026-12-12 사용자 '버전은 따로 입력 안 받고도 보낼 수 있도록 · 최신 빌드를 받아 달라는 뜻 · 알림으로만 가면 된다'):
    // 단추를 두 번 누르면 설치한 테스터 모두에게 '새 버전이 나왔어요 · 플레이 스토어에서 업데이트해 주세요' 알림이 간다(서버 ask_update, 하루 한 번).
    // 테스터의 폰 홈 · 웹 오늘에는 '새 버전' 할 일로 뜨고, 폰이 알려 온 버전이 바뀌면 받은 사람으로 센다. 테스트 중(모집 중 ~ 심사 중)인 앱만.
    // 버전 이름을 적는 칸은 뺐다(2026-12-11에 만든 announce_version은 서버에만 남음). 테스터 둘이 받으면 나머지에게 저절로 가는 것은 그대로
    if (r && ['recruiting', 'counting', 'ready', 'retest', 'review'].includes(r.status)) {
      drawNewv().catch((err) => console.warn('새 버전을 불러오지 못했어요', err));
    }
    async function drawNewv() {
      // 예시 모드: 참여자 표의 버전으로 센다
      const demoV = () => {
        const vs = ps.filter((p) => p.state !== 'quit' && p.version && verKey(p.version).length);
        return { version: null, at: null, avail: latestVer || null, known: vs.length,
          got: vs.filter((p) => verCmp(verKey(p.version), verKey(latestVer)) >= 0).length, asked_at: null, asked: 0, asked_got: 0,
          can: ps.filter((p) => p.state === 'keeping' || p.state === 'done').length,
          due_at: demo === 'askdue' ? new Date(Date.now() + 18 * 6e4).toISOString() : null, // ?demo=askdue 보내기 전(2026-12-16)
          ...(demo === 'asked' ? { asked_at: new Date(Date.now() - 400 * 6e4).toISOString(), asked: 7, asked_got: 2, none: 1, next_at: new Date(Date.now() + 800 * 6e4).toISOString() } : {}), // ?demo=asked 보낸 뒤 20시간 안
          // ?demo=noshow 테스터 둘이 '‘업데이트’가 안 보여요'를 눌러 거둔 알림(2026-12-17)
          ...(demo === 'noshow' ? { asked_at: new Date(Date.now() - 300 * 6e4).toISOString(), asked: 7, asked_got: 0, none: 2, void_at: new Date(Date.now() - 40 * 6e4).toISOString(), next_at: null } : {}) };
      };
      let V = live ? await api.myVersion(r.id) : demoV();
      if (!V) return;
      const box = $('#newv');
      const hm = (d) => `${two(d.getHours())}:${two(d.getMinutes())}`;
      const can = () => (V.can != null ? V.can : ps.filter((p) => p.state === 'keeping' || p.state === 'done').length);
      const refresh = async () => {
        try { V = await api.myVersion(r.id) || V; } catch (err) { console.warn('새 버전을 다시 불러오지 못했어요', err); }
        paint();
      };
      const paint = () => {
        availVer = V.avail || '';
        drawPeople();
        clearTimeout(box._t);
        // 누른 뒤 30분은 보내기 전(2026-12-16 문의 → 사용자 '30분 뒤 보내고 그 안에는 취소'): 보낼 때 · 받을 사람 수 · 알림 취소.
        // 취소하면 아무것도 안 가고 바로 다시 누를 수 있다. 보낼 때가 지나면 다시 읽는다(서버가 매분 보냄)
        const due = V.due_at ? new Date(V.due_at) : null;
        if (due) {
          box.innerHTML = `<div class="newv-row"><span class="label">${tr('최신 버전')}</span><span class="newv-st">${tr('{t}에 설치한 테스터 {n}명에게 가요', { t: `<span class="mono">${hm(due)}</span>`, n: `<span class="mono">${can()}</span>` })}</span>`
            + `<button type="button" class="btn2 sm" id="newv-undo">${tr('알림 취소')}</button></div>`;
          box.hidden = false;
          if (live) box._t = setTimeout(() => { if (box.isConnected) refresh(); }, Math.max(due - Date.now(), 0) + 90e3);
          const undo = $('#newv-undo');
          undo.addEventListener('click', async () => {
            if (!live) { V.due_at = null; toast(tr('새 버전 알림을 취소했어요')); paint(); return; }
            undo.disabled = true;
            try {
              V = await api.cancelUpdateAsk(r.id);
              toast(tr('새 버전 알림을 취소했어요'));
              paint();
            } catch (err) {
              toast(err && err.code === 'P0001' && err.message ? err.message : saveError(err, '저장'));
              refresh();
            }
          });
          return;
        }
        const since = V.asked_at ? Date.now() - new Date(V.asked_at) : null;
        // '‘업데이트’가 안 보여요'(2026-12-17): 누른 테스터 수는 주황으로 잇고, 둘이 눌러 거둔 알림(void_at)은 그 한 줄과 확인할 곳
        const none = V.none || 0;
        const voided = !!V.void_at && since != null && since < 3 * 864e5;
        const noneTag = none ? ` · <span class="amber">${tr('안 보여요')} <span class="mono">${none}</span></span>` : '';
        const st = voided
          ? `<span class="amber">${tr('새 버전이 안 보인대요 · 테스터 {n}명', { n: `<span class="mono">${none}</span>` })}</span>`
          : since != null && since < 3 * 864e5
            ? `${tr('{d} 알림', { d: `<span class="mono">${md(new Date(V.asked_at))}</span>` })} · ${tr('받은 사람')} <span class="mono">${V.asked_got}/${V.asked}</span>${noneTag}`
            : V.avail
              ? `<span class="mono" translate="no">${esc(vTag(V.avail))}</span> · ${tr('받은 사람')} <span class="mono">${Math.min(V.got, can())}/${can()}</span>`
              // 알리기 전에 볼 것(2026-12-17 OMI: 1.0.10을 내부 테스트에만 올리고 알려 테스터 스토어엔 '열기'만 있었다)
              : `<span class="dim">${tr('비공개 테스트 트랙에 게시된 뒤 누르세요 · 내부 테스트에만 올리면 테스터에게 안 보여요')}</span>`;
        const voidHint = voided ? `<p class="newv-hint">${tr('플레이 콘솔 비공개 테스트 트랙에 새 버전이 게시됐는지 확인한 뒤 다시 알려 주세요')}</p>` : '';
        // 보낸 뒤 20시간은 다시 못 보낸다(서버 my_version next_at). 눌러도 안 되는 단추 대신 '13시간 20분 뒤 다시 알릴 수 있어요'를 1분마다 줄여 보이고,
        // 때가 되면 단추로 돌아온다(2026-12-16 사용자 '언제 다시 보낼 수 있는지 시간으로 · n분 뒤 새 알림 가능'). 마우스를 올리면 그 시각
        const next = V.next_at ? new Date(V.next_at) : 'next_at' in V || voided ? null : since != null && since < 20 * 36e5 ? new Date(new Date(V.asked_at).getTime() + 20 * 36e5) : null; // 옛 서버(next_at 없음)만 asked_at으로 셈, 거둔 알림은 바로 다시
        const wait = next ? waitLeft(next) : '';
        if (wait) {
          box.innerHTML = `<div class="newv-row"><span class="label">${tr('최신 버전')}</span><span class="newv-st">${st}</span>`
            + `<span class="newv-wait" title="${esc(`${mdDot(next)} ${hm(next)}`)}">${tr('{t} 뒤 다시 알릴 수 있어요', { t: wait })}</span></div>`;
          box.hidden = false;
          box._t = setTimeout(() => { if (box.isConnected) paint(); }, Math.min(Math.max(next - Date.now(), 0) + 1000, 60e3));
          return;
        }
        box.innerHTML = `<div class="newv-row"><span class="label">${tr('최신 버전')}</span><span class="newv-st">${st}</span>`
          + `<button type="button" class="btn2 sm" id="newv-go">${tr('새 버전 알리기')}</button></div>${voidHint}`;
        box.hidden = false;
        const go = $('#newv-go');
        go.addEventListener('click', async () => {
          if (go.dataset.armed !== '1') {
            go.dataset.armed = '1';
            go.classList.add('armed');
            go.textContent = tr('한 번 더 누르면 30분 뒤 테스터 {n}명에게 가요', { n: can() });
            // 한 번 누르면 짚을 것 한 줄(2026-12-17): 내부 테스트에만 올린 빌드는 테스터 스토어에 안 보인다
            const h = box.querySelector('.newv-hint');
            const ask = `<p class="newv-hint newv-ask">${tr('비공개 테스트 트랙에 게시됐나요? 내부 테스트에만 올리면 테스터에게 안 보여요')}</p>`;
            if (h) h.outerHTML = ask; else box.insertAdjacentHTML('beforeend', ask);
            setTimeout(() => { if (go.isConnected && !go.disabled) paint(); }, 8000);
            return;
          }
          if (!live) { V.due_at = new Date(Date.now() + 30 * 6e4).toISOString(); demoSay(); paint(); return; }
          go.disabled = true;
          try {
            V = await api.askUpdate(r.id);
            toast(tr('30분 뒤에 테스터 {n}명에게 가요 · 그 전에 취소할 수 있어요', { n: can() }));
          } catch (err) {
            toast(err && err.code === 'P0001' && err.message ? err.message : saveError(err, '저장'));
          }
          paint();
        });
      };
      paint();
    }
    // 한 줄 의견과 답장(2026-12-11 사용자 '의견 답장부터'): 의견마다 앱 주인이 답장 한 줄(100자)을 단다. 처음 단 답장만 테스터에게 알림이 간다.
    // 실제 로그인은 my_comments()로 전부 읽는다(진행판 comments는 최근 셋뿐). 셋이 넘으면 '나머지 n개 보기'
    $('#c-apply').hidden = !r;
    $('#c-apply').href = `apply${q}`;
    let cms = P.comments || [];
    if (live && r) {
      try { cms = (await api.comments(r.id)) || []; } catch (err) { console.warn('한 줄 의견을 불러오지 못했어요', err); }
    }
    let cmAll = false;
    let cmEdit = null; // 답장을 쓰는 의견(참여 id)
    let fxEdit = null; // '고쳤어요'를 적는 의견(참여 id, 2026-12-14)
    const CM_SHOW = 3;
    // 써 보니 어땠나요 B(2026-12-15): 써 본 정도 · 문제, 문제면 무엇을 하다가 · 화면 사진 · 테스터 폰(12월 22일부터)
    const fbExtra = (c) => (c.what ? `<p class="fb-what"><span class="dim">${tr('무엇을 하다가')}</span> <span translate="no">“${esc(c.what)}”</span></p>` : '')
      + (c.shot || c.device ? `<div class="fb-meta">${c.shot ? `<button type="button" class="tlink" data-fb-shot="${esc(c.shot)}">${tr('화면 사진 보기')} <span aria-hidden="true">↗</span></button>` : ''}`
        + `${c.device ? `<span>${tr('테스터 폰')} ${esc(devLine(c.device))}</span>` : ''}</div>` : '');
    const cmItem = (c) => {
      const acts = (c.reply || cmEdit === c.id ? '' : `<button type="button" class="tlink" data-rp-open="${esc(c.id)}">${tr('답장')}</button>`)
        + (c.fixed_at || fxEdit === c.id ? '' : `<button type="button" class="tlink" data-fx-open="${esc(c.id)}">${trc('고쳤어요', 'mark')}</button>`);
      const head = `<div class="q-row"><span>${own(c.who)} · ${md(new Date(c.at))}</span>${acts ? `<div class="cm-acts">${acts}</div>` : ''}</div>`;
      let rp = '';
      if (cmEdit === c.id) {
        rp = `<div class="rp-form"><input class="field" id="rp-in" maxlength="100" value="${esc(c.reply || '')}" placeholder="${esc(tr('{who}님에게 보낼 답장 한 줄', { who: c.who }))}" aria-label="${esc(tr('답장'))}">`
          + `<button type="button" class="btn2 sm" data-rp-send="${esc(c.id)}" disabled>${tr(c.reply ? '고치기' : '보내기')}</button>`
          + `<button type="button" class="tlink" data-rp-cancel>${tr('취소')}</button></div>`;
      } else if (c.reply) {
        rp = `<div class="rp"><div class="rp-h"><b>${tr('내 답장')}</b>${c.replied_at ? ` · ${md(new Date(c.replied_at))}` : ''}`
          + `<button type="button" class="tlink" data-rp-open="${esc(c.id)}">${tr('고치기')}</button></div><p translate="no">${esc(c.reply)}</p></div>`;
      }
      // 고쳤어요 · 버전(2026-12-14): 처음 적을 때만 테스터에게 '내 의견을 보고 고쳤어요'가 간다
      let fx = '';
      if (fxEdit === c.id) {
        fx = `<div class="rp-form"><input class="field" id="fx-in" maxlength="30" value="${esc(c.fixed_version || '')}" placeholder="${esc(tr('고친 버전 · 선택 · 예: 1.0.3'))}" aria-label="${esc(tr('고친 버전'))}">`
          + `<button type="button" class="btn2 sm" data-fx-send="${esc(c.id)}">${tr(c.fixed_at ? '고치기' : '적기')}</button>`
          + (c.fixed_at ? `<button type="button" class="tlink" data-fx-off="${esc(c.id)}">${tr('표시 지우기')}</button>` : '')
          + `<button type="button" class="tlink" data-fx-cancel>${tr('취소')}</button></div>`
          + (c.fixed_at ? '' : `<p class="cm-fx-say">${tr('{who}님에게 알려요', { who: c.who })}</p>`);
      } else if (c.fixed_at) {
        fx = `<div class="rp-h cm-fx"><b>✓ ${trc('고쳤어요', 'fixed')}</b>${c.fixed_version ? ` · <span class="mono" translate="no">${esc(c.fixed_version)}</span>` : ''} · ${md(new Date(c.fixed_at))}`
          + `<button type="button" class="tlink" data-fx-open="${esc(c.id)}">${tr('고치기')}</button></div>`;
      }
      return `<div class="q">${fbTags(c.used, issuesOf(c))}${fbExtra(c)}${c.comment ? `<p translate="no">“${esc(c.comment)}”</p>` : ''}${head}${fx}${rp}</div>`;
    };
    // 의견 판 머리 아래: 내 질문 · 얼마나 써 봤나요 막대 · 문제가 있었나요 막대(2026-12-15, 오류 · 멈춤만 주황)
    const drawCmSum = () => {
      const u = { open: 0, one: 0, many: 0 };
      const iss = { none: 0, confused: 0, slow: 0, bug: 0 };
      cms.forEach((c) => { if (u[c.used] != null) u[c.used] += 1; issuesOf(c).forEach((i) => { if (iss[i] != null) iss[i] += 1; }); });
      const uN = cms.filter((c) => c.used).length;
      const iN = cms.filter((c) => issuesOf(c).length).length;
      const bars = (title, map, labels, total) => `<div><div class="fb-lb">${tr(title)}</div>`
        + Object.keys(map).map((k) => `<div class="fb-bar${k === 'bug' && map[k] ? ' bad' : ''}"><span>${tr(labels[k])}</span>`
          + `<span class="fb-tr" aria-hidden="true"><i style="width:${total ? Math.round((map[k] / total) * 100) : 0}%"></i></span><b class="mono">${map[k]}</b></div>`).join('') + '</div>';
      const feels = uN || iN ? `<div class="fb-sum">${bars('얼마나 써 봤나요', u, USED_TEXT, uN)}${bars('문제가 있었나요', iss, ISSUE_TEXT, iN)}</div>` : '';
      const ask = r && r.ask;
      $('#cm-sum').innerHTML = (r ? `<div class="cm-ask"><span class="dim">${tr('내 질문')}</span>`
          + (ask ? `<span class="grow" translate="no">“${esc(ask)}”</span>` : `<span class="grow muted">${tr('써 보니 어땠나요? · 기본')}</span>`)
          + `<a class="tlink" href="recruit${q}">${tr(ask ? '바꾸기' : '질문 적기')}</a></div>` : '')
        + feels;
    };
    const drawComments = () => {
      $('#c-count').textContent = live ? cms.length : (P.comment_count || cms.length);
      drawCmSum();
      $('#c-list').innerHTML = cms.length ? (cmAll ? cms : cms.slice(0, CM_SHOW)).map(cmItem).join('')
        : `<p class="muted" style="padding:14px 0;font-size:14px;line-height:22px">${tr('아직 남긴 의견이 없어요. 테스터가 폰 앱에서 남기면 여기에 보여요.')}</p>`;
      const more = $('#c-more');
      more.hidden = cms.length <= CM_SHOW;
      more.innerHTML = cmAll ? `${tr('접기')} <span aria-hidden="true">↑</span>` : `${tr('나머지 {n}개 보기', { n: cms.length - CM_SHOW })} <span aria-hidden="true">↓</span>`;
      const inp = $('#rp-in') || $('#fx-in');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };
    const sendFixed = async (id, on) => {
      const c = cms.find((x) => x.id === id);
      const inp = $('#fx-in');
      if (!c) return;
      const ver = on && inp ? inp.value.trim() : '';
      const first = !c.fixed_at;
      document.querySelectorAll('#c-list [data-fx-send], #c-list [data-fx-off]').forEach((b) => { b.disabled = true; });
      try {
        if (live) await api.markFixed(id, on, ver);
        c.fixed_at = on ? new Date().toISOString() : null;
        c.fixed_version = on ? ver || null : null;
        fxEdit = null;
        drawComments();
        toast(!on ? tr('고쳤어요 표시를 지웠어요') : first ? tr('적었어요 · {who}님에게 알렸어요', { who: c.who }) : tr('고친 버전을 바꿨어요'));
      } catch (err) {
        document.querySelectorAll('#c-list [data-fx-send], #c-list [data-fx-off]').forEach((b) => { b.disabled = false; });
        console.warn('fixed', err);
        toast(saveError(err, '저장'));
      }
    };
    const sendReply = async (id) => {
      const c = cms.find((x) => x.id === id);
      const inp = $('#rp-in');
      const b = $('#c-list [data-rp-send]');
      if (!c || !inp || !b || b.disabled) return;
      const text = inp.value.trim();
      const first = !c.reply;
      b.disabled = true;
      try {
        if (live) await api.reply(id, text);
        c.reply = text || null;
        c.replied_at = text ? new Date().toISOString() : null;
        cmEdit = null;
        drawComments();
        toast(!text ? tr('답장을 지웠어요') : first ? tr('답장을 보냈어요 · {who}님에게 알렸어요', { who: c.who }) : tr('답장을 고쳤어요'));
      } catch (err) {
        b.disabled = false;
        console.warn('reply', err);
        toast(saveError(err, '저장'));
      }
    };
    $('#c-more').addEventListener('click', () => {
      const top = $('#c-more').getBoundingClientRect().top;
      cmAll = !cmAll;
      drawComments();
      if (cmAll) showFrom(top, $('#c-list').children[CM_SHOW]);
    });
    $('#c-list').addEventListener('click', async (e) => {
      // 테스터가 붙인 화면 사진(2026-12-15): 서명 주소로 새 창에서(10분)
      const sh = e.target.closest('[data-fb-shot]');
      if (sh) {
        if (!live) { toast(tr('예시 화면이라 사진이 없어요')); return; }
        const w = window.open('', '_blank');
        try { w.location = await api.fbShotUrl(sh.dataset.fbShot); } catch (err) { w?.close(); toast(tr('사진을 열지 못했어요')); }
        return;
      }
      const o = e.target.closest('[data-rp-open]');
      if (o) { cmEdit = o.dataset.rpOpen; fxEdit = null; drawComments(); return; }
      const fo = e.target.closest('[data-fx-open]');
      if (fo) { fxEdit = fo.dataset.fxOpen; cmEdit = null; drawComments(); return; }
      if (e.target.closest('[data-fx-cancel]')) { fxEdit = null; drawComments(); return; }
      const fs = e.target.closest('[data-fx-send]');
      if (fs) { sendFixed(fs.dataset.fxSend, true); return; }
      const ff = e.target.closest('[data-fx-off]');
      if (ff) { sendFixed(ff.dataset.fxOff, false); return; }
      if (e.target.closest('[data-rp-cancel]')) { cmEdit = null; drawComments(); return; }
      const sb2 = e.target.closest('[data-rp-send]');
      if (sb2) sendReply(sb2.dataset.rpSend);
    });
    $('#c-list').addEventListener('input', (e) => {
      if (e.target.id !== 'rp-in') return;
      const c = cms.find((x) => x.id === cmEdit);
      const b = $('#c-list [data-rp-send]');
      if (!b || !c) return;
      const v = e.target.value.trim();
      b.disabled = v === (c.reply || '');
      b.textContent = c.reply && !v ? tr('지우기') : tr(c.reply ? '고치기' : '보내기');
    });
    $('#c-list').addEventListener('keydown', (e) => {
      if (e.target.id === 'fx-in') {
        if (e.key === 'Escape') { fxEdit = null; drawComments(); } else if (e.key === 'Enter' && !e.isComposing) sendFixed(fxEdit, true);
        return;
      }
      if (e.target.id !== 'rp-in') return;
      if (e.key === 'Escape') { cmEdit = null; drawComments(); } else if (e.key === 'Enter' && !e.isComposing) sendReply(cmEdit);
    });
    drawComments();
    // '받을 차례' 판은 뺐다(2026-12-16 웹 전체 점검 D6: 이 앱이 아니라 모든 앱을 합친 수라 이 화면과 안 맞았고, 오늘 품앗이 판에 같은 것이 있다).
    // 모집을 시작하기 전에는 참여자 · 받은 의견 판이 비어 있기만 해서 숨긴다
    const pre = !r || r.status === 'waiting' || !r.started_at;
    $('#people').hidden = pre;
    $('#cm-panel').hidden = pre;
  }

  // ---------- 테스트 기록 한 장(record?app=, 2026-12-11 경쟁 비교 개선점 8번 → 사용자 '네, 8번부터') ----------
  // 서버 my_test_record() 하나로 읽는다: 요약 숫자 · 날마다 유지 수(막대, 구글 기준 12명 점선) · 테스터마다 기간·14일·버전·기기 · 의견과 답장.
  // '글로 복사'는 메모·메신저에 그대로 붙여 넣는 글, 'PDF로 저장'은 인쇄 창(흰 종이 모양은 CSS @media print). 출시 진행 머리 단추로 들어온다.
  // 막대 값은 마지막 날만 막대 위에 쓰고, 나머지는 올려 보기(폰은 누르기, 키보드는 화살표)와 '표로 보기'에 있다.
  const kstYmd = (t) => new Date(new Date(t).getTime() + 9 * 3600e3).toISOString().slice(0, 10);
  const ymdDate = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  // 예시(로그인 없이): data.js record.testers(b 며칠 전에 테스터가 됨 · q 며칠 전에 그만둠)를 오늘 기준 날짜로 바꾸고,
  // 날마다 유지 수도 서버와 같은 셈(테스터가 된 날부터 그만둔 날 전날까지, 한국 날짜)으로 낸다. ?demo=empty는 설치한 테스터가 아직 없을 때
  function sampleRecord(demo) {
    const now = Date.now();
    const ago = (d) => new Date(now - d * 86400e3).toISOString();
    const P = D.progress;
    const testers = demo === 'empty' ? [] : D.record.testers.map((t) => ({
      who: t.who, became_at: ago(t.b), ends_at: t.q == null ? ago(t.b - 14) : null,
      days: Math.min(14, t.q == null ? t.b : t.b - t.q), quit_at: t.q == null ? null : ago(t.q),
      version: t.v || null, emulator: t.emu == null ? false : t.emu,
    }));
    const today = kstYmd(now);
    const days = [];
    if (testers.length) {
      const first = testers.map((t) => kstYmd(t.became_at)).sort()[0];
      for (let ms = Date.parse(`${first}T00:00:00Z`); ; ms += 86400e3) {
        const d = new Date(ms).toISOString().slice(0, 10);
        if (d > today) break;
        const on = testers.filter((t) => kstYmd(t.became_at) <= d && (!t.quit_at || kstYmd(t.quit_at) > d));
        days.push({ d, n: on.length, emu: on.filter((t) => t.emulator).length });
      }
    }
    const ends = testers.map((t) => t.ends_at).filter(Boolean).sort();
    return {
      app: P.app,
      request: { id: 'sample', status: 'recruiting', seats: 20, started_at: ago(18), ready_on: ends[11] || null, applied_at: null, decided_at: null, retest_from: null, launched_at: null },
      today, days, testers,
      comments: demo === 'empty' ? [] : P.comments.map((c, i) => ({ ...c, at: ago(6 + i * 3), replied_at: c.replied_at ? ago(5 + i * 3) : null }))
        .sort((a, b) => (a.at < b.at ? -1 : 1)),
    };
  }
  async function initRecord() {
    const demo = live ? null : new URLSearchParams(location.search).get('demo');
    let R = null;
    // 읽는 동안 빈칸 대신 회색 자리(2026-12-15 사용자 '나머지 화면도'): 숫자 다섯 · 막대 · 테스터 줄
    if (live || new URLSearchParams(location.search).get('demo') === 'loading') {
      $('#app-tile').classList.add('sk-tile');
      $('#tl-stats').innerHTML = '<div class="sk-tiles sk-five" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
      $('#tl-chart').innerHTML = '<div class="sk-chart" aria-hidden="true"></div>';
      $('#tl-rows').innerHTML = '<div class="sk-rows" aria-hidden="true"><i></i><i></i><i></i></div>';
      if (!live) return;
    }
    if (live) {
      const id = appParam();
      if (!id) { location.replace('my-apps'); return; }
      try { R = await api.testRecord(id); } catch (err) {
        console.warn('테스트 기록을 불러오지 못했어요', err);
        toast(tr('테스트 기록을 불러오지 못했어요'));
        return;
      }
      if (!R) { location.replace('my-apps'); return; }
      $('#app-tile').classList.remove('sk-tile');
    } else R = sampleRecord(demo);
    const app = R.app;
    const r = R.request;
    const now = Date.now();
    const q = live ? `?app=${encodeURIComponent(app.id)}` : '';
    const ts = R.testers || [];
    const days = R.days || [];
    // 글 없이 고르기만 남긴 의견(2026-12-16 D9: “null”로 찍혔다)은 고른 답으로, 둘 다 없으면 뺀다
    const cms = (R.comments || []).filter((c) => c.comment || c.used || issuesOf(c).length);
    const cmTxt = (c) => [USED_TEXT[c.used] && tr(USED_TEXT[c.used]), ...issuesOf(c).map((i) => ISSUE_TEXT[i] && tr(i === 'none' ? '문제 없었어요' : ISSUE_TEXT[i]))].filter(Boolean).join(' · ');
    const todayKey = R.today || kstYmd(now);
    const today = ymdDate(todayKey);
    const fullDay = (d) => (EN ? `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}`);
    const dm = EN ? '' : ' class="mono"'; // 날짜 칸: 한국어 12.11은 숫자라 고정폭, 영어 Dec 11은 보통 글꼴
    document.title = `${tr('테스트 기록')} · ${app.name} · ${todayKey}`; // 'PDF로 저장'의 파일 이름이 된다
    $('#crumb-app').textContent = app.name;
    $('#crumb-app').href = `progress${q}`;
    $('#app-tile').innerHTML = tileOf(app.name);
    if (live) api.app(app.id).then((a) => { if (a && a.icon_path) $('#app-tile').innerHTML = tileOf(app.name, a.icon_path); }).catch(() => {});
    $('#app-name').textContent = app.name;
    $('#app-pkg').textContent = app.package_name;

    // 머리 한 줄: 모집 시작 · 추가 테스트 · 출시 신청(전이면 신청 가능일) · 심사 통과 · 출시 · 만든 날
    const meta = [];
    if (r && r.started_at) meta.push([trc('모집 시작', 'rec'), r.started_at]);
    if (r && r.retest_from) meta.push([trc('추가 테스트', 'rec'), r.retest_from]);
    if (r && r.applied_at) meta.push([trc('출시 신청', 'rec'), r.applied_at]);
    else if (r && r.ready_on && r.status !== 'done') meta.push([tr('신청 가능일'), r.ready_on]);
    if (r && r.status === 'done' && r.decided_at) meta.push([tr('심사 통과'), r.decided_at]);
    if (r && r.launched_at) meta.push([trc('출시', 'rec'), r.launched_at]);
    $('#tl-meta').innerHTML = [...meta.map(([k, v]) => `<span class="tl-mi">${esc(k)} <span${dm}>${esc(mdDot(new Date(v)))}</span></span>`),
      `<span class="tl-mi">${tr('만든 날')} <span${dm}>${esc(fullDay(today))}</span></span>`].join(' · ');

    // 요약 숫자: 설치 · 14일 채움 · 유지 중 · 그만둠 · 에뮬레이터(따로)
    const stOf = (t) => (!t.ends_at ? 'quit' : new Date(t.ends_at) <= now ? 'done' : 'keeping');
    const cnt = (s) => ts.filter((t) => stOf(t) === s).length;
    // 에뮬레이터는 12.13 전 설치만 있다. 없으면 숫자 칸 · 기기 칸 · 복사 글에서 뺀다(2026-12-16 D8: 늘 0과 '폰'만 보였다)
    const emuN = ts.filter((t) => t.emulator).length;
    document.body.classList.toggle('tl-noemu', !emuN);
    const stats = [[trc('설치', 'rec'), ts.length], [tr('14일 채움'), cnt('done')], [tr('유지 중'), cnt('keeping')], [tr('그만둠'), cnt('quit')],
      ...(emuN ? [[tr('에뮬레이터'), emuN]] : [])];
    $('#tl-stats').innerHTML = stats.map(([k, n]) => `<div class="tl-stat"><div class="label">${esc(k)}</div>${cntNum(n, `mono${n ? '' : ' dim'}`)}</div>`).join('');

    // 날마다 유지 수
    const over = days.filter((d) => d.n >= 12).length;
    const emuAny = days.some((d) => d.emu);
    const last = days.length - 1;
    $('#tl-keys').innerHTML = days.length
      ? `<span class="tl-key"><i aria-hidden="true"></i><span>${tr('구글 기준 12명')}</span></span><span class="tl-key"><s aria-hidden="true"></s><span>${tr('12명 이상 {n}일', { n: `<b class="mono">${over}</b>` })}</span></span>`
      : '';
    const chart = $('#tl-chart');
    if (!days.length) {
      chart.innerHTML = `<p class="tl-empty">${tr('설치를 확인한 테스터가 생기면 날마다 쌓여요')}</p>`;
    } else {
      const top = Math.max(16, Math.ceil(Math.max(12, ...days.map((d) => d.n)) / 4) * 4);
      const pct = (n) => `${((Math.min(n, top) / top) * 100).toFixed(2)}%`;
      chart.innerHTML = `<div class="tl-plot" id="tl-plot" tabindex="0" role="group" aria-label="${esc(tr('날마다 유지 수 · 화살표 키로 날짜를 옮겨요'))}">`
        + `<div class="tl-y" aria-hidden="true"><span class="mono" style="bottom:0">0</span><span class="mono th12" style="bottom:${pct(12)}">12</span><span class="mono" style="bottom:100%">${top}</span></div>`
        + `<div class="tl-area"><div class="tl-top" aria-hidden="true"></div><div class="tl-cols" aria-hidden="true" style="--s:${Math.min(16, 640 / days.length).toFixed(1)}ms">${days.map((d, i) => `<div class="tl-col${d.n >= 12 ? ' ok' : ''}" style="--h:${pct(d.n)};--i:${i}">${i === last ? `<span class="v mono">${d.n}</span>` : ''}<i></i></div>`).join('')}</div>`
        + `<div class="tl-line" style="bottom:${pct(12)}" aria-hidden="true"></div></div>`
        + '<div class="tl-x" id="tl-x" aria-hidden="true"></div><div class="tl-tip" id="tl-tip" role="status" hidden></div></div>'
        + `<details class="tl-tbl"><summary>${tr('표로 보기')}</summary><table class="tl-dt"><thead><tr><th>${tr('날짜')}</th><th>${tr('유지')}</th>${emuAny ? `<th>${tr('에뮬레이터')}</th>` : ''}</tr></thead><tbody>`
        + days.map((d) => `<tr><td${dm}>${esc(mdDot(ymdDate(d.d)))}</td><td class="mono">${d.n}${d.n >= 12 ? ' ✓' : ''}</td>${emuAny ? `<td class="mono">${d.emu || ''}</td>` : ''}</tr>`).join('')
        + '</tbody></table></details>';
      const plot = $('#tl-plot');
      const area = plot.querySelector('.tl-area');
      const tip = $('#tl-tip');
      const cols = [...plot.querySelectorAll('.tl-col')];
      // 날짜 글: 마지막 날부터 같은 간격으로 여덟 개까지(날마다 · 이틀 · 7일 · 14일 …, 좁으면 더 띄엄띄엄),
      // 첫날은 바로 옆 글과 반 간격 넘게 떨어질 때만(12.03 12.04 … 12.11처럼 붙지 않게)
      const drawX = () => {
        const slot = area.clientWidth / days.length;
        const minW = EN ? 60 : 52; // 글 너비(11.24 ≈ 36px, Nov 24 ≈ 44px) + 띄울 자리
        const step = [1, 2, 7, 14, 28, 56].find((n) => Math.ceil(days.length / n) <= 8 && n * slot >= minW) || days.length;
        const idx = [];
        for (let i = last; i >= 0; i -= step) idx.push(i);
        const end = idx[idx.length - 1];
        if (end !== 0 && end >= step / 2 && end * slot >= minW) idx.push(0);
        $('#tl-x').innerHTML = idx.map((i) => `<span${dm} style="left:${(((i + 0.5) / days.length) * 100).toFixed(2)}%">${esc(mdDot(ymdDate(days[i].d)))}</span>`).join('');
      };
      drawX();
      let rt;
      window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawX, 150); });
      // PDF로 저장: 종이에는 '표로 보기'를 펼쳐 날짜마다 수를 함께 찍고(CSS @media print), 끝나면 되돌린다
      const det = chart.querySelector('details.tl-tbl');
      let wasOpen = false;
      window.addEventListener('beforeprint', () => { wasOpen = det.open; det.open = true; show(-1); drawX(); });
      window.addEventListener('afterprint', () => { det.open = wasOpen; drawX(); });
      // 올려 보기: 그날 유지 수(큰 숫자) · 날짜 · 에뮬레이터 수. 사람이 쓴 글이 없어도 textContent로만 넣는다
      let on = -1;
      const show = (i) => {
        if (on >= 0 && cols[on]) cols[on].classList.remove('on');
        on = i;
        if (i < 0) { tip.hidden = true; return; }
        cols[i].classList.add('on');
        const d = days[i];
        const day = ymdDate(d.d);
        const b = document.createElement('b'); // 큰 숫자만 고정폭, 뒤 '명'은 보통 글꼴(영어는 제목이 말해 주니 숫자만)
        const num = document.createElement('span');
        num.className = 'mono';
        num.textContent = String(d.n);
        b.append(num, unit(d.n, '명'));
        tip.replaceChildren(b, document.createTextNode(`${md(day)} ${WEEK[day.getDay()]}${d.emu ? ` · ${tr('에뮬레이터 {n}', { n: d.emu })}` : ''}`));
        tip.hidden = false;
        const half = tip.offsetWidth / 2;
        const x = area.offsetLeft + ((i + 0.5) / days.length) * area.clientWidth;
        tip.style.left = `${Math.max(half, Math.min(plot.clientWidth - half, x))}px`;
        tip.style.top = `${area.offsetTop + area.clientHeight * (1 - Math.min(d.n, top) / top)}px`;
      };
      const colAt = (e) => {
        const a = area.getBoundingClientRect();
        return Math.max(0, Math.min(last, Math.floor(((e.clientX - a.left) / a.width) * days.length)));
      };
      plot.addEventListener('pointermove', (e) => show(colAt(e)));
      plot.addEventListener('pointerdown', (e) => show(colAt(e)));
      plot.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && document.activeElement !== plot) show(-1); });
      plot.addEventListener('focus', () => { if (on < 0) show(last); });
      plot.addEventListener('blur', () => show(-1));
      plot.addEventListener('keydown', (e) => {
        const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (k) { e.preventDefault(); show(Math.max(0, Math.min(last, (on < 0 ? last : on) + k))); } else if (e.key === 'Home') { e.preventDefault(); show(0); } else if (e.key === 'End') { e.preventDefault(); show(last); } else if (e.key === 'Escape') show(-1);
      });
    }

    // 테스터: 기간(테스터가 된 날 → 14일 끝, 유지 중이면 끝날 날은 흐리게, 그만뒀으면 그만둔 날) · 14일 · 버전 · 기기
    const ST = { done: trc('14일 채움', 'rec'), keeping: tr('유지 중'), quit: tr('그만둠') };
    const endOf = (t) => (stOf(t) === 'quit' ? t.quit_at : t.ends_at);
    $('#tl-pc').textContent = ts.length;
    $('#tl-people .tl-tr.head').style.display = ts.length ? '' : 'none';
    $('#tl-rows').innerHTML = ts.length ? ts.map((t) => {
      const s = stOf(t);
      const end = endOf(t);
      const per = `${esc(mdDot(new Date(t.became_at)))} → ${end ? `<span${s === 'keeping' ? ' class="dim"' : ''}>${esc(mdDot(new Date(end)))}</span>` : '—'}`;
      return `<div class="tl-tr" role="row"><span class="tl-who" role="cell">${own(t.who)}</span>`
        + `<span class="tl-per${EN ? '' : ' mono'}" role="cell">${per}</span>`
        + `<span class="tl-14" role="cell"><b class="mono">${t.days}/14</b><span class="tl-st${s === 'done' ? ' done' : ''}">${esc(ST[s])}</span></span>`
        + `<span class="tl-ver mono" role="cell">${t.version ? esc(t.version) : '<span class="dim">—</span>'}</span>`
        + `<span class="tl-dev" role="cell">${t.emulator ? `<span class="chip care" style="color:var(--muted)">${tr('에뮬레이터')}</span>` : t.emulator === false ? tr('폰') : '<span class="dim">—</span>'}</span></div>`;
    }).join('') : `<p class="tl-empty" style="margin:0 0 12px">${tr('아직 설치를 확인한 테스터가 없어요')}</p>`;

    // 의견과 답장: 남긴 순서, 답장은 의견 아래(출시 진행 한 줄 의견 판과 같은 모양)
    $('#tl-cc').textContent = cms.length;
    $('#tl-clist').innerHTML = cms.length ? cms.map((c) => `<div class="q">${c.comment ? `<p translate="no">“${esc(c.comment)}”</p>` : fbTags(c.used, issuesOf(c))}<span>${own(c.who)} · ${md(new Date(c.at))}</span>`
      + (c.reply ? `<div class="rp"><div class="rp-h"><b>${tr('내 답장')}</b>${c.replied_at ? ` · ${md(new Date(c.replied_at))}` : ''}</div><p translate="no">${esc(c.reply)}</p></div>` : '')
      + '</div>').join('') : `<p class="tl-empty" style="margin:6px 0 14px">${tr('아직 의견이 없어요')}</p>`;

    // 글로 복사: 화면과 같은 차례로 한 장
    const textOf = () => {
      const L = [`${tr('안드메이트 테스트 기록')} · ${app.name} (${app.package_name})`];
      L.push([...meta.map(([k, v]) => `${k} ${mdDot(new Date(v))}`), `${tr('만든 날')} ${fullDay(today)}`].join(' · '));
      L.push('', stats.map(([k, n]) => `${k} ${n}`).join(' · '));
      if (days.length) {
        L.push('', `[${tr('날마다 유지 수')}] ${tr('12명 이상 {n}일', { n: over })}`);
        days.forEach((d) => L.push(`${mdDot(ymdDate(d.d))}  ${tr('{n}명', { n: d.n })}${d.emu ? ` (${tr('에뮬레이터 {n}', { n: d.emu })})` : ''}${d.n >= 12 ? ' ✓' : ''}`));
      }
      L.push('', `[${tr('테스터')}] ${ts.length}`);
      ts.forEach((t) => {
        const end = endOf(t);
        L.push([t.who, `${mdDot(new Date(t.became_at))} → ${end ? mdDot(new Date(end)) : ''}`.trim(), `${t.days}/14 ${ST[stOf(t)]}`, t.version || '', t.emulator ? tr('에뮬레이터') : ''].filter(Boolean).join(' · '));
      });
      L.push('', `[${tr('의견과 답장')}] ${cms.length}`);
      cms.forEach((c) => {
        L.push(`${mdDot(new Date(c.at))} ${c.who}: ${c.comment || cmTxt(c)}`);
        if (c.reply) L.push(`  → ${tr('내 답장')}: ${c.reply}`);
      });
      return L.join('\n');
    };
    $('#tl-copy').addEventListener('click', () => copyText(textOf()));
    $('#tl-print').addEventListener('click', () => window.print());
    fxReveal([$('#tl-sum')]); // 처음 한 번: 숫자가 올라가고 날마다 막대가 아래에서 자람
  }

  // ---------- 둘러보기 (로그인 전에도) ----------
  // 카드를 누르면 앱 상세(app.html?r=요청 id)로 간다. 신청은 거기서 한다(2026-12-02 '이대로 만들어').
  // 모집 중인 앱 읽기(2026-12-17 사용자 '모집 중인 앱 로딩이 오래 걸린다'): boot가 로그인 확인 바로 뒤에 불러,
  // 내 정보(profiles · devices)와 apps/index.json을 다 받을 때까지 기다리지 않고 서버 읽기를 먼저 시작한다(한두 번 오가는 시간 0.3~0.6초)
  let browseEarly = null;
  function browseLoads() {
    const demo = new URLSearchParams(location.search).get('demo');
    return {
      // public_browse: 실패도 값으로 받아 둔다(먼저 시작해 아직 기다리는 곳이 없어도 '처리 안 된 오류'가 되지 않게)
      rows: live ? api.browse().then((r) => ({ r }), (err) => ({ err })) : null,
      mine: loadMine(),
      // 업데이트 테스트(2026-12-09): 출시한 앱의 새 버전을 3일 써 보기. 따로 읽어 아래 묶음에(없으면 숨김)
      ut: live ? api.updates().catch((err) => { console.warn('업데이트 테스트를 불러오지 못했어요', err); return []; }) : Promise.resolve(D.updates || []),
      // 세 묶음(2026-12-13 사용자 '추천대로 진행'): 진행 중(public_progress) · 출시(public_launched)도 같이 읽는다. 못 읽으면 그 묶음만 숨긴다
      prog: live ? api.publicProgress().catch((err) => { console.warn('진행 중인 앱을 불러오지 못했어요', err); return null; }) : Promise.resolve(D.publicProgress || []),
      // 위 '모집 중' 숫자(2026-12-17 사용자 '모집 중 카운트가 왜 0이야?' → '네, 전체 수로'): 못 읽으면(옛 서버) 아래에서 받은 목록으로 센다
      open: live ? api.openCount().catch((err) => { console.warn('모집 중 숫자를 불러오지 못했어요', err); return null; }) : Promise.resolve(null),
      hold: live ? api.holds().catch((err) => { console.warn('모집 멈춘 까닭을 불러오지 못했어요', err); return []; }) : Promise.resolve(demo === 'cant' ? [{ request_id: 'p5', hold: 'cant', reports: 4 }] : D.holds || []), // ?demo=cant 설치 안 됨 멈춤(2026-12-16)
      // 갚을 차례(2026-12-14): 로그인했을 때만. 못 읽으면 판만 숨긴다
      owe: live ? (user ? api.appBrowse().then((x) => (x && x.owe) || []).catch((err) => { console.warn('갚을 차례를 불러오지 못했어요', err); return []; }) : Promise.resolve([]))
        // 예시 ?demo=owe2: 기한 넘긴 사람이 하나 더(두 줄 모양 확인용)
        : Promise.resolve(demo === 'owe2'
          ? [...(D.browseOwe || []), { request_id: 's5', app: '가계부 한 줄', owner: '달', icon_path: null, their: null, due_at: new Date(Date.now() - 3600000).toISOString(), late: true }]
          : (D.browseOwe || [])),
      launch: live ? api.launched().catch((err) => { console.warn('출시한 앱을 불러오지 못했어요', err); return []; })
        : Promise.resolve(demo === 'few' ? (D.launched || []).slice(0, 1) : (D.launched || [])),
    };
  }
  async function initBrowse() {
    // 예전 '모집 알리기' 링크(browse.html?app=요청 id)는 앱 상세로 넘긴다
    const shared = new URLSearchParams(location.search).get('app');
    if (shared) { location.replace(`app?r=${encodeURIComponent(shared)}`); return; }
    let rows = D.browse;
    // 예시 ?demo=paused: 참여한 앱(식물 물주기)의 주인 모집이 멈춤 → 카드에 '모집 멈춤'(2026-12-12)
    if (!live && new URLSearchParams(location.search).get('demo') === 'paused') rows = rows.map((b) => (b.joined ? { ...b, paused: true } : b));
    const L = browseEarly || browseLoads();
    browseEarly = null;
    const { mine: mineLoad, ut: utLoad, prog: progLoad, open: openLoad, hold: holdLoad, owe: oweLoad, launch: launchLoad } = L;
    const demo = new URLSearchParams(location.search).get('demo');
    // 읽는 동안 빈칸 대신 회색 자리(2026-12-15): 카드 네 장 · 숫자 셋. 다 읽으면 그 자리에 그린다
    if (live || demo === 'loading') {
      $('#cards').innerHTML = Array.from({ length: 4 }, () => '<div class="panel ac sk" aria-hidden="true"><div class="ac-h"><span class="tile"></span>'
        + '<div class="ac-hg"><i></i><i></i></div></div><i class="sk-c"></i><i></i><i class="s"></i><i class="sk-b"></i><i class="s"></i></div>').join('');
      $('#bw-stat').innerHTML = ['모집 중', '출시 준비 중', '출시했어요'].map((k) => `<div><b class="n dim">—</b><span class="k">${tr(k)}</span></div>`).join('');
      if (demo === 'loading') return;
    }
    if (live) {
      const got = await L.rows;
      if (got.err) { console.warn('모집 중인 앱을 불러오지 못했어요', got.err); toast(tr('모집 중인 앱을 불러오지 못했어요')); rows = []; } else rows = got.r;
    }
    const browseAll = rows; // 모집 멈춤 · 다 참으로 아래에서 빠지는 줄까지(갚을 차례 카드가 씀)
    let prog = await progLoad;
    const holds = (await holdLoad) || [];
    if (prog) prog = withHolds(prog, holds);
    rows = withHolds(rows, holds);
    const launched = (await launchLoad) || [];
    // 참여한 앱은 모집이 멈추거나 다 차도 public_browse에 남는다: 진행 중 묶음을 읽었으면 그쪽에서 보이고 여기서는 뺀다
    if (prog) {
      const out = rows.filter((b) => b.paused || b.closed || (!b.keep_open && b.testers >= b.seats));
      rows = rows.filter((b) => !out.includes(b));
      if (!live) prog = [...prog, ...out.map((b) => ({ ...b, phase: b.paused ? 'paused' : 'full', mine: isMine(b.request_id) }))];
    }
    await mineLoad;
    const us = (await utLoad) || [];
    const owe = (await oweLoad) || [];
    // 해외에서는 '한국만' 앱을 뺀다(2026-12-15 사용자 '다음 할일 진행해', 해외 확장 점검: 해외 테스터는 깔 수 없는데 작은 '한국만' 글씨만 달고 목록에 그대로 있었다).
    // 내 앱 · 참여한 앱 · 갚을 차례는 그대로. 숫자에서도 빼고, 카드 아래 한 줄로 다시 볼 수 있다.
    // 2026-12-18 나라 막힘(사용자 '네, 나라 막힘부터'): '한국만'에 더해 해외 회원이 '나라 때문에 설치가 안 돼요'를 알린 앱(서버 kr_only)도 빼고,
    // 한국어 화면이어도 나라 보고가 앱 둘 넘는 회원(서버 me_abroad)은 해외로 본다
    const away = abroad() || rows.some((b) => b.me_abroad);
    const krIds = new Set(away ? rows.filter((b) => (b.regions === 'kr' || b.kr_only) && !b.joined && !b.mine && !isMine(b.request_id)).map((b) => String(b.request_id)) : []);
    let krShow = false;
    const shown = (b) => krShow || !krIds.has(String(b.request_id));
    // 갚을 차례(2026-12-15 사용자 '네, 바꿔'): 맨 위 따로 된 판(12-14) 대신 ① 맨 앞 카드로. 같은 앱의 public_browse 줄이 있으면 그 줄에 owe를 달고,
    // 모집 멈춤 · 다 참 · 모집 끝이라 목록에서 빠진 앱(갚으러 가는 참여는 받음)은 app_browse의 owe 줄로 카드를 만든다. ②④ 묶음에서는 뺀다
    const oweIds = new Set(owe.map((o) => String(o.request_id)));
    const byId = new Map(browseAll.map((b) => [String(b.request_id), b]));
    const oweCards = owe.map((o) => ({ ...o, ...(byId.get(String(o.request_id)) || {}), oweDue: o }))
      .sort((a, b) => Number(!!b.oweDue.late) - Number(!!a.oweDue.late) || new Date(a.oweDue.due_at) - new Date(b.oweDue.due_at));
    rows = rows.filter((b) => !oweIds.has(String(b.request_id)));
    if (prog) prog = prog.filter((p) => !oweIds.has(String(p.request_id)));
    // 보기 고르기(2026-12-14 사용자 '웹 모집 중인 앱도 같은 보기 고르기', 폰 BrowseView와 같은 셈): '참여할 앱'은 내 앱 · 참여한 앱을 뺀 ① 카드와
    // 참여할 수 있는 업데이트 테스트(내가 아직 참여 안 했고 갚을 차례이거나 자리가 남음)만. '전체'는 다.
    // 웹 기본은 '전체'(같은 날 사용자 '웹에서는 전체를 기본값으로', 폰은 '참여할 앱'이 기본 그대로). 고른 보기는 주소 ?view=can에 남겨 앱 상세에서 돌아와도 그대로(옛 ?view=all도 전체)
    const canRows = rows.filter((b) => !b.joined && !b.mine && !isMine(b.request_id));
    const canUs = us.filter((u) => !u.me_joined && (u.owe || u.joined < u.seats));
    // 묶음 탭(2026-12-18 사용자 '전체|참여할 앱의 위치와 기능에 의문 · 사용자 관점에서 다듬어'): 전에는 '전체 · 참여할 앱' 두 칸이었는데, 12-16 A3로
    // 참여 중 · 내 앱이 ①에서 빠진 뒤로는 두 보기의 위쪽이 똑같고 '참여할 앱'은 맨 아래 묶음 넷만 숨겨서, 눌러도 바로 아래가 안 바뀌었다.
    // 이제 탭 하나가 아래 묶음 하나(이름 · 숫자가 묶음 머리와 같다): 전체(기본) · 참여할 수 있어요(① + 참여할 수 있는 업데이트 테스트) · 참여 중 · 내 앱 ·
    // 출시 준비 중 · 출시했어요 · 모집 안 해요. 앱이 없는 묶음은 탭도 없다. 숫자는 찾기 글을 반영한다. 주소 ?view=can · mine · prog · launch · hold
    const VIEWS = ['all', 'can', 'mine', 'prog', 'launch', 'hold'];
    let view = VIEWS.includes(new URLSearchParams(location.search).get('view')) ? new URLSearchParams(location.search).get('view') : 'all';
    let groups = {};
    let nCan = 0;
    let nAll = 0;
    const CLIP = 12; // 폰 폭에서 처음 보일 줄 수(2026-12-21 한 줄 목록으로 바꾸며 6 → 12)
    let cardsOpen = false;
    let sort = 'new'; // 기본은 새로 올라온 순(2026-12-10 사용자 '새로 올라온 순이 기본값이 좋을 듯', 전에는 모자란 순)
    let firstDraw = true; // 칸 차기 · 숫자 올리기는 처음 그릴 때만
    // 찾기(2026-12-15 사용자 '다음 할일 진행해', 경쟁 비교 10번 '앱이 30개쯤 넘으면': 그날 모집 중 33개): 앱 이름 · 주인 이름 · 패키지명 · 소개 가운데
    // 하나에 들었으면 남긴다. 띄어쓰기 · 대소문자는 안 가린다('독서타이머'도 '독서 타이머'). 지금 보기의 묶음을 모두 거르고 위 숫자는 그대로. 주소 ?q=에 남아 앱 상세에서 돌아와도 그대로
    const qIn = $('#bw-q');
    const norm = (v) => String(v || '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
    let q = (new URLSearchParams(location.search).get('q') || '').slice(0, 40);
    if (!norm(q)) q = '';
    qIn.value = q;
    const found = (x) => { const n = norm(q); return !n || [x.app, x.owner, x.package_name, x.intro, x.note].some((v) => norm(v).includes(n)); };
    let shownQ = ''; // ②③④ 줄을 마지막으로 거른 찾기 글(같으면 다시 안 그려서 처음 칸 차기가 남는다)
    let vis = null; // groupRows가 돌려준 묶음마다 보일지(찾기 반영). 처음에는 drawGroups 값
    function draw() {
      const all = view === 'all';
      const openOn = all || view === 'can'; // ① 지금 참여할 수 있어요가 보이는 탭
      // '전체'에서는 참여할 수 있는 앱을 먼저, 그 뒤 참여 중 · 내 앱(2026-12-14 모집 중인 앱 점검 3번: 새로 올라온 순으로 섞여서
      // '지금 참여할 수 있어요' 안에서 참여할 앱을 골라 보기 어려웠다). 묶음 안에서는 고른 정렬 그대로
      const rank = (b) => (b.mine || isMine(b.request_id) ? 2 : b.joined ? 1 : 0);
      const by = sort === 'new'
        ? (a, b) => new Date(b.started_at) - new Date(a.started_at)
        : (a, b) => a.testers - b.testers || new Date(a.started_at) - new Date(b.started_at);
      const list = [...oweCards.filter(found), ...canRows.filter(shown).filter(found).sort(by)]; // 갚을 차례는 늘 맨 앞(기한 넘김 → 마감 이른 순)
      // 참여 중 · 내 앱은 '전체'에서만, ① 아래 따로 된 묶음으로(2026-12-16 웹 전체 점검 A3: 같은 모양 카드로 ①에 섞여 고를 수 있는 앱이 많아 보였다)
      const mineAll = rows.filter((b) => rank(b) > 0).filter(shown);
      const mineList = mineAll.filter(found).sort((a, b) => rank(a) - rank(b) || by(a, b));
      const add = `<a ${signedIn() ? 'href="register"' : 'href="my-apps" data-action="signin" data-after="register"'} class="panel newapp">`
        + `<span class="tile" aria-hidden="true">+</span><b>${tr('내 앱 등록')}</b><span class="muted">${tr('등록하면 여기에 떠요')}</span><span class="pick">${tr('시작하기 →')}</span></a>`;
      if (shownQ !== q) { shownQ = q; vis = groupRows(prog, launched, found); }
      const uv = (all ? us : view === 'can' ? canUs : []).filter(found);
      // 찾는 중에 ①에 없으면: 아래 묶음(보이는 것만)에 있는지에 따라 한 줄
      const below = all && ['#prog-list', '#launch-list', '#hold-list'].some((k) => groups[k] && vis[k]);
      // 탭 하나만 볼 때 못 찾았는데 전체에는 있으면 그 말과 '전체 보기'
      // 탭마다 찾기에 걸린 수. 지금 탭에 없는데 다른 탭에 있으면 '전체에 있어요'(갚을 차례 카드는 rows에서 빠져 있어서 list로 센다)
      const vc = vis.c || {};
      const canN = list.length + canUs.filter(found).length;
      const allN = list.length + mineList.length + us.filter(found).length + vis.n;
      const curN = all ? allN : view === 'can' ? canN : { mine: mineList.length, prog: vc.prog || 0, launch: vc.launch || 0, hold: vc.hold || 0 }[view];
      const inAll = !all && allN > curN;
      const mineHas = mineList.length > 0;
      const toAll = `${tr('이 묶음에는 없어요 · 전체에 있어요')} <button type="button" class="tlink" data-view="all">${tr('전체 보기 →')}</button>`;
      const none = q ? (inAll ? toAll
        : tr(below || uv.length || mineHas ? '여기에는 없어요 · 아래 묶음에 있어요' : '‘{q}’에 맞는 앱이 없어요', { q: `<bdi translate="no">${esc(q)}</bdi>` }))
        : !rows.length && !owe.length ? '지금 테스터를 모으는 앱이 없어요. 내 앱을 등록하면 여기에 보여요.' : tr('새로 참여할 다른 앱이 없어요');
      $('#cards').innerHTML = (list.length ? list.map((b, k) => appCard(b, k)).join('')
        : `<p class="muted" style="grid-column:1/-1;font-size:15px;line-height:24px">${none}</p>`) + (q ? '' : add); // 찾는 중에는 '내 앱 등록' 칸을 뺀다
      // 폰 폭(760 아래)에서는 처음 6개만, 아래 '나머지 n개 보기'(넓은 화면은 CSS가 모두 보인다). 한두 개 남을 때는 접지 않는다. 한 번 펼치면 보기 · 정렬을 바꿔도 펼친 채. 찾는 중에는 접지 않는다
      const clip = !q && !cardsOpen && list.length > CLIP + 2;
      $('#cards').classList.toggle('bw-clip', clip);
      if (firstDraw) { firstDraw = false; fxReveal($('#cards').querySelectorAll('.ac')); }
      $('#cards-more').hidden = !clip || !openOn;
      $('#open-h').hidden = !openOn;
      $('#cards').hidden = !openOn;
      if (clip) $('#cards-more button').textContent = tr('나머지 {n}개 보기', { n: list.length - CLIP });
      $('#n-open').textContent = list.length;
      $('#mine-cards').innerHTML = mineList.map((b, k) => appCard(b, k)).join('');
      $('#n-mine').textContent = mineList.length;
      $('#mine-list').hidden = !(mineHas && (all || view === 'mine'));
      const krN = openOn ? (all ? rows : canRows).filter((b) => krIds.has(String(b.request_id)) && found(b)).length : 0;
      $('#kr-more').hidden = !krN;
      if (krN) {
        $('#kr-text').textContent = tr(krShow ? '해외에서 못 받는 앱 {n}개도 보여요' : '해외에서 못 받는 앱 {n}개는 뺐어요', { n: krN });
        $('#kr-more button').textContent = tr(krShow ? '숨기기' : '보기');
      }
      nCan = owe.length + canRows.filter(shown).length + canUs.length;
      nAll = owe.length + rows.filter(shown).length + groups.n + us.length;
      document.querySelectorAll('#sort button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sort === sort)));
      $('#ut-cards').innerHTML = uv.map((u, k) => utCard(u, k)).join('');
      $('#n-ut').textContent = uv.length;
      $('#ut-list').hidden = !uv.length;
      [['#prog-list', 'prog'], ['#launch-list', 'launch'], ['#hold-list', 'hold']].forEach(([s, k]) => { $(s).hidden = !((all || view === k) && groups[s] && vis[s]); });
      // 탭: 이름과 숫자는 아래 묶음 머리와 같다. 앱이 없는 묶음은 탭도 없다('전체'는 서로 다른 종류의 합이라 숫자 없음, A2)
      const c = vc;
      const tabs = [
        ['all', '전체', null, true],
        ['can', '참여할 수 있어요', canN, true],
        ['mine', '참여 중 · 내 앱', mineList.length, mineAll.length > 0],
        ['prog', '출시 준비 중', c.prog || 0, !!groups['#prog-list']],
        ['launch', '출시했어요', c.launch || 0, !!groups['#launch-list']],
        ['hold', '모집 안 해요', c.hold || 0, !!groups['#hold-list']],
      ].filter((t) => t[3]);
      if (!tabs.some((t) => t[0] === view)) { view = 'all'; draw(); return; } // 주소로 왔는데 그 묶음이 없으면 전체
      $('#bw-view').innerHTML = tabs.map(([v, k, n]) => `<button type="button" data-view="${v}" aria-pressed="${v === view}"${n === 0 ? ' class="zero"' : ''}>${tr(k)}${n == null ? '' : `<span class="mono">${n}</span>`}</button>`).join('');
      // 폰 폭은 탭 줄이 옆으로 밀린다: 고른 탭이 가려져 있으면 탭 줄만 옆으로 옮겨 보이게(페이지는 안 움직임)
      { const bar = $('#bw-view'); const on = bar.querySelector('[aria-pressed="true"]');
        if (on && (on.offsetLeft < bar.scrollLeft || on.offsetLeft + on.offsetWidth > bar.scrollLeft + bar.clientWidth)) bar.scrollLeft = on.offsetLeft - 16; }
      // 한 묶음만 볼 때 찾기로 그 묶음이 비면 한 줄(① 탭은 카드 자리에 이미 말이 있다)
      const empty = !all && view !== 'can' && q && !curN;
      $('#bw-none').hidden = !empty;
      if (empty) $('#bw-none').innerHTML = inAll ? toAll : tr('‘{q}’에 맞는 앱이 없어요', { q: `<bdi translate="no">${esc(q)}</bdi>` });
      // 맨 아래 '전체 보기 →': 한 묶음만 볼 때. 참여할 수 있어요 탭은 전체에 더 볼 것이 있을 때만. 비었다는 줄에 이미 있으면 겹치지 않게
      $('#bw-more').hidden = all || (view === 'can' && nAll === nCan) || (q && !curN); // 찾기로 비었으면 비었다는 줄에 '전체 보기'가 있다
      // 폰 폭은 '참여하는 법' 판이 ① 아래에 온다: 묶음 하나만 볼 때는 판을 맨 아래로(탭과 그 묶음 사이에 끼지 않게)
      document.body.classList.toggle('bw-one', !openOn);
    }
    // 주소에 고른 탭(?view=can · mine · prog · launch · hold)과 찾기 글(?q=)을 남긴다
    function syncUrl() {
      const u = new URLSearchParams(location.search);
      if (view !== 'all') u.set('view', view); else u.delete('view');
      if (q) u.set('q', q); else u.delete('q');
      history.replaceState(history.state, '', `${location.pathname}${u.toString() ? `?${u}` : ''}${location.hash}`);
    }
    function setView(v, jump) {
      view = v;
      syncUrl();
      draw();
      if (jump) $('#bw-view').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    $('#bw-view').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-view]');
      if (b && b.dataset.view !== view) setView(b.dataset.view);
    });
    // 묶음이 비었다는 줄의 '전체 보기 →'
    $('#bw-none').addEventListener('click', (e) => { if (e.target.closest('button[data-view]')) setView('all'); });
    // 맨 아래 '전체 보기 →': 전체로 바꾸고 고르기 칸으로 올라간다(아래에 머물면 전체 목록의 끝을 보게 돼서)
    $('#bw-more').addEventListener('click', (e) => { if (e.target.closest('button[data-view]')) setView('all', true); });
    // 찾기에서 '참여할 앱'에 없을 때 카드 자리의 '전체 보기 →'
    $('#cards').addEventListener('click', (e) => { if (e.target.closest('button[data-view]')) setView('all'); });
    $('#cards-more').addEventListener('click', (e) => {
      if (!e.target.closest('button')) return;
      const top = $('#cards-more').getBoundingClientRect().top;
      cardsOpen = true;
      draw();
      // 다시 그린 카드가 차례로 떠오르면 펼친 줄이 1~2초 비어 보여서 떠오르기를 뺀다(찾기와 같게)
      document.querySelectorAll('#cards .rise').forEach((el) => el.classList.remove('rise'));
      showFrom(top, $('#cards').children[CLIP]);
    });
    // 위 숫자 셋: 그 묶음 탭을 고르고 탭 줄로 내려간다(2026-12-18 묶음 탭)
    $('#bw-stat').addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      const v = { '#open-h': 'can', '#prog-list': 'prog', '#launch-list': 'launch' }[a.getAttribute('href')] || 'all';
      setView(v, true);
    });
    let qTimer = 0;
    qIn.addEventListener('input', () => {
      q = qIn.value.slice(0, 40);
      if (!norm(q)) q = '';
      draw();
      // 칠 때마다 카드가 다시 떠오르면 깜빡여 보여서 찾기로 그릴 때는 떠오르기를 뺀다
      document.querySelectorAll('#cards .rise, #ut-cards .rise, #mine-cards .rise').forEach((el) => el.classList.remove('rise'));
      clearTimeout(qTimer);
      qTimer = setTimeout(syncUrl, 400);
    });
    // 엔터는 폰 자판을 닫기만(검색 단추). 찾기는 칠 때마다 이미 됐다
    qIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') qIn.blur(); });
    $('#sort').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-sort]');
      if (b) { sort = b.dataset.sort; draw(); }
    });
    $('#kr-more').addEventListener('click', (e) => {
      if (!e.target.closest('button')) return;
      krShow = !krShow;
      draw();
    });
    // 위 '모집 중'은 옆 '출시 준비 중' · '출시했어요'처럼 누구에게나 같은 서비스 전체 수다(2026-12-17 사용자 '모집 중 카운트가 왜 0이야?' → '네, 전체 수로':
    // 12-16 웹 전체 점검 A2부터 ①에 보이는 카드 수(내 앱 · 참여 중 · 취소한 앱 뺌)라서 거의 다 참여한 운영자에게는 53개 모집 중인데 0이었다).
    // 서버 public_open_count = 로그인 전 목록 줄 수(자리 남음 · 멈추지 않음 · 닫지 않음). 내가 참여할 수 있는 수는 아래 보기 고르기 '참여할 앱 n'.
    // 못 읽었으면(옛 서버 · 예시) 받은 목록에서 열린 앱을 내 앱 · 참여 중까지 센다
    const openN = await openLoad;
    groups = drawGroups(Number.isInteger(openN) ? openN
      : browseAll.filter((b) => !b.paused && !b.closed && (b.keep_open || b.testers < b.seats)).length, prog, launched);
    vis = groups;
    $('#phone-qr').innerHTML = qrIn(tr('안드메이트 폰 앱'), tr('설치 확인·14일은 폰에서'), tr('폰 카메라로 비춰요')); // 스토어 공개(2026-12-19) 뒤로 그룹 가입 없이 받는다
    // 그룹에 가입했다고 적은 사람: 01 그룹 가입은 끝(✓), 지금 할 것은 02(예시 모드는 ?demo=joined)
    const groupDone = live ? !!(me && me.group_joined_at) : demo === 'joined';
    if (groupDone) {
      const s1 = $('#how-1');
      const s2 = $('#how-2');
      s1.className = 'jstop done';
      s1.querySelector('.jnode').textContent = '✓';
      s1.querySelector('.jsub').textContent = tr('됐어요 · 모든 앱 열림');
      s2.className = 'jstop key';
      s2.querySelector('.jsub').textContent = tr('앱 골라서 테스트 페이지에서');
    }
    if (signedIn()) { // 로그인했으면(예시 모드도) 시작하기 대신
      // 지금 단계의 일로(2026-12-16 웹 전체 점검 A8: 전에는 가장 큰 단추가 '오늘 할 일 보기'라 이 쪽 밖으로 보냈다).
      // 그룹 가입 전이면 그룹 페이지, 폰 앱 로그인 전이면 폰 앱 받기, 둘 다 끝났으면 테두리 단추 '오늘 할 일 보기'(판은 아래에서 접힌다)
      const go = $('#phone-go');
      go.removeAttribute('data-action');
      if (!groupDone) {
        go.href = GROUP_PAGE; go.target = '_blank'; go.rel = 'noopener';
        go.innerHTML = `${tr('안드메이트 그룹 가입')}<span aria-hidden="true">↗</span>`;
      } else if (!phoneOk()) {
        go.href = PLAY_APP; go.target = '_blank'; go.rel = 'noopener';
        go.innerHTML = `${tr('안드메이트 폰 앱 받기')}<span aria-hidden="true">↗</span>`;
      } else {
        go.className = 'btn2';
        go.firstChild.textContent = tr('오늘 할 일 보기');
      }
    }
    // 2026-12-14 모집 중인 앱 점검 5번: 폰 앱에 로그인한 사람에게는 QR을 숨기고, 그룹 가입까지 끝낸 사람에게는 '참여하는 법'을 한 줄로 접는다
    // (매번 맨 위 큰 판이라 첫 화면에 카드 윗부분만 보였다). '펼치기'를 누르면 이 브라우저에 기억해 다음에도 펼친 채
    if (signedIn() && phoneOk()) {
      const box = $('#phone');
      $('#phone-qr').hidden = true;
      box.classList.add('ps-noqr');
      if (groupDone) {
        const tg = document.createElement('button');
        tg.type = 'button';
        tg.className = 'tlink ps-toggle';
        const set = (open) => {
          box.classList.toggle('ps-min', !open);
          box.classList.toggle('now', open); // 접었을 때는 할 차례 판(라임 줄)이 아니다: 맨 위 갚을 차례와 헷갈리지 않게
          tg.textContent = tr(open ? '접기' : '펼치기');
          tg.setAttribute('aria-expanded', String(open));
        };
        tg.addEventListener('click', () => {
          const open = box.classList.contains('ps-min');
          try { localStorage.setItem('am_how_open', open ? '1' : '0'); } catch (err) { /* 기억 못 해도 그대로 */ }
          set(open);
        });
        box.append(tg);
        let open = false;
        try { open = localStorage.getItem('am_how_open') === '1'; } catch (err) { /* 기본은 접음 */ }
        set(open);
      }
    }
    draw();
  }

  // ---------- 업데이트 테스트 한 쪽 (로그인 전에도, 2026-12-09 사용자 '이 규칙으로 만들어') ----------
  // 정식 출시한 앱의 새 버전을 3일 써 보고 한 줄 의견(꼭). 앱 상세와 같은 틀: 위에 '내 차례 n/4'와 네 칸,
  // 왼쪽은 지금 단계만 할 일 번호, 오른쪽은 같은 번호가 달린 밖의 화면 그림. 새 버전을 받았는지는 폰 앱만 안다(버전 확인).
  // 01 참여하기(여기) · 02 새 버전 받기(플레이 스토어, 폰 앱이 버전 확인) · 03 3일 쓰기 · 04 한 줄 의견
  // 예시 모드: update?t=u1&demo= out · owe · group · get · using · note · done · full · closed · owner (data.js updates)
  function sampleUpdate(tid, demo) {
    const row = (D.updates || []).find((x) => x.test_id === tid) || D.updates[0];
    const ago = (d) => new Date(Date.now() - d * 86400000 - 3600000).toISOString();
    const U = { ...row, status: 'open', got: 1, mine: false, app_id: null, group_joined: true, me: null };
    const me = (o) => ({ join_id: 'sample', state: 'todo', days: 0, joined_at: ago(0), got_at: null, version: null, comment: null, is_repay: false, ...o });
    let out = false;
    if (demo === 'out') out = true;
    else if (demo === 'owe') U.owe = true;
    else if (demo === 'group') { U.group_joined = false; U.me = me({}); }
    else if (demo === 'get') U.me = me({ version: '1.3.2' });
    else if (demo === 'using') U.me = me({ state: 'using', days: 1, got_at: ago(1), version: row.version_name });
    else if (demo === 'note') U.me = me({ state: 'using', days: 3, got_at: ago(3), version: row.version_name });
    else if (demo === 'done') U.me = me({ state: 'done', days: 3, got_at: ago(4), version: row.version_name, comment: '반복 알람이 잘 울려요. 요일 고르기가 편해졌어요' });
    else if (demo === 'reply') U.me = me({ state: 'done', days: 3, got_at: ago(4), version: row.version_name, comment: '반복 알람이 잘 울려요. 요일 고르기가 편해졌어요', reply: '고마워요! 요일 순서도 다음 판에 바꿀게요', replied_at: ago(0) });
    else if (demo === 'full') U.joined = U.seats;
    else if (demo === 'closed') U.status = 'closed';
    else if (demo === 'owner') { U.mine = true; U.app_id = 'sample'; }
    return { U, out };
  }
  async function initUpdate() {
    const q = new URLSearchParams(location.search);
    const tid = q.get('t') || '';
    let U = null; // update_info: 업데이트 테스트와 내 참여(me)
    let out = live && !user; // 로그인 전
    let group = false;
    let groupDone = false;
    let busy = false;
    async function load() {
      if (!live) { ({ U, out } = sampleUpdate(tid || 'u1', q.get('demo') || '')); group = U.group_joined; return; }
      U = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tid) ? await api.updateInfo(tid.toLowerCase()) : null;
      group = groupDone || !!(U && U.group_joined) || !!(me && me.group_joined_at);
    }
    const STEP = ['', '참여하기', '새 버전 받기', '3일 쓰기', '한 줄 의견'];
    const STEP_SHORT = ['', '참여', '새 버전', '3일', '의견'];
    const STEP_WHERE = ['', '여기', '플레이 스토어', '폰 · 3일', '여기 · 폰 앱'];
    const STEP_DO = ['', '이 업데이트 테스트에 참여해요', '플레이 스토어에서 새 버전을 받아요', '새 버전을 3일 써 봐요', '한 줄 의견을 남겨요'];
    const li = (n, html, ok) => `<li${ok ? ' class="ok"' : ''}><span class="mk mono">${ok ? '✓' : n}</span><div class="grow">${html}</div></li>`;
    const tt = (x, sub) => `<div class="t">${x}</div>${sub ? `<div class="s">${sub}</div>` : ''}`;
    const liWait = (n, title, sub, more) => `<li class="wait"><span class="mk mono">${n}</span><div class="grow">`
      + `<div class="t">${title} <span class="ot-st">${tr('아직')}</span></div>${sub ? `<div class="s">${sub}</div>` : ''}${more || ''}</div></li>`;
    const ver = () => `<span class="mono" translate="no">${esc(verTag(U.version_name))}</span>`;
    const left = () => U.seats - U.joined;
    // 지금 단계(1~4). 참여 흐름이 아니면 0
    function flowAt() {
      if (!U || U.mine) return 0;
      const M = U.me;
      const open = U.status === 'open' && !!U.started_at;
      if (!M) return open && (U.owe || left() > 0) ? 1 : 0;
      if (M.state === 'quit') return 0;
      if (M.state === 'todo') return 2;
      if (M.state === 'done') return 4;
      return M.days >= 3 ? 4 : 3;
    }
    const quitLine = () => `<i class="qspace" aria-hidden="true"></i><div class="quitrow"><button type="button" class="tlink" data-do="quit">${tr('그만두기')}</button></div>`;
    function stepBody(cur) {
      const M = U.me;
      const pkg = U.package_name;
      if (cur === 1) {
        const owe = !out && U.owe;
        const body = '<ol class="rg-ol">'
          + li(1, tt(tr(owe ? '‘갚으러 참여하기’ 누르기' : '‘참여하기’ 누르기'), owe ? tr('{owner}님이 내 업데이트를 테스트해 줬어요', { owner: own(U.owner) }) : tr('{n}자리 남음', { n: Math.max(left(), 0) })))
          + li(2, tt(tr('플레이 스토어에서 새 버전 {v} 받기', { v: ver() }), tr('안드메이트 폰 앱이 버전을 확인해요')))
          + li(3, tt(tr('3일 쓰고 한 줄 의견'), tr('남기면 끝 · {owner}님이 내 업데이트도 해 줄 차례가 돼요', { owner: own(U.owner) })))
          + '</ol>'
          + (out
            ? `<a href="my-apps" class="btn rg-next" data-action="signin" data-after="update?t=${esc(U.test_id)}">${tr('구글로 시작하기')}<span aria-hidden="true">→</span></a><p class="hint">${tr('로그인하면 바로 참여해요')}</p>`
            : `<button type="button" class="btn rg-next" data-do="join">${tr(owe ? '갚으러 참여하기' : '참여하기')}<span aria-hidden="true">→</span></button>`);
        return [body, tr(owe ? '갚을 차례' : '여기 · 3일')];
      }
      if (cur === 2) {
        let n = 0;
        const items = [];
        if (!group) {
          items.push(li(++n, tt(tr('안드메이트 그룹 가입'), tr('처음 한 번 · 테스트 버전이 그룹에 열려요'))
            + extA(GROUP_PAGE, '그룹 페이지 열기', 'btn2 sm', 'group') + lockedCheck(sessionStorage.getItem(GROUP_OPENED) === '1', 'group', tr("'그룹 참여'를 눌렀어요"))));
        }
        items.push(li(++n, tt(tr('테스트 페이지에서 ‘테스터 되기’'), tr('이미 테스터면 건너뛰어요')) + extA(playTest(pkg), '테스트 페이지 열기', 'btn2 sm')));
        items.push(li(++n, tt(tr('플레이 스토어에서 ‘업데이트’'), tr('{v} 이상 · 안 보이면 몇 시간 뒤에 다시', { v: ver() })) + extA(playStore(pkg), '플레이 스토어 열기', 'btn2 sm')));
        const now = M.version ? tr('지금 폰: {v}', { v: `<span class="mono" translate="no">${esc(verTag(M.version))}</span>` }) + ' · ' : '';
        items.push(liWait(++n, tr('버전 확인'), now + tr('안드메이트 폰 앱을 열면 바로 확인돼요'), getApp('btn2 sm')));
        const body = `<ol class="rg-ol">${items.join('')}</ol><p class="hint">${tr('사흘 안에 새 버전을 받지 않으면 자리를 비워요')}</p>${quitLine()}`;
        return [body, tr('플레이 스토어 · 폰 앱이 확인')];
      }
      if (cur === 3) {
        const opens = new Date(new Date(M.got_at).getTime() + 3 * 86400000);
        const body = '<ol class="rg-ol">'
          + li(1, tt(tr('새 버전 {v} 받음', { v: ver() }), mdDot(new Date(M.got_at))), true)
          + li(2, tt(tr('새 버전 써 보기'), U.note ? `${tr('봐 줬으면 하는 것')}: <span translate="no">${esc(U.note)}</span>` : tr('평소처럼 써 보면 돼요'))
            + `<div class="ut-d3">${d3(M.days)}<span class="mono muted">${Math.min(M.days, 3)}/3</span></div>`)
          + (M.comment ? li(3, tt(tr('한 줄 의견'), `<span translate="no">“${esc(M.comment)}”</span>`) + utReply(M), true)
            : liWait(3, tr('한 줄 의견'), tr('{d}부터 남겨요', { d: mdDot(opens) })))
          + `</ol>${quitLine()}`;
        return [body, `<span class="mono">${Math.min(M.days, 3)}/3</span> · ${tr('{d} 끝', { d: mdDot(opens) })}`];
      }
      // 4: 한 줄 의견(끝났으면 고치기만)
      const done = M.state === 'done';
      const body = '<ol class="rg-ol">'
        + li(1, tt(tr('새 버전 {v} 3일 씀', { v: ver() }), mdDot(new Date(M.got_at))), true)
        + li(2, `<label class="t" for="ucmt">${tr('한 줄 의견')}${done ? ' ✓' : ''}</label>`
          + `<div class="s">${tr(done ? '{owner}님에게 갔어요 · 고쳐도 돼요' : '{owner}님에게 바로 가요 · 남겨야 끝나요', { owner: own(U.owner) })}</div>`
          + `<div class="cmt"><input class="field" id="ucmt" maxlength="300" placeholder="${esc(tr('새 버전을 써 보고 느낀 점 한 줄'))}" value="${esc(M.comment || '')}">`
          + `<button type="button" class="btn2" data-do="comment" disabled>${tr('남기기')}</button></div>` + utReply(M), done)
        + '</ol>'
        + (done ? `<p class="ut-fin">${tr('끝났어요 · {owner}님이 내 업데이트도 해 줄 차례가 돼요', { owner: own(U.owner) })}</p>` : quitLine());
      return [body, tr(done ? '끝' : '여기 · 폰 앱')];
    }
    // 앱 주인 답장(2026-12-11): 내 의견 아래 한 칸 들여 써서(앱 상세 05·06과 같은 .rp)
    const utReply = (M) => (M.comment && M.reply
      ? `<div class="rp"><div class="rp-h"><b>${tr('{owner}님 답장', { owner: own(U.owner) })}</b>${M.replied_at ? ` · ${md(new Date(M.replied_at))}` : ''}</div><p translate="no">${esc(M.reply)}</p></div>`
      : '');
    const d3 = (n) => `<div class="d14 ut-d" aria-hidden="true">${Array.from({ length: Math.min(n, 3) }, (_, i) => `<i class="f" style="--i:${i}"></i>`).join('')}${'<i></i>'.repeat(3 - Math.min(n, 3))}</div>`;
    // 밖의 화면: 주소 줄 · 앱 이름 · 누를 단추(pin)
    const win = (url, name, btn, pin) => shotWin(SHOT_OF[btn], pin, '', 'td-win', 0, '', { name, icon: U.icon_path }); // '업데이트'만 부른다(실제 캡처, 2026-12-13)
    const qrFoot = (sub) => `<div class="td-sp"></div><div class="td-qr">${qrBox(tr('안드메이트 폰 앱'), tr(sub), tr('폰 카메라로 비춰 받아요'))}</div>`;
    function picHtml(cur) {
      const M = U.me;
      const pkg = U.package_name;
      if (cur === 1) {
        return picHead(tr('새 버전은 여기서 받아요'))
          + win(`play.google.com/store/apps/details?id=${pkg}`, U.app, '업데이트', 2)
          + qrFoot('새 버전을 받았는지 확인해요');
      }
      if (cur === 2) {
        const p0 = group ? 0 : 1;
        return (group ? '' : picGroup(1))
          + picHead(tr('테스트 페이지에서는 여기예요'), extA(playTest(pkg), '테스트 페이지 열기', 'lime'))
          + picTestPage(U.app, pkg, 0, p0 + 1, U.icon_path)
          + win(`play.google.com/store/apps/details?id=${pkg}`, U.app, '업데이트', p0 + 2)
          + qrFoot('새 버전을 받았는지 확인해요');
      }
      if (cur === 3) {
        return picHead(tr('3일 쓰기'))
          + `<div class="ut-big"><span class="mono">${Math.min(M.days, 3)}</span><span class="mono dim">/3</span></div>${d3(M.days)}`
          + (U.note ? `<div class="ut-ask"><span class="label">${tr('봐 줬으면 하는 것')}</span><p translate="no">“${esc(U.note)}”</p></div>` : '')
          + qrFoot('3일이 지나면 의견 알림이 가요');
      }
      // 4: 앱 주인 화면에 이렇게 보여요
      return picHead(tr('{owner}님 화면에 이렇게 보여요', { owner: own(U.owner) }))
        + `<div class="ut-own" aria-hidden="true"><div class="ut-own-h"><b translate="no">${esc(U.app)}</b> ${ver()}</div>`
        + `<div class="ut-own-r"><b>${tr('나')}</b><span class="chip">${tr(M.state === 'done' ? '끝' : '의견 기다림')}</span><span class="mono" translate="no">${esc(verTag(M.version || U.version_name))}</span>`
        + `<span class="utc" translate="no">${M.comment ? `“${esc(M.comment)}”` : '<i class="pc-line"></i>'}</span></div></div>`;
    }
    function drawFlow(cur) {
      const M = U.me;
      const done = !!(M && M.state === 'done');
      // 끝났으면 '지금 할 일' 대신 '다 했어요', 판도 라임 줄 없이(B11)
      $('#ut-kick').textContent = tr(done ? '다 했어요' : M ? '지금 할 일' : !out && U.owe ? '갚을 차례' : '참여 순서');
      $('#ut-title').textContent = tr(done ? '끝났어요' : cur === 1 && !out && U.owe ? '갚으러 참여해요' : STEP_DO[cur]);
      $('#ut-no').textContent = cur;
      $('#ut-prog').setAttribute('aria-label', `${tr(STEP[cur])} ${cur}/4`);
      $('#ut-route').innerHTML = Array.from({ length: 4 }, (_, i) => {
        const n = i + 1;
        const d = n < cur || (n === cur && done);
        return `<div class="${d ? 'd' : n === cur ? 'cur' : ''}"><i class="${d ? 'on' : n === cur ? 'half' : ''}" style="--i:${i}"></i><span>${d ? '✓ ' : ''}${tr(STEP_SHORT[n])}</span></div>`;
      }).join('');
      const sum = (n, isDone) => {
        if (isDone && n === 1) return tr('참여함');
        if (isDone && n === 2) return M && M.got_at ? `${mdDot(new Date(M.got_at))} · ${extA(playStore(U.package_name), '플레이 스토어', 'tlink')}` : '';
        if (isDone && n === 3) return '<span class="mono">3/3</span>';
        return tr(STEP_WHERE[n]);
      };
      const grp = (from, to, ahead) => {
        const rows = [];
        for (let n = from; n <= to; n += 1) rows.push(`<div class="rg-row">${stepMk(ahead ? 'ahead' : 'done')}<b class="rg-t">${tr(STEP[n])}</b><span class="rg-sum">${sum(n, !ahead)}</span></div>`);
        return rows.length ? `<section class="panel rg-step ${ahead ? 'ahead ' : ''}as-grp rise">${rows.join('')}</section>` : '';
      };
      const [body, nowSum] = stepBody(cur);
      $('#ut-rail').innerHTML = `<section class="panel rg-step now${done ? ' fin' : ''} rise" style="animation-delay:.05s" aria-label="${esc(tr(STEP[cur]))}">`
        + `<div class="rg-row">${stepMk(done ? 'done' : 'now')}<b class="rg-t">${tr(STEP[cur])}</b><span class="rg-sum">${nowSum}</span></div>`
        + `<div class="rg-body">${body}</div></section>`
        + grp(cur + 1, 4, true) + grp(1, cur - 1, false);
      $('#ut-pic').innerHTML = picHtml(cur);
    }
    const browseBtn = `<a href="browse" class="btn2">${tr('모집 중인 앱 보기')}<span aria-hidden="true">→</span></a>`;
    function sideHtml() {
      const label = `<div class="label">${tr('참여')}</div>`;
      if (U.mine) {
        return `<div class="label">${trc('내 앱', 'one')}</div><a href="progress?app=${encodeURIComponent(U.app_id || '')}" class="btn">${tr('출시 진행 보기')}<span aria-hidden="true">→</span></a>`
          + `<p class="hint">${tr(U.status === 'open' ? '내 업데이트 테스트예요 · 이 주소를 보내 테스터를 모아요' : '내 업데이트 테스트예요 · 지금은 닫혔어요')}</p>`;
      }
      const M = U.me;
      if (M && M.state === 'quit') return `<div class="label">${tr('내 참여')}</div><p class="ptext" style="margin-top:12px">${tr('이 업데이트 테스트는 그만뒀어요')}</p>${browseBtn}`;
      if (U.status !== 'open') return `${label}<p class="ptext" style="margin-top:12px">${tr('끝난 업데이트 테스트예요')}</p>${browseBtn}`;
      if (!U.started_at) return `${label}<p class="ptext" style="margin-top:12px">${tr('아직 시작 전이에요')}</p>${browseBtn}`;
      return `${label}<p class="ptext" style="margin-top:12px">${tr('자리가 다 찼어요. 누가 그만두면 자리가 다시 열려요.')}</p>${browseBtn}`
        + (out ? `<p class="hint">${tr('갚을 차례면 다 차도 참여할 수 있어요')} · <a href="my-apps" class="tlink" data-action="signin" data-after="update?t=${esc(U.test_id)}">${tr('로그인해서 보기')}<span aria-hidden="true"> →</span></a></p>` : '');
    }
    function drawAll() {
      const d = $('#detail');
      if (!U) {
        document.title = tr('안드메이트 · 업데이트 테스트를 찾지 못했어요');
        $('#crumb-app').textContent = tr('찾지 못한 테스트');
        $('#head').innerHTML = `<div><h1>${tr('업데이트 테스트를 찾지 못했어요')}</h1><div class="sub">${tr('끝났거나 지운 앱일 수 있어요.')}</div></div>`;
        $('#ut-head').hidden = true;
        $('#ut-flow').hidden = true;
        $('#main').innerHTML = '';
        $('#status').hidden = true;
        d.classList.remove('info');
        d.classList.add('wide');
        $('#side').hidden = false;
        $('#side').innerHTML = `<div class="label">${tr('모집 중인 앱')}</div>${browseBtn}`;
        return;
      }
      document.title = `${tr('안드메이트')} · ${U.app} ${verTag(U.version_name)}`;
      $('#crumb-app').innerHTML = `${own(U.app)} <span class="mono" translate="no">${esc(verTag(U.version_name))}</span>`;
      const chip = U.status !== 'open' ? '끝' : !U.started_at ? '시작 전' : left() <= 0 ? '다 찼어요' : '모집 중';
      $('#head').innerHTML = `<span class="tile" aria-hidden="true" translate="no">${tileOf(U.app, U.icon_path)}</span>`
        + `<div style="min-width:0"><h1 translate="no">${esc(U.app)} <span class="mono ut-hv">${esc(verTag(U.version_name))}</span></h1>`
        + `<div class="sub">${tr('{owner}님 앱 · 업데이트 테스트 · 3일', { owner: U.mine ? ownMe() : own(U.owner) })}</div></div>`
        + `<span class="chip">${tr(chip)}</span>`;
      $('#main').innerHTML = `<section class="panel rise" aria-label="${esc(tr('앱 소개'))}" style="padding:26px 30px 28px">`
        + `<div class="intro-top"><div class="label">${tr('앱 소개')}</div></div>`
        + (U.intro ? `<p class="intro" translate="no">${esc(U.intro)}</p>` : `<p class="intro empty">${tr('아직 앱 소개가 없어요.')}</p>`)
        + (U.note ? `<div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--line-soft)"><div class="label">${tr('봐 줬으면 하는 것')}</div><p class="say" translate="no">“${esc(U.note)}”</p></div>` : '')
        + '</section>';
      $('#status').innerHTML = `<div class="label">${tr('업데이트 테스트')}</div>`
        + `<div class="dstat"><span class="mono"><b class="cnt" data-n="${U.joined}">${U.joined}</b><span>/${U.seats}</span></span><b>${tr(chip === '모집 중' ? tr('{n}자리 남음', { n: left() }) : chip)}</b></div>`
        + `<div class="sg big" aria-hidden="true" style="margin-top:14px;grid-template-columns:repeat(${U.seats},minmax(0,1fr))">${Array.from({ length: U.seats }, (_, i) => `<i${i < U.joined ? ' class="f"' : ''}></i>`).join('')}</div>`
        + '<div class="kvs">'
        + `<div class="kv"><span class="label">${tr('테스트 버전')}</span><span class="mono" translate="no">${esc(verTag(U.version_name))}</span></div>`
        + `<div class="kv"><span class="label">${tr('새 버전 받은 사람')}</span><span>${tr('<span class="mono">{n}</span>명', { n: U.got || 0 })}</span></div>`

        + '</div>';
      $('#status').hidden = false;
      const cur = flowAt();
      $('#ut-head').hidden = !cur;
      $('#ut-flow').hidden = !cur;
      $('#side').hidden = !!cur;
      d.classList.toggle('info', !!cur);
      d.classList.toggle('wide', !cur);
      if (cur) { drawFlow(cur); return; }
      $('#side').innerHTML = sideHtml();
    }
    async function act(kind, el) {
      if (!live) { toast(tr('예시 화면이에요')); if (el && el.type === 'checkbox') el.checked = false; return; }
      if (busy) return;
      busy = true;
      try {
        if (kind === 'join') {
          await api.joinUpdate(U.test_id);
          toast(tr(U.owe ? '갚으러 참여했어요 · 새 버전을 받아요' : '참여했어요 · 새 버전을 받아요'));
        } else if (kind === 'group') {
          await api.groupJoined();
          groupDone = true;
          if (me) me.group_joined_at = new Date().toISOString();
          toast(tr('적었어요 · 이제 테스트 페이지에서 테스터가 돼요'));
        } else if (kind === 'comment') {
          await api.commentUpdate(U.me.join_id, $('#ucmt').value.trim());
          toast(tr('의견을 남겼어요 · {owner}님에게 갔어요', { owner: U.owner }));
        } else if (kind === 'quit') {
          await api.quitUpdate(U.me.join_id);
          toast(tr('그만뒀어요'));
        }
      } catch (err) {
        if (el && el.type === 'checkbox') el.checked = false;
        toast(saveError(err, kind === 'join' ? '참여' : '저장'));
      }
      try { await load(); } catch (err) { console.warn('업데이트 테스트를 다시 불러오지 못했어요', err); }
      drawAll();
      busy = false;
    }
    $('main').addEventListener('click', (e) => {
      if (e.target.closest('a[data-open="group"]')) {
        sessionStorage.setItem(GROUP_OPENED, '1');
        const c = $('main input[data-do="group"]');
        if (c) { c.disabled = false; c.closest('.check').classList.remove('off'); }
        return;
      }
      const b = e.target.closest('button[data-do]');
      if (!b || b.disabled) return;
      if (b.dataset.do === 'quit') {
        if (!armTwice(b, [b])) return;
        act('quit', b);
        return;
      }
      act(b.dataset.do, b);
    });
    $('main').addEventListener('change', (e) => {
      const c = e.target.closest('input[type="checkbox"][data-do]');
      if (c && c.checked) act(c.dataset.do, c);
    });
    // 의견: 바꾼 게 있을 때만 '남기기'가 켜진다
    $('main').addEventListener('input', (e) => {
      if (e.target.id !== 'ucmt') return;
      const b = $('main button[data-do="comment"]');
      if (b) b.disabled = !e.target.value.trim() || e.target.value.trim() === ((U.me && U.me.comment) || '');
    });
    // 읽는 동안 빈칸 대신 회색 자리(2026-12-15 사용자 '나머지 화면도'): 앱 머리 · 소개 판. 다 읽으면 drawAll이 그 자리에 그린다
    if (live || q.get('demo') === 'loading') {
      $('#head').innerHTML = '<span class="tile sk-tile" aria-hidden="true"></span><div class="sk-lines" aria-hidden="true"><i></i><i class="s"></i></div>';
      $('#main').innerHTML = '<section class="panel sk-box" aria-hidden="true"><i class="s"></i><i></i><i></i><i class="s"></i></section>';
      if (q.get('demo') === 'loading') return;
    }
    try { await load(); } catch (err) { console.warn('업데이트 테스트를 불러오지 못했어요', err); toast(tr('업데이트 테스트를 불러오지 못했어요')); }
    drawAll();
    fxReveal([$('#ut-head'), $('#ut-flow'), $('#status')].filter((el) => el && !el.hidden)); // 처음 한 번: 네 칸 · 3일 칸 · 참여 수
  }

  // ---------- 앱 상세 (로그인 전에도) ----------
  // 둘러보기에서 앱을 누르면 연다(app.html?r=요청 id, 2026-12-02 '이대로 만들어').
  // 왼쪽은 앱 소개, 오른쪽 판은 모집 현황과 지금 할 일 하나.
  // 웹에서 신청 → 그룹 가입(처음 한 번) → 테스터 되기까지 하고, 설치 확인만 폰 앱에서 한다(앱이 깔렸는지는 폰만 안다).
  const playTest = (pkg) => `https://play.google.com/apps/testing/${encodeURIComponent(pkg)}`;
  const playStore = (pkg) => `https://play.google.com/store/apps/details?id=${encodeURIComponent(pkg)}`;
  // 업데이트 테스트 한 쪽 주소와 버전 이름표(v1.3.0). 출시 진행 · 오늘 · 모집 중인 앱 · 업데이트 테스트 한 쪽이 같이 쓴다(2026-12-09)
  const utHref = (tid) => `update?t=${encodeURIComponent(tid)}`;
  const verTag = (v) => (/^v/i.test(String(v)) ? String(v) : 'v' + v);
  const particle = (w, a, b) => josa(w, a, b).slice(String(w).length); // '물 한 잔' → '을'
  // 예시 모드: ?demo= 로 오른쪽 판 상태를 바꿔 본다(data.js detail 설명)
  function sampleDetail(rid, demo) {
    const row = D.browse.find((x) => x.request_id === rid) || D.browse[0];
    const A = {
      ...((D.detail && D.detail[rid]) || {
        request_id: row.request_id, app: row.app, owner: row.owner, seats: row.seats, testers: row.testers, started_at: row.started_at,
        intro: '', note: '', open: true, mine: D.myApps.some((a) => a.request_id === row.request_id), app_id: null, kept: 3, quit: 0, received: 2, repaid: 2, late: 0,
      }),
    };
    if (A.gave == null) A.gave = row.gave; // 해 준 테스트(2026-12-11): 예시는 둘러보기 줄 값
    if (A.seen === undefined) A.seen = row.seen; // 최근 접속(2026-12-11)도
    if (A.back_of === undefined) { A.back_n = row.back_n; A.back_of = row.back_of; } // 약속 지킴(2026-12-12)도
    if (row.late_n != null) A.late = row.late_n; // 약속 어김: 예시는 둘러보기 줄 값(2026-12-14 서로 설치부터 back_of − back_n과 다름, D부터는 약속 기록 칸)
    if (row.kept != null) { A.kept = row.kept; A.quit = row.quit; } // 14일 유지(2026-12-13): 카드와 같은 수
    if (A.kr_only === undefined) A.kr_only = !!(row.kr_only || row.regions === 'kr'); // 해외에서 못 받는 앱(2026-12-18): 예시는 ?abroad=1로 본다
    const ago = (d) => new Date(Date.now() - d * 86400000 - 3600000).toISOString();
    const mine = (o) => ({ participation_id: 'sample', state: 'todo', days: 0, is_repay: false, became_tester_at: null, installed_at: null, comment: null, ...o });
    let J = { request_id: A.request_id, package_name: 'kr.sample.lunch', owe: false, their: null, mine: null, stop: 6, applied_at: null, decided_at: null, launched_at: null, installed: 7 };
    let group = true;
    let out = false;
    if (demo === 'out') out = true;
    else if (demo === 'outfull') { out = true; A.testers = A.seats; }
    else if (demo === 'owe') { J.owe = true; J.their = { app: '물 한 잔', days: 14 }; J.due_at = new Date(Date.now() + 1.21 * 86400000).toISOString(); }
    else if (demo === 'owelate') { J.owe = true; J.their = { app: '물 한 잔', days: 3 }; J.due_at = ago(0.1); J.due_late = true; }
    // 앱 주인이 갚을 차례를 2일 넘겨 모집이 잠깐 멈춘 앱(2026-12-10): 갚을 차례인 사람만 참여할 수 있다
    else if (demo === 'paused') { A.paused = true; A.late = 1; A.hold = 'late'; }
    else if (demo === 'cant') { A.paused = true; A.hold = 'cant'; A.reports = 4; } // 설치 안 됨 멈춤(2026-12-16)
    else if (demo === 'pausedout') { out = true; A.paused = true; A.late = 1; A.hold = 'cap'; A.unpaid = 3; }
    else if (demo === 'group') { J.mine = mine({}); group = false; }
    else if (demo === 'tester') J.mine = mine({});
    else if (demo === 'install') J.mine = mine({ became_tester_at: ago(0) });
    // 맞품앗이로 설치해 둔 앱(그만두면 다시 갚을 차례, R4). 주소에 &qe=lose 같은 값이면 그 경우로
    else if (demo === 'days') { J.mine = mine({ state: 'keeping', days: 5, became_tester_at: ago(5), installed_at: ago(5) }); J.quit_effect = new URLSearchParams(location.search).get('qe') || 'owe_again'; }
    // 써 보니 어땠나요(2026-12-14): 앱 주인 질문이 있는 앱 3일째(ask), 고르고 한 줄 남긴 뒤 주인이 고쳤어요 · 답장(fixed)
    else if (demo === 'ask') { J.mine = mine({ state: 'keeping', days: 3, became_tester_at: ago(3), installed_at: ago(3), asked_at: ago(0) }); J.ask = '메뉴를 고를 때 룰렛이 너무 빨리 멈추지 않았나요?'; J.quit_effect = 'owe_again'; }
    else if (demo === 'fixed') {
      J.mine = mine({ state: 'keeping', days: 6, became_tester_at: ago(6), installed_at: ago(6), used: 'one', issues: ['bug'], feel: 'bug', what: '룰렛을 두 번 연속 돌리면 앱이 꺼져요', comment: '멈추는 속도는 딱 좋았어요',
        fixed_at: ago(1), fixed_version: '1.0.4', reply: '멈추는 속도를 늦췄어요. 고마워요!', replied_at: ago(1) });
      J.ask = '메뉴를 고를 때 룰렛이 너무 빨리 멈추지 않았나요?'; J.quit_effect = 'owe_again';
    }
    // 앱 주인이 내게 갚을 차례를 2일 넘긴 앱(2026-12-12): 그만둬도 기록이 안 남는다
    else if (demo === 'freequit') { J.mine = mine({ state: 'keeping', days: 6, became_tester_at: ago(6), installed_at: ago(6) }); J.free_quit = true; J.quit_effect = 'lose'; A.late = 1; }
    // 이어서 갚기(2026-12-10): 방금 설치를 확인했고 다음 갚을 차례가 남은 때(next) · 밀린 때(nextlate)
    else if (demo === 'next' || demo === 'nextlate') {
      J.mine = mine({ state: 'keeping', days: 0, is_repay: true, became_tester_at: ago(0), installed_at: ago(0) });
      J.next_owe = { request_id: 's7', app: '독서 타이머', owner: '나무', joined: false, icon_path: null,
        due_at: demo === 'next' ? new Date(Date.now() + 1.21 * 86400000).toISOString() : ago(0.1), late: demo === 'nextlate' };
    }
    else if (demo === 'done') { // 14일 다 채우고 심사도 통과(이제 지워도 돼요)
      J.mine = mine({ state: 'done', days: 14, became_tester_at: ago(15), installed_at: ago(15), comment: '룰렛이 빨라서 좋아요' });
      Object.assign(J, { stop: 10, applied_at: ago(6), decided_at: ago(1), ready_on: ago(7), installed: 15 });
      A.open = false;
    }
    else if (demo === 'count') { // 이 앱 14일 테스트 중(12명 된 날부터 9일째, 2026-12-17 keep14 A)
      J.mine = mine({ state: 'keeping', days: 11, became_tester_at: ago(11), installed_at: ago(11) });
      Object.assign(J, { stop: 7, installed: 13, ready_on: new Date(Date.now() + 5.5 * 86400000).toISOString() });
    } else if (demo === 'review') { // 출시 신청 뒤 심사 중
      J.mine = mine({ state: 'done', days: 14, became_tester_at: ago(20), installed_at: ago(20) });
      Object.assign(J, { stop: 9, installed: 14, ready_on: ago(2), applied_at: ago(2) });
    } else if (demo === 'hold') { // 14일은 채웠고 앱은 다른 테스터의 14일을 기다리는 중(2026-12-09)
      J.mine = mine({ state: 'done', days: 14, became_tester_at: ago(16), installed_at: ago(16), comment: '룰렛이 빨라서 좋아요' });
      Object.assign(J, { stop: 7, ready_on: new Date(Date.now() + 5 * 86400000).toISOString() });
    }
    else if (demo === 'early') { // 14일 전에 앱이 먼저 심사를 통과(2026-12-09)
      J.mine = mine({ state: 'keeping', days: 9, became_tester_at: ago(9), installed_at: ago(9) });
      Object.assign(J, { stop: 10, applied_at: ago(6), decided_at: ago(1) });
      A.open = false;
    }
    else if (demo === 'quit') J.mine = mine({ state: 'quit', days: 3, became_tester_at: ago(6), installed_at: ago(6) });
    else if (demo === 'cant') J.mine = mine({ state: 'quit', became_tester_at: ago(1), cant: 'country' }); // 설치가 안 돼 취소함
    else if (demo === 'full') A.testers = A.seats;
    else if (demo === 'closed') A.open = false;
    else if (demo === 'shut') A.closed = true; // 앱 주인이 모집을 닫음(2026-12-13)
    else if (demo === 'owner') { A.mine = true; A.app_id = 'sample'; J = null; }
    // 12월 22일이 지난 모습(화면 사진 · 폰 정보 칸): 주소에 &extra=1
    if (J && new URLSearchParams(location.search).get('extra') === '1') J.feedback_extra = true;
    return { A, J, group, out };
  }
  async function initApp() {
    const q = new URLSearchParams(location.search);
    const rid = q.get('r') || document.body.dataset.r || ''; // 공개 쪽(apps/<패키지명>)은 body data-r
    const email = live ? (user && user.email) || '' : D.me.email;
    let A = null; // public_app: 앱 소개와 모집 현황
    let J = null; // app_join_info: 내 참여 상태와 갚을 차례(로그인했고 남의 앱일 때)
    let group = false; // 서비스 그룹에 가입했다고 적었는지
    let out = live && !user; // 로그인 전
    let groupDone = false;
    let busy = false;
    // 써 보니 어땠나요 B(2026-12-15): 남긴 뒤 '고치기'로 연 때 · 고른 화면 사진(올리기 전) · 붙였던 사진 빼기
    let fbEdit = false;
    let fbFile = null;
    let fbShotDel = false;
    // 질문 둘(얼마나 써 봤나요 · 문제가 있었나요, 웹 시안 A 모양) + 앱 주인 질문 한 줄. 문제를 고르면 무엇을 하다가 · 화면 사진(12월 22일부터) · 폰 정보(서버가 붙임).
    // 남긴 뒤엔 고른 답 한 줄로 접고 '고치기'로 다시 연다. 폰은 3일째 알림을 누르면 같은 질문을 아래 창에서 하나씩 묻는다
    // 한 줄 칸 자리표시: 문제를 골랐으면 위 '무엇을 하다가'와 겹치지 않게 '더 하고 싶은 말'(B7)
    const cmtHint = (prob) => (J.ask ? '질문에 한 줄로 답하기 · 선택' : prob ? '더 하고 싶은 말 · 선택' : '써 보고 느낀 점 한 줄 · 선택');
    function fbBlock(M) {
      const owner = own(A.owner);
      const iss = issuesOf(M);
      const saved = hasFb(M);
      // 이미 출시를 신청했거나 통과한 앱이면 신청서에 쓰일 수 없다(2026-12-16 웹 전체 점검 B7)
      const applied = !!(J.applied_at || (J.stop != null && J.stop >= 9));
      const head = `<div class="fb-head"><span class="t">${tr('써 보니 어땠나요?')} <span class="ot-opt">${tr('(선택)')}</span></span><span class="fb-len">${tr('질문 2개 · 20초')}</span></div>`
        + `<div class="s">${tr(applied ? '{owner}님에게 가요.' : '{owner}님 출시 신청서에 쓰여요.', { owner })}</div>`;
      if (saved && !fbEdit) {
        return head + `<div class="fb-done">${fbTags(M.used, iss)}`
          + (M.what ? `<p class="fb-what"><span class="dim">${tr('무엇을 하다가')}</span> <span translate="no">“${esc(M.what)}”</span></p>` : '')
          + (M.shot ? `<div class="fb-meta">${tr('화면 사진 1장')}</div>` : '')
          + (M.comment ? `<p class="fb-line">${J.ask ? `<span class="dim">${tr('{owner}님 질문에', { owner })}</span> ` : ''}<span translate="no">“${esc(M.comment)}”</span></p>` : '')
          + `<button type="button" class="tlink" data-do="fb-edit">${tr('고치기')}</button></div>`;
      }
      const prob = iss.some((i) => i !== 'none');
      const shotNow = fbFile ? esc(fbFile.name) : M.shot && !fbShotDel ? tr('붙인 사진 1장') : '';
      return head
        + `<div class="fb-q"><div class="fb-ql"><span class="n mono">1</span>${tr('얼마나 써 봤나요?')}</div>`
        + `<div class="seg2 fb-seg" id="fb-used" role="group" aria-label="${esc(tr('얼마나 써 봤나요?'))}">`
        + Object.keys(USED_TEXT).map((k) => `<button type="button" data-used="${k}" aria-pressed="${M.used === k}">${tr(USED_TEXT[k])}</button>`).join('') + '</div></div>'
        + `<div class="fb-q"><div class="fb-ql"><span class="n mono">2</span>${tr('문제가 있었나요?')}<span class="fb-note">${tr('여럿 골라도 돼요')}</span></div>`
        + `<div class="seg2 fb-seg" id="fb-iss" role="group" aria-label="${esc(tr('문제가 있었나요?'))}">`
        + ISSUE_ORDER.map((k) => `<button type="button" data-iss="${k}" aria-pressed="${iss.includes(k)}">${tr(ISSUE_TEXT[k])}</button>`).join('') + '</div>'
        + `<div class="fb-more" id="fb-more"${prob ? '' : ' hidden'}><label class="fb-lb" for="fb-what">${tr('무엇을 하다가 그랬나요?')}</label>`
        + `<input class="field" id="fb-what" maxlength="100" value="${esc(M.what || '')}" placeholder="${esc(tr('예: 룰렛을 두 번 돌리면 앱이 꺼져요 · 선택'))}">`
        // 그날 전에는 줄을 안 보인다(2026-12-16 웹 전체 점검 B8: 지금 할 수 없는 일의 날짜가 판마다 한 줄을 차지했다)
        + (J.feedback_extra
          ? `<div class="fb-att"><label class="btn2 sm fb-pick">${tr('+ 화면 사진 · 선택')}<input type="file" id="fb-file" accept="image/png,image/jpeg,image/webp" hidden></label>`
            + `<span class="fb-file" id="fb-fname">${shotNow ? `${shotNow} <button type="button" class="tlink" data-do="fb-shot-del">${tr('빼기')}</button>` : ''}</span>`
            + `<span class="dim">${tr('폰 정보도 같이 가요')}</span></div>`
          : '')
        + '</div></div>'
        + (J.ask ? `<div class="ot-ask"><div class="dim">${tr('{owner}님 질문 · 한 줄 (선택)', { owner })}</div><p translate="no">“${esc(J.ask)}”</p></div>` : '')
        + `<div class="cmt"><input class="field" id="cmt" maxlength="100" aria-label="${esc(tr('한 줄 의견'))}" placeholder="${esc(tr(cmtHint(prob)))}" value="${esc(M.comment || '')}">`
        // 바꾼 게 없으면 흐리게(빈 칸에서 누르면 '의견을 지웠어요'가 떴다, 2026-12-05 실제 계정 점검)
        + `<button type="button" class="btn2" data-do="comment" disabled>${tr('남기기')}</button></div>`
        + (saved ? `<button type="button" class="tlink fb-cancel" data-do="fb-cancel">${tr('취소')}</button>` : '');
    }
    // 폰 앱 로그인 전 회원의 설치 전 참여 수와 한도(2026-12-13 전수 점검 A2: 폰 앱 없이 참여만 눌러 자리를 차지했다). 폰 앱이 있으면 null
    let room = null;
    async function load() {
      if (!live) {
        ({ A, J, group, out } = sampleDetail(rid || 's3', q.get('demo') || ''));
        room = q.get('phone') === '0' && !out ? { phone: false, todo: Number(q.get('todo') ?? 3), cap: 3 } : null; // 예시 ?phone=0&todo=3
        return;
      }
      const okId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rid || '');
      // 앱과 내 참여를 같이 읽는다(2026-12-18 사용자 '웹 로딩이 느리다': 앱 → 내 참여를 차례로 읽어 한 번 더 오갔다). 내 앱이면 내 참여는 버린다
      const joinLoad = okId && user ? api.joinInfo(rid.toLowerCase()).then((j) => ({ j }), (err) => ({ err })) : null;
      A = okId ? await api.publicApp(rid.toLowerCase()) : null;
      // 모집 멈춤이면 까닭(2026-12-15). 못 읽어도 그대로
      if (A && A.paused) { try { [A] = withHolds([A], await api.holds(A.request_id || rid.toLowerCase())); } catch (err) { console.warn('모집 멈춘 까닭을 불러오지 못했어요', err); } }
      // 내 참여만 못 읽었으면 앱은 그대로 보이고 한 줄 알린다(2026-12-07 전수 점검: '앱을 찾지 못했어요'가 떴다)
      J = null;
      if (A && user && !A.mine) {
        try {
          const got = joinLoad && (!A.request_id || String(A.request_id).toLowerCase() === rid.toLowerCase()) ? await joinLoad : { j: await api.joinInfo(A.request_id || rid.toLowerCase()) };
          if (got.err) throw got.err;
          J = got.j;
        } catch (err) { console.warn('내 참여를 불러오지 못했어요', err); toast(tr('내 참여를 불러오지 못했어요 · 잠시 뒤 다시 열어 주세요')); }
        room = null;
        if (J && !J.mine && !phoneOk()) { try { room = await api.joinRoom(); } catch (err) { console.warn('참여 한도를 불러오지 못했어요', err); } }
      }
      group = groupDone || !!(me && me.group_joined_at);
    }
    // 앱 주인 기록(모집 현황 판 · 참여 전이면 참여하기 판 안)
    const recHtml = () => `<div class="ost-h"><span class="label">${tr('{owner}님 기록', { owner: A.mine ? ownMe() : own(A.owner) })}</span>`
      + (A.mine || A.seen == null ? '' : `<span class="ost-seen" title="${esc(tr('{owner}님 최근 접속', { owner: A.owner }))}">${seenText(A.seen)}</span>`) + '</div>'
      + ownerStats({ gave: A.gave == null ? 0 : A.gave, back_n: A.back_n, back_of: A.back_of, late: A.late, kept: A.kept, quit: A.quit }, A.mine ? null : A.owner);
    // 모집 현황: 앱이 정한 인원 기준 막대, 구글 기준 12명까지 몇 명 더, 앱 주인의 약속 기록
    function statusHtml() {
      const left = A.seats - A.testers;
      // 구글은 설치(옵트인)한 12명을 본다. 참여 수로 세어 설치 전 사람까지 들었다(2026-12-16 웹 전체 점검 B2, 서버 _stop()과 같은 셈)
      const toGoogle = Math.max(12 - (A.installed ?? A.testers), 0);
      return '<div class="label">모집 현황</div>'
        + `<div class="dstat"><span class="mono"><b class="cnt" data-n="${A.testers}">${A.testers}</b><span>/${A.seats}</span></span><b>${tr(A.open && A.closed ? '모집 닫음 · 주인이 닫음' : !A.open ? (A.started_at ? '모집 끝' : '시작 전') : A.paused ? (holdWhy(A) ? tr('모집 멈춤 · {why}', { why: holdWhy(A) }) : '모집 멈춤 · 규칙') : left > 0 ? tr('{n}자리 남음', { n: left }) : '다 찼어요')}</b></div>`
        + `<div style="margin-top:14px">${seatBar(A.seats, A.testers, { big: true, dims: true })}</div>`
        + '<div class="kvs">'
        // 참여한 사람 중 설치까지 확인된 사람(2026-12-05 스몰뎁 비교: 실제로 돌아가는지 숫자로). 옛 서버라 칸이 없으면 줄을 뺀다
        + (A.installed === undefined ? ''
          : `<div class="kv"><span class="label">설치한 사람</span><span>${tr('<span class="mono">{i}</span>명 · 설치 전 <span class="mono">{t}</span>명', { i: A.installed, t: Math.max(A.testers - A.installed, 0) })}</span></div>`)
        // 약속 기록은 숫자 셋이라 늘 한 줄 전체(2026-12-10). 설치한 사람 칸이 없으면(옛 서버) 구글 기준도 한 줄 전체로 둬 옆이 비지 않게 한다
        + `<div class="kv${A.installed === undefined ? ' kv-span' : ''}"><span class="label">구글 기준 12명까지</span><span>${toGoogle ? tr(A.installed === undefined ? '<span class="mono">{n}</span>명 더' : '설치 <span class="mono">{n}</span>명 더', { n: toGoogle }) : tr(A.installed === undefined ? '다 모였어요' : '설치 12명 다 됐어요')}</span></div>`
        // 주인 기록: 이름표 줄 오른쪽에 최근 접속, 아래에 카드와 같은 두 칸(설치해 준 앱 · 약속 기록, 2026-12-14 D).
        // 칸 이름이 '약속 기록'이라 머리는 '{owner}님 기록'(전 '{owner}님 약속 기록')
        + `<div class="kv kv-span ost-rec">${recHtml()}</div>`
        // 받은 테스트 · 갚은 테스트 줄은 뺐다(2026-12-10 사용자 '네, 고쳐': 주인 기록은 '14일 채움 · 그만둠 · 늦게 갚음' 셋,
        // 받는 만큼 갚는지는 늦게 갚음이 바로 보인다. 폰 참여 화면도 같다. 2026-12-12부터 '밀린 갚기' 대신 늦게라도 갚은 것까지 남는 '늦게 갚음')
        + '</div>';
    }
    // 테스터가 보는 이 앱 출시까지(2026-12-17 사용자 '추천대로 진행', 캔버스 keep14 A): 단계 다섯(테스터 12명 · 14일 테스트 · 출시 신청 ·
    // 심사 결과 · 지워도 돼요)과 이 앱의 14일 칸(12명 된 날부터, 오늘은 라임). 12명 전이면 칸은 비고 설치 n/12. 앱 상세 05 · 06 그림
    function appRoadHtml() {
      const k = J.stop == null ? 6 : Math.min(Math.max(J.stop, 1), 10);
      const ready = J.ready_on ? new Date(J.ready_on) : null;
      const n = appDay(J.ready_on);
      const m = (v) => `<span class="mono">${v}</span>`;
      const st = (cls, name, sub) => `<li${cls ? ` class="${cls}"` : ''}><b>${name}</b><span>${sub}</span></li>`;
      const ok = (v) => (v ? '✓ ' : '');
      const stg = '<ol class="ot-stg">'
        + st(k >= 7 ? 'done' : 'now', ok(k >= 7) + tr('테스터 12명'), k >= 7 ? (ready ? m(mdDot(addDays(ready, -14))) : '') : tr('설치 {n}/12', { n: m(J.installed || 0) }))
        + st(k >= 8 ? 'done' : k === 7 ? 'now' : '', ok(k >= 8) + tr('14일 테스트'), k === 7 ? tr('{n}일째', { n: m(n) }) : k >= 8 ? (ready ? m(mdDot(ready)) : '') : tr('12명 된 날부터'))
        + st(k >= 9 ? 'done' : k === 8 ? 'now' : '', ok(k >= 9) + tr('출시 신청'), k >= 9 && J.applied_at ? m(mdDot(new Date(J.applied_at))) : ready ? m(mdDot(ready)) : '—')
        + st(k >= 10 ? 'done' : k === 9 ? 'now' : '', ok(k >= 10) + tr('심사 결과'), k === 9 ? tr('결과 {d}', { d: soon(addDays(new Date(J.applied_at || Date.now()), REVIEW_DAYS)) })
          : k >= 10 && J.decided_at ? m(mdDot(new Date(J.decided_at))) : tr('보통 7일'))
        + st(k >= 10 ? 'done end' : 'end', ok(k >= 10) + tr(selfApp() ? '그대로 쓰기' : '지워도 돼요'), tr(selfApp() ? '출시 뒤에도' : '알림'))
        + '</ol>';
      const filled = k >= 8 ? 14 : k === 7 ? n - 1 : 0;
      const cells = Array.from({ length: 14 }, (_, i) => `<i class="${i < filled ? 'f' : k === 7 && i === n - 1 ? 'n' : ''}"><span class="mono">${i + 1}</span></i>`).join('');
      return stg + `<div class="ot-14h"><span class="label">${tr('이 앱 14일 테스트 · 12명 된 날부터')}</span>`
        + `<span class="mono">${k >= 7 ? `${k >= 8 ? 14 : n}<span class="dim">/14</span>` : '—'}</span></div>`
        + `<div class="ot-cal" aria-hidden="true">${cells}</div>`;
    }
    // 그림 맨 아래 끝 한 줄: '‘지워도 돼요’ 알림이 오면 끝 · 구글은 신청하는 날 12명이 모두 남아 있는지 봐요'(할 일 3과 같은 번호).
    // 통과하면 '이제 지워도 돼요', 출시했으면 스토어 링크. 안드메이트 폰 앱 자체는 '출시 뒤에도 그대로 쓰면 돼요'(번호 없음)
    function appNowHtml(pin) {
      const M = J && J.mine;
      if (!M || !M.installed_at || M.state === 'quit' || J.stop == null) return '';
      const k = Math.min(Math.max(J.stop, 1), 10);
      const self = selfApp();
      const launched = k >= 10 && !!J.launched_at;
      let head = '‘지워도 돼요’ 알림이 오면 끝';
      let line = tr('구글은 신청하는 날 12명이 모두 남아 있는지 봐요');
      if (self) { head = '출시 뒤에도 그대로 쓰면 돼요'; line = tr(launched ? '스토어에 나왔어요' : k >= 10 ? '심사를 통과했어요' : '안드메이트 폰 앱이 설치 확인에 계속 쓰여요'); }
      else if (launched) { head = '스토어에 나왔어요'; line = `${tr('이제 지워도 돼요')} · ${mdDot(new Date(J.launched_at))}`; }
      else if (k >= 10) { head = '심사를 통과했어요'; line = `${tr('이제 지워도 돼요')} · ${tr('출시 {d}', { d: soon(addDays(new Date(J.decided_at || Date.now()), PROD_DAYS)) })}`; }
      return '<div class="td-sp"></div><div class="ot-now">'
        + `<div class="ot-now-l"><b>${tr(head)}</b><span>${line}</span>${pinOf(self ? 0 : pin)}</div>`
        + (launched ? extA(playStore(J.package_name), '스토어에서 보기', 'tlink ot-golink') : '')
        + '</div>';
    }
    // 그만두기(폰 앱과 같이 참여 중·14일 전이면 지금 단계 판 맨 아래 작은 글 → 확인 창)
    // 설치 전이면 왼쪽에 '테스터 된 날'을 같이 둔다
    // 테스터 되기 · 설치 단계엔 '설치가 안 돼요'(이유를 골라 참여 취소, 그만둠으로 안 남음)를 그만두기 앞에 둔다(2026-12-10)
    // 설치 전(todo)에는 그만두기 대신 '참여 취소'(기록 없이, 2026-12-11 '이 앱은 안 할래요'). 설치한 뒤에만 그만두기(약속 기록에 남음)
    // 앱 주인이 내게 갚을 차례를 2일 넘겼으면(J.free_quit, 2026-12-12, 12-13부터 3일 더 없이 바로) 그만둬도 기록이 안 남는다는 한 줄을 위에
    const quitRow = (when, cant) => '<i class="qspace" aria-hidden="true"></i>'
      + (J && J.free_quit && J.mine && J.mine.state === 'keeping'
        ? `<p class="hint fq"><span class="amber">${tr('{owner}님이 2일 넘게 안 갚았어요', { owner: own(A.owner) })}</span> · ${tr('그만둬도 약속 기록에 안 남아요')}</p>` : '')
      + '<div class="quitrow">'
      + (when ? `<span class="qwhen"><span class="label">테스터 된 날</span><span class="mono">${mdDot(when)}</span></span>` : '')
      + (cant ? `<button type="button" class="tlink" data-do="cant" id="cant-open">${tr('설치가 안 돼요')}</button>` : '')
      + (J && J.mine && J.mine.state === 'todo'
        ? `<button type="button" class="tlink" data-do="cancel" id="cancel-open">${tr('참여 취소')}</button></div>`
        : '<button type="button" class="tlink" data-do="quit" id="quit-open">그만두기</button></div>');
    // 설치가 안 돼요 창: 그룹 계정 먼저 보기 · 이유 넷 · 취소하면 어떻게 되는지 두 줄
    // '항목을 찾을 수 없습니다'를 고르면 플레이 스토어 앱 계정·막 테스터가 된 때를 한 줄 더 보인다(2026-12-10)
    // '그 밖에'(2026-12-11)를 고르면 짧은 이유 칸(200자, 꼭 적음)이 열리고 그 글이 앱 주인에게 간다
    function openCant() {
      const M = J && J.mine;
      if (!M || M.state !== 'todo' || $('.dim-bg')) return;
      const lines = [
        tr('참여를 취소해요 · 그만둔 걸로 세지 않아요'),
        tr('{owner}님에게 이유를 알려요 · 고치면 다시 참여할 수 있어요', { owner: own(A.owner) }),
        // 폰 앱에 로그인한 폰의 정보도 같이 간다(2026-12-14, 서버는 12월 21일부터 적음). 그 전에는 줄을 안 보인다(2026-12-16 점검 B8)
      ].concat(Date.now() < DEVICE_START ? [] : [tr('폰 앱에 로그인한 폰의 정보(나라 · 기종 · 안드로이드 버전)도 같이 가요')]).concat(J.owe ? [tr('갚을 차례는 {owner}님 다른 앱으로 넘어가요', { owner: own(A.owner) })] : []);
      const bg = document.createElement('div');
      bg.className = 'dim-bg';
      bg.innerHTML = '<section class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="cant-title">'
        + `<div class="today"><span class="dot" aria-hidden="true"></span>${tr('설치가 안 돼요')}</div>`
        + `<h2 id="cant-title" style="margin-top:12px;font-size:28px;line-height:38px;font-weight:800;letter-spacing:-0.03em">${tr('{app} 설치가 안 되나요?', { app: own(A.app) })}</h2>`
        + `<p class="hint">${tr('그룹에 가입한 계정으로 열었는지 먼저 봐요')}${email ? ` · <span class="mono" translate="no">${esc(email)}</span>` : ''}</p>`
        + `<div class="cant-why" role="radiogroup" aria-label="${esc(tr('어떻게 떠요?'))}">`
        + CANT_WHY.map(([v, l]) => `<label class="check"><input type="radio" name="cant-why" value="${v}">${tr(l)}</label>`).join('') + '</div>'
        + `<p class="hint" id="cant-nf" hidden>${tr('플레이 스토어 앱도 그 계정인지 봐요 · 테스터 되기를 막 눌렀다면 조금 뒤 다시 열어요')}</p>`
        + `<textarea class="area" id="cant-note" maxlength="200" rows="2" hidden style="margin-top:12px;min-height:76px" aria-label="${esc(tr('그 밖에'))}" placeholder="${esc(tr('어떻게 안 되는지 짧게 적어 주세요 · 앱 주인에게 가요'))}"></textarea>`
        + `<ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>`
        + '<div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:12px">'
        + `<button type="button" class="btn2" data-cant="keep">${tr('돌아가기')}</button><button type="button" class="btn" data-cant="go" disabled>${tr('이유 알리고 참여 취소')}</button></div></section>`;
      document.body.appendChild(bg);
      bg.querySelector('input[name="cant-why"]').focus();
      const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); const o = $('#cant-open'); if (o) o.focus(); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      const note = bg.querySelector('#cant-note');
      const sync = () => {
        const on = bg.querySelector('input[name="cant-why"]:checked');
        const other = !!on && on.value === 'other';
        bg.querySelector('[data-cant="go"]').disabled = !on || (other && !note.value.trim());
        bg.querySelector('#cant-nf').hidden = !(on && on.value === 'not_found');
        if (note.hidden === other) { note.hidden = !other; if (other) note.focus(); }
      };
      bg.addEventListener('change', sync);
      note.addEventListener('input', sync);
      let going = false;
      bg.addEventListener('click', async (e) => {
        if (e.target === bg) { close(); return; }
        const b = e.target.closest('[data-cant]');
        if (!b) return;
        if (b.dataset.cant === 'keep') { close(); return; }
        const why = (bg.querySelector('input[name="cant-why"]:checked') || {}).value;
        const said = why === 'other' ? note.value.trim() : '';
        if (!why || (why === 'other' && !said)) return;
        if (!live) { toast(tr('예시 화면이에요')); close(); return; }
        if (going) return;
        going = true;
        b.textContent = tr('취소하는 중…');
        try {
          await api.cantInstall(M.participation_id, why, said);
          toast(tr('참여를 취소했어요 · {owner}님에게 알렸어요', { owner: A.owner }));
        } catch (err) {
          console.warn('참여를 취소하지 못했어요', err);
          toast(err && err.code === 'P0001' && err.message ? err.message : tr('취소하지 못했어요 · 잠시 뒤 다시 해 주세요'));
        }
        close();
        try { await load(); } catch (err) { console.warn('앱을 다시 불러오지 못했어요', err); }
        drawAll();
        const to = document.querySelector('#side:not([hidden])');
        if (to) { to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }); }
      });
    }
    // 참여 취소 창(2026-12-11 '이 앱은 안 할래요'): 설치 전 참여만. 기록 없이 자리를 돌려준다. 갚으러 간 참여면 갚을 차례와 마감은 그대로
    // 돌아오면 묻기(2026-12-12 사용자 'C+E로 만들어', 캔버스 nextstep E · 폰 BecomeAskSheet와 같게): 테스터 되기 단계에서
    // 테스트 페이지를 열고(trip 1) 이 탭을 떠났다가(2) 돌아오면 '테스터 되기를 눌렀나요?'를 바로 묻는다.
    // '네, 눌렀어요'는 체크와 같고(다음 단계 설치가 펼쳐지고 플레이 스토어 단추를 짚는다), '아직이요 · 다시 열기'는 테스트 페이지를 다시 연다
    let trip = 0;
    function openBecomeAsk() {
      const M = J && J.mine;
      if (!M || M.became_tester_at || M.state === 'quit' || $('.dim-bg')) return;
      const pkg = (J && J.package_name) || '';
      const bg = document.createElement('div');
      bg.className = 'dim-bg';
      bg.innerHTML = '<section class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="ba-title">'
        + `<h2 id="ba-title" style="font-size:28px;line-height:38px;font-weight:800;letter-spacing:-0.03em">${tr('‘테스터 되기’를 눌렀나요?')}</h2>`
        + `<p class="hint" style="margin-top:8px">${tr('테스트 페이지에서 눌렀으면 다음은 설치예요')}</p>`
        // 실제 테스트 페이지 캡처 둘: 누를 단추 → 누른 뒤 바뀐 모습(2026-12-12 사용자 '실제 캡처 같은 걸').
        // 번호는 달지 않는다(2026-12-17 번호 점검: 같은 단추가 오른쪽 그림에서는 2인데 이 창에서는 1이었다)
        + '<div class="ba-shots" aria-hidden="true">'
        // 2026-12-14: 캡처 속 앱 자리에 이 앱(아이콘 · 이름)을 얹는다(전에는 운영자 앱 OMI · AndMate 이름이 보였다)
        + `<figure><div class="pc-shot-in"><img src="assets/shots/tester-mini.png" width="380" height="205" alt="">${shotApp('tester-mini', { name: A && A.app, icon: A && A.icon_path })}</div><figcaption>${tr('이 파란 단추를 누르면')}</figcaption></figure>`
        + `<figure><div class="pc-shot-in"><img src="assets/shots/tester-after-badge.png" width="380" height="174" alt="">${shotApp('tester-after-badge', { name: A && A.app })}</div><figcaption>${tr('이렇게 바뀌어요')}</figcaption></figure>`
        + `</div><p class="hint ba-note">${tr('실제 화면이에요')} · ${tr('계정 언어에 따라 한국어로 보여요')}</p>`
        + '<div class="ba-act">'
        + `<button type="button" class="btn" data-ba="yes">${tr('네, 눌렀어요')}<span aria-hidden="true">✓</span></button>`
        + `<a href="${playTest(pkg)}" target="_blank" rel="noopener" class="btn2" data-ba="again">${tr('아직이요 · 다시 열기')}<span aria-hidden="true"> ↗</span></a>`
        + '</div></section>';
      document.body.appendChild(bg);
      bg.querySelector('[data-ba="yes"]').focus();
      const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      bg.addEventListener('click', (e) => {
        if (e.target === bg) { close(); return; }
        const b = e.target.closest('[data-ba]');
        if (!b) return;
        if (b.dataset.ba === 'again') { trip = 1; close(); return; } // 링크는 그대로 새 탭에서 열린다
        close();
        act('became');
      });
    }
    function openCancel() {
      const M = J && J.mine;
      if (!M || M.state !== 'todo' || $('.dim-bg')) return;
      const lines = [tr('기록에 안 남아요 · 자리를 돌려줘요')]
        .concat(M.is_repay ? [tr('{owner}님에게 갚을 차례는 그대로예요 · 마감도 그대로', { owner: own(A.owner) })] : []);
      const bg = document.createElement('div');
      bg.className = 'dim-bg';
      bg.innerHTML = '<section class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="cancel-title">'
        + `<div class="today"><span class="dot" aria-hidden="true"></span>${tr('참여 취소')}</div>`
        + `<h2 id="cancel-title" style="margin-top:12px;font-size:28px;line-height:38px;font-weight:800;letter-spacing:-0.03em">${tr('{app} 참여를 취소할까요?', { app: own(A.app) })}</h2>`
        + `<ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>`
        + '<div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:12px">'
        + `<button type="button" class="btn" data-cancel="keep">${tr('돌아가기')}</button><button type="button" class="btn2" data-cancel="go">${tr('참여 취소하기')}</button></div></section>`;
      document.body.appendChild(bg);
      bg.querySelector('[data-cancel="keep"]').focus();
      const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); const o = $('#cancel-open'); if (o) o.focus(); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      let going = false;
      bg.addEventListener('click', async (e) => {
        if (e.target === bg) { close(); return; }
        const b = e.target.closest('[data-cancel]');
        if (!b) return;
        if (b.dataset.cancel === 'keep') { close(); return; }
        if (!live) { toast(tr('예시 화면이에요')); close(); return; }
        if (going) return;
        going = true;
        b.textContent = tr('취소하는 중…');
        try {
          await api.cancelJoin(M.participation_id);
          toast(tr(M.is_repay ? '참여를 취소했어요 · 갚을 차례는 그대로예요' : '참여를 취소했어요'));
        } catch (err) {
          console.warn('참여를 취소하지 못했어요', err);
          toast(err && err.code === 'P0001' && err.message ? err.message : tr('취소하지 못했어요 · 잠시 뒤 다시 해 주세요'));
        }
        close();
        try { await load(); } catch (err) { console.warn('앱을 다시 불러오지 못했어요', err); }
        drawAll();
        const to = document.querySelector('#ot-flow:not([hidden]) .rg-step.now, #side:not([hidden])');
        if (to) { to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }); }
      });
    }
    // 이 앱 신고 창(2026-12-11, 폰 ReportSheet와 같은 이유 넷): 운영자 문의함에 '앱 신고'로 쌓이고 운영자에게 알림이 간다. 앱 주인에게는 안 간다
    function openReport() {
      if (!A || A.mine || $('.dim-bg')) return;
      const bg = document.createElement('div');
      bg.className = 'dim-bg';
      bg.innerHTML = '<section class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="rep-title">'
        + `<div class="today"><span class="dot" aria-hidden="true"></span>${tr('이 앱 신고')}</div>`
        + `<h2 id="rep-title" style="margin-top:12px;font-size:28px;line-height:38px;font-weight:800;letter-spacing:-0.03em">${tr('{app} 신고', { app: own(A.app) })}</h2>`
        // 신고가 열려 있는 동안 이 앱은 내 할 일 · 갚을 앱에서 빠지고, 설치 전 참여는 취소된다(2026-12-11)
        + `<p class="hint">${tr('운영자에게만 가요 · 살펴볼 때까지 내 할 일에서 빠져요')}</p>`
        + `<div class="cant-why" role="radiogroup" aria-label="${esc(tr('신고 이유'))}">`
        + REPORT_WHY.map(([v, l]) => `<label class="check"><input type="radio" name="rep-why" value="${v}">${tr(l)}</label>`).join('') + '</div>'
        + `<textarea class="area" id="rep-note" maxlength="500" rows="2" style="margin-top:16px;min-height:76px" aria-label="${esc(tr('자세히'))}" placeholder="${esc(tr('자세히 적기 · 선택'))}"></textarea>`
        + '<div style="margin-top:18px;display:grid;grid-template-columns:1fr 1fr;gap:12px">'
        + `<button type="button" class="btn2" data-rep="keep">${tr('돌아가기')}</button><button type="button" class="btn" data-rep="go" disabled>${tr('신고하기')}</button></div></section>`;
      document.body.appendChild(bg);
      bg.querySelector('input[name="rep-why"]').focus();
      const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); const o = $('#rep-open'); if (o) o.focus(); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      bg.addEventListener('change', () => { bg.querySelector('[data-rep="go"]').disabled = !bg.querySelector('input[name="rep-why"]:checked'); });
      let going = false;
      bg.addEventListener('click', async (e) => {
        if (e.target === bg) { close(); return; }
        const b = e.target.closest('[data-rep]');
        if (!b) return;
        if (b.dataset.rep === 'keep') { close(); return; }
        const why = (bg.querySelector('input[name="rep-why"]:checked') || {}).value;
        if (!why) return;
        if (!live) { toast(tr('예시 화면이에요')); close(); return; }
        if (going) return;
        going = true;
        b.disabled = true;
        b.textContent = tr('보내는 중…');
        try {
          await api.reportApp(A.request_id || rid.toLowerCase(), why, bg.querySelector('#rep-note').value.trim());
          const was = J && J.mine && J.mine.state === 'todo'; // 설치 전이면 서버가 참여도 취소한다
          toast(tr(was ? '신고를 받았어요 · 참여도 취소했어요' : '신고를 받았어요 · 살펴볼게요'));
          close();
          if (was) {
            try { await load(); } catch (err) { console.warn('앱을 다시 불러오지 못했어요', err); }
            drawAll();
          }
        } catch (err) {
          console.warn('신고하지 못했어요', err);
          toast(err && err.code === 'P0001' && err.message ? err.message : tr('신고하지 못했어요 · 잠시 뒤 다시 해 주세요'));
          going = false;
          b.disabled = false;
          b.textContent = tr('신고하기');
        }
      });
    }
    function openQuit() {
      const M = J && J.mine;
      if (!M || $('.dim-bg')) return;
      // 내 14일 대신 이 앱 기준(2026-12-17 캔버스 keep14 A): 칸은 이 앱의 14일(12명 전이면 설치 n/12), 끝은 '지워도 돼요' 알림
      const more = M.installed_at ? tr('‘지워도 돼요’ 알림까지 두는 테스트예요') : '';
      const k = J.stop == null ? 6 : J.stop;
      const qOf = k >= 7 ? 14 : 12;
      const qN = k >= 8 ? 14 : k === 7 ? appDay(J.ready_on) : Math.min(J.installed || 0, 12);
      // 그만두면 품앗이가 어떻게 되는지는 서버가 실제 셈으로 알려 준다(app_join_info quit_effect, 2026-12-14 글 점검 R4).
      // 전에는 참여할 때 적은 is_repay만 보고 '받을 차례도 없어져요'라고 했는데, 맞품앗이면 내가 다시 갚을 차례가 됐다
      const QE = {
        owe_again: '{owner}님에게 <b>다시 갚을 차례</b>가 돼요. 그만둔 때부터 2일 안에 {owner}님 다른 앱을 설치해요.',
        owe_again_later: '{owner}님에게 <b>다시 갚을 차례</b>가 돼요. {owner}님 다음 앱에서 갚아요.',
        owe_still: '{owner}님에게 갚을 차례는 그대로 남아요.',
        lose: '{owner}님에게 받을 차례도 없어져요.',
        less: '{owner}님에게 받을 차례가 하나 줄어요.',
      };
      const qe = 'quit_effect' in J ? J.quit_effect : (M.is_repay ? 'owe_still' : 'lose');
      const swap = QE[qe] ? tr(QE[qe], { owner: own(A.owner) }) : '';
      const lines = J.free_quit
        // 앱 주인이 2일 넘게 안 갚은 앱(2026-12-12, 12-13 5일 → 2일): 기록 없이 그만둔다
        ? [
          tr('{owner}님이 2일 넘게 안 갚아서 그만둬도 약속 기록에 <b>안 남아요</b>.', { owner: own(A.owner) }),
          swap,
          more,
        ].filter(Boolean)
        // '앱을 지워도 그만둔 걸로 세요'는 뺐다: 앱만 지우면 그만둔 게 아니라 다시 설치 알림이 간다(R1, 도움말 faq-5와 같게)
        : [
          tr('14일 전에 그만두면 해 준 테스트로 세지 않아요. 약속 기록에 <b>중간에 그만둔 테스트</b>로 남아요.'),
          swap,
          more,
        ].filter(Boolean);
      const bg = document.createElement('div');
      bg.className = 'dim-bg';
      bg.innerHTML = '<section class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="quit-title">'
        + '<div class="today"><span class="dot" aria-hidden="true"></span>그만두기</div>'
        + `<h2 id="quit-title" style="margin-top:12px;font-size:28px;line-height:38px;font-weight:800;letter-spacing:-0.03em">${tr('{app} 테스트를 그만둘까요?', { app: own(A.app) })}</h2>`
        + `<div class="qcells"><div class="sg" aria-hidden="true" style="grid-template-columns:repeat(${qOf},minmax(0,1fr))">${'<i class="f"></i>'.repeat(qN)}${'<i></i>'.repeat(qOf - qN)}</div>`
        + `<span class="qst">${tr('이 앱 {w}', { w: appStage(J, true) })}</span></div>`
        + `<ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>`
        + '<div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:12px">'
        + '<button type="button" class="btn" data-quit="keep">계속 테스트하기</button><button type="button" class="btn2" data-quit="go">그만두기</button></div></section>';
      document.body.appendChild(bg);
      bg.querySelector('[data-quit="keep"]').focus();
      const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); const o = $('#quit-open'); if (o) o.focus(); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      let going = false;
      bg.addEventListener('click', async (e) => {
        if (e.target === bg) { close(); return; }
        const b = e.target.closest('[data-quit]');
        if (!b) return;
        if (b.dataset.quit === 'keep') { close(); return; }
        if (!live) { toast(tr('예시 화면이에요')); close(); return; }
        if (going) return;
        going = true;
        b.textContent = tr('그만두는 중…');
        try {
          await api.quit(M.participation_id);
          // 주인이 2일 넘게 안 갚아 기록 없이 그만둔 거면 안 남는다(창 글과 같게, 2026-12-14 글 점검 W7)
          toast(tr(J.free_quit ? '그만뒀어요 · 약속 기록에 안 남아요' : '그만뒀어요 · 약속 기록에 남아요'));
        } catch (err) {
          console.warn('그만두지 못했어요', err);
          toast(tr('그만두지 못했어요 · 잠시 뒤 다시 해 주세요'));
        }
        close();
        try { await load(); } catch (err) { console.warn('앱을 다시 불러오지 못했어요', err); }
        drawAll();
        // 다시 그리면 그만두기 단추가 사라지므로 바뀐 옆 판으로 초점을 옮긴다(2026-12-07)
        const to = document.querySelector('#side:not([hidden]), #ot-flow:not([hidden]) .rg-step.now');
        if (to) { to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }); }
      });
    }
    // ---- 내 차례(2026-12-04 사용자 '남의 앱 한 쪽도 C로 만들어', 출시 비서 · 오늘과 같은 틀) ----
    // 위에 '내 차례 0n/06'과 여섯 칸, 왼쪽은 끝난 단계 ✓ 묶음 · 지금 단계만 할 일 번호(1·2·3) · 남은 단계는 어디서 하는지,
    // 오른쪽은 같은 번호가 달린 밖의 화면 그림. 앱 소개 · 모집 현황은 그 아래에 나란히.
    // 참여 흐름이 아닌 때(내 앱 · 다 참 · 모집 끝 · 그만둠)는 예전처럼 모집 현황 옆 판에 한 줄.
    // 01 참여하기(여기) · 02 그룹 가입(처음 한 번) · 03 테스터 되기 · 04 폰에 설치(설치 확인은 폰 앱만) · 05 그대로 두기 · 06 지워도 돼요
    // 05는 전엔 '14일 유지'였는데 내 14일을 채우면 지워도 되는 것처럼 읽혔다(2026-12-17 사용자 '구글은 12명이 된 날부터 센다' → 캔버스 keep14 A).
    // 이제 05는 앱이 심사를 통과할 때까지 그대로 두는 단계이고 06 '지워도 돼요'는 심사 통과 뒤(안드메이트 폰 앱 자체는 '그대로 쓰기'), stepName()
    const STEP = ['', '참여하기', '그룹 가입', '테스터 되기', '폰에 설치', '그대로 두기', '지워도 돼요'];
    const STEP_WHERE = ['', '여기 · 앱마다', '그룹 페이지 · 처음 한 번', '구글 플레이 · 앱마다', '플레이 스토어 · 앱마다', '폰 · 알림까지', '출시 심사 통과 뒤'];
    // 머리 제목은 단계 이름 대신 지금 할 일 한 문장, 막대 아래엔 여섯 단계 이름(2026-12-09 사용자 '절차가 눈에 안 들어오고 어디까지 됐는지 모르겠다')
    const STEP_DO = ['', '이 앱 테스트에 참여해요', '구글 그룹에 가입해요', '테스트 페이지에서 ‘테스터 되기’를 눌러요', '플레이 스토어에서 앱을 설치해요', '‘지워도 돼요’ 알림까지 지우거나 나가지 말고 두세요', '이제 지워도 돼요'];
    const STEP_SHORT = ['', '참여', '그룹 가입', '테스터 되기', '설치', '그대로 두기', '지워도 돼요'];
    const groupOk = () => !out && group;
    const freeNow = () => !!(J && J.stop != null && J.stop >= 10); // 심사 통과: 이제 지워도 돼요(안드메이트 앱 자체는 그대로 씀, selfKeep)
    const selfApp = () => !!J && J.package_name === SELF_PKG;
    const selfKeep = () => freeNow() && selfApp();
    const stepName = (n, short) => (n === 6 && selfApp() ? (short ? '그대로' : '그대로 쓰기') : (short ? STEP_SHORT : STEP)[n]);
    const whereOf = (n) => (n === 6 && selfApp() ? '출시 뒤에도' : STEP_WHERE[n]);
    // 05 머리 오른쪽: 이 앱 n일째 · 설치 n/12 · 곧 출시 신청 · 심사 중(내 n/14 대신)
    const keepSum = (x) => {
      if (x.stop === 9) return tr('이 앱 심사 중');
      if (x.stop === 8 || (x.ready_on && new Date(x.ready_on) <= new Date())) return tr('곧 출시 신청');
      if (x.ready_on) return tr('이 앱 {n}일째', { n: `<span class="mono">${appDay(x.ready_on)}</span>` });
      return tr('이 앱 설치 {n}/12', { n: `<span class="mono">${x.installed || 0}</span>` });
    };
    // 지금 단계(1~6). 참여 흐름이 아니면 0
    function flowAt() {
      if (A.mine) return 0;
      // 로그인 전에는 갚을 차례인지 몰라서, 다 찼으면 참여 단추 대신 옆 판에 '다 찼어요'(2026-12-07 사용자 '남긴 두 가지도 고쳐줘')
      // 앱 주인이 모집을 닫았으면(A.closed, 2026-12-13) 다 찬 앱처럼 갚을 차례인 사람만 참여한다
      if (out) return A.open && !A.paused && !A.closed && A.testers < A.seats ? 1 : 0;
      const M = J && J.mine;
      // 앱 주인이 갚을 차례를 2일 넘겨 모집이 잠깐 멈췄으면 갚을 차례인 사람만 참여한다(2026-12-10, 서버 join_request와 같음)
      // 설치가 안 된다는 보고가 쌓여 멈춘 앱(A.hold 'cant', 2026-12-16)은 갚을 차례여도 참여하지 못한다
      if (!M) return J && A.open && ((J.owe && A.hold !== 'cant') || (!A.paused && !A.closed && A.testers < A.seats)) ? 1 : 0;
      if (M.state === 'quit') return 0;
      // 설치한 뒤엔 앱이 심사를 통과할 때까지 05 그대로 두기(내 14일을 채워도, 2026-12-17 캔버스 keep14 A), 통과하면 06 지워도 돼요
      if (M.state === 'done' || M.installed_at) return freeNow() ? 6 : 5;
      return M.became_tester_at ? 4 : group ? 3 : 2;
    }
    const li = (n, html, ok) => `<li${ok ? ' class="ok"' : ''}><span class="mk mono">${ok ? '✓' : n}</span><div class="grow">${html}</div></li>`;
    const tt = (x, sub) => `<div class="t">${x}</div>${sub ? `<div class="s">${sub}</div>` : ''}`;
    // 내가 누를 일이 아니라 저절로 되는 일(설치 확인 · '지워도 돼요' 알림): 속 빈 번호 + 제목 옆 '아직'
    const liWait = (n, title, sub, more) => `<li class="wait"><span class="mk mono">${n}</span><div class="grow">`
      + `<div class="t">${title} <span class="ot-st">${tr('아직')}</span></div>${sub ? `<div class="s">${sub}</div>` : ''}${more || ''}</div></li>`;
    // 해외에서 못 받는 앱을 해외 회원이 보는지(2026-12-18): 기기로 알거나(화면 · 시간대) 서버가 앎(me_abroad, '나라' 보고 둘 넘음).
    // 이미 참여 중이면 막지 않는다. '그래도 참여'를 누르면 이 화면에서만 푼다
    let krAnyway = false;
    const krBlock = () => !!(A && A.kr_only && !A.mine && (abroad() || A.me_abroad) && !krAnyway && !(J && J.mine && J.mine.state !== 'quit'));
    // 지금 단계 판: [할 일, 머리 오른쪽 한 줄]
    function stepBody(cur) {
      const M = J && J.mine;
      const pkg = (J && J.package_name) || '';
      if (cur === 1) {
        const owe = !out && J && J.owe;
        // 해외에서 못 받는 앱(2026-12-18 사용자 '네, 만들어'): 해외 회원이 참여 → 테스터 되기 → 플레이 스토어 → '설치가 안 돼요 · 나라'까지 가지 않게
        // 참여 단추 대신 까닭 한 줄과 '참여할 수 있는 앱 보기'. 잘못 알아본 사람은 '한국 플레이 스토어 계정이면 그래도 참여'로 원래 단추(서버는 막지 않음)
        if (krBlock()) {
          return [`<p class="ot-lead">${tr('해외에서는 받을 수 없는 앱이에요')}</p>`
            + `<p class="hint">${A.regions === 'kr' ? tr('{owner}님이 한국에서만 받게 했어요', { owner: own(A.owner) }) : tr('다른 해외 회원이 나라 때문에 설치하지 못했어요')}</p>`
            + '<i class="qspace" aria-hidden="true"></i>'
            + `<a href="browse" class="btn rg-next">${tr('참여할 수 있는 앱 보기')}<span aria-hidden="true">→</span></a>`
            + `<p class="hint ot-hint"><button type="button" class="tlink" data-do="kr-anyway">${tr('한국 플레이 스토어 계정이면 그래도 참여')}</button></p>`,
          tr(owe ? '갚을 차례' : STEP_WHERE[1])];
        }
        let lead;
        if (owe) {
          const t = J.their;
          lead = `<p class="ot-lead">${!t ? tr('{owner}님이 내 앱을 테스트해 줬어요', { owner: own(A.owner) })
            : tr(t.days >= 14 ? '{owner}님이 내 앱 ‘{app}’{p} 14일 테스트해 줬어요' : '{owner}님이 내 앱 ‘{app}’{p} 테스트해 주고 있어요',
              { owner: own(A.owner), app: own(t.app), p: particle(t.app, '을', '를') })}</p>`
            // 자리가 다 찬 앱에서만(2026-12-16 웹 전체 점검 B12)
            + (A.testers >= A.seats ? `<p class="hint">${tr('갚으러 가는 참여는 자리가 다 차도 들어가요.')}</p>` : '');
        } else lead = `<p class="ot-lead">${tr('설치하면 {owner}님이 내 앱을 설치해 줄 차례가 돼요.', { owner: own(A.owner) })}</p>`;
        // 고르기 전에 주인 기록을 단추 위에(2026-12-16 웹 전체 점검 B3: 폰에서는 단추보다 2,000px 아래였다). 참여한 뒤에는 아래 판에
        lead += `<div class="ot-orec">${recHtml()}</div>`;
        // 폰 앱 로그인 전에는 설치 전 참여를 3개까지(서버 트리거 _join_cap과 같은 셈)
        const nophone = !out && room && !room.phone;
        if (nophone && room.todo >= room.cap) {
          return [`<p class="ot-lead">${tr('폰 앱에 로그인하기 전에는 설치 전 참여를 {n}개까지 할 수 있어요', { n: room.cap })}</p>`
            + `<p class="hint">${tr('지금 {n}개 · 하나를 설치하거나 폰 앱에 로그인하면 더 참여할 수 있어요', { n: room.todo })} <a href="help#faq-phone" class="tlink">${tr('왜요?')}</a></p>`
            + '<i class="qspace" aria-hidden="true"></i>' + getApp('btn rg-next'), tr(owe ? '갚을 차례' : STEP_WHERE[1])];
        }
        const btn = out
          ? `<a href="my-apps" class="btn rg-next" data-action="signin" data-after="app?r=${esc(A.request_id)}">${tr('구글로 시작하고 참여하기')}<span aria-hidden="true">→</span></a>`
          : `<button type="button" class="btn rg-next" data-do="join">${tr(owe ? '갚으러 참여하기' : '참여하기')}<span aria-hidden="true">→</span></button>`;
        const room1 = nophone ? `<p class="hint">${tr('폰 앱 로그인 전 · 설치 전 참여 {n}/{cap}', { n: room.todo, cap: room.cap })}</p>` : '';
        // 로그인 전: 참여에 필요한 것 셋(2026-12-15 사용자 '네, 넣어 줘': 앱 링크로 와서 바로 참여한 11명 중 설치 확인 1명, 10명은 폰 앱이 없었다)
        const need = out ? `<div class="ot-need"><div class="ot-need-h">${tr('필요한 것')}</div><ul>`
          + `<li>${tr('구글 계정')}</li>`
          + `<li>${tr('안드로이드 폰')}<span>${tr('실제 폰')}</span></li>`
          + `<li>${tr('안드메이트 폰 앱')}<span>${tr('설치 확인용')}</span></li></ul></div>` : '';
        return [lead + need + '<i class="qspace" aria-hidden="true"></i>' + btn + room1, tr(owe ? '갚을 차례' : STEP_WHERE[1])];
      }
      if (cur === 2) {
        const opened = sessionStorage.getItem(GROUP_OPENED) === '1';
        return ['<ol class="rg-ol">'
          + li(1, extA(GROUP_PAGE, '그룹 페이지 열기', 'btn sm', 'group'))
          + li(2, tt(tr('‘그룹 참여’ 누르기'), tr('그룹에서 나가면 참여 중인 테스트에서 한꺼번에 빠져요')))
          + li(3, lockedCheck(opened, 'group', tr("'그룹 참여'를 눌렀어요")))
          + '</ol>' + quitRow(null), tr(STEP_WHERE[2])];
      }
      if (cur === 3) {
        return ['<ol class="rg-ol">'
          + li(1, extA(playTest(pkg), '테스트 페이지 열기', 'btn sm', 'test')
            + `<div class="s">${tr('플레이 스토어에 쓰는 계정으로 열어야 해요')}${email ? ` · <span class="mono" translate="no">${esc(email)}</span>` : ''}</div>`)
          + li(2, tt(tr('‘테스터 되기’ 누르기'), tr('영어 화면이면 파란 ‘Become a tester’')))
          + li(3, `<label class="check"><input type="checkbox" data-do="became">${tr('테스터 되기를 했어요')}</label>`)
          + '</ol>'
          + `<p class="hint ot-hint"><button type="button" class="tlink" data-do="regroup">${tr('페이지가 안 열리면 그룹 가입부터')}</button></p>`
          + quitRow(null, true), tr(STEP_WHERE[3])];
      }
      if (cur === 4) {
        return ['<ol class="rg-ol">'
          // 단추 이름은 오른쪽 그림 머리 · 폰 앱과 같은 '플레이 스토어 열기'(2026-12-17 번호 점검, 전 '플레이 스토어에서 받기')
          + li(1, extA(playStore(pkg), '플레이 스토어 열기', 'btn sm') + `<div class="s">${tr('실제 폰에서 받아요 · 에뮬레이터(가상 폰)는 안 세요')}</div>`)
          // 테스터가 된 뒤 스토어에 바로 안 뜰 수 있다(2026-12-09 사용자 '시간이 좀 걸릴 수 있다는 걸 표기해 줘')
          + li(2, tt(tr('‘설치’ 누르기'), tr('스토어에 뜨기까지 몇 분~몇 시간 걸릴 수 있어요')))
          // 폰 앱이 있으면 받기 단추 대신 작은 표시만(2026-12-16 웹 전체 점검 B6: 이미 쓰는 사람에게 '받기'가 두세 번)
          + liWait(3, tr('설치 확인'), tr(phoneApp ? '안드메이트 폰 앱을 열면 바로 확인돼요 · 안 열어도 몇 시간 안에 저절로 돼요' : '폰 앱에 로그인해야 확인돼요 · 확인돼야 14일과 갚기가 세져요'),
            phoneApp ? `<div class="s ot-phok">✓ ${tr('폰 앱 로그인됨')}</div>` : getApp('btn2 sm ot-get'))
          + '</ol>'
          + `<p class="hint ot-hint">${tr('스토어에서 안 보이면')} ${extA(playTest(pkg), '테스트 페이지', 'tlink')} · ${extA(GROUP_PAGE, '그룹 가입', 'tlink')}</p>`
          + quitRow(null, true), tr(STEP_WHERE[4])];
      }
      // 05 그대로 두기 · 06 지워도 돼요(2026-12-17 캔버스 keep14 A): 그대로 두기 · 한 줄 의견(선택) · '지워도 돼요' 기다리기.
      // 내 14일(n/14 · 14일 채움 날)은 안 보이고 이 앱이 어디쯤인지만(구글은 신청하는 날 12명이 모두 남아 있는지 본다)
      const done = cur === 6;
      const self = selfApp();
      const free = done && !self;
      const launched = free && !!J.launched_at;
      const body = '<ol class="rg-ol">'
        + (done ? li(1, tt(tr('폰에 그대로 두기'), tr(self ? '심사를 통과했어요 · 출시 뒤에도 그대로 쓰면 돼요' : '심사 통과까지 뒀어요 · 고마워요')), true)
          // '지워도 돼요' 알림이 끝이라는 걸 맨 위에 라임 굵게(2026-12-14 사용자 '테스터들 눈에 잘 들어오도록')
          : li(1, tt(tr('폰에 그대로 두기'), `<span class="ot-keep">${tr(self ? '출시 뒤에도 그대로 써요' : '‘지워도 돼요’ 알림이 올 때까지')}</span>`
            + `${tr('이 앱 {w}', { w: appStage(J) })} · ${extA(playStore(pkg), '지웠으면 다시 받기', 'tlink')}`)))
        // 써 보니 어땠나요 B(2026-12-15): 질문 둘 + 앱 주인 질문 한 줄(fbBlock). 설치 3일째에 폰 앱이 한 번 묻는다(아래 창)
        + li(2, fbBlock(M)
          // 앱 주인이 '고쳤어요'로 적음(2026-12-14)
          + (M.fixed_at && hasFb(M) && !fbEdit ? `<div class="ot-fixed">✓ ${tr('{owner}님이 이 의견을 보고 고쳤어요', { owner: own(A.owner) })}${M.fixed_version ? ` · <span class="mono" translate="no">${esc(M.fixed_version)}</span>` : ''}</div>` : '')
          // 앱 주인 답장(2026-12-11 사용자 '의견 답장부터')
          + (hasFb(M) && M.reply ? `<div class="rp"><div class="rp-h"><b>${tr('{owner}님 답장', { owner: own(A.owner) })}</b>${M.replied_at ? ` · ${md(new Date(M.replied_at))}` : ''}</div><p translate="no">${esc(M.reply)}</p></div>` : ''), hasFb(M) && !fbEdit)
        + (self ? '' : free ? li(3, tt(tr('이제 지워도 돼요'), tr(launched ? '스토어에 나왔어요' : '심사를 통과했어요')), true)
          : liWait(3, tr("'지워도 돼요' 알림"), tr('심사를 통과하면 폰 앱이 알려요')))
        // 그만두기는 내 14일 전까지만(14일을 채운 뒤엔 전처럼 숨김)
        + '</ol>' + (done || M.state === 'done' ? '' : quitRow(null));
      const sum = done ? tr(self ? '그대로 쓰면 돼요' : '이제 지워도 돼요') : keepSum(J);
      return [body, sum];
    }
    // 오른쪽 그림: 지금 단계에서 볼 밖의 화면(왼쪽 할 일과 같은 번호)
    function picHtml(cur) {
      const M = J && J.mine;
      const pkg = (J && J.package_name) || '';
      const pk = pkg || '…';
      const qrFoot = (pin, dup) => `<div class="td-sp"></div><div class="td-qr${dup ? ' dup' : ''}">${qrBox(tr('안드메이트 폰 앱'), tr('설치를 확인하고 14일을 세요'), tr('폰 카메라로 비춰 받아요'))}${pinOf(pin)}</div>`;
      if (cur === 1) { // 참여하면 열 밖의 화면 셋(단계 번호)
        // 실제 화면 캡처(2026-12-13, 전에는 앱 이름과 가짜 단추를 그린 그림)
        const mini = (n, where, kind, url) => `<div class="ot-mini${n === 2 && groupOk() ? ' ok' : ''}"><div class="ot-mini-h">${stepMk(n === 2 && groupOk() ? 'done' : 'ahead')}<b>${tr(STEP[n])}</b><span>${tr(where)}</span></div>`
          + shotWin(kind, 0, url, 'jpic', 0, '', { name: A.app, icon: A.icon_path }) + '</div>';
        // 1080px 아래(그림이 판 아래로 쌓임)에서는 캡처 셋을 접어 둔다(2026-12-16 웹 전체 점검 B3: 폰에서 874px라 앱 소개 · 모집 현황이 한참 밀렸다)
        const wide = !window.matchMedia || window.matchMedia('(min-width: 1081px)').matches;
        return picHead(tr('참여하면 이 화면들을 열어요'))
          + `<details class="ot-shots"${wide ? ' open' : ''}><summary>${tr('어떤 화면을 열게 되나요? · 3장')}</summary>`
          + mini(2, groupOk() ? '가입함' : '처음 한 번', 'group', GROUP_PAGE.replace(/^https:\/\//, ''))
          + mini(3, '앱마다', 'test', `play.google.com/apps/testing/${pk}`)
          + mini(4, '앱마다', 'install', '')
          + `<p class="ot-real">${tr('실제 화면이에요 · 테스트 페이지는 구글 계정 언어로 보여요')}</p></details>`
          + (!out && phoneApp ? '' : qrFoot(0));
      }
      if (cur === 2) return picGroup(2, 1);
      if (cur === 3) return picHead(tr('테스트 페이지에서는 여기예요'), extA(playTest(pkg), '테스트 페이지 열기', 'tlink')) + picTestPage(A.app, pkg, 1, 2, A.icon_path);
      if (cur === 4) {
        return picHead(tr('플레이 스토어에서는 여기예요'), extA(playStore(pkg), '플레이 스토어 열기', 'tlink'))
          + shotWin('install', 2, '', 'as-win', 1, 'app', { name: A.app, icon: A.icon_path })
          + (phoneApp ? '' : qrFoot(3, true));
      }
      // 05 · 06: 이 앱 출시까지(1) · 끝은 '지워도 돼요' 알림(3). 전에는 내 14일 칸이었다(2026-12-17 캔버스 keep14 A)
      return picHead(tr('이 앱 출시까지'), `<span class="ot-calh">${pinOf(1)}</span>`) + appRoadHtml() + appNowHtml(3);
    }
    // 이어서 갚기(2026-12-10 사용자 '이어서 갚기 만들기'): 설치를 확인한 뒤(05·06)엔 이 앱은 두기만 하면 되니,
    // 지금 판 바로 아래에 다음 갚을 차례 하나(app_join_info의 next_owe: 밀린 것 → 남은 때가 짧은 것)와 그 앱으로 가는 단추
    function nextOwe(cur) {
      const N = !out && J && J.next_owe;
      if (!N || cur < 5) return '';
      return `<section class="panel ot-next rise" style="animation-delay:.08s" aria-label="${esc(tr('다음 갚을 차례'))}">`
        + `<div class="ot-next-h"><span class="label">${tr('다음 갚을 차례')}</span>${N.due_at ? `<span class="ot-next-d">${dueBit(N)}</span>` : ''}</div>`
        + `<div class="ot-next-r"><span class="tile" aria-hidden="true" translate="no">${tileOf(N.app, N.icon_path)}</span>`
        + `<div class="grow"><b translate="no">${esc(N.app)}</b><span>${tr('{owner}님 앱', { owner: own(N.owner) })}</span></div>`
        + `<a href="${swapHref(N.request_id, N.joined ? 'install' : 'owe')}" class="btn sm">${tr(N.joined ? '설치하러 가기' : '갚으러 가기')}<span aria-hidden="true">→</span></a></div></section>`;
    }
    function drawFlow(cur) {
      const M = J && J.mine;
      const free = cur === 6 && freeNow() && !selfKeep();
      const owe = !M && !out && J && J.owe;
      $('#ot-kick').textContent = tr(M ? '지금 할 일' : owe ? '갚을 차례' : '참여 순서');
      // 다음 갚을 차례가 있으면(설치 뒤) 기한이 걸린 그 일을 제목으로(2026-12-16 웹 전체 점검 B4: 이 앱은 두기만 하면 되는데 기한 걸린 일이 맨 아래였다)
      const N = !out && J && J.next_owe && cur >= 5 ? J.next_owe : null;
      $('#ot-title').textContent = N ? tr('다음: {app} 갚기', { app: N.app }) + (N.due_at ? ` · ${dueBit(N).replace(/<[^>]+>/g, '')}` : '')
        : tr(cur >= 5 && selfApp() ? '출시 뒤에도 그대로 쓰면 돼요' : free ? '이제 지워도 돼요' : cur === 1 && owe ? '갚으러 참여해요' : STEP_DO[cur]);
      $('#ot-no').textContent = cur;
      $('#ot-prog').setAttribute('aria-label', `${tr(stepName(cur))} ${cur}/6`);
      $('#ot-route').innerHTML = Array.from({ length: 6 }, (_, i) => {
        const n = i + 1;
        const d = n < cur || (n === 2 && cur < 2 && groupOk()) || (n === cur && free);
        return `<div class="${d ? 'd' : n === cur ? 'cur' : ''}"><i class="${d ? 'on' : n === cur ? 'half' : ''}" style="--i:${i}"></i><span>${d ? '✓ ' : ''}${trc(stepName(n, true), 'bar')}</span></div>`;
      }).join('');
      // 끝난 단계 줄 오른쪽: 참여한 뒤엔 테스트 페이지 · 플레이 스토어 링크를 늘 단다(2026-12-04 '적어도 설치 앱 링크는 있어야')
      const pkg = (J && J.package_name) || '';
      const sum = (n, done) => {
        // 링크는 끝난 단계에만(2026-12-16 웹 전체 점검 B12: 그룹 가입 전에 테스트 페이지를 열면 'App not available')
        if (M && pkg && done && n === 3) return extA(playTest(pkg), '테스트 페이지', 'tlink');
        if (M && pkg && done && n === 4) return extA(playStore(pkg), '플레이 스토어', 'tlink');
        if (done) return n === 5 ? tr('심사 통과까지') : tr(['', '참여함', '가입함'][n] || '');
        if (n === 2 && groupOk()) return tr('가입함');
        return tr(whereOf(n));
      };
      const grp = (from, to, ahead) => {
        const rows = [];
        for (let n = from; n <= to; n += 1) {
          rows.push(`<div class="rg-row">${stepMk(ahead ? 'ahead' : 'done')}`
            + `<b class="rg-t">${tr(stepName(n))}</b><span class="rg-sum">${sum(n, !ahead)}</span></div>`);
        }
        return rows.length ? `<section class="panel rg-step ${ahead ? 'ahead ' : ''}as-grp rise">${rows.join('')}</section>` : '';
      };
      const [body0, nowSum0] = stepBody(cur);
      // 갚을 시계(2026-12-10): 이 앱 주인이 내 앱을 설치해서 내가 갚을 차례면, 설치하기 전까지 남은 때를 보인다
      const due = !out && J && J.due_at && cur <= 4 ? { due_at: J.due_at, late: J.due_late } : null;
      const body = body0 + (due ? dueHint(due, false, A.owner) + (cur < 4 ? phoneLine() : '') : ''); // 04 설치 단계는 설치 확인 칸이 같은 말을 한다
      const nowSum = due && cur === 1 ? `${tr('갚을 차례')} · ${dueBit(due)}` : nowSum0;
      // 지금 단계를 맨 위에, 남은 단계 다음, 끝난 단계는 맨 아래로(위에 쌓이면 지금 할 일이 아래로 밀렸다, 2026-12-09)
      $('#ot-rail').innerHTML = nextOwe(cur)
        + `<section class="panel rg-step now rise" style="animation-delay:.05s" aria-label="${esc(tr(stepName(cur)))}">`
        + `<div class="rg-row">${stepMk('now')}<b class="rg-t">${tr(stepName(cur))}</b><span class="rg-sum">${nowSum}</span></div>`
        + `<div class="rg-body">${body}</div></section>`
        + grp(cur + 1, 6, true) + grp(1, cur - 1, false);
      $('#ot-pic').innerHTML = picHtml(cur);
      $('#ot-pic').classList.toggle('short', cur >= 5); // 05 · 06은 14일 칸과 한 줄뿐이라 판을 늘이지 않는다(B5)
      // 한 번 짚기(2026-12-12): 지금 단계의 첫 단추(참여하기 · 그룹 페이지 · 테스트 페이지 · 플레이 스토어)를 단계마다 한 번
      const nowBody = $('#ot-rail .rg-step.now .rg-body');
      if (nowBody && A) pointAt(nowBody.querySelector('.rg-next, a.btn'), `ot:${A.request_id}:${cur}`);
    }
    const browseBtn = '<a href="browse" class="btn2">모집 중인 앱 보기<span aria-hidden="true">→</span></a>';
    // 참여 흐름이 아닐 때 모집 현황 옆 판: [html, 할 차례인지]
    const askLabel = '<div class="label">참여</div>';
    function sideHtml() {
      if (A.mine) {
        const qa = encodeURIComponent(A.app_id || '');
        return [`<div class="label">${trc('내 앱', 'one')}</div>`
          + `<a href="progress?app=${qa}" class="btn">출시 진행 보기<span aria-hidden="true">→</span></a>`
          + `<a href="recruit?app=${qa}" class="btn2" style="margin-top:10px">모집 인원 · 할 말 고치기</a>`
          // 모집 중일 때만 주소를 보내라고 한다(2026-12-07 전수 점검: 시작 전·심사 중에도 같은 글이었다)
          + `<p class="hint">${tr(A.open && !A.closed ? '내 앱이에요 · 이 주소를 보내 테스터를 모아요' : '내 앱이에요 · 지금은 모집 중이 아니에요')}</p>`, false];
      }
      const M = J && J.mine;
      // 설치가 안 돼 취소한 앱: 이유와 다시 참여(앱 주인이 고쳤으면, 서버가 옛 줄을 지우고 새로 넣는다)
      if (M && M.state === 'quit' && M.cant) {
        const again = A.open && ((J.owe && A.hold !== 'cant') || (!A.paused && !A.closed && A.testers < A.seats));
        return [`<div class="label">${tr('내 참여')}</div><h2 class="h3">${tr('설치가 안 돼 참여를 취소했어요')}</h2>`
          + `<p class="ptext">${tr(CANT_SHORT[M.cant] || '')} · ${tr('그만둔 걸로 세지 않아요')}</p>`
          + (again ? `<button type="button" class="btn" data-do="join">${tr('다시 참여하기')}<span aria-hidden="true">→</span></button>`
            + `<p class="hint">${tr('앱 주인이 고쳤으면 다시 참여해요')}</p>` : '')
          + browseBtn, false];
      }
      if (M && M.state === 'quit') {
        return ['<div class="label">내 참여</div><h2 class="h3">이 앱 테스트는 그만뒀어요</h2>'
          + '<p class="ptext">그만둔 앱은 다시 참여할 수 없어요. 다른 앱을 둘러봐 주세요.</p>' + browseBtn, false];
      }
      if ((out || J) && A.open && A.paused) {
        // 누가 멈췄는지(2026-12-15 A안): 규칙으로 저절로 + 까닭 한 줄
        const cantH = A.hold === 'cant';
        const why = cantH ? tr('설치가 안 된다는 보고가 {n}건 쌓였어요 · 앱 주인이 고치면 다시 열려요', { n: A.reports || 3 })
          : A.hold === 'late' ? tr('앱 주인이 갚기를 2일 넘겼어요 · 갚으면 다시 열려요')
          : A.hold === 'cap' ? tr('앱 주인이 아직 갚지 않은 사람이 {n}명이에요 · 갚으면 다시 열려요', { n: A.unpaid || 3 }) : tr('앱 주인이 갚으면 다시 열려요');
        return [askLabel + `<p class="ptext" style="margin-top:12px">${tr('규칙에 따라 모집이 저절로 멈췄어요')}</p><p class="hint">${why}${cantH ? '' : ` · <a href="help#faq-4" class="tlink">${tr('갚기 규칙')}</a>`}</p>` + browseBtn
          + (out && !cantH ? `<p class="hint">${tr('갚을 차례면 참여할 수 있어요')} · <a href="my-apps" class="tlink" data-action="signin" data-after="app?r=${esc(A.request_id)}">${tr('로그인해서 보기')}<span aria-hidden="true"> →</span></a></p>` : ''), false];
      }
      if ((out || J) && A.open && A.closed) {
        return [askLabel + `<p class="ptext" style="margin-top:12px">${tr('앱 주인이 모집을 닫았어요')}</p>` + browseBtn
          + (out ? `<p class="hint">${tr('갚을 차례면 참여할 수 있어요')} · <a href="my-apps" class="tlink" data-action="signin" data-after="app?r=${esc(A.request_id)}">${tr('로그인해서 보기')}<span aria-hidden="true"> →</span></a></p>` : ''), false];
      }
      if ((out || J) && A.open && A.testers >= A.seats) {
        return [askLabel + '<p class="ptext" style="margin-top:12px">자리가 다 찼어요. 누가 그만두면 자리가 다시 열려요.</p>' + browseBtn
          // 갚으러 가는 참여는 다 차도 들어가므로, 로그인 전이면 로그인해서 볼 길을 남긴다
          + (out ? `<p class="hint">${tr('갚을 차례면 다 차도 참여할 수 있어요')} · <a href="my-apps" class="tlink" data-action="signin" data-after="app?r=${esc(A.request_id)}">${tr('로그인해서 보기')}<span aria-hidden="true"> →</span></a></p>` : ''), false];
      }
      return [askLabel + `<p class="ptext" style="margin-top:12px">${tr(out ? '지금은 테스터를 모으지 않아요.' : '지금은 테스터를 모으지 않아요. 모집이 끝났거나 잠시 멈췄어요.')}</p>` + browseBtn, false];
    }
    function drawAll() {
      const d = $('#detail');
      if (!A) {
        document.title = tr('안드메이트 · 앱을 찾지 못했어요');
        $('#crumb-app').textContent = tr('찾지 못한 앱');
        $('#head').innerHTML = '<div><h1>앱을 찾지 못했어요</h1><div class="sub">모집이 끝났거나 지운 앱일 수 있어요.</div></div>';
        $('#ot-head').hidden = true;
        $('#ot-flow').hidden = true;
        $('#main').innerHTML = '';
        $('#status').hidden = true;
        if ($('#owner-rec')) $('#owner-rec').hidden = true;
        d.classList.remove('wide', 'info');
        $('#side').hidden = false;
        $('#side').classList.remove('now');
        $('#side').innerHTML = '<div class="label">모집 중인 앱</div><p class="ptext">다른 앱이 테스터를 찾고 있어요.</p>'
          + '<a href="browse" class="btn">모집 중인 앱 보기<span aria-hidden="true">→</span></a>';
        return;
      }
      // 공개 쪽은 머리에 적은 제목(검색에 나오는 것)을 그대로 둔다. 영어 화면만 바꾼다
      if (!document.body.dataset.r || window.AM_LANG === 'en') document.title = `${tr('안드메이트')} · ${A.app}`;
      $('#crumb-app').innerHTML = own(A.app);
      // 멈췄으면 까닭을 바로(2026-12-16 웹 전체 점검 B12: '· 규칙'만으로는 무슨 규칙인지 안 보였다)
      const chip = A.open && A.closed ? '모집 닫음 · 주인이 닫음' : !A.open ? (A.started_at ? '모집 끝' : '시작 전') : A.paused ? (holdWhy(A) ? tr('모집 멈춤 · {why}', { why: holdWhy(A) }) : '모집 멈춤 · 규칙') : A.testers >= A.seats ? '다 찼어요' : '모집 중';
      $('#head').innerHTML = `<span class="tile" aria-hidden="true">${tileOf(A.app, A.icon_path)}</span>`
        + `<div style="min-width:0"><h1 translate="no">${esc(A.app)}</h1><div class="sub">${A.started_at
          ? tr('{owner}님 앱 · {d}부터 모집', { owner: A.mine ? ownMe() : own(A.owner), d: md(new Date(A.started_at)) })
          : tr('{owner}님 앱', { owner: A.mine ? ownMe() : own(A.owner) })}${A.regions ? ` · ${tr(A.regions === 'kr' ? '한국에서만 받을 수 있어요' : '전 세계에서 받을 수 있어요')}` : ''}</div>${flowAt() ? headIntro() : ''}</div>`
        + `<span class="chip">${tr(chip)}</span>`;
      $('#main').innerHTML = '<section class="panel rise" aria-label="앱 소개" style="padding:26px 30px 28px">'
        + `<div class="intro-top"><div class="label">앱 소개</div>${introTr()}</div>`
        + (A.intro ? `<p class="intro" translate="no">${esc(A.intro)}</p>` : '<p class="intro empty">아직 앱 소개가 없어요.</p>')
        + (A.note ? `<div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--line-soft)"><div class="label">테스터에게 할 말</div><p class="say" translate="no">“${esc(A.note)}”</p></div>` : '')
        // 이 앱 신고(2026-12-11, 폰 참여 화면 맨 아래와 같이): 로그인했고 남의 앱일 때만
        + ((live ? user : true) && !A.mine ? `<div class="rep-row"><button type="button" class="tlink" data-do="report" id="rep-open">${tr('이 앱 신고')}</button></div>` : '')
        + '</section>';
      $('#status').innerHTML = statusHtml();
      $('#status').hidden = false;
      // 참여 흐름이면 위에 내 차례, 아래는 앱 소개 · 모집 현황 둘. 아니면 소개를 위 한 줄 전체로, 아래 모집 현황과 옆 판
      const cur = flowAt();
      // 참여 흐름일 때는 약속 기록을 모집 현황에서 꺼내 아래 한 줄 전체 판으로(2026-12-12 점검 12, 옆 앱 소개 판 아래가 비지 않게)
      // 참여 전(1)에는 참여하기 판 안에 있어서 여기서는 뺀다(2026-12-16 웹 전체 점검 B3)
      const orec = $('#owner-rec'), rec = $('#status .ost-rec');
      if (cur === 1 && rec) rec.remove();
      if (orec) { orec.innerHTML = ''; orec.hidden = !(cur > 1 && rec); if (cur > 1 && rec) orec.appendChild(rec); }
      $('#ot-head').hidden = !cur;
      $('#ot-flow').hidden = !cur;
      $('#side').hidden = !!cur;
      d.classList.toggle('info', !!cur);
      d.classList.toggle('wide', !cur);
      if (cur) { drawFlow(cur); return; }
      const [html, now] = sideHtml();
      $('#side').classList.toggle('now', now);
      $('#side').innerHTML = html;
    }
    // 앱 이름 아래 소개 첫 줄(2026-12-04 점검 8번: 무슨 앱인지 모른 채 참여 단계부터 봤다). 전체 소개는 아래 판 그대로.
    // 참여 흐름이 아닐 때(내 앱 · 다 참 · 모집 끝 · 그만둠)는 앱 소개 판이 바로 아래라 겹쳐서 뺀다(2026-12-05 실제 계정 점검)
    function headIntro() {
      const lines = (A.intro || '').split('\n').map((l) => l.trim()).filter(Boolean);
      // 한 문단이면 바로 아래 소개 판과 똑같은 글이라 뺀다(2026-12-16 웹 전체 점검 B12)
      return lines.length > 1 ? `<p class="head-intro" translate="no">${esc(lines[0])}</p>` : '';
    }
    // 영어 화면에서 사람이 쓴 소개·할 말이 한국어면 구글 번역으로 여는 링크(2026-12-04 점검 20번). 글은 그대로 두고 번역은 하지 않는다
    function introTr() {
      const text = [A.intro, A.note].filter(Boolean).join('\n\n');
      if (window.AM_LANG !== 'en' || !/[가-힣]/.test(text)) return '';
      const q = new URLSearchParams({ sl: 'auto', tl: 'en', text: text.slice(0, 1000), op: 'translate' });
      return `<a class="intro-tr" href="https://translate.google.com/?${q}" target="_blank" rel="noopener">${tr('번역해서 보기')}<span aria-hidden="true"> ↗</span></a>`;
    }
    async function act(kind, el) {
      // 처음 참여하는 회원은 품앗이 규칙을 한 번 보고 참여한다(2026-12-12)
      if (kind === 'join' && !rules.seen && !(await openRules({ go: tr('규칙을 확인했어요 · 참여하기') }))) return;
      // 테스터 되기는 적기 전에 화면부터 설치 단계로 넘긴다(2026-12-17 사용자 '중간에 뜨는 의미가 있어?': 적고 다시 읽는 동안 테스터 되기 단계가 남고 알림 줄이 떴다).
      // 못 적으면 되돌린다. 예시 화면도 넘어가는 모습을 볼 수 있게 같은 일을 한다(폰과 같게)
      let became = null;
      if (kind === 'became' && !busy && J && J.mine && !J.mine.became_tester_at) {
        became = J.mine;
        became.became_tester_at = new Date().toISOString();
        drawAll();
        if (!live) return;
      }
      if (!live) { toast(tr('예시 화면이에요')); if (el && el.type === 'checkbox') el.checked = false; return; }
      if (busy) return;
      busy = true;
      try {
        if (kind === 'join') {
          await api.join(A.request_id);
          toast(tr(J && J.owe ? '갚으러 참여했어요 · 아래 순서대로 하면 돼요' : '참여했어요 · 아래 순서대로 하면 돼요'));
        } else if (kind === 'group') {
          await api.groupJoined();
          groupDone = true;
          if (me) me.group_joined_at = new Date().toISOString();
          toast(tr('적었어요 · 이제 테스트 페이지에서 테스터가 돼요'));
        } else if (kind === 'became') {
          // 알림 줄은 띄우지 않는다: 화면이 이미 설치 단계로 바뀌었다(위)
          try { await api.becameTester(J.mine.participation_id); } catch (err) { if (became) became.became_tester_at = null; throw err; }
        } else if (kind === 'comment') {
          // 써 보니 어땠나요 B(2026-12-15): 답 전부를 한 번에. 고른 사진은 이때 올리고, 바꾸거나 뺀 옛 사진은 지운다
          const n = fbNow();
          const M = J.mine;
          const prob = n.issues.some((i) => i !== 'none');
          let shot = prob && !fbShotDel ? M.shot || null : null;
          if (prob && fbFile) {
            shot = `${user.id}/${M.participation_id}-${Date.now()}.${{ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[fbFile.type]}`;
            await api.fbUpload(shot, fbFile);
          }
          await api.feedback(M.participation_id, { used: n.used, issues: n.issues, what: prob ? n.what : '', text: n.text, shot });
          if (M.shot && M.shot !== shot) api.fbRemove(M.shot).catch(() => {});
          fbEdit = false;
          fbFile = null;
          fbShotDel = false;
          toast(n.used || n.issues.length || n.text ? tr('의견을 남겼어요 · {owner}님 신청서에 쓰여요', { owner: A.owner }) : tr('의견을 지웠어요'));
        }
      } catch (err) {
        if (el && el.type === 'checkbox') el.checked = false;
        toast(saveError(err, kind === 'join' ? '신청' : '저장'));
      }
      try { await load(); } catch (err) { console.warn('앱을 다시 불러오지 못했어요', err); }
      drawAll();
      busy = false;
    }
    // 누르는 곳은 내 차례(왼쪽 할 일 · 오른쪽 그림 머리 링크)와 옆 판에 있다
    $('main').addEventListener('click', (e) => {
      // 테스터 되기 단계에서 테스트 페이지를 열면 돌아왔을 때 묻는다(링크는 그대로 새 탭에서 열린다)
      if (e.target.closest('a[href^="https://play.google.com/apps/testing/"]') && flowAt() === 3) trip = 1;
      // 그룹 페이지를 열면 '그룹 가입'을 눌렀어요 체크를 푼다(링크는 그대로 새 탭에서 열린다)
      if (e.target.closest('a[data-open="group"]')) {
        sessionStorage.setItem(GROUP_OPENED, '1');
        const c = $('main input[data-do="group"]');
        if (c) { c.disabled = false; c.closest('.check').classList.remove('off'); }
        return;
      }
      const b = e.target.closest('button[data-do]');
      if (b && b.dataset.do === 'regroup') { // 테스트 페이지가 안 열림 → 그룹 가입 단계를 다시 보여 준다(이 화면에서만)
        groupDone = false;
        group = false;
        if (me) me.group_joined_at = null;
        sessionStorage.removeItem(GROUP_OPENED);
        drawAll();
        return;
      }
      if (b && b.dataset.do === 'kr-anyway') { krAnyway = true; drawAll(); return; } // 해외 안내 → 원래 참여 단추(2026-12-18)
      if (b && b.dataset.do === 'quit') { openQuit(); return; }
      if (b && b.dataset.do === 'cant') { openCant(); return; }
      if (b && b.dataset.do === 'cancel') { openCancel(); return; }
      if (b && b.dataset.do === 'report') { openReport(); return; }
      // 써 보니 어땠나요 B: 고치기 · 취소 · 고른 사진 빼기는 화면 안에서만
      if (b && b.dataset.do === 'fb-edit') { fbEdit = true; drawAll(); return; }
      if (b && b.dataset.do === 'fb-cancel') { fbEdit = false; fbFile = null; fbShotDel = false; drawAll(); return; }
      if (b && b.dataset.do === 'fb-shot-del') {
        if (fbFile) fbFile = null; else fbShotDel = true;
        const fi = $('#fb-file');
        if (fi) fi.value = '';
        fbFileLine();
        return;
      }
      if (b) act(b.dataset.do, b);
    });
    $('main').addEventListener('change', (e) => {
      const c = e.target.closest('input[type="checkbox"][data-do]');
      if (c && c.checked) act(c.dataset.do, c);
    });
    const leftPage = () => { if (trip === 1) trip = 2; };
    const backPage = () => {
      if (document.hidden || trip !== 2) return;
      trip = 0;
      if (flowAt() === 3) openBecomeAsk();
    };
    document.addEventListener('visibilitychange', () => (document.hidden ? leftPage() : backPage()));
    window.addEventListener('blur', leftPage);
    window.addEventListener('focus', backPage);
    // 써 보니 어땠나요 B: 지금 화면에 고른 답
    function fbNow() {
      const u = $('#fb-used button[aria-pressed="true"]');
      return {
        used: u ? u.dataset.used : '',
        issues: [...document.querySelectorAll('#fb-iss button[aria-pressed="true"]')].map((x) => x.dataset.iss),
        what: $('#fb-what') ? $('#fb-what').value.trim() : '',
        text: $('#cmt') ? $('#cmt').value.trim() : '',
      };
    }
    // 남기기는 고른 답 · 글 · 사진이 바뀌었을 때만 켠다
    const cmtDirty = () => {
      const M = (J && J.mine) || {};
      const n = fbNow();
      const prob = n.issues.some((i) => i !== 'none');
      return n.used !== (M.used || '') || [...n.issues].sort().join() !== [...issuesOf(M)].sort().join()
        || (prob ? n.what : '') !== (M.what || '') || n.text !== (M.comment || '') || (prob && (!!fbFile || fbShotDel));
    };
    const cmtButton = () => { const b = $('main button[data-do="comment"]'); if (b) b.disabled = !cmtDirty(); };
    // 고른 사진 줄(이름 · 빼기)
    function fbFileLine() {
      const s = $('#fb-fname');
      const M = (J && J.mine) || {};
      const name = fbFile ? esc(fbFile.name) : M.shot && !fbShotDel ? tr('붙인 사진 1장') : '';
      if (s) s.innerHTML = name ? `${name} <button type="button" class="tlink" data-do="fb-shot-del">${tr('빼기')}</button>` : '';
      cmtButton();
    }
    $('main').addEventListener('input', (e) => { if (e.target.id === 'cmt' || e.target.id === 'fb-what') cmtButton(); });
    // 얼마나 써 봤나요: 하나만, 다시 누르면 풀림. 문제가 있었나요: 여럿, '없었어요'는 혼자. 문제를 고르면 무엇을 하다가 칸이 열린다
    $('main').addEventListener('click', (e) => {
      const ub = e.target.closest('#fb-used button[data-used]');
      if (ub) {
        const on = ub.getAttribute('aria-pressed') !== 'true';
        document.querySelectorAll('#fb-used button').forEach((x) => x.setAttribute('aria-pressed', String(x === ub && on)));
        cmtButton();
        return;
      }
      const ib = e.target.closest('#fb-iss button[data-iss]');
      if (!ib) return;
      const on = ib.getAttribute('aria-pressed') !== 'true';
      const k = ib.dataset.iss;
      document.querySelectorAll('#fb-iss button').forEach((x) => {
        if (x === ib) x.setAttribute('aria-pressed', String(on));
        else if (on && (k === 'none' || x.dataset.iss === 'none')) x.setAttribute('aria-pressed', 'false');
      });
      const more = $('#fb-more');
      if (more) more.hidden = !document.querySelector('#fb-iss button[aria-pressed="true"]:not([data-iss="none"])');
      const cm = $('#cmt');
      if (cm && more) cm.placeholder = tr(cmtHint(!more.hidden));
      cmtButton();
    });
    $('main').addEventListener('change', (e) => {
      if (e.target.id !== 'fb-file') return;
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { toast(tr('PNG, JPG, WEBP 그림만 붙일 수 있어요')); e.target.value = ''; return; }
      if (f.size > 5 * 1024 * 1024) { toast(tr('5MB보다 작은 그림만 붙일 수 있어요')); e.target.value = ''; return; }
      fbFile = f;
      fbShotDel = false;
      fbFileLine();
    });
    // 읽는 동안 빈칸 대신 회색 자리(2026-12-15 사용자 '오늘·앱 상세도'): 앱 머리 · 소개 판. 다 읽으면 drawAll이 그 자리에 그린다
    if (live || q.get('demo') === 'loading') {
      $('#head').innerHTML = '<span class="tile sk-tile" aria-hidden="true"></span><div class="sk-lines" aria-hidden="true"><i></i><i class="s"></i></div>';
      $('#main').innerHTML = '<section class="panel sk-box" aria-hidden="true"><i class="s"></i><i></i><i></i><i class="s"></i></section>';
      if (q.get('demo') === 'loading') return;
    }
    try { await load(); } catch (err) { console.warn('앱을 불러오지 못했어요', err); toast(tr('앱을 불러오지 못했어요')); A = null; }
    drawAll();
    fxReveal([$('#ot-head'), $('#status')].filter((el) => el && !el.hidden)); // 처음 한 번: 내 차례 칸 · 모집 현황 막대와 숫자
    // 오늘 할 일의 '설치가 안 돼요'로 왔으면 바로 창을 연다(설치 전일 때만)
    if (q.get('cant') === '1' && J && J.mine && J.mine.state === 'todo') openCant();
    // 오늘 '이 앱은 안 할래요' → '앱에 문제가 있어요'로 왔으면 신고 창을 바로 연다(2026-12-11)
    else if (q.get('report') === '1' && A && !A.mine && $('#rep-open')) openReport();
    // 다른 앱 셋(모자란 순)
    try {
      // 내 앱 카드는 출시 진행으로 가게 내 앱 목록도 같이 읽는다(2026-12-05 실제 계정 점검: 앱 상세에서는 내 앱이 남의 앱처럼 보였다)
      const [rows] = await Promise.all([live ? api.browse() : D.browse, loadMine()]);
      const list = rows.filter((b) => !A || b.request_id !== A.request_id).slice(0, 3);
      if (list.length) {
        $('#other-cards').innerHTML = list.map((b, k) => appCard(b, k)).join('');
        $('#others').hidden = false;
        fxReveal($('#other-cards').querySelectorAll('.ac'));
      }
    } catch (err) { console.warn('다른 앱을 불러오지 못했어요', err); }
  }

  // ---------- 도움말 · 문의 ----------
  // 자주 묻는 질문은 help.html에 직접 적혀 있다(자바스크립트를 안 돌리는 검색·AI 수집기도 읽게). 여기서는 열고 닫기만 한다.
  async function initHelp() {
    $('#faq').addEventListener('click', (e) => {
      const b = e.target.closest('h3 button');
      if (!b) return;
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      b.querySelector('i').textContent = open ? '−' : '+';
      document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
    });
    const want = /^#(faq-[\w-]+)$/.exec(location.hash);
    const wantB = want && $(`#faq [aria-controls="${want[1]}"]`);
    if (wantB) {
      if (wantB.getAttribute('aria-expanded') !== 'true') wantB.click();
      wantB.scrollIntoView({ block: 'start' });
    }
    if (live && !user) { // 로그인 전: 문의는 로그인한 뒤에
      $('#ask-form').hidden = true;
      $('#ask-login').hidden = false;
      return;
    }
    // 내 문의와 답(2026-12-10): 새 답이 있으면 보는 순간 본 것으로 적는다(머리 '도움말' 숫자가 사라진다)
    const TOPIC = { idea: '기능 제안', bug: '버그', join: '참여·설치', poomasi: '품앗이 계산', apps: '내 앱·신청서', other: '그 밖에' };
    const drawMine = async () => {
      const list = live ? await api.myInquiries() : D.myInquiries;
      $('#mine').hidden = !list.length;
      if (!list.length) return;
      $('#mine-list').innerHTML = list.map((q) => {
        const st = q.answer
          ? `<span class="chip ${q.new ? 'lime' : 'dim'}">${tr(q.new ? '새 답' : '답 옴')}</span>`
          : `<span class="chip dim">${tr(q.answered_at ? '확인했어요' : '답을 기다려요')}</span>`;
        return `<div class="myq"><div class="myq-h"><span class="mono">${mdDot(new Date(q.created_at))}</span><span>${tr(TOPIC[q.topic] || '그 밖에')}</span>${st}</div>`
          + `<p class="myq-b" translate="no">${esc(q.body)}</p>`
          + (q.answer ? `<div class="myq-a"><div class="label">${tr('운영자 답')} · <span class="mono">${mdDot(new Date(q.answered_at))}</span></div><p translate="no">${esc(q.answer)}</p></div>` : '')
          + '</div>';
      }).join('');
      if (live && list.some((q) => q.new)) api.seenAnswers().catch((err) => console.warn('본 답을 적지 못했어요', err));
    };
    drawMine().then(() => {
      if (location.hash === '#mine' && !$('#mine').hidden) $('#mine').scrollIntoView({ block: 'start' });
    }).catch((err) => console.warn('내 문의를 불러오지 못했어요', err));
    // 어느 화면에서 왔는지(머리 이름 창 · 꼬리 '의견 · 문의'가 ?from=을 붙인다, 2026-12-21). 거기서 왔으면 처음 주제는 기능 제안
    const qs = new URLSearchParams(location.search);
    const from = (qs.get('from') || '').replace(/[^\w.?=&-]/g, '').slice(0, 80) || null;
    let topic = ['idea', 'bug', 'join', 'poomasi', 'apps', 'other'].includes(qs.get('topic')) ? qs.get('topic') : (from ? 'idea' : 'join');
    let shot = null;
    const PAGE_NAME = { index: '시작하기', browse: '모집 중인 앱', 'my-apps': '오늘', app: '앱 상세', progress: '출시 진행', register: '앱 등록',
      recruit: '테스터 모으기', apply: '출시 신청', guide: '출시 가이드', record: '테스트 기록', update: '업데이트 테스트', launched: '출시한 앱', ops: '운영' };
    // 웹 기기 정보(버그만): 브라우저 · 운영체제 · 화면 폭. 사람을 알아볼 것은 안 보낸다
    const webDevice = () => {
      const ua = navigator.userAgent;
      const m = /Edg\/(\d+)/.exec(ua) ? ['Edge', /Edg\/(\d+)/.exec(ua)[1]] : /SamsungBrowser\/(\d+)/.exec(ua) ? ['Samsung Internet', /SamsungBrowser\/(\d+)/.exec(ua)[1]]
        : /Firefox\/(\d+)/.exec(ua) ? ['Firefox', /Firefox\/(\d+)/.exec(ua)[1]] : /Chrome\/(\d+)/.exec(ua) ? ['Chrome', /Chrome\/(\d+)/.exec(ua)[1]]
        : /Version\/(\d+).*Safari/.exec(ua) ? ['Safari', /Version\/(\d+)/.exec(ua)[1]] : null;
      const os = /Android (\d+)/.exec(ua) ? `Android ${/Android (\d+)/.exec(ua)[1]}` : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows'
        : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : null;
      return { browser: m ? `${m[0]} ${m[1]}` : null, platform: os, w: window.innerWidth };
    };
    const extraOn = () => Date.now() >= ASK_EXTRA_START || /[?&]extra=1/.test(location.search);
    const drawCtx = () => {
      const pg = from ? tr(PAGE_NAME[from.split('?')[0]] || from) : null;
      const d = topic === 'bug' ? webDevice() : null;
      const parts = [pg, d && d.browser, d && d.platform, d && `${d.w}px`].filter(Boolean);
      const on = extraOn() && parts.length > 0;
      $('#ask-ctx').hidden = !on;
      $('#ask-ctx-soon').hidden = on || !(from || topic === 'bug') || extraOn();
      if (on) {
        $('#ask-ctx-what').textContent = tr(d ? '보낸 화면 · 기기 정보 같이 보내기' : '보낸 화면 같이 보내기');
        $('#ask-ctx-v').textContent = parts.join(' · ');
      }
      // 주제마다 글 칸 이름과 예시(기능 제안은 '무엇이 있으면', 버그는 '무엇을 하다가')
      $('#ask-body-label').textContent = tr(topic === 'idea' ? '어떤 기능이 있으면 좋을까요' : topic === 'bug' ? '무엇을 하다가 어떻게 됐나요' : '어떤 일이 있었나요');
      $('#ask-body').placeholder = tr(topic === 'idea' ? '예: 모집 중인 앱을 최근 접속 순으로도 보고 싶어요'
        : topic === 'bug' ? "예: 출시 진행에서 '새 버전 알리기'를 눌렀는데 아무 일도 없어요"
          : "예: 테스터 되기를 눌렀는데 '앱을 찾을 수 없음'이 떠요");
    };
    const pickTopic = (t) => {
      topic = t;
      document.querySelectorAll('#topic button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.topic === t)));
      drawCtx();
    };
    pickTopic(topic);
    $('#topic').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-topic]');
      if (b) pickTopic(b.dataset.topic);
    });
    const showShot = () => {
      $('#shot-name').innerHTML = shot ? `<span style="color:var(--text)" translate="no">${esc(shot.name)}</span>` : `${tr('화면 사진 붙이기')} <span style="color:var(--faint)">${tr('(선택)')}</span>`;
      $('#shot-del').hidden = !shot;
    };
    $('#shot-add').addEventListener('click', () => $('#shot').click());
    $('#shot').addEventListener('change', () => {
      const f = $('#shot').files[0];
      $('#shot').value = '';
      if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { toast(tr('PNG, JPG, WEBP 그림만 붙일 수 있어요')); return; }
      if (f.size > 5 * 1024 * 1024) { toast(tr('5MB보다 작은 그림만 붙일 수 있어요')); return; }
      shot = f;
      showShot();
    });
    $('#shot-del').addEventListener('click', () => { shot = null; showShot(); });
    let busy = false;
    $('#ask-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = $('#ask-body').value.trim();
      if (!body) { toast(tr('어떤 일이 있었는지 적어 주세요')); $('#ask-body').focus(); return; }
      if (!live) { toast(tr('예시 화면이라 보내지 않아요')); return; }
      if (busy) return;
      busy = true;
      try {
        let path = null;
        if (shot) {
          path = `${user.id}/${Date.now()}.${{ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[shot.type]}`;
          await api.uploadShot(path, shot);
        }
        const ctx = extraOn() && $('#ask-ctx-on').checked;
        await api.sendInquiry(topic, body, path, ctx ? from : null, ctx && topic === 'bug' ? webDevice() : null);
        $('#ask-body').value = '';
        shot = null;
        showShot();
        toast(tr(topic === 'idea' ? '제안을 보냈어요 · 고마워요 · 답은 폰 앱 알림과 아래 내 문의로 와요' : '보냈어요 · 답은 폰 앱 알림과 아래 내 문의로 와요'));
        drawMine().catch(() => {});
      } catch (err) {
        console.warn('문의를 보내지 못했어요', err);
        toast(err && err.code === 'P0001' && err.message ? err.message : tr('문의를 보내지 못했어요 · 잠시 뒤 다시 해 주세요'));
      }
      busy = false;
    });
    if (location.hash === '#ask') { $('#ask').scrollIntoView({ block: 'start' }); $('#ask-body').focus({ preventScroll: true }); }
  }

  // ---------- 출시 가이드 ----------
  // 열 정거장 글은 guide.html에 직접 적혀 있다(검색·AI용). 여기서는 로그인했으면 내 앱이 지금 어느 정거장인지만 표시한다.
  // 앱이 여럿이면 아직 끝나지 않은 가장 최근 앱을 본다.
  // 07은 '14일'만 쓰면 무엇의 14일인지 몰라 '14일 테스트'로(2026-12-04 '누구나 처음 와도 바로 이해')
  const STOP_SHORT = ['', '개발자 계정', '앱 만들기', '비공개 트랙', '첫 검토', '안드메이트 등록', '테스터 12명', '14일 테스트', '출시 신청', '심사 결과', '정식 출시'];
  function stopOf(a) {
    if (a.status === 'done' && a.launched_at) return 11; // 정식 출시까지 다 끝남
    if (a.status === 'registered' || (a.status === 'recruiting' && !a.started_at)) return 5;
    if (a.status === 'recruiting') return a.ready_on ? 7 : 6; // 07은 설치 12명부터(2026-12-14, rowStop과 같음)
    return { retest: 7, ready: 8, review: 9, done: 10 }[a.status] || 6;
  }
  async function initGuide() {
    // 정거장은 접어 두고 하나만 펼친다: 주소의 #s05 같은 정거장, 아니면 내 앱의 지금 정거장, 로그인 전에는 01(2026-12-02 글 줄이기)
    const stops = [...document.querySelectorAll('details.g-st')];
    const openOnly = (n) => stops.forEach((el, i) => { el.open = i + 1 === n; });
    const fromHash = () => { const m = /^#s(\d\d)$/.exec(location.hash); return m ? Number(m[1]) : 0; };
    openOnly(fromHash() || 1);
    // 앱 등록처럼 한 번에 한 정거장만 펼친다(2026-12-04 '출시 가이드도 바꿔'). details name이 없는 브라우저도 같게
    stops.forEach((el) => el.addEventListener('toggle', () => {
      if (el.open) stops.forEach((o) => { if (o !== el) o.open = false; });
    }));
    document.querySelectorAll('.g-stop a[href^="#s"]').forEach((a) => a.addEventListener('click', () => {
      const el = stops[Number(a.getAttribute('href').slice(2)) - 1];
      if (el) el.open = true;
    }));
    // 같은 쪽에서 주소의 #s05만 바뀌어도 그 정거장을 펼친다
    window.addEventListener('hashchange', () => { const n = fromHash(); if (n) openOnly(n); });
    // 다음 정거장: 지금 것을 접고 다음 것을 펼쳐 그 머리로
    document.querySelectorAll('.g-next').forEach((a) => a.addEventListener('click', (e) => {
      const el = stops[Number(a.dataset.next) - 1];
      if (!el) return;
      e.preventDefault();
      openOnly(Number(a.dataset.next));
      history.replaceState(null, '', `#${el.id}`);
      el.scrollIntoView({ block: 'start' });
    }));
    if (!signedIn()) return; // 로그인 전: HTML에 적힌 안내 그대로
    let app = null;
    if (live) {
      try {
        const apps = await api.myApps();
        app = apps.find((a) => a.status !== 'done') || apps[0] || null;
      } catch (err) {
        console.warn('내 앱을 불러오지 못했어요', err);
        // 로그인했는데 '로그인하면 …' 글이 남지 않게(2026-12-07 전수 점검)
        $('#g-me').innerHTML = `<span>${tr('내 앱을 불러오지 못했어요')}</span><a href="my-apps">${tr('오늘 보기 →')}</a>`;
        return;
      }
    } else {
      app = { id: null, name: '버스 언제 와', status: 'ready', started_at: '2026-11-04', testers: 13, done: 13 };
    }
    const line = $('#g-me');
    if (!app) {
      line.innerHTML = `<span>${tr('앱을 등록하면 내 앱이 지금 어느 단계인지 여기에 보여요')}</span><a href="register">${tr('앱 등록 →')}</a>`;
      return;
    }
    const k = stopOf(app);
    document.querySelectorAll('.g-stop').forEach((li, i) => {
      li.classList.toggle('done', i + 1 < k);
      li.classList.toggle('cur', i + 1 === k);
      const node = li.querySelector('.g-node');
      if (node) { node.dataset.n = node.dataset.n || node.textContent; node.textContent = i + 1 < k ? '✓' : node.dataset.n; }
    });
    // 폰 폭에서 옆으로 넘기는 막대의 지금 단계가 화면 밖이었다(2026-12-16 웹 전체 점검 A6): 지금 칸이 가운데 오게
    const sc = document.querySelector('.g-scroll');
    const cur = document.querySelector('.g-stop.cur');
    if (sc && cur && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = Math.max(0, cur.getBoundingClientRect().left - sc.getBoundingClientRect().left + sc.scrollLeft + cur.offsetWidth / 2 - sc.clientWidth / 2);
    document.querySelectorAll('.g-st').forEach((el, i) => { el.classList.toggle('now', i + 1 === k); el.classList.toggle('done', i + 1 < k); });
    if (!fromHash()) openOnly(Math.min(k, 10)); // 출시까지 끝났으면 마지막 단계를 펼쳐 둔다
    const q = app.id ? `?app=${encodeURIComponent(app.id)}` : '';
    // 요청은 올렸는데 아직 시작 전(테스트 페이지 확인·갚을 품앗이를 기다림)이면 '모집을 올리라'고 하지 않는다(2026-12-07 전수 점검)
    const held = app.status === 'recruiting' && !app.started_at;
    const detail = {
      5: tr(held ? '요청을 올렸어요 · 확인하고 갚으면 시작돼요' : '모집을 올리면 시작돼요'),
      6: tr('테스터 {n}/12', { n: app.testers }),
      7: app.status === 'retest' ? tr('추가 14일 · 채운 사람 {n}/12', { n: app.done }) : tr('14일 채운 사람 {n}/12', { n: app.done }),
      8: tr('신청할 수 있어요'), // 앞에 '지금 08 출시 신청'이 있어 '지금'이 두 번이었다(2026-12-16 점검)
      9: tr('심사 결과를 기다리는 중'),
      10: tr('심사 통과 · 프로덕션 버전을 올릴 차례'),
      11: app.launched_at ? tr('{d} 스토어에 나왔어요', { d: mdDot(new Date(app.launched_at)) }) : tr('스토어에 나왔어요'),
    }[k];
    const go = { 5: held ? ['출시 진행 보기 →', `progress${q}`] : ['테스터 모으기 →', `recruit${q}`], 8: ['출시 신청 →', `apply${q}`], 10: ['출시 진행 →', `progress${q}`], 11: ['스토어에서 보기 ↗', `https://play.google.com/store/apps/details?id=${encodeURIComponent(app.package_name || '')}`] }[k] || ['출시 진행 보기 →', `progress${q}`];
    const where = k > 10 ? `<b class="lime">${tr('10 정식 출시 ✓')}</b>` : tr('지금 <b class="lime">{k} {stop}</b>', { k: two(k), stop: tr(STOP_SHORT[k]) });
    line.innerHTML = `<span>${tr('내 앱 <b>{app}</b> · {where} · {detail}', { app: own(app.name), where, detail: esc(detail) })}</span>`
      + `<a href="${go[1]}"${k > 10 ? ' target="_blank" rel="noopener"' : ''}>${tr(go[0])}</a>`;
  }

  // ---------- 운영 현황 (운영자만, ops.html) ----------
  // 서버 ops_overview()가 센 숫자를 그린다(날은 한국 시간으로 끊는다). 운영자가 아니면(42501) 내 앱으로 돌려보낸다.
  // 열어 둔 동안 1분마다 다시 읽는다. 예시 모드는 data.js의 ops를 쓴다.
  // 출시까지 흐름 일곱 칸(dash.funnel과 같은 순서)
  const OD_FUN = ['앱 등록', '모집 시작', '12명 채움', '14일 끝', '출시 신청', '심사 통과', '정식 출시'];
  const OPS_TOPIC = { idea: '기능 제안', bug: '버그', join: '참여·설치', poomasi: '품앗이 계산', apps: '내 앱·신청서', other: '그 밖에', report: '앱 신고' }; // help.html 문의 주제와 같은 이름
  // 최근 활동(2026-12-11 사용자 '최근활동을 더 자세하게 · 더 많이 · ○○ → A 테스터 이런 식의 약간의 시각화'): 서버 ops_activity()로 100개씩 읽는다(바쁜 날은 다섯 시간에 200개쯤).
  // 줄마다 누가 ─한 일→ 무엇에(앱은 아이콘과 이름, 누르면 그 앱 쪽) · 오른쪽에 자세히(앱 주인 · 방법 · 글). 날마다 묶고,
  // 위에서 묶음을 고르고, 아래 '더 보기'로 이어 본다. 1분마다 맨 앞 쪽만 다시 읽는다(더 본 뒤쪽은 그대로 둔다). 문제(그만둠 · 설치 안 됨 · 안 보임 · 신고)만 주황.
  const OA_KIND = {
    signup: '가입', group: '그룹 가입', app: '앱 등록', page_ok: '페이지 확인', deleted: '앱 지움',
    recruit: '모집 시작', applied: '출시 신청', passed: '심사 통과', retest: '추가 테스트', launched: '정식 출시', version: '새 버전 알림',
    join: '참여', cancel: '참여 취소', became: '테스터 되기', installed: '설치 확인', done: '14일 채움', quit: '그만둠', cant: '설치 안 됨',
    missing: '폰에서 안 보임', blocked: '스토어에서 안 보임', nudge: '설치 알려 주기',
    comment: '한 줄 의견', reply: '의견 답장', inquiry: '문의', report: '앱 신고', answer: '문의 답', takedown: '모집 내림',
    ut_open: '업데이트 테스트', ut_join: '업데이트 참여', ut_got: '새 버전 받음', ut_comment: '업데이트 의견',
  };
  // 서버와 같은 묶음(예시 모드에서만 쓴다)
  const OA_GROUP = {
    join: ['join', 'cancel', 'became', 'installed', 'done', 'quit', 'cant', 'missing', 'blocked', 'nudge', 'ut_join', 'ut_got'],
    app: ['app', 'page_ok', 'recruit', 'applied', 'passed', 'retest', 'launched', 'version', 'deleted', 'takedown', 'ut_open'],
    signup: ['signup', 'group'],
    talk: ['comment', 'reply', 'ut_comment', 'inquiry', 'report', 'answer'],
    problem: ['quit', 'cant', 'missing', 'blocked', 'report', 'takedown'],
  };
  const OA_WARN = new Set(OA_GROUP.problem);
  // 한 일마다 16px 선 그림(운영 현황 A, 2026-12-11). 색은 글자색을 따른다(문제만 주황)
  const OA_ICON = (() => {
    const plus = '<path d="M8 3v10M3 8h10"/>';
    const check = '<path d="M3 8.5l3 3 7-7"/>';
    const down = '<path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M3 13.5h10"/>';
    const bubble = '<path d="M2.5 3h11v7.5H7.5L4.5 13v-2.5h-2z"/>';
    const back = '<path d="M6 4L2.5 7.5 6 11M2.5 7.5H10c2 0 3.5 1.5 3.5 3.5v1.5"/>';
    const cycle = '<path d="M2.5 8a5.5 5.5 0 0 1 9.5-3.8M13.5 8a5.5 5.5 0 0 1-9.5 3.8M12 1.5v2.7H9.3M4 14.5v-2.7h2.7"/>';
    return {
      signup: '<circle cx="8" cy="5.5" r="2.5"/><path d="M3 14c0-3 2.2-4.5 5-4.5s5 1.5 5 4.5"/>',
      group: '<circle cx="6" cy="6" r="2.1"/><circle cx="11.2" cy="6.6" r="1.6"/><path d="M1.8 13.5c0-2.5 1.8-3.8 4.2-3.8s4.2 1.3 4.2 3.8M11 9.8c1.9 0 3.3 1.2 3.3 3.7"/>',
      app: '<rect x="4.5" y="1.5" width="7" height="13"/><path d="M7 12h2"/>',
      page_ok: '<path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
      deleted: '<path d="M2.5 4.5h11M6 4.5V2.5h4v2M4 4.5l.8 9h6.4l.8-9"/>',
      recruit: '<path d="M2.5 6.2v3.6H5l5.5 3.2V3L5 6.2zM13 6v4"/>',
      applied: '<path d="M2.5 13.5h11M8 11V2.5M4.5 6L8 2.5 11.5 6"/>',
      passed: '<circle cx="8" cy="8" r="6"/><path d="M5.2 8.2l2 2 3.8-4"/>',
      retest: cycle,
      launched: '<path d="M8 1.8l1.8 3.9 4.2.5-3.1 2.9.8 4.2L8 11.2l-3.7 2.1.8-4.2L2 6.2l4.2-.5z"/>',
      version: '<rect x="2.5" y="2.5" width="11" height="11"/><path d="M8 11V5.5M5.5 8L8 5.5 10.5 8"/>',
      join: plus,
      cancel: '<path d="M3.5 8h9"/>',
      became: check,
      installed: down,
      done: '<rect x="2.5" y="3" width="11" height="10.5"/><path d="M2.5 6h11M5.5 9.6l1.8 1.8 3.4-3.4"/>',
      quit: '<path d="M4 4l8 8M12 4l-8 8"/>',
      cant: '<path d="M8 2.5v7.5M8 12.6v1"/>',
      missing: '<path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8zM2.5 13.5l11-11"/>',
      blocked: '<circle cx="8" cy="8" r="5.5"/><path d="M4.1 11.9l7.8-7.8"/>',
      nudge: '<path d="M4 11.5V7a4 4 0 0 1 8 0v4.5zM2.5 11.5h11M6.5 13.5h3"/>',
      comment: bubble,
      reply: back,
      inquiry: '<path d="M5.8 6a2.2 2.2 0 1 1 3.2 2c-.7.4-1 .9-1 1.6v.6M8 12.6v.8"/>',
      report: '<path d="M3.5 14.5V2.5M3.5 3h8.5l-2 3 2 3H3.5"/>',
      answer: back,
      takedown: '<rect x="2.5" y="2.5" width="11" height="11"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5"/>',
      ut_open: cycle,
      ut_join: plus,
      ut_got: down,
      ut_comment: bubble,
    };
  })();
  const oaIcon = (k) => `<svg class="oa-ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true">${OA_ICON[k] || ''}</svg>`;
  async function initOps() {
    const topic = (t) => OPS_TOPIC[t] || esc(t || '');
    const hm = (d) => `${two(d.getHours())}:${two(d.getMinutes())}`;
    // ---- 지금 챙길 것 · 출시까지 흐름 · 이번 주 (운영 현황 A, 서버 ops_overview()의 dash) ----
    let pick = ''; // 펼친 목록: '' · waiting(시작 전 앱) · paused(모집 멈춤)
    let dash = null;
    const ago = (s, now) => { const d = Math.floor((now - new Date(s)) / 86400000); return d < 1 ? '오늘' : `${d}일째`; };
    const drawPick = () => {
      const box = $('#ops-pick');
      const list = dash && pick ? (pick === 'waiting' ? dash.todo.waiting_list : dash.todo.paused_list) || [] : [];
      box.hidden = !list.length;
      $('#ops-todo').querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.pick === pick && !box.hidden)));
      if (box.hidden) { box.innerHTML = ''; return; }
      const now = new Date();
      box.innerHTML = list.map((w) => {
        const href = pick === 'paused' && w.request_id ? appLink(w.request_id) : '';
        const nm = href ? `<a class="oa-n" href="${href}" translate="no">${esc(w.name)}</a>` : `<b class="oa-n" translate="no">${esc(w.name)}</b>`;
        // 모집 멈춤 까닭(2026-12-12 '셋 다 고쳐'): late 2일 넘김 · cap 안 갚은 사람 n명(옛 서버는 why 없음 = 2일 넘김)
        const why = pick === 'paused' ? (w.why === 'cant' ? `설치 안 됨 보고 ${w.reports || 3}건` : w.why === 'cap' ? `안 갚은 사람 ${w.unpaid || 3}명` : '갚기 2일 넘김') : w.page ? '테스트 페이지 확인 전' : w.phone ? '폰 앱 로그인 전' : '갚은 뒤 시작';
        return `<div class="od-pr"><span class="oa-to"><span class="oa-tile" aria-hidden="true">${tileOf(w.name, w.icon)}</span>${nm}</span>`
          + `<span class="od-pw" translate="no">${esc(w.owner)}</span><span class="${pick === 'paused' ? 'amber' : 'muted'}">${why}</span>`
          + `<span class="dim">${w.since ? ago(w.since, now) : ''}</span></div>`;
      }).join('') + (list.length < (pick === 'waiting' ? dash.todo.waiting : dash.todo.paused) ? '<p class="dim od-pm">오래된 것부터 8개만 보여요</p>' : '');
    };
    const drawDash = (d, T, now) => {
      dash = d;
      const t = d.todo;
      const num = (n, unit, cls) => `<div class="od-n mono${n > 0 ? cls : ' zero'}"><b class="cnt" data-n="${n}">${n}</b><small>${unit}</small></div>`;
      const go = (attr, label = '보기') => `<button type="button" class="od-go" ${attr}>${label}<span aria-hidden="true"> →</span></button>`;
      const probs = [['설치 안 됨', t.cant], ['그만둠', t.quit], ['폰에서 안 보임', t.missing]].filter((x) => x[1] > 0);
      $('#ops-todo').innerHTML = `<div class="od-c${t.asks > 0 ? ' hot' : ''}"><div class="od-l">${t.asks > 0 ? '<span class="sq" aria-hidden="true"></span>' : ''}답할 문의</div>${num(t.asks, '개', ' lime')}`
        + `<div class="od-s">${t.reports ? `앱 신고 ${t.reports}` : '앱 신고 없음'}${t.asks > 0 ? go('data-tab="ask"') : ''}</div></div>`
        + `<div class="od-c"><div class="od-l">시작 전 앱</div>${num(t.waiting, '개', '')}<div class="od-s">하루 넘게 모집 시작 전${t.waiting > 0 ? go('data-pick="waiting" aria-controls="ops-pick"') : ''}</div></div>`
        + `<div class="od-c"><div class="od-l">모집 멈춤</div>${num(t.paused, '개', ' amber')}<div class="od-s">2일 넘김 · 안 갚은 사람 3명 · 설치 안 됨 3건${t.paused > 0 ? go('data-pick="paused" aria-controls="ops-pick"') : ''}</div></div>`
        + `<div class="od-c"><div class="od-l">오늘 문제</div>${num(t.cant + t.quit + t.missing, '건', ' amber')}<div class="od-s">${probs.length ? probs.map((x) => `${x[0]} ${x[1]}`).join(' · ') : '없음'}${probs.length ? go('data-feed="problem"', '활동 보기') : ''}</div></div>`;
      drawPick();
      // 출시까지 흐름: 막대 길이는 앱 등록 수에 맞추고, 오른쪽 끝은 앞 단계에서 넘어온 비율
      const f = d.funnel;
      const top = Math.max(1, f[0]);
      $('#ops-fun').innerHTML = f.map((n, i) => {
        const pct = i && f[i - 1] ? `${Math.round((n / f[i - 1]) * 100)}%` : '';
        return `<div class="od-fr${i === f.length - 1 ? ' last' : ''}" title="${OD_FUN[i]} ${n}${pct ? ` · ${OD_FUN[i - 1]}의 ${pct}` : ''}"><span>${OD_FUN[i]}</span>`
          + `<span class="od-fb" aria-hidden="true"><i style="width:${((n / top) * 100).toFixed(1)}%;--i:${i}"></i></span>${cntNum(n).replace(/^<span/, '<b').replace(/span>$/, 'b>')}<em class="mono">${pct}</em></div>`;
      }).join('')
        + `<div class="od-fn">지금 <b class="mono">${d.now.recruiting}</b> 모집 중 · <b class="mono">${d.now.counting}</b> 14일 세는 중 · <b class="mono">${d.now.ready}</b> 신청 가능 · <b class="mono">${d.now.review}</b> 심사 중</div>`
        + kept14(!live && new URLSearchParams(location.search).get('demo') === 'kept0' ? { n: 0, done: 0, quit: 0, next7: 9, next_at: new Date(now.getTime() + 27 * 3600000).toISOString() } : d.kept14);
      // 이번 주 여섯 칸: 오늘을 넣은 7일. 7일 막대는 오른쪽 끝이 오늘(라임)
      const w = d.week;
      const from = new Date(`${w.from}T00:00:00+09:00`);
      $('#ops-week-d').textContent = `${mdDot(from)} ~ ${mdDot(now)}`;
      const spark = (v) => { const m = Math.max(1, ...v); return `<span class="od-sp" aria-hidden="true">${v.map((x, k) => `<i class="${x ? (k === v.length - 1 ? 't' : 'f') : ''}" style="height:${Math.max(3, Math.round((x / m) * 24))}px;--i:${k}"></i>`).join('')}</span>`; };
      const cell = (label, n, unit, sub, v, title) => `<div class="od-wc"${title ? ` title="${title}"` : ''}><div class="od-wl">${label}</div><div class="od-wn">${cntNum(n)}<small>${unit}</small>${v ? spark(v) : ''}</div><div class="od-ws">${sub}</div></div>`;
      const fill = w.fill_days == null ? null : Number(w.fill_days);
      // 구글 플레이 검토 계정(폰 앱 검토 때마다 가입하는 기기)은 서버가 모든 숫자에서 빼고, 뺀 수만 준다
      const bots = w.bots ? ` · 검토 계정 ${w.bots} 뺌` : '';
      const botsTip = w.bots ? ` · 구글 플레이 검토 계정은 빼고 셈(전체 ${w.bots}, 이번 주 ${w.bot_signups || 0})` : '';
      $('#ops-week').innerHTML = cell('가입', w.signups, '명', `전체 ${w.users}명${bots}`, w.signup_days, `6일 전부터 오늘까지 ${w.signup_days.join(' · ')}${botsTip}`)
        + cell('참여 → 설치', w.joins ? Math.round((w.joins_installed / w.joins) * 100) : '—', w.joins ? '%' : '', `참여 ${w.joins}건 중 ${w.joins_installed}건`, w.install_days, `설치 확인 6일 전부터 오늘까지 ${w.install_days.join(' · ')}`)
        + cell('12명까지', fill == null ? '—' : String(fill % 1 ? fill.toFixed(1) : fill), fill == null ? '' : '일', fill == null ? '최근 30일 12명 찬 앱 없음' : `가운데 값 · 최근 30일 앱 ${w.fill_n}개`, null, '모집 시작부터 설치 확인 12명까지')
        + cell('갚을 차례', w.owes, '건', w.owes_late ? `<span class="amber">기한 넘김 ${w.owes_late}</span>` : '기한 넘김 없음', null, '지금 갚을 차례가 있는 사람 대 사람')
        + cell('빈 자리', w.empty, '', `12명까지 ${w.to12}명 더`, null, '모집 중인 앱의 남은 자리')
        + cell('폰 앱 쓰는 사람', w.phone, '명', `가입 ${T.users}명 중`, null, '')
        + first48(w.first48);
      drawScale(d.scale);
    };
    // 테스터 14일 채움(2026-12-16 사용자 '네, 3번부터', docs/PLAN.md 성장 할 일 3): 서버 dash.kept14, 출시까지 흐름 판 맨 아래.
    // 14일이 끝나는 날(테스터 된 때 + 14일)이 최근 30일 안인 설치 가운데 채움 ÷ (채움 + 그만둠). 막대는 채움 흰색 · 그만둠 주황.
    // 아직 끝난 설치가 없으면 첫 끝나는 날. 옛 서버면 칸이 없다. 예시 ops?demo=kept0
    const kept14 = (k) => {
      if (!k) return '';
      const base = k.done + k.quit;
      const other = k.n - base;
      const next = k.next7 ? `앞으로 7일 ${k.next7}건` : '';
      const sub = base
        ? [`14일이 끝난 설치 ${base}건 중 ${k.done}건`, k.quit ? `<span class="amber">그만둠 ${k.quit}</span>` : '그만둠 없음', next]
        : ['아직 14일이 끝난 설치 없음', k.next_at ? `첫 14일 ${mdDot(new Date(k.next_at))}` : '', next];
      const w = (x) => ((x / base) * 100).toFixed(1);
      const bar = !base ? '' : `<span class="od-fb" aria-hidden="true"><i style="width:${w(k.done)}%;--i:7"></i>`
        + `${k.quit ? `<i class="q" style="left:${w(k.done)}%;width:${w(k.quit)}%;--i:8"></i>` : ''}</span>`;
      const tip = `테스터가 된 때부터 14일이 끝나는 날이 최근 30일 안인 설치 가운데 14일을 채운 비율 · 그만둠은 설치하고 14일 전에 스스로 그만둔 것(약속 기록과 같은 셈)`
        + `${other > 0 ? ` · 앱이 지워졌거나 안 갚아서 빠진 ${other}건은 뺌` : ''} · 검토 계정 · 운영자는 뺌`;
      return `<div class="od-k" title="${tip}"><div class="od-wl">테스터 14일 채움 <span class="dim">· 최근 30일</span></div>`
        + `<div class="od-kr"><div class="od-wn">${base ? `${cntNum(Math.round((k.done / base) * 100))}<small>%</small>` : '<span class="mono">—</span>'}</div>${bar}</div>`
        + `<div class="od-ws">${sub.filter(Boolean).join(' · ')}</div></div>`;
    };
    // 가입 48시간 안 첫 참여(2026-12-15 사용자 '네, 만들어', 해외 확장 점검의 '재는 법'): 이번 주 맨 아래 한 줄 전체 칸, 전체와 해외를 나란히.
    // 서버 week.first48(48시간이 다 지난 최근 7일 가입자 = 가입 2~9일 전). 옛 서버면 칸이 없다
    const first48 = (f) => {
      if (!f) return '';
      const part = (label, k, n, sub) => `<div><div class="od-wl">${label}</div><div class="od-wn"><span class="mono">${n ? Math.round((k / n) * 100) : '—'}</span><small>${n ? '%' : ''}</small></div><div class="od-ws">${sub}</div></div>`;
      // 들어온 곳별(서버 first48.by, 12월 22일 가입부터): 링크의 utm_source · ref, 없으면 들어오기 전 사이트, 둘 다 없으면 '바로'. 모름 = 폰 앱으로 먼저 가입했거나 22일 전
      const by = Array.isArray(f.by) ? f.by : null;
      const srcName = (s) => (s == null ? '모름' : s === 'direct' ? '바로(링크 없이)' : esc(s));
      const bySrc = !by ? '' : `<div><div class="od-wl">들어온 곳별 · 48시간 안 참여</div>${by.some((b) => b.src != null)
        ? `<ul class="od-src">${by.map((b) => `<li${b.src == null ? ' class="dim"' : ''}><span>${srcName(b.src)}${b.abroad_n ? ` <small>해외 ${b.abroad_n}</small>` : ''}</span><span class="mono">${b.joined}/${b.n}</span></li>`).join('')}</ul>`
        : '<div class="od-ws">12월 22일 가입부터 셈 · 홍보 링크에 ?utm_source=채널</div>'}</div>`;
      return `<div class="od-wc od-w2" title="가입하고 48시간이 다 지난 최근 7일 가입자(가입 2~9일 전) 가운데 48시간 안에 남의 앱에 참여한 사람 · 뒤에 그만뒀거나 참여 취소한 것도 셈 · 해외는 기기 시간대가 한국이 아닌 사람(시간대를 모르면 영어 화면) · 들어온 곳은 웹으로 가입할 때 링크의 utm_source · ref, 없으면 들어오기 전 사이트(12월 22일 가입부터, 모름은 폰 앱으로 먼저 가입했거나 그 전)">`
        + part('가입 48시간 안 첫 참여', f.joined, f.n, `${f.n}명 중 ${f.joined}명 · 2~9일 전 가입`)
        + part('그 가운데 해외', f.abroad_joined, f.abroad_n, `${f.abroad_n}명 중 ${f.abroad_joined}명`)
        + bySrc
        + '</div>';
    };
    // ---- 규모(2026-12-12 사용자 '회원수, 모집 중인 앱 수 등 시각화'): 서버 dash.scale, 최근 30일 날마다 그날 밤 자정 기준 수 ----
    // 칸마다 지금 수 · 7일 전보다 · 30일 선(0부터, 오늘 점은 라임). 선 위에 올리면 그날 날짜와 수
    const OD_SCALE = [
      ['users', '회원', '명', '구글 플레이 검토 계정은 빼고 셈'],
      ['apps', '등록한 앱', '개', '앱 등록 수 · 지운 앱은 뺌'],
      ['recruiting', '모집 중인 앱', '개', '모집을 시작하고 출시 신청 · 심사 결과 전'],
      ['testers', '테스트 중인 사람', '명', '설치를 확인하고 테스터가 된 지 14일 안 · 그만두기 전'],
    ];
    let scale = null;
    const scaleDay = (i) => new Date(new Date(`${scale.from}T00:00:00+09:00`).getTime() + i * 86400000);
    const scaleNote = (v, unit) => {
      const n = v[v.length - 1] - v[Math.max(0, v.length - 8)];
      return n ? `7일 전보다 <b class="mono">${n > 0 ? '+' : ''}${n}</b>${unit}` : '7일 전과 같음';
    };
    const drawScale = (sc) => {
      const box = $('#ops-scale-p');
      if (!box) return;
      box.hidden = !(sc && sc.users && sc.users.length);
      if (box.hidden) return;
      scale = sc;
      const len = sc.users.length;
      $('#ops-scale-d').textContent = `${mdDot(scaleDay(0))} ~ ${mdDot(scaleDay(len - 1))}`;
      $('#ops-scale').innerHTML = OD_SCALE.map(([k, label, unit, tip]) => {
        const v = (sc[k] || []).map(Number);
        if (!v.length) return '';
        const top = Math.max(1, ...v);
        const y = (x) => 55 - (x / top) * 50; // 높이 56 안, 바닥선 55
        const pts = v.map((x, i) => `${((i / (v.length - 1)) * 300).toFixed(1)},${y(x).toFixed(1)}`).join(' ');
        const last = v[v.length - 1];
        return `<div class="od-sc" data-k="${k}"><div class="od-wl" title="${tip}">${label}</div>`
          + `<div class="od-wn">${cntNum(last)}<small>${unit}</small></div>`
          + `<div class="od-sr">${scaleNote(v, unit)}</div>`
          + `<div class="od-ln" role="img" aria-label="${label} 최근 30일: ${v[0]}${unit}에서 ${last}${unit}">`
          + `<svg viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="55.5" x2="300" y2="55.5" class="od-l0"/><polyline points="${pts}"/></svg>`
          + `<i class="od-gd" hidden></i><i class="od-dt h" hidden></i><i class="od-dt t" style="left:100%;top:${((y(last) / 56) * 100).toFixed(1)}%"></i></div>`
          + `<div class="od-la"><span class="mono">${mdDot(scaleDay(0))}</span><span>오늘</span></div></div>`;
      }).join('');
    };
    const scaleAt = (ln, clientX) => {
      const c = ln.closest('.od-sc');
      const v = (scale[c.dataset.k] || []).map(Number);
      const unit = OD_SCALE.find((x) => x[0] === c.dataset.k)[2];
      const r = ln.getBoundingClientRect();
      const i = Math.max(0, Math.min(v.length - 1, Math.round(((clientX - r.left) / r.width) * (v.length - 1))));
      const left = `${((i / (v.length - 1)) * 100).toFixed(2)}%`;
      const top = Math.max(1, ...v);
      const gd = ln.querySelector('.od-gd');
      const dt = ln.querySelector('.od-dt.h');
      gd.hidden = false; dt.hidden = false;
      gd.style.left = left;
      dt.style.left = left;
      dt.style.top = `${(((55 - (v[i] / top) * 50) / 56) * 100).toFixed(1)}%`;
      c.querySelector('.od-sr').innerHTML = `${i === v.length - 1 ? '오늘' : `<span class="mono">${mdDot(scaleDay(i))}</span>`} · <b class="mono">${v[i]}</b>${unit}`;
    };
    const scaleOff = (ln) => {
      const c = ln.closest('.od-sc');
      ln.querySelector('.od-gd').hidden = true;
      ln.querySelector('.od-dt.h').hidden = true;
      const k = c.dataset.k;
      c.querySelector('.od-sr').innerHTML = scaleNote((scale[k] || []).map(Number), OD_SCALE.find((x) => x[0] === k)[2]);
    };
    if ($('#ops-scale')) {
      $('#ops-scale').addEventListener('pointermove', (e) => { const ln = e.target.closest('.od-ln'); if (ln && scale) scaleAt(ln, e.clientX); });
      $('#ops-scale').addEventListener('pointerout', (e) => {
        const ln = e.target.closest('.od-ln');
        if (ln && scale && !ln.contains(e.relatedTarget)) scaleOff(ln);
      });
    }
    $('#ops-todo').addEventListener('click', (e) => {
      if (e.target.closest('[data-tab="ask"]')) { setTab('ask'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const b = e.target.closest('[data-pick]');
      if (b) { pick = pick === b.dataset.pick ? '' : b.dataset.pick; drawPick(); return; }
      const f = e.target.closest('[data-feed]');
      if (f) {
        const seg = $('#ops-groups').querySelector(`button[data-g="${f.dataset.feed}"]`);
        if (seg && seg.getAttribute('aria-pressed') !== 'true') seg.click();
        $('#ops-recent-h').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    const draw = (o) => {
      const now = new Date(o.now);
      $('#ops-time').textContent = `${fmtToday(now)} · ${hm(now)}`;
      const T = o.totals;
      if (o.dash) drawDash(o.dash, T, now);
      const n = T.inquiries;
      const opNav = document.querySelector('#top .navi[href^="ops"]');
      if (opNav) { navBadge(opNav, n, '답할 문의'); opNav.setAttribute('href', n > 0 ? 'ops?tab=ask' : 'ops'); }
      $('#ops-tab-n').className = `mono${n > 0 ? ' lime' : ''}`;
      $('#ops-tab-n').textContent = n > 0 ? String(n) : '';
    };
    // ---- 문의 탭(2026-12-21 사용자 '문의를 볼 수 있는 창구가 따로 없다 · 별도 메뉴로' → '네, 따로 빼', 서버 ops_inquiries()) ----
    // 묶음 셋: 답할 문의(앱 신고 빼고) · 앱 신고 · 답한 문의(신고 포함). 주제로 거르고 30개씩 '더 보기'. 답할 것은 전처럼 답 칸과 단추,
    // 답한 것은 답 글(또는 '답 없이 닫음')과 언제 · 누가. 1분마다 운영 현황을 다시 읽을 때 문의 탭이면 맨 앞 쪽도 다시 읽는다(답 쓰는 중이면 그대로)
    let tab = new URLSearchParams(location.search).get('tab') === 'ask' ? 'ask' : '';
    let box = 'open';
    let qTopic = '';
    let asks = [];
    let askMore = false;
    const qWhen = (s2) => { const d = new Date(s2); return sameDay(d, new Date()) ? hm(d) : `${mdDot(d)} ${hm(d)}`; };
    const rappOf = (q) => {
      const r = q.rapp;
      const href = r.gone ? '' : appLink(q.request_id);
      const nm = href ? `<a class="oa-n" href="${href}" translate="no">${esc(r.name)}</a>` : `<b class="oa-n" translate="no">${esc(r.name)}</b>`;
      return `<div class="oq-app"><span class="oa-to${r.gone ? ' gone' : ''}"><span class="oa-tile" aria-hidden="true">${tileOf(r.name, r.icon)}</span>${nm}</span>`
        + (r.gone ? `<span class="dim">${r.down ? '모집 내림' : '앱 지움'}</span>` : '') + '</div>';
    };
    // 문의 한 개: 언제 · 주제 · 보낸 사람(과 그 사람 앱), 글 전체, 보낸 화면 · 기기, 화면 사진. 답할 것이면 답 칸 · 단추, 답한 것이면 답
    const askHtml = (q) => {
      const rep = q.topic === 'report' && q.rapp;
      const done = !!q.answered_at;
      const head = `<div class="oq" data-id="${esc(q.id)}">`
        + `<div class="oq-h"><span class="mono">${qWhen(q.created_at)}</span><b>${topic(q.topic)}</b><span>${esc(q.who)}${q.apps && q.apps.length ? ` · ${q.apps.map(esc).join(', ')}` : ''}</span></div>`
        + (rep ? rappOf(q) : '')
        + `<p class="oq-b">${esc(q.body)}</p>`
        + (q.page || q.dev ? `<p class="oq-ctx">${[q.page, q.dev].filter(Boolean).map(esc).join(' · ')}</p>` : '')
        + (q.shot_path ? `<button type="button" class="tlink oq-shot" data-shot="${esc(q.shot_path)}">화면 사진 보기 ↗</button>` : '');
      if (done) {
        const who = q.by_me ? '내가' : `${esc(q.by || '운영자')}님이`;
        const how = q.answer ? '답함' : rep ? (q.rapp.down ? '모집 내림' : '문제없음으로 닫음') : '답 없이 닫음';
        return head + `<div class="oq-done"><div class="oq-dh"><span class="mono">${qWhen(q.answered_at)}</span><span>${who} ${how}</span></div>`
          + (q.answer ? `<p class="oq-ans">${esc(q.answer)}</p>` : '') + '</div></div>';
      }
      return head
        + `<textarea class="area oq-ta" maxlength="2000" aria-label="답" placeholder="${rep ? '신고한 사람에게 갈 답 · 비워도 돼요' : '답을 적어 주세요 · 폰 앱 알림과 도움말 \'내 문의\'로 가요'}"></textarea>`
        + '<div class="oq-act"><button type="button" class="btn sm" data-ans>답 보내기<span aria-hidden="true">→</span></button>'
        + `<button type="button" class="oq-close" data-close>${rep ? '문제없음으로 닫기' : '답 없이 닫기'}</button>`
        + (rep && !q.rapp.gone ? '<button type="button" class="oq-close oq-down" data-down>모집 내리기</button>' : '')
        + '</div></div>';
    };
    const NONE = { open: '답할 문의가 없어요', report: '살펴볼 앱 신고가 없어요', done: '답한 문의가 없어요' };
    const drawAsks = () => {
      $('#ops-asks').innerHTML = asks.length ? asks.map(askHtml).join('') : `<p class="dim" style="padding-top:12px;font-size:14px">${qTopic ? '이 주제에는 없어요' : NONE[box]}</p>`;
      $('#ops-ask-more').hidden = !askMore;
    };
    const drawCounts = (c) => {
      if (!c) return;
      $('#ops-box').querySelectorAll('[data-c]').forEach((el) => {
        const v = c[el.dataset.c] || 0;
        el.textContent = v ? ` ${v}` : '';
        el.className = `mono${v && el.dataset.c !== 'done' ? ' lime' : ''}`;
      });
    };
    // 예시 모드: data.js의 ops.inquiries(답할 것 · 신고)와 opsAnswered(답한 것)를 서버처럼 거른다
    const demoAsks = () => {
      const all = (D.ops.inquiries || []).concat(D.opsAnswered || []);
      const inBox = (q) => (box === 'done' ? !!q.answered_at : !q.answered_at && (box === 'report') === (q.topic === 'report'));
      const inTopic = (q) => !qTopic || (qTopic === 'etc' ? ['join', 'poomasi', 'apps', 'other'].includes(q.topic) : q.topic === qTopic);
      const cnt = (b) => all.filter((q) => (b === 'done' ? !!q.answered_at : !q.answered_at && (b === 'report') === (q.topic === 'report'))).length;
      return { items: all.filter((q) => inBox(q) && inTopic(q)), more: false, counts: { open: cnt('open'), report: cnt('report'), done: cnt('done') } };
    };
    const typing = () => [...document.querySelectorAll('#ops-asks textarea')].some((t) => t.value.trim() || t === document.activeElement);
    const loadAsks = async (force) => {
      if (!force && typing()) return;
      const b = box;
      const tp = qTopic;
      try {
        const r = live ? await api.opsInquiries(b, tp) : demoAsks();
        if (b !== box || tp !== qTopic) return;
        asks = r.items || [];
        askMore = !!r.more;
        drawCounts(r.counts);
        drawAsks();
      } catch (err) {
        console.warn('문의를 불러오지 못했어요', err);
        if (force) $('#ops-asks').innerHTML = '<p class="dim" style="padding-top:12px;font-size:14px">불러오지 못했어요 · 잠시 뒤 다시 열어 주세요</p>';
      }
    };
    const setTab = (t) => {
      tab = t;
      $('#ops-tabs').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.tab === t)));
      $('#ops-dash').hidden = t === 'ask';
      $('#ops-inq').hidden = t !== 'ask';
      const u = new URL(location.href);
      if (t) u.searchParams.set('tab', t); else u.searchParams.delete('tab');
      history.replaceState(null, '', u.pathname.split('/').pop() + u.search + u.hash);
      if (t === 'ask') loadAsks(true);
    };
    $('#ops-tabs').addEventListener('click', (e) => { const b = e.target.closest('button[data-tab]'); if (b && b.dataset.tab !== tab) setTab(b.dataset.tab); });
    $('#ops-box').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-box]');
      if (!b || b.dataset.box === box) return;
      box = b.dataset.box;
      $('#ops-box').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      // 앱 신고 묶음에는 주제가 하나라 거르기를 숨기고, 답한 문의에는 '앱 신고' 주제를 더한다
      $('#ops-topic').hidden = box === 'report';
      const rt = $('#ops-topic').querySelector('[data-t="report"]');
      rt.hidden = box !== 'done';
      if (box === 'report' || (box !== 'done' && qTopic === 'report')) { qTopic = ''; $('#ops-topic').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.t === ''))); }
      asks = []; askMore = false; $('#ops-asks').innerHTML = ''; $('#ops-ask-more').hidden = true;
      loadAsks(true);
    });
    $('#ops-topic').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-t]');
      if (!b || b.dataset.t === qTopic) return;
      qTopic = b.dataset.t;
      $('#ops-topic').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      loadAsks(true);
    });
    $('#ops-ask-more').addEventListener('click', async () => {
      const btn = $('#ops-ask-more');
      const last = asks[asks.length - 1];
      if (!last || !live) return;
      btn.disabled = true;
      const b = box;
      const tp = qTopic;
      try {
        const r = await api.opsInquiries(b, tp, { at: last.sort_at, id: last.id });
        if (b === box && tp === qTopic) {
          const ids = new Set(asks.map((q) => q.id));
          asks = asks.concat((r.items || []).filter((q) => !ids.has(q.id)));
          askMore = !!r.more;
          drawCounts(r.counts);
          drawAsks();
        }
      } catch (err) {
        console.warn('문의를 더 불러오지 못했어요', err);
        toast('더 불러오지 못했어요 · 잠시 뒤 다시 해 주세요');
      }
      btn.disabled = false;
    });
    let reload = async () => {};
    // 답 칸은 쓰는 만큼 늘어난다(2026-12-15 사용자 '칸 좀 넓혀 줘 · 너무 좁아서 보기 힘들다', 끝은 CSS max-height 70vh에서 스크롤)
    const oqGrow = (ta) => { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight + 2}px`; };
    $('#ops-asks').addEventListener('input', (e) => { if (e.target.matches('textarea')) oqGrow(e.target); });
    // 답 보내기 · 답 없이 닫기(두 번 눌러야 닫힘, 카톡·메일로 따로 답했을 때) · 화면 사진 열기
    $('#ops-asks').addEventListener('click', async (e) => {
      const row = e.target.closest('.oq');
      if (!row) return;
      const shot = e.target.closest('[data-shot]');
      if (shot) {
        if (!live) { toast('예시 화면이라 사진이 없어요'); return; }
        const w = window.open('', '_blank'); // 기다린 뒤에 열면 팝업이 막힌다
        try { w.location = await api.shotUrl(shot.dataset.shot); } catch (err) { w?.close(); toast('사진을 열지 못했어요'); }
        return;
      }
      const send = e.target.closest('[data-ans]');
      const close = e.target.closest('[data-close]');
      const down = e.target.closest('[data-down]'); // 모집 내리기(앱 신고만): 쓴 답은 이 신고를 한 사람에게 간다
      if (!send && !close && !down) return;
      const rep = !!row.querySelector('.oq-app');
      const ta = row.querySelector('textarea');
      const text = ta.value.trim();
      if (send && !text) { toast('답을 적어 주세요'); ta.focus(); return; }
      if (close && close.dataset.armed !== '1') { close.dataset.armed = '1'; close.textContent = rep ? '한 번 더 누르면 문제없음으로 닫혀요' : '한 번 더 누르면 답 없이 닫혀요'; return; }
      if (down && down.dataset.armed !== '1') { down.dataset.armed = '1'; down.textContent = '한 번 더 누르면 모집을 내려요 · 테스터 · 앱 주인에게 알려요'; return; }
      if (!live) { toast('예시 화면이라 보내지 않아요'); return; }
      const btns = row.querySelectorAll('button');
      btns.forEach((b) => { b.disabled = true; });
      try {
        if (down) {
          const n = await api.opsTakedown(row.dataset.id, text || null);
          ta.value = '';
          toast(`모집을 내렸어요 · 테스터 ${n || 0}명에게 알렸어요`);
          await reload();
          await loadAsks(true);
          return;
        }
        await api.answerInquiry(row.dataset.id, send ? text : null);
        ta.value = '';
        toast(send ? '답을 보냈어요 · 폰 앱 알림과 도움말 내 문의에 보여요' : rep ? '문제없음으로 닫았어요 · 신고한 사람에게 알렸어요' : '답 없이 닫았어요');
        await reload();
        await loadAsks(true);
      } catch (err) {
        console.warn('문의에 답하지 못했어요', err);
        toast(err && err.message ? err.message : '보내지 못했어요 · 잠시 뒤 다시 해 주세요');
        btns.forEach((b) => { b.disabled = false; });
      }
    });
    // ---- 최근 활동 ----
    const OA_PAGE = live ? 100 : 20; // 예시는 '더 보기'가 보이게 20개씩
    const oaLogo = LOGO.replace('width="28" height="28"', 'width="18" height="18"');
    let oaGroup = '';
    // 찾기(2026-12-18 사용자 '운영 탭에 최근활동에 검색기능좀 줘'): 누가 · 앱 · 앱 주인 · 받은 사람 · 자세히 · 딱지, 띄어쓰기 · 대소문자는 서버가 안 가림
    let oaQ = '';
    let acts = [];
    let oaMore = false;
    // 날마다 유입(2026-12-12 사용자 '일마다 일수 우측에 괄호 열고 유입 인원 수'): 서버 ops_activity()의 days(한국 날짜 → 그날 가입, 검토 계정 뺌)
    const oaDays = {};
    const kstDay = (at) => new Date(new Date(at).getTime() + 9 * 3600000).toISOString().slice(0, 10);
    // 예시 모드: data.js의 opsActivity를 서버처럼 묶음 · 이어 보기로 자른다
    const oaNorm = (t) => String(t || '').toLowerCase().replace(/\s+/g, '');
    const demoActs = (g, before, q) => {
      const kinds = OA_GROUP[g];
      const f = oaNorm(q);
      const list = (D.opsActivity || [])
        .filter((e) => (!kinds || kinds.includes(e.kind)) && (!before || e.at < before.at || (e.at === before.at && e.key < before.key))
          && (!f || [e.who, e.app, e.owner, e.to_who, e.detail, e.tag].some((x) => oaNorm(x).includes(f))))
        .sort((a, b) => (a.at === b.at ? (a.key < b.key ? 1 : -1) : a.at < b.at ? 1 : -1));
      const items = list.slice(0, OA_PAGE);
      const days = {};
      items.forEach((e) => { days[kstDay(e.at)] = (D.opsActivity || []).filter((x) => x.kind === 'signup' && kstDay(x.at) === kstDay(e.at)).length; });
      return { items, more: list.length > OA_PAGE, days };
    };
    const getActs = (before) => (live ? api.opsActivity(oaGroup, before, OA_PAGE, oaQ) : Promise.resolve(demoActs(oaGroup, before, oaQ)));
    const oaRow = (e) => {
      const warn = OA_WARN.has(e.kind);
      // 앱은 아이콘 + 이름, 누르면 그 앱 쪽(업데이트 테스트는 그 쪽). 지운 앱은 흐리게, 링크 없이
      const href = e.gone ? '' : e.ut ? `update?t=${encodeURIComponent(e.ut)}` : e.req ? appLink(e.req) : '';
      const name = (t) => (href ? `<a class="oa-n" href="${href}" translate="no">${esc(t)}</a>` : `<b class="oa-n" translate="no">${esc(t)}</b>`);
      const to = e.target === 'app'
        ? `<span class="oa-to${e.gone ? ' gone' : ''}"${e.gone ? ' title="지운 앱"' : ''}><span class="oa-tile" aria-hidden="true">${tileOf(e.app || '?', e.icon)}</span>${name(e.app || '')}</span>`
        : e.target === 'person'
          ? `<span class="oa-to"><b class="oa-n" translate="no">${esc(e.to_who || '')}</b></span>`
          : `<span class="oa-to"><span class="oa-tile oa-mark" aria-hidden="true">${oaLogo}</span><b class="oa-n">${e.target === 'group' ? '안드메이트 그룹' : e.target === 'ops' ? '운영' : '안드메이트'}</b></span>`;
      // 자세히: 테스터가 한 일은 앱 주인, 사람에게 한 일은 어느 앱인지, 그다음 방법 · 글 · 딱지
      const bits = [];
      if (e.target === 'app' && e.owner) bits.push(`<span translate="no">${esc(e.owner)}</span>님 앱`);
      if (e.target === 'person' && e.app) bits.push(`<span translate="no">${esc(e.app)}</span>`);
      if (e.detail) bits.push(`<span class="oa-txt" translate="no">${esc(e.detail)}</span>`);
      // 칸을 맞춘 줄(운영 현황 A): 시각 | 그림 + 한 일 | 누가 | 무엇에 | 자세히
      return `<div class="oa-row"><span class="oa-t mono">${hm(new Date(e.at))}</span>`
        + `<span class="oa-k${warn ? ' oa-prob' : ''}">${oaIcon(e.kind)}<b>${OA_KIND[e.kind] || esc(e.kind)}</b></span>`
        + `<span class="oa-who"><span translate="no">${esc(e.who)}</span>${e.me ? '<span class="oa-me">나</span>' : ''}</span>${to}`
        + `<div class="oa-d">${bits.join(' · ')}${e.tag ? `<span class="oa-tag">${esc(e.tag)}</span>` : ''}</div></div>`;
    };
    const drawActs = () => {
      const now = new Date();
      const yest = new Date(now); yest.setDate(yest.getDate() - 1);
      let html = '';
      let day = '';
      acts.forEach((e) => {
        const d = new Date(e.at);
        if (d.toDateString() !== day) {
          day = d.toDateString();
          const name = sameDay(d, now) ? '오늘' : sameDay(d, yest) ? '어제' : '';
          const inN = oaDays[kstDay(e.at)];
          html += `<div class="oa-day">${name ? `<b>${name}</b>` : ''}<span class="mono">${mdDot(d)}</span><span>${WEEK[d.getDay()]}</span>`
            + `${inN == null ? '' : `<span class="oa-in" title="그날 가입한 사람 · 구글 플레이 검토 계정은 빼고 셈">(유입 <span class="mono">${inN}</span>명)</span>`}</div>`;
        }
        html += oaRow(e);
      });
      $('#ops-recent').innerHTML = html || `<p class="dim" style="padding:18px 0 6px;font-size:14px">${oaQ ? `‘${esc(oaQ)}’에 맞는 활동이 없어요` : oaGroup ? '이 묶음에는 아직 기록이 없어요' : '아직 기록이 없어요'}</p>`;
      $('#ops-more').hidden = !oaMore;
    };
    // fresh: 처음부터 다시(묶음을 바꿨을 때). 아니면 맨 앞 쪽만 새로 읽고 '더 보기'로 본 뒤쪽은 그대로 잇는다
    const loadActs = async (fresh) => {
      const g = oaGroup;
      const q = oaQ;
      let page;
      try { page = await getActs(null); } catch (err) {
        console.warn('최근 활동을 불러오지 못했어요', err);
        if (!acts.length) $('#ops-recent').innerHTML = '<p class="dim" style="padding:18px 0 6px;font-size:14px">불러오지 못했어요 · 잠시 뒤 다시 열어 주세요</p>';
        return;
      }
      Object.assign(oaDays, page.days || {});
      if (g !== oaGroup || q !== oaQ) return; // 그사이 다른 묶음 · 찾는 글로 바꿨다
      if (fresh || !page.items.length || acts.length <= page.items.length) {
        acts = page.items;
        oaMore = page.more;
      } else {
        const keys = new Set(page.items.map((e) => e.key));
        const tail = page.items[page.items.length - 1];
        const tt = new Date(tail.at).getTime();
        acts = page.items.concat(acts.filter((e) => !keys.has(e.key)
          && (new Date(e.at).getTime() < tt || (new Date(e.at).getTime() === tt && e.key < tail.key))));
      }
      drawActs();
    };
    $('#ops-groups').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-g]');
      if (!b || b.getAttribute('aria-pressed') === 'true') return;
      $('#ops-groups').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      oaGroup = b.dataset.g;
      acts = [];
      oaMore = false;
      $('#ops-more').hidden = true;
      $('#ops-recent').innerHTML = '<p class="dim" style="padding:18px 0 6px;font-size:14px">불러오는 중…</p>';
      loadActs(true);
    });
    // 찾기: 0.3초 멈추면 처음부터 다시 읽는다(1분마다 다시 읽을 때도 같은 글로)
    let oaTimer = 0;
    $('#ops-q').addEventListener('input', () => {
      clearTimeout(oaTimer);
      oaTimer = setTimeout(() => {
        const q = $('#ops-q').value.trim();
        if (q === oaQ) return;
        oaQ = q;
        acts = [];
        oaMore = false;
        $('#ops-more').hidden = true;
        $('#ops-recent').innerHTML = '<p class="dim" style="padding:18px 0 6px;font-size:14px">불러오는 중…</p>';
        loadActs(true);
      }, oaQ && !$('#ops-q').value.trim() ? 0 : 300);
    });
    $('#ops-more').addEventListener('click', async () => {
      const btn = $('#ops-more');
      const g = oaGroup;
      const q = oaQ;
      btn.disabled = true;
      try {
        const page = await getActs(acts[acts.length - 1]);
        Object.assign(oaDays, page.days || {});
        if (g === oaGroup && q === oaQ) {
          const keys = new Set(acts.map((e) => e.key));
          acts = acts.concat(page.items.filter((e) => !keys.has(e.key)));
          oaMore = page.more;
          drawActs();
        }
      } catch (err) {
        console.warn('최근 활동을 더 불러오지 못했어요', err);
        toast('더 불러오지 못했어요 · 잠시 뒤 다시 해 주세요');
      }
      btn.disabled = false;
    });

    const show = () => {
      const first = $('#ops').hidden;
      $('#ops-wait').hidden = true;
      $('#ops').hidden = false;
      // 처음 한 번(1분마다 다시 읽을 때는 그대로): 숫자가 올라가고 흐름 막대 · 이번 주 막대 · 30일 선이 참
      if (first) fxReveal(['#ops-todo', '#ops-fun', '#ops-week', '#ops-scale'].map((x) => $(x)).filter(Boolean));
    };
    setTab(tab);
    if (!live) { draw(D.ops); show(); loadActs(true); loadAsks(true); return; }
    const load = async () => {
      try {
        draw(await api.ops());
        show();
      } catch (err) {
        if (err && err.code === '42501') { location.replace('my-apps'); return; }
        console.warn('운영 현황을 불러오지 못했어요', err);
        if ($('#ops').hidden) $('#ops-wait').textContent = '불러오지 못했어요 · 잠시 뒤 다시 열어 주세요';
        return;
      }
      if (tab === 'ask') await loadAsks(false); else await loadActs(false);
    };
    reload = load;
    await load();
    setInterval(() => { if (!document.hidden) load(); }, 60000);
  }

  // ---------- 안드메이트로 출시한 앱(launched, 2026-12-11 경쟁 비교 개선점 4번 → 사용자 '네, 작게 만들어') ----------
  // 서버 public_launched(): 앱 이름 · 아이콘 · 소개 · 패키지명 · 출시한 날 · 안드메이트로 들어와 설치한 테스터 수(주인 이름은 없다).
  // 카드를 누르면 플레이 스토어. 끝에는 모집 중인 앱처럼 '내 앱 등록' 상자. 배지를 누른 사람이 이 쪽으로 온다
  async function initLaunched() {
    const box = $('#launched');
    let list;
    // 읽는 동안 빈칸 대신 회색 카드(2026-12-15 사용자 '나머지 화면도')
    if (live || new URLSearchParams(location.search).get('demo') === 'loading') {
      box.innerHTML = '<div class="panel sk" aria-hidden="true"><div style="display:flex;align-items:center;gap:12px"><span class="tile"></span><div class="ac-hg" style="flex:1"><i></i><i></i></div></div><i class="s"></i><i></i></div>'.repeat(4);
      if (!live) return;
    }
    try { list = live ? await api.launched() : D.launched || []; }
    catch (err) {
      console.warn('출시한 앱을 불러오지 못했어요', err);
      box.innerHTML = `<p class="muted" style="grid-column:1/-1;font-size:15px;line-height:24px">${tr('불러오지 못했어요 · 잠시 뒤 다시 열어 주세요')}</p>`;
      return;
    }
    const card = (l, k) => `<a href="${storeUrl(l.package_name)}" target="_blank" rel="noopener" class="panel rise" style="display:block;animation-delay:${(k * 0.06).toFixed(2)}s">`
      + `<div style="display:flex;align-items:center;gap:12px"><span class="tile" translate="no">${tileOf(l.app, l.icon_path)}</span><div style="min-width:0">`
      + `<b translate="no" style="display:block;font-size:17px;line-height:24px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l.app)}</b>`
      + `<div class="muted" style="font-size:13px;line-height:18px">${tr('{d} 출시', { d: md(new Date(l.launched_at)) })}</div></div></div>`
      + `<div class="gv${l.testers ? '' : ' zero'}"><span class="gv-g">${cntNum(l.testers).replace(/^<span/, '<b').replace(/span>$/, 'b>')}<span class="gv-l">${tr('안드메이트 테스터')}</span></span></div>`
      + `<p class="card-intro" translate="no">${esc(String(l.intro || '').split('\n')[0])}</p>`
      + `<span class="pick">${tr('플레이 스토어에서 보기')} <span aria-hidden="true">↗</span></span></a>`;
    const add = `<a ${signedIn() ? 'href="register"' : 'href="my-apps" data-action="signin" data-after="register"'} class="panel newapp">`
      + `<span class="tile" aria-hidden="true">+</span><b>${tr('내 앱 등록')}</b><span class="muted">${tr('출시하면 여기에 떠요')}</span><span class="pick">${tr('시작하기 →')}</span></a>`;
    box.innerHTML = (list.length ? list.map(card).join('')
      : `<p class="muted" style="grid-column:1/-1;font-size:15px;line-height:24px">${tr('아직 없어요 · 첫 출시가 여기에 떠요')}</p>`) + add;
    fxReveal(box.querySelectorAll('a.panel.rise')); // 처음 한 번: 테스터 수가 올라감
  }

  // ---------- 시작 ----------
  // 주소창의 .html을 지운다(2026-12-04 사용자 '.html이 아마추어 같다'): guide.html → /guide, index.html → /.
  // 예전 .html 링크와 구글 로그인 돌아올 곳(my-apps.html)으로 들어와도 깔끔하게 보인다. # 뒤(구글 토큰)와 ? 뒤는 그대로 둔다.
  // GitHub Pages와 로컬 서버(serve.js)는 .html 없는 주소를 그대로 연다. file://(헤드리스 확인)에서는 건드리지 않는다.
  function cleanAddress() {
    if (location.protocol === 'file:' || !/\.html$/.test(location.pathname)) return;
    const p = location.pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    try { history.replaceState(history.state, '', p + location.search + location.hash); } catch (e) { /* 그대로 둔다 */ }
  }
  // 운영자 방문은 방문 통계에서 뺀다(2026-12-09 사용자 '네, 빼 줘'): 운영자로 로그인하면 이 브라우저에 적어 두고
  // assets/ga.js가 다음 화면부터 구글 애널리틱스를 부르지 않는다. 지금 화면도 남은 이벤트는 보내지 않는다. 한 번 알면 다시 묻지 않는다.
  function markOperator() {
    const OFF = 'am_ga_off';
    try { if (localStorage.getItem(OFF) === '1') return; } catch (e) { return; }
    sb.rpc('am_operator').then(({ data, error }) => {
      if (error || data !== true) return;
      try { localStorage.setItem(OFF, '1'); } catch (e) { /* 그대로 둔다 */ }
      window['ga-disable-G-QM83YD0V8W'] = true;
    }, () => {});
  }
  // 이메일 알림 끄기(email-off, 2026-12-11 사용자 '이메일 알림부터'): 알림 메일 맨 아래 링크(?t=열쇠)로 와서 로그인 없이 끄고 켠다.
  // 메일 보안 검사기가 링크를 미리 열어 볼 수 있어서 들어오자마자 끄지 않고 단추를 눌러야 끈다.
  async function initEmailOff() {
    // 열쇠는 email-off.html 머리가 주소창에서 지우고 넘겨준다(방문 통계에 안 남게)
    let t = window.AM_EO_T || new URLSearchParams(location.search).get('t') || '';
    try { t = t || sessionStorage.getItem('am_eo_t') || ''; } catch (e) { /* 그대로 */ }
    const act = $('#eo-act');
    const S = {
      ask: ['이메일 알림을 끌까요?', '폰 앱이 없을 때 아침에 한 번 오는 알림 메일이에요.', 'off'],
      off: ['이메일 알림을 껐어요', '할 일은 안드메이트 오늘에서 볼 수 있어요.', 'on'],
      on: ['이메일 알림을 켰어요', '폰 앱이 없을 때 아침에 한 번 메일로 알려요.', 'off'],
      bad: ['링크가 맞지 않아요', '로그인한 뒤 오른쪽 위 이름 단추에서 끌 수 있어요.', ''],
    };
    const draw = (state) => {
      const [title, sub, next] = S[state];
      $('#eo-title').textContent = tr(title);
      $('#eo-sub').textContent = tr(sub);
      act.innerHTML = (next === 'off' ? `<button type="button" class="btn" data-eo="off">${tr('이메일 알림 끄기')}</button>` : '')
        + (next === 'on' ? `<button type="button" class="btn2" data-eo="on">${tr('다시 켜기')}</button>` : '')
        + `<a href="my-apps" class="btn2">${tr('오늘 열기')}</a>`;
    };
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)) { draw('bad'); return; }
    draw('ask');
    act.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-eo]');
      if (!b) return;
      const on = b.dataset.eo === 'on';
      b.disabled = true;
      try {
        const ok = live ? await run(sb.rpc('email_notice_by_token', { p_token: t, p_on: on })) : true;
        draw(ok ? (on ? 'on' : 'off') : 'bad');
      } catch (err) {
        b.disabled = false;
        toast(saveError(err, '저장'));
      }
    });
  }
  async function boot() {
    cleanAddress();
    noteCameFrom();
    if (live) {
      const params = new URLSearchParams(location.search);
      if (params.has('error')) { location.replace('./?login=fail'); return; }
      if (await finishGoogleLogin() === 'fail') { location.replace('./?login=fail'); return; }
      const { data } = await sb.auth.getSession();
      user = data.session ? data.session.user : null;
      const after = sessionStorage.getItem(AFTER_KEY);
      if (after) {
        sessionStorage.removeItem(AFTER_KEY);
        if (user && AFTER_OK.test(after)) { location.replace(after); return; }
      }
      if (params.has('code')) history.replaceState(null, '', location.pathname + location.hash);
      if (!user && PROTECTED.includes(page)) {
        const want = (location.pathname.split('/').pop() || '') + location.search;
        if (AFTER_OK.test(want)) sessionStorage.setItem(WANT_KEY, want);
        location.replace('./?login=need'); // 소개에서 왜 왔는지 한 줄로 알린다(2026-12-04 점검 6번: 말없이 첫 화면이었다)
        return;
      }
      sb.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT' && PROTECTED.includes(page)) location.replace('./');
      });
      if (page === 'browse') browseEarly = browseLoads(); // 내 정보를 기다리지 않고 먼저(2026-12-17)
      if (page === 'my-apps' && user) myAppsEarly = myAppsLoads(); // 오늘도(2026-12-18)
      if (page === 'start') startEarly = startLoads(); // 첫 화면도(2026-12-18)
      if (user) {
        const phoneP = hasPhone();
        try { me = await api.profile(); } catch (err) { console.warn('profiles 표를 읽지 못했어요', err); }
        phoneApp = await phoneP;
        whoPhone();
        markOperator();
        // 화면 언어가 서버에 적힌 것과 다르면 바로 적는다(알림·오류 문구가 이 언어로 온다). 실패해도 화면은 그대로 쓴다.
        if (me && window.AM_LANG && me.lang !== window.AM_LANG) {
          sb.rpc('set_lang', { p_lang: window.AM_LANG }).then(({ error }) => { if (!error) me.lang = window.AM_LANG; }, () => {});
        }
        // 기기 시간대도(2026-12-15 해외 확장, 서버 set_tz는 12월 22일부터 적는다). 탭마다 한 번만 묻는다
        const tz = deviceTz();
        let tzTried = false;
        try { tzTried = sessionStorage.getItem('am_tz') === tz; sessionStorage.setItem('am_tz', tz); } catch (err) { /* 못 적어도 그대로 */ }
        if (me && tz && me.tz !== tz && !tzTried && Date.now() >= TZ_START) {
          sb.rpc('set_tz', { p_tz: tz }).then(({ data, error }) => { if (!error && data) me.tz = tz; }, () => {});
        }
        sendCameFrom();
      }
    }
    drawTop();
    drawFoot();
    if (live && user) drawLoginNotice();
    // 화면 읽기를 먼저(2026-12-17 모집 중인 앱, 2026-12-18 모든 화면): 메뉴 '오늘' 옆 할 일 수(app_home · my_apps, 서버에서 가장 무거운 읽기)는
    // 화면을 다 그린 뒤에 센다. 같이 읽으면 서버에서 화면 읽기와 다퉈 화면이 늦게 떴다
    const todoBadge = () => loadTodoBadge().catch((err) => console.warn('할 일 수를 불러오지 못했어요', err));
    const badgesReady = loadBadges().catch((err) => console.warn('메뉴 숫자를 불러오지 못했어요', err));
    await Promise.race([appPagesLoad, new Promise((ok) => setTimeout(ok, 1500))]);
    // 화면 그리기가 실패해도 할 일 수는 센다(전에는 그리기 전에 셌다)
    await Promise.resolve(({
      start: initStart, guide: initGuide, 'my-apps': initMyApps, register: initRegister, recruit: initRecruit, apply: initApply,
      progress: initProgress, record: initRecord, browse: initBrowse, app: initApp, update: initUpdate, help: initHelp, ops: initOps,
      launched: initLaunched,
      'email-off': initEmailOff,
    })[page]?.()).finally(todoBadge);
    const nextToast = sessionStorage.getItem(NEXT_TOAST);
    if (nextToast) { sessionStorage.removeItem(NEXT_TOAST); toast(nextToast, 6000); }
    // 이미 품앗이 중인데 규칙을 아직 안 본 회원에게 한 번(읽는 쪽 · 운영 현황 · 기록 인쇄에서는 안 띄운다)
    badgesReady.then(() => { if (rules.now && RULE_PAGES.has(page)) openRules(); });
    if (page === 'start' && new URLSearchParams(location.search).get('login') === 'fail') {
      toast(tr('로그인하지 못했어요 · 다시 해 주세요'));
      history.replaceState(null, '', location.pathname + location.hash); // 새로 고쳐도 또 뜨지 않게(2026-12-07)
    }
    if (page === 'start' && new URLSearchParams(location.search).get('login') === 'need') needLogin();
    // 팁 · Answers 머리의 '구글로 시작하기'(2026-12-16 웹 전체 점검 A12): 소개에 와서 바로 구글 로그인으로
    if (page === 'start' && new URLSearchParams(location.search).get('login') === 'go') {
      history.replaceState(null, '', location.pathname + location.hash);
      signIn();
    }
  }
  boot();
})();
