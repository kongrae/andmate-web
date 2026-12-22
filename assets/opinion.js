// 출시한 앱 의견 주고받기(2026-12-22 사용자 '출시된 앱들도 피드백을 더 받고 싶은 사람까지 쓸 수 있게' → 시안 → '첫 화면은 목록에서 고르기로 만들어줘').
// 화면 셋: opinions(목록에서 고르기) · opinion-new(내 앱 올리기, ?edit=<id>면 질문 고치기) · opinion?a=<id>(의견 쓰기, 내 앱이면 받은 의견).
// 규칙은 서버(20261222020000_opinions.sql)가 지킨다: 처음엔 2개를 주면 목록에 뜨고, 그 뒤로는 하나 주면 하나 받는다. 한 번에 한 앱.
// 설치는 묻지도 세지도 않고, 별점 · 리뷰 부탁은 질문에 못 넣는다(구글 정책). 폰 앱에는 넣지 않는다.
// andmate.js보다 먼저 읽고, 화면을 그릴 때 andmate.js의 도구(K)를 받아 쓴다. 클래스 앞이름은 op-, 모양은 opinion.css.
window.AM_OPINION = function (K) {
  'use strict';
  const { $, esc, tr, trc, own, md, live, sb, run, toast, toastNext, saveError, fxReveal, signedIn, myName, EN, D } = K;
  const qs = (k) => new URLSearchParams(location.search).get(k);
  const isId = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v || '');
  const LANG = window.AM_LANG === 'en' ? 'en' : 'ko';
  const store = (p) => `https://play.google.com/store/apps/details?id=${encodeURIComponent(p)}`;

  // ---------- 질문 ----------
  const KIND = { look: ['스토어 첫인상', '1분 · 설치 없이', 3], use: ['써 보고', '5분 · 설치해서', 5] };
  const BASE = { look: ['what', 'want'], use: ['easy', 'again'] };
  // t 질문 · d 앱 주인에게 보이는 답 모양 · picks 고르는 답 · why 고른 뒤 묻는 것 · s 받은 의견에서 짧은 이름
  const ASK = {
    what: { t: '무슨 앱 같나요?', d: '그림만 보고 한 줄', tip: '설명을 읽기 전에, 그림만 보고 적어 주세요', s: '무슨 앱' },
    want: { t: '설치하고 싶은가요?', d: '설치할래요 · 고민돼요 · 안 할래요 + 왜 한 줄', picks: ['설치할래요', '고민돼요', '안 할래요'], why: '왜 그런가요?', s: '왜' },
    easy: { t: '처음 켜고 바로 쓸 수 있었나요?', d: '바로 됐어요 · 헤맸어요 + 어디서 한 줄', picks: ['바로 됐어요', '헤맸어요'], why: '어디서 헤맸나요?', s: '어디서' },
    again: { t: '내일도 켤 것 같나요?', d: '켤래요 · 모르겠어요 · 안 켤래요 + 왜 한 줄', picks: ['켤래요', '모르겠어요', '안 켤래요'], why: '왜 그런가요?', s: '왜' },
  };
  const IDEAS = {
    look: ['비슷한 앱 대신 이걸 고를까요?', '첫 번째 그림에서 멈추게 되나요?', '설명 첫 줄이 잘 읽히나요?'],
    use: ['가장 쓸모 있던 기능은 뭔가요?', '없어서 아쉬운 기능이 있었나요?', '돈을 내고 쓸 만한가요?', '글씨나 단추가 작지 않았나요?'],
  };
  const KNOWN = new Set([...IDEAS.look, ...IDEAS.use]);
  // 사람이 쓴 질문은 그대로, 골라 넣은 질문은 보는 사람 언어로
  const qText = (q) => (q.k !== 'own' ? tr(ASK[q.k].t) : KNOWN.has(q.t) ? tr(q.t) : own(q.t));
  const kindOf = (k) => `${tr(KIND[k][0])} · ${tr(KIND[k][1])}`;
  // 서버 _op_thin · _op_bad · _op_link와 같은 살피기(보내기 전에 바로 알려 준다)
  const thin = (s, min) => {
    const t = [...String(s || '').replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase()];
    return t.length < min || new Set(t).size < 3;
  };
  const begs = (s) => /(별점|평점|리뷰|후기)[^?.!]{0,14}(남겨|남길|달아|써|적어|부탁|올려|주세|줄래|줘)|별\s*(다섯|5)|5\s*점/.test(s)
    || /(leave|write|give|post|drop|submit)[^?.!]{0,24}(review|rating|stars?)|\b(5|five)[ -]?stars?\b|\brate\s+(us|me|my|our|the|this|it)\b/i.test(s);
  const links = (s) => /https?:\/\/|\bwww\./i.test(s);

  // ---------- 서버 ----------
  const UID = D.opinions || {};
  if (!live && UID.list) { // 예시: ?demo=first(처음 온 사람) · need(하나만 더 주면 내 차례)
    const m = UID.list.me;
    if (qs('demo') === 'first') Object.assign(m, { given: 0, received: 0, left: 0, need: 2, app: null });
    if (qs('demo') === 'need') Object.assign(m, { given: 1, received: 0, left: 1, need: 1, app: { ...m.app, got: 0, fresh: 0 } });
  }
  const api = live ? {
    list: () => run(sb.rpc('opinion_list')),
    app: (id) => run(sb.rpc('opinion_app', { p_app: id })),
    open: (pkg, kind, q) => run(sb.rpc('opinion_open', { p_package: pkg, p_kind: kind, p_questions: q })),
    edit: (id, kind, q) => run(sb.rpc('opinion_edit', { p_app: id, p_kind: kind, p_questions: q })),
    stop: (id, stop) => run(sb.rpc('opinion_stop', { p_app: id, p_stop: stop })),
    helpful: (id, on) => run(sb.rpc('opinion_helpful', { p_opinion: id, p_on: on })),
    reply: (id, text) => run(sb.rpc('opinion_reply', { p_opinion: id, p_text: text })),
    give: (id, a) => run(sb.rpc('opinion_give', { p_app: id, p_answers: a })),
    store: async (pkg) => {
      const { data, error } = await sb.functions.invoke('store-info', { body: { package: pkg, lang: LANG } });
      return error ? { error: 'fail' } : data;
    },
  } : {
    // 예시 모드(data.js opinions): 저장하지 않고 이 화면에서만 바뀐다
    list: async () => UID.list,
    app: async (id) => UID.apps[id] || UID.apps[UID.list.items[0].id],
    open: async () => 'mine', edit: async () => {}, stop: async () => {}, helpful: async () => {}, reply: async () => {},
    give: async (id, a) => ({ ...(UID.apps[id] || UID.apps[UID.list.items[0].id]), my: { answers: a, created_at: new Date().toISOString() }, me: { ...UID.list.me, given: 1, need: 1 }, next: UID.list.items[1] }),
    store: async () => ({ page: UID.page }),
  };

  // ---------- 작은 조각 ----------
  const img = (u, size) => `${esc(u)}=${size}-rw`;
  const icon = (x, cls = '') => `<span class="tile op-ic${cls ? ` ${cls}` : ''}" translate="no" aria-hidden="true">${x.icon ? `<img src="${img(x.icon, 's128')}" alt="">` : esc([...String(x.name || '?')][0])}</span>`;
  const CHECK = '<svg class="op-ck" width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M1.5 7l3.4 3.4L11.5 3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  const ARROW = '<span aria-hidden="true">→</span>';
  const mono = (t, cls = '') => `<span class="mono${cls ? ` ${cls}` : ''}">${t}</span>`;
  // 칸 막대: 12칸까지는 칸, 넘으면 한 줄
  const segs = (n, of, cls = '') => (of <= 12
    ? `<span class="op-segs${cls}" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`
    : `<span class="op-segs one${cls}" aria-hidden="true"><i class="on" style="flex:${n}"></i><i style="flex:${Math.max(0, of - n)}"></i></span>`);
  const crumb = (t) => `<nav class="crumb" aria-label="${tr('위치')}"><a href="opinions">${tr('의견')}</a><i aria-hidden="true">›</i><b>${t}</b></nav>`;
  const when = (iso) => {
    const d = new Date(iso);
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const n = Math.round((day(new Date()) - day(d)) / 864e5);
    return n <= 0 ? tr('오늘') : n === 1 ? tr('어제') : md(d);
  };
  const failed = (box, err) => {
    console.warn('의견 화면을 불러오지 못했어요', err);
    box.innerHTML = `<p class="muted op-none">${tr('불러오지 못했어요 · 잠시 뒤 다시 열어 주세요')}</p>`;
  };
  // 못 받은 그림은 빼고 그린다(스토어에서 그림을 바꾸면 옛 주소가 사라진다)
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (!(t instanceof HTMLImageElement)) return;
    if (t.closest('.op-shots')) t.remove();
    else if (t.closest('.op-ic')) t.parentNode.textContent = '';
  }, true);

  // 스토어 화면(흰 바탕): 이름 · 짧은 설명 · 그림 · 설명
  function paper(p, link = true) {
    return `<div class="op-paper" translate="no"><div class="op-bar"><span class="mono">play.google.com</span>${link
      ? `<a href="${store(p.package_name)}" target="_blank" rel="noopener">${tr('스토어에서 보기')} <span aria-hidden="true">↗</span></a>` : ''}</div>`
      + `<div class="op-in"><div class="op-app">${icon(p, 'big')}<div><b>${esc(p.name)}</b>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}</div></div>`
      + ((p.shots || []).length ? `<div class="op-shots" tabindex="0" role="group" aria-label="${tr('스토어 그림')}">${p.shots.map((s, i) => `<img src="${img(s, 'h900')}" alt="${esc(tr('그림 {n}', { n: i + 1 }))}"${i > 3 ? ' loading="lazy"' : ''}>`).join('')}</div>` : '')
      + (p.about ? `<p class="op-about">${esc(p.about)}</p>` : '') + '</div></div>';
  }
  // 설명이 잘렸을 때만 '더 보기'
  function aboutMore(root) {
    root.querySelectorAll('.op-about').forEach((el) => {
      if (el.scrollHeight <= el.clientHeight + 4) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'op-amore';
      b.textContent = tr('설명 더 보기');
      b.addEventListener('click', () => { el.classList.add('all'); b.remove(); });
      el.after(b);
    });
  }

  // ---------- 1. 목록에서 고르기 ----------
  // 맨 위 판: 앱이 없으면 HTML에 있는 세 걸음 그대로, 있으면 내 앱이 지금 어디쯤인지 한 줄
  function drawStrip(L) {
    const me = L.me;
    const box = $('#op-now');
    if (!box || !me || !me.app) return;
    const a = me.app;
    const first = (L.items || []).find((x) => !x.done);
    const give = first ? `<a href="opinion?a=${esc(first.id)}" class="btn">${tr('의견 주기')}${ARROW}</a>` : '';
    const see = `<a href="opinion?a=${esc(a.id)}" class="btn2">${tr('받은 의견')} ${mono(a.got, 'dim')}</a>`;
    let head, bar = '', act;
    if (!a.open) {
      head = tr('지금은 의견을 받지 않아요');
      act = `${see}<a href="opinion-new" class="btn2">${tr('다른 앱 올리기')}</a>`;
    } else if (me.need > 0) {
      head = tr('의견 {n}개를 주면 목록에 떠요', { n: me.need });
      bar = `${segs(2 - me.need, 2, ' go')}${mono(`${2 - me.need}<span class="dim">/2</span>`)}`;
      act = give || see;
    } else if (me.left > 0) {
      head = tr('의견 {n}개를 더 받을 수 있어요', { n: me.left });
      bar = `${segs(a.got, a.got + me.left)}${mono(`${a.got}<span class="dim">/${a.got + me.left}</span>`)}`;
      act = a.fresh ? `<a href="opinion?a=${esc(a.id)}" class="btn">${tr('새 의견 {n}개 보기', { n: a.fresh })}${ARROW}</a>` : `${see}${give.replace('class="btn"', 'class="btn2"')}`;
    } else {
      head = tr(first ? '하나 주면 하나 더 받아요' : '준 만큼 다 받았어요 · 새 앱이 올라오면 또 줄 수 있어요');
      act = `${see}${give}`;
    }
    box.className = 'panel now op-strip rise';
    box.innerHTML = `<div class="op-sapp">${icon(a)}<div><span class="muted" translate="no">${esc(a.name)}</span><b>${head}</b></div></div>`
      + (bar ? `<div class="op-sbar">${bar}</div>` : '') + `<div class="op-sact">${act}</div>`;
  }
  const card = (x) => {
    const q = x.questions.find((o) => o.k === 'own') || x.questions[0];
    const lang = x.lang !== LANG ? `<span class="op-lang" translate="no">${x.lang === 'en' ? tr('영어') : trc('한국어', 'lang')}</span>` : '';
    return `<a href="opinion?a=${esc(x.id)}" class="panel op-card${x.done ? ' done' : ''}">`
      + `<div class="op-ch">${icon(x)}<div><b translate="no">${esc(x.name)}</b><span class="muted">${tr('{owner}님 앱', { owner: own(x.owner) })}${lang}</span></div></div>`
      + `<div class="op-ck1"><b>${tr(KIND[x.kind][0])}</b><span class="muted">${tr(KIND[x.kind][1])}</span></div>`
      + `<p class="op-cq">${qText(q)}</p>`
      + `<div class="op-cg">${segs(x.got, x.cap)}<span class="muted">${mono(`${x.got}/${x.cap}`)} ${trc('받음', 'op')}</span></div>`
      + `<div class="op-cf"><span class="pick">${x.done ? `${CHECK}${tr('의견 줬어요')}` : `${tr('의견 주기')} ${ARROW}`}</span>${x.good ? `<span class="muted">${tr('도움 준 의견 {n}', { n: x.good })}</span>` : ''}</div></a>`;
  };
  async function initList() {
    const box = $('#op-cards');
    const more = $('#op-more');
    if (live || qs('demo') === 'loading') {
      box.innerHTML = '<div class="panel sk op-card" aria-hidden="true"><div class="op-ch"><span class="tile"></span><div class="ac-hg" style="flex:1"><i></i><i></i></div></div><i></i><i></i><i class="sk-b"></i></div>'.repeat(4);
      if (!live) return;
    }
    let L;
    try { L = await api.list(); } catch (err) { failed(box, err); return; }
    const items = L.items || [];
    let view = ['look', 'use'].includes(qs('view')) ? qs('view') : 'all';
    let clip = true;
    drawStrip(L);
    const mine = L.me && L.me.app;
    // 로그인 전에는 구글 로그인부터, 돌아오면 바로 올리기로
    const add = mine && mine.open ? '' : `<a ${signedIn() ? 'href="opinion-new"' : 'href="opinion-new" data-action="signin" data-after="opinion-new"'} class="op-add"><i aria-hidden="true">+</i><b>${tr('내 앱 올리기')}</b><span class="muted">${tr('이미 출시한 앱이면 돼요')}</span></a>`;
    const draw = (first) => {
      const n = { all: items.length, look: items.filter((x) => x.kind === 'look').length };
      n.use = n.all - n.look;
      $('#op-view').innerHTML = [['all', '전체'], ['look', KIND.look[0]], ['use', KIND.use[0]]]
        .map(([k, t]) => `<button type="button" data-view="${k}" aria-pressed="${k === view}"${n[k] ? '' : ' class="zero"'}>${tr(t)}${mono(n[k])}</button>`).join('');
      const show = items.filter((x) => view === 'all' || x.kind === view);
      box.classList.toggle('clip', clip && show.length > 5);
      box.innerHTML = show.map(card).join('')
        + (show.length ? '' : `<p class="muted op-none">${items.length ? tr('여기에는 아직 없어요') : tr('아직 올라온 앱이 없어요 · 처음 올리는 앱은 의견 2개를 먼저 받아요')}</p>`) + add;
      more.hidden = !(clip && show.length > 5);
      more.firstElementChild.textContent = tr('{n}개 더 보기', { n: show.length - 5 });
      if (first) fxReveal(box.querySelectorAll('.op-card'));
    };
    $('#op-view').addEventListener('click', (e) => {
      const b = e.target.closest('[data-view]');
      if (!b || b.dataset.view === view) return;
      view = b.dataset.view;
      clip = true;
      draw();
      $(`#op-view [data-view="${view}"]`).focus();
      history.replaceState(null, '', view === 'all' ? location.pathname : `?view=${view}`);
    });
    more.addEventListener('click', () => {
      clip = false;
      draw();
      box.children[5]?.focus({ preventScroll: true });
    });
    draw(true);
  }

  // ---------- 2. 의견 쓰기 · 받은 의견 ----------
  async function initApp() {
    const box = $('#op-page');
    box.innerHTML = '<div class="app-head" aria-hidden="true"><div class="sk-lines"><i></i><i class="s"></i></div></div><div class="sk-grid" aria-hidden="true"><div class="panel sk-box"><i></i><i></i><i></i></div><div class="panel sk-box"><i></i><i></i><i></i></div></div>';
    const id = qs('a');
    let A = null;
    try { A = live && !isId(id) ? null : await api.app(id); } catch (err) { failed(box, err); return; }
    if (!A) {
      box.innerHTML = `${crumb(tr('앱 없음'))}<h1 class="h44 op-h">${tr('지금은 의견을 받지 않는 앱이에요')}</h1><p class="lead">${tr('다른 앱을 골라 주세요.')}</p><a href="opinions" class="btn" style="margin-top:24px">${tr('목록 보기')}${ARROW}</a>`;
      return;
    }
    document.title = `${A.name} · ${tr('의견')} · ${EN ? 'AndMate' : '안드메이트'}`;
    if (A.mine) drawMine(box, A); else drawGive(box, A);
    // 스토어 글 · 그림이 하루 넘었으면 뒤에서 새로 읽어 둔다(다음에 볼 때 새것)
    if (A.old && live && signedIn()) api.store(A.package_name).catch(() => {});
  }
  const headOf = (A, sub, right = '') => `${crumb(own(A.name))}<div class="op-head"><div class="op-id">${icon(A, 'mid')}<div><h1 translate="no">${esc(A.name)}</h1><span class="muted">${sub}</span></div></div>${right}</div>`;
  const pickOf = (a) => (ASK[a.k] && ASK[a.k].picks && a.p != null ? tr(ASK[a.k].picks[a.p]) : '');
  // 답 한 벌: 짧은 이름표 + 답
  const answerRows = (answers) => `<dl class="op-ans">${answers.filter((a) => a.a).map((a) => `<div><dt>${a.k === 'own' ? qText(a) : tr(ASK[a.k].s)}</dt><dd translate="no">${esc(a.a)}</dd></div>`).join('')}</dl>`;
  const pickTags = (answers) => answers.filter((a) => pickOf(a)).map((a) => `<span class="op-tag"><i aria-hidden="true"></i>${pickOf(a)}</span>`).join('');

  function drawGive(box, A) {
    const Q = A.questions;
    const KEY = `am-op-${A.id}`;
    const SIG = JSON.stringify(Q);
    const blank = () => Q.map((q) => ({ k: q.k, ...(q.t ? { t: q.t } : {}) }));
    const S = { n: 0, a: blank(), mode: A.my ? 'mine' : 'ask', edited: false };
    try { // 쓰다 만 답(이 탭에서만)
      const d = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (d && d.sig === SIG && !A.my) { S.a = d.a; S.n = Math.min(d.n || 0, Q.length - 1); }
    } catch (err) { /* 처음부터 */ }
    const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ sig: SIG, n: S.n, a: S.a })); } catch (err) { /* 못 적어도 그대로 */ } };
    const wants = (i) => !(Q[i].k === 'easy' && S.a[i].p === 0); // '바로 됐어요'는 더 안 묻는다
    const wrong = (i) => {
      const a = S.a[i];
      if (ASK[Q[i].k]?.picks && a.p == null) return '답을 하나 골라 주세요';
      if (wants(i) && links(a.a || '')) return '답에 링크는 넣을 수 없어요';
      if (wants(i) && thin(a.a, Q[i].k === 'what' ? 3 : 8)) return '조금만 더 자세히 적어 주세요';
      return '';
    };
    const title = (i) => (Q[i].k === 'own' ? tr('{owner}님이 물어요', { owner: own(A.owner) }) : tr(ASK[Q[i].k].t));
    const two2 = (i) => mono(i + 1);
    const phone = matchMedia('(max-width: 760px)');

    box.innerHTML = headOf(A, kindOf(A.kind), '<div class="op-prog" id="op-prog"></div>')
      + '<div class="op-two"><section class="panel now op-left" id="op-left"></section>'
      + `<section class="panel op-right"><p class="op-cap">${tr('스토어에서 이렇게 보여요')}</p>${paper(A)}</section></div>`;
    aboutMore(box);
    const left = $('#op-left');

    // 내 앱 차례까지: 처음 2개를 다 주기 전에만
    const turn = (me) => (me && me.need > 0
      ? `<div class="op-turn"><span>${tr('내 앱 차례까지')}</span>${segs(2 - me.need, 2, ' go')}${mono(`${2 - me.need}<span class="dim">/2</span>`)}</div>` : '');
    const useFirst = A.kind === 'use' && S.mode === 'ask'
      ? `<div class="op-use"><span>${tr('먼저 5분만 써 보세요')}</span><a href="${store(A.package_name)}" target="_blank" rel="noopener" class="btn2 sm">${tr('스토어에서 열기')} <span aria-hidden="true">↗</span></a></div>` : '';

    function stepNow(i) {
      const q = Q[i], a = S.a[i], P = ASK[q.k] || {};
      const areaLabel = q.k === 'own' ? tr('답') : tr(P.why || P.t);
      return `<form class="op-q" data-i="${i}"><div class="op-qh">${two2(i)}<h2>${title(i)}</h2></div>`
        + (q.k === 'own' ? `<p class="op-ask">${qText(q)}</p>` : '')
        + (P.picks ? `<div class="op-picks" role="group" aria-label="${tr(P.t)}">${P.picks.map((t, p) => `<button type="button" data-p="${p}" aria-pressed="${a.p === p}">${tr(t)}</button>`).join('')}</div>` : '')
        + `<div class="op-why"${wants(i) ? '' : ' hidden'}>${P.why ? `<label class="op-wl" for="op-a">${tr(P.why)}</label>` : ''}`
        + `<textarea class="area" id="op-a" rows="${q.k === 'what' ? 2 : 3}" maxlength="500" aria-label="${esc(areaLabel)}" translate="no">${esc(a.a || '')}</textarea></div>`
        + (P.tip ? `<p class="hint">${tr(P.tip)}</p>` : '')
        + '<p class="hint amber op-err" role="alert" hidden></p>'
        + `<button type="submit" class="btn">${tr(i === Q.length - 1 ? '보내기' : '다음')}${ARROW}</button></form>`;
    }
    function drawSteps() {
      return useFirst + Q.map((q, i) => {
        if (i === S.n) return stepNow(i);
        if (!wrong(i)) {
          return `<button type="button" class="op-row done" data-go="${i}">${CHECK}<b>${q.k === 'own' ? qText(q) : tr(ASK[q.k].t)}</b><span translate="no">${esc(pickOf(S.a[i]) || S.a[i].a || '')}</span></button>`;
        }
        return `<div class="op-row">${two2(i)}<b>${q.k === 'own' ? title(i) : tr(ASK[q.k].t)}</b></div>`;
      }).join('') + `<div class="op-fill"></div>${turn(A.me)}`;
    }
    const nextApp = (cls) => (A.next
      ? `<div class="op-next">${icon(A.next)}<div><b translate="no">${esc(A.next.name)}</b><span class="muted">${kindOf(A.next.kind)}</span></div></div><a href="opinion?a=${esc(A.next.id)}" class="${cls}">${tr('이어서 의견 주기')}${ARROW}</a>`
      : `<p class="hint op-nomore">${tr('지금 줄 수 있는 앱은 다 줬어요')}</p><a href="opinions" class="btn2">${tr('목록 보기')}</a>`);
    function drawSent() {
      const m = A.me || {};
      const on = m.app && m.app.open;
      const said = tr(S.edited ? '고쳤어요.' : '보냈어요.');
      const head = !on ? tr('{said} 내 앱도 올리면 의견을 받아요', { said })
        : m.need > 0 ? tr('{said} {n}개만 더 주면 내 앱 차례예요', { said, n: m.need })
        : m.left > 0 ? tr('{said} 내 앱도 의견 {n}개를 더 받아요', { said, n: m.left }) : said;
      return `<div class="op-sent"><span class="op-big">${CHECK}</span><h2 tabindex="-1">${head}</h2>`
        + (m.need > 0 ? `<div class="op-turn in">${segs(2 - m.need, 2, ' go')}${mono(`${2 - m.need}<span class="dim">/2</span>`)}</div>` : '')
        + (on ? '' : `<a href="opinion-new" class="btn">${tr('내 앱 올리기')}${ARROW}</a>`)
        + nextApp(on ? 'btn' : 'btn2') + '</div><div class="op-fill"></div>'
        + `<div class="op-sent my"><h3>${tr('내가 준 의견')}</h3>${mineTags()}${answerRows(A.my.answers)}<button type="button" class="btn2 sm" data-edit>${tr('고치기')}</button></div>`;
    }
    const mineTags = () => `<div class="op-tags">${pickTags(A.my.answers)}<span class="muted">${when(A.my.created_at)}</span>${A.my.helpful ? `<span class="op-tag good">${CHECK}${tr('도움 됐어요')}</span>` : ''}</div>`;
    function drawMyOpinion() {
      return `<div class="op-sent my"><h2>${tr('내가 준 의견')}</h2>${mineTags()}`
        + answerRows(A.my.answers)
        + (A.my.reply ? `<div class="op-rep"><span class="muted">${tr('{owner}님 답장', { owner: own(A.owner) })}</span><p translate="no">${esc(A.my.reply)}</p></div>` : '')
        + `<button type="button" class="btn2 sm" data-edit>${tr('고치기')}</button></div><div class="op-fill"></div><div class="op-sent foot">${nextApp('btn')}</div>`;
    }
    // 로그인 전: 무엇을 묻는지 보여 주고 로그인부터
    const drawOut = () => `<div class="op-sent"><h2>${tr('질문 {n}개에 답해요', { n: Q.length })}</h2><p class="muted op-sub">${kindOf(A.kind)}</p></div>`
      + Q.map((q, i) => `<div class="op-row on out">${two2(i)}<div><b>${qText(q)}</b><span class="muted">${q.k === 'own' ? tr('한 줄로 답해요') : tr(ASK[q.k].d)}</span></div></div>`).join('')
      + `<div class="op-sent foot"><a href="opinions" class="btn" data-action="signin" data-after="opinion?a=${esc(A.id)}">${tr('구글로 시작하고 의견 주기')}${ARROW}</a></div>`;

    function draw(focus) {
      const asking = S.mode === 'ask' && signedIn();
      left.innerHTML = !signedIn() ? drawOut() : S.mode === 'sent' ? drawSent() : S.mode === 'mine' ? drawMyOpinion() : drawSteps();
      $('#op-prog').innerHTML = asking ? `${mono(`${S.n + 1}<span class="dim">/${Q.length}</span>`)}<span class="op-bars" aria-hidden="true">${Q.map((_, i) => `<i${i <= S.n ? ' class="on"' : ''}></i>`).join('')}</span>` : '';
      if (!focus) return;
      (left.querySelector('.op-picks button, .op-why:not([hidden]) .area') || left.querySelector('.op-sent h2'))?.focus({ preventScroll: true });
      const top = left.getBoundingClientRect().top;
      if (phone.matches && (top < 60 || top > innerHeight * 0.6)) left.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    left.addEventListener('input', (e) => {
      if (e.target.id !== 'op-a') return;
      S.a[S.n].a = e.target.value;
      left.querySelector('.op-err').hidden = true;
      keep();
    });
    left.addEventListener('click', (e) => {
      const p = e.target.closest('[data-p]');
      if (p) {
        S.a[S.n].p = Number(p.dataset.p);
        left.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', String(b === p)));
        const why = left.querySelector('.op-why');
        why.hidden = !wants(S.n);
        left.querySelector('.op-err').hidden = true;
        if (!why.hidden && !phone.matches) $('#op-a').focus();
        keep();
        return;
      }
      const go = e.target.closest('[data-go]');
      if (go) { S.n = Number(go.dataset.go); draw(true); return; }
      if (e.target.closest('[data-edit]')) {
        // 그 뒤 질문이 바뀌었으면 같은 질문의 답만 옮긴다
        S.a = blank().map((b) => ({ ...b, ...(A.my.answers.find((x) => x.k === b.k && (x.t || '') === (b.t || '')) || {}) }));
        S.mode = 'ask';
        S.edited = true;
        S.n = 0;
        draw(true);
      }
    });
    left.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = left.querySelector('.op-err');
      const w = wrong(S.n);
      if (w) { err.textContent = tr(w); err.hidden = false; left.querySelector('.op-why:not([hidden]) .area')?.focus(); return; }
      const rest = Q.findIndex((_, i) => i !== S.n && wrong(i));
      if (rest >= 0) { S.n = rest; keep(); draw(true); return; }
      if (S.n < Q.length - 1 && !S.edited) { S.n = Q.length - 1; keep(); draw(true); return; }
      if (S.edited && S.n < Q.length - 1) { S.n += 1; draw(true); return; }
      const b = left.querySelector('.btn[type="submit"]');
      b.disabled = true;
      try {
        A = await api.give(A.id, S.a.map((a, i) => (wants(i) ? a : { ...a, a: '' })));
        try { sessionStorage.removeItem(KEY); } catch (x) { /* 그대로 */ }
        S.mode = 'sent';
        draw(true);
      } catch (x) {
        b.disabled = false;
        err.textContent = saveError(x, '저장');
        err.hidden = false;
      }
    });
    draw(false);
  }

  // 내 앱이 받은 의견(나만 본다)
  function drawMine(box, A) {
    const me = A.me || {};
    const list = A.opinions || [];
    let shown = 10;
    const bars = A.questions.filter((q) => ASK[q.k] && ASK[q.k].picks).map((q) => {
      const got = list.flatMap((o) => o.answers).filter((a) => a.k === q.k && a.p != null);
      if (!got.length) return '';
      const most = Math.max(5, got.length);
      return `<section class="panel op-pad"><h2>${tr(ASK[q.k].t)}</h2><div class="op-brs">${ASK[q.k].picks.map((t, p) => {
        const n = got.filter((a) => a.p === p).length;
        return `<div><span>${tr(t)}</span><i aria-hidden="true"><i style="width:${(n / most) * 100}%"></i></i>${mono(n)}</div>`;
      }).join('')}</div></section>`;
    }).join('');
    const note = !A.open ? tr('지금은 의견을 받지 않아요') : me.need > 0 ? tr('의견 {n}개를 주면 목록에 떠요', { n: me.need })
      : me.left > 0 ? tr('의견 {n}개를 더 받을 수 있어요', { n: me.left }) : tr('하나 주면 하나 더 받아요');
    const goNext = A.open && A.next ? `<a href="opinion?a=${esc(A.next.id)}" class="btn">${tr(me.need > 0 ? '의견 주기' : '하나 더 주고 하나 더 받기')}${ARROW}</a>` : '';
    box.innerHTML = headOf(A, A.open ? tr('{kind} 받는 중', { kind: tr(KIND[A.kind][0]) }) : tr('멈춤'),
      `<div class="op-hact"><button type="button" class="btn2 sm" id="op-stop">${tr(A.open ? '그만 받기' : '다시 받기')}</button></div>`)
      + '<div class="op-got-w"><div class="op-top">'
      + `<section class="panel now op-pad op-sum"><h2>${tr('준 만큼 받아요')}</h2><div class="op-nums"><div>${mono(me.given || 0)}<span>${tr('준 의견')}</span></div><div>${mono(me.received || 0)}<span>${tr('받은 의견')}</span></div></div><p class="op-note">${note}</p>${goNext}</section>`
      + bars
      + `<section class="panel op-pad op-myq"><h2>${trc('내 질문', 'op')}</h2><ol>${A.questions.map((q) => `<li>${qText(q)}</li>`).join('')}</ol><a href="opinion-new?edit=${esc(A.id)}" class="btn2 sm">${tr('질문 고치기')}</a></section></div>`
      + `<section class="panel op-pad op-got"><h2>${tr('받은 의견')} ${mono(list.length, 'dim')}</h2><div id="op-list"></div></section></div>`;
    const el = $('#op-list');
    const one = (o) => `<article data-o="${esc(o.id)}"><div class="op-oh"><b translate="no">${esc(o.who)}</b>${pickTags(o.answers)}<span class="muted">${when(o.created_at)}</span>${o.fresh ? `<span class="op-new">${tr('새 의견')}</span>` : ''}`
      + `<span class="op-oa"><button type="button" class="btn2 sm" data-good aria-pressed="${!!o.helpful}">${o.helpful ? CHECK : ''}${tr('도움 됐어요')}</button><button type="button" class="btn2 sm" data-re>${tr(o.reply ? '답장 고치기' : '답장')}</button></span></div>`
      + answerRows(o.answers)
      + (o.edit ? `<form class="op-rf"><textarea class="area" maxlength="300" rows="2" aria-label="${tr('답장')}" translate="no">${esc(o.reply || '')}</textarea><p class="hint amber op-err" role="alert" hidden></p><div><button type="submit" class="btn sm">${tr('보내기')}</button><button type="button" class="btn2 sm" data-no>${tr('취소')}</button></div></form>`
        : o.reply ? `<div class="op-rep"><span class="muted">${tr('내 답장')}</span><p translate="no">${esc(o.reply)}</p></div>` : '') + '</article>';
    const draw = () => {
      el.innerHTML = list.length ? list.slice(0, shown).map(one).join('') + (list.length > shown ? `<button type="button" class="op-lmore">${tr('{n}개 더 보기', { n: list.length - shown })}</button>` : '')
        : `<p class="muted op-none">${tr(A.open ? '아직 없어요 · 오면 알려 드려요' : '아직 없어요')}</p>`;
    };
    draw();
    const find = (t) => list.find((o) => o.id === t.closest('[data-o]').dataset.o);
    el.addEventListener('click', async (e) => {
      if (e.target.closest('.op-lmore')) { shown += 20; draw(); return; }
      const good = e.target.closest('[data-good]');
      if (good) {
        const o = find(good);
        o.helpful = !o.helpful;
        draw();
        el.querySelector(`[data-o="${o.id}"] [data-good]`)?.focus();
        try { await api.helpful(o.id, o.helpful); } catch (err) { o.helpful = !o.helpful; draw(); toast(saveError(err, '저장')); }
        return;
      }
      const re = e.target.closest('[data-re], [data-no]');
      if (re) {
        const o = find(re);
        o.edit = !o.edit;
        draw();
        (el.querySelector(`[data-o="${o.id}"] .area`) || el.querySelector(`[data-o="${o.id}"] [data-re]`))?.focus();
      }
    });
    el.addEventListener('submit', async (e) => {
      e.preventDefault();
      const o = find(e.target);
      const text = e.target.querySelector('.area').value.trim();
      const err = e.target.querySelector('.op-err');
      if (!text && !o.reply) { err.textContent = tr('답장을 적어 주세요'); err.hidden = false; return; }
      if (begs(text) || links(text)) { err.textContent = tr('답장에 링크나 별점 · 리뷰 부탁은 넣을 수 없어요'); err.hidden = false; return; }
      e.target.querySelector('.btn').disabled = true;
      try {
        await api.reply(o.id, text);
        o.reply = text;
        o.edit = false;
        draw();
        toast(tr(text ? '답장을 보냈어요' : '답장을 지웠어요'));
      } catch (x) {
        e.target.querySelector('.btn').disabled = false;
        err.textContent = saveError(x, '저장');
        err.hidden = false;
      }
    });
    $('#op-stop').addEventListener('click', async (e) => {
      const stop = A.open;
      e.target.disabled = true;
      try {
        await api.stop(A.id, stop);
        toast(tr(stop ? '멈췄어요 · 언제든 다시 받을 수 있어요' : '다시 받아요'));
        const fresh = live ? await api.app(A.id) : { ...A, open: !stop };
        if (fresh) drawMine(box, fresh);
      } catch (err) {
        e.target.disabled = false;
        toast(saveError(err, '저장'));
      }
    });
  }

  // ---------- 3. 내 앱 올리기 · 질문 고치기 ----------
  // 주소나 패키지명에서 패키지명만
  const pkgOf = (v) => {
    const s = String(v || '').trim();
    const m = /[?&]id=([A-Za-z0-9_.]+)/.exec(s);
    const p = (m ? m[1] : s).replace(/\.+$/, '');
    return /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/.test(p) && !/^(www\.|play\.google)/i.test(p) ? p : '';
  };
  const STORE_ERR = {
    signin: '다시 로그인해 주세요', package: '플레이 스토어 주소를 붙여 넣어 주세요', missing: '스토어에서 찾지 못했어요 · 공개된 앱인지 봐 주세요',
    busy: '잠시 뒤 다시 해 주세요', fail: '스토어를 읽지 못했어요 · 잠시 뒤 다시 해 주세요',
  };
  async function initNew() {
    const box = $('#op-form');
    const editId = isId(qs('edit')) ? qs('edit') : null;
    if (!signedIn()) {
      box.innerHTML = `<section class="panel now op-pad op-gate"><h2>${tr('구글로 시작하면 바로 올릴 수 있어요')}</h2><a href="opinions" class="btn" data-action="signin" data-after="opinion-new">${tr('구글로 시작하기')}${ARROW}</a></section>`;
      return;
    }
    let L, E = null;
    try {
      [L, E] = await Promise.all([api.list(), editId ? api.app(editId) : null]);
    } catch (err) { failed(box, err); return; }
    const me = L.me || {};
    if (editId && !(E && E.mine)) { location.replace('opinions'); return; }
    if (E) {
      $('#op-title').textContent = tr('질문 고치기');
      $('#op-lead').textContent = tr('이미 받은 의견은 그대로 남아요.');
      document.title = `${tr('질문 고치기')} · ${E.name}`;
    } else if (me.app && me.app.open) {
      // 한 번에 한 앱
      box.innerHTML = `<section class="panel now op-pad op-gate"><div class="op-next">${icon(me.app)}<div><b translate="no">${esc(me.app.name)}</b><span class="muted">${tr('지금 의견을 받고 있어요')}</span></div></div><p class="op-note">${tr('한 번에 한 앱만 받을 수 있어요. 받은 의견은 멈춰도 남아요.')}</p>`
        + `<div class="op-gact"><a href="opinion?a=${esc(me.app.id)}" class="btn">${tr('받은 의견 보기')}${ARROW}</a><button type="button" class="btn2" id="op-swap">${tr('멈추고 다른 앱 올리기')}</button></div></section>`;
      $('#op-swap').addEventListener('click', async (e) => {
        e.target.disabled = true;
        try { await api.stop(me.app.id, true); initNew(); } catch (err) { e.target.disabled = false; toast(saveError(err, '저장')); }
      });
      return;
    }
    const S = { page: E, kind: E ? E.kind : 'look', open: -1, busy: false, err: '', pkg: E ? E.package_name : '' };
    // 질문 줄: b는 기본 질문 자리(0 · 1), t가 null이면 기본 질문 그대로, 글이면 내가 쓴 것
    S.rows = E ? E.questions.map((q) => (q.k === 'own' ? { t: q.t } : { b: BASE[E.kind].indexOf(q.k), t: null })) : [{ b: 0, t: null }, { b: 1, t: null }];
    const most = () => KIND[S.kind][2];
    const rows = () => S.rows.slice(0, most());
    const textOf = (r) => (r.t === null ? ASK[BASE[S.kind][r.b]].t : r.t);
    const shown = (r) => (r.t === null ? tr(textOf(r)) : KNOWN.has(r.t) ? tr(r.t) : own(r.t));
    const noteOf = (r) => (r.t === null ? tr(ASK[BASE[S.kind][r.b]].d) : tr('한 줄로 답해요'));
    const lab = (n, t, right = '') => `<div class="op-lab">${mono(n)}<b>${t}</b>${right}</div>`;
    const need = E ? 0 : me.need;
    const mustGive = need > 0 && me.can >= need;

    box.innerHTML = `<div class="op-two e"><form class="panel now op-pad op-reg" id="op-reg" novalidate>${E ? '' : `<div class="op-sec">${lab('01', tr('스토어 주소'))}`
      + `<input class="field mono" id="op-url" type="text" inputmode="url" autocomplete="off" spellcheck="false" maxlength="400" placeholder="play.google.com/store/apps/details?id=…" aria-label="${tr('스토어 주소')}" aria-describedby="op-st"><div id="op-st" role="status"></div>`
      + ((me.mine || []).length ? `<div class="op-mine"><span class="muted">${tr('안드메이트로 출시한 앱')}</span>${me.mine.slice(0, 4).map((m) => `<button type="button" class="btn2 sm" data-pkg="${esc(m.package_name)}" translate="no">${esc(m.app)}</button>`).join('')}</div>` : '') + '</div>'}`
      + `<div class="op-sec">${lab(E ? '01' : '02', tr('받을 의견'))}<div class="op-kinds" id="op-kinds" role="group" aria-label="${tr('받을 의견')}"></div></div>`
      + `<div class="op-sec">${lab(E ? '02' : '03', tr('질문'), '<span class="op-cnt mono" id="op-cnt"></span>')}<div class="op-qs" id="op-qs"></div></div>`
      + '<p class="hint amber op-err" id="op-err" role="alert" hidden></p>'
      + `<button type="submit" class="btn" id="op-go">${E ? tr('저장') : mustGive ? tr('올리고 의견 {n}개 주기', { n: need }) : tr('올리기')}${E ? '' : ARROW}</button>`
      + (E ? '' : `<p class="hint">${tr('내가 만든 앱만 올려 주세요. 앱 이름 · 그림 · 질문과 내 이름({name})은 누구에게나 보여요.', { name: own(myName()) })}</p>`)
      + `</form><section class="panel op-pad op-prev"><p class="op-cap">${tr('의견 주는 사람에게 이렇게 보여요')}</p><div id="op-pv"></div>`
      + `<div class="op-oks"><span>${CHECK}${tr('답은 나만 봐요')}</span><span>${CHECK}${tr('언제든 멈출 수 있어요')}</span></div></section></div>`;

    const drawStatus = () => {
      const el = $('#op-st');
      if (!el) return;
      el.className = `op-st${S.err ? ' amber' : ''}`;
      el.innerHTML = S.busy ? tr('스토어에서 가져오는 중…') : S.err ? tr(STORE_ERR[S.err] || STORE_ERR.fail)
        : S.page ? `${CHECK}<span>${tr('{app} · 이름과 그림을 가져왔어요', { app: own(S.page.name) })}</span>` : `<span class="dim">${tr('플레이 스토어 앱 페이지 주소를 붙여 넣어요')}</span>`;
    };
    const drawPreview = () => {
      const p = S.page;
      $('#op-pv').innerHTML = `<div class="op-pvh">${p ? icon(p, 'big') : '<span class="tile op-ic big"></span>'}<div><b translate="no">${p ? esc(p.name) : '—'}</b><span class="muted">${tr('{owner}님 앱', { owner: own(myName()) })}</span></div><span class="op-pvk"><b>${tr(KIND[S.kind][0])}</b><span class="muted">${tr(KIND[S.kind][1])}</span></span></div>`
        + `<div class="op-pvs">${p ? paper(p, false) : `<p>${tr('주소를 넣으면 스토어 화면이 여기 보여요')}</p>`}</div>`
        + `<ol class="op-pvq">${rows().map((r, i) => `<li>${mono(i + 1)}<div><b>${r.t === '' ? tr('아직 안 적었어요') : shown(r)}</b><span class="muted">${noteOf(r)}</span></div></li>`).join('')}</ol>`;
    };
    const drawQs = (focus) => {
      const R = rows();
      $('#op-cnt').innerHTML = `${R.length}<span class="dim">/${most()}</span>`;
      $('#op-kinds').innerHTML = Object.keys(KIND).map((k) => `<button type="button" data-kind="${k}" aria-pressed="${k === S.kind}"><b><i aria-hidden="true"></i>${tr(KIND[k][0])}</b><span class="muted">${tr(KIND[k][1])}</span></button>`).join('');
      const used = R.map(textOf);
      $('#op-qs').innerHTML = R.map((r, i) => {
        if (S.open !== i) {
          return `<div class="op-qr">${mono(i + 1)}<div><b>${r.t === '' ? tr('아직 안 적었어요') : shown(r)}</b><span class="muted">${noteOf(r)}</span></div><span class="op-qb"><button type="button" class="tlink" data-ed="${i}">${tr('바꾸기')}</button>${R.length > 1 ? `<button type="button" class="tlink" data-rm="${i}">${tr('빼기')}</button>` : ''}</span></div>`;
        }
        const ideas = IDEAS[S.kind].filter((t) => t === r.t || !used.includes(t)).slice(0, 3);
        return `<div class="op-qe"><div class="op-lab">${mono(i + 1)}<b>${tr(r.b != null ? '질문 바꾸기' : '묻고 싶은 것')}</b><span class="mono dim" id="op-len">${[...(r.t === null ? tr(textOf(r)) : r.t)].length}/80</span></div>`
          + `<textarea class="area" id="op-qt" rows="2" maxlength="80" aria-label="${tr('질문')}" translate="no">${esc(r.t === null ? tr(textOf(r)) : r.t)}</textarea>`
          + (ideas.length ? `<p class="hint">${tr('이런 질문은 어때요?')}</p><div class="op-ideas">${ideas.map((t) => `<button type="button" data-idea="${esc(t)}" aria-pressed="${t === r.t}">${tr(t)}</button>`).join('')}</div>` : '')
          + `<div class="op-qf"><span class="hint">${tr('별점 · 리뷰 부탁은 안 돼요')}</span>${r.b != null && r.t !== null ? `<button type="button" class="tlink" data-base="${i}">${tr('기본 질문으로')}</button>` : ''}<button type="button" class="btn2 sm" data-ok>${tr('다 됐어요')}</button></div></div>`;
      }).join('') + (R.length < most() ? `<button type="button" class="op-qadd" data-add><i aria-hidden="true">+</i>${tr('질문 넣기')}</button>` : '');
      drawPreview();
      if (focus) $(focus)?.focus();
    };
    // 열린 칸 닫기: 비었으면 빼고, 안 되는 글이면 열어 둔 채 알려 준다
    const shut = () => {
      const r = S.rows[S.open];
      if (!r) { S.open = -1; return true; }
      const t = String(r.t === null ? '' : r.t).replace(/\s+/g, ' ').trim();
      let w = '';
      if (r.t !== null) {
        r.t = t;
        if (!t && r.b != null) r.t = null; // 비우면 기본 질문으로
        else if (!t && S.rows.length > 1) S.rows.splice(S.open, 1);
        else if (thin(t, 4)) w = '질문을 조금만 더 길게 적어 주세요';
        else if (begs(t)) w = '별점 · 리뷰를 부탁하는 질문은 넣을 수 없어요';
        else if (links(t)) w = '질문에 링크는 넣을 수 없어요';
        else if (rows().some((o, i) => i !== S.open && textOf(o) === t)) w = '같은 질문이 두 번 있어요';
      }
      say(w);
      if (!w) S.open = -1;
      return !w;
    };
    const say = (w) => { const el = $('#op-err'); el.textContent = w ? tr(w) : ''; el.hidden = !w; };

    let turnNo = 0;
    const fetchStore = async (pkg) => {
      if (pkg === S.pkg && (S.page || S.busy)) return;
      const no = ++turnNo;
      Object.assign(S, { pkg, page: null, busy: true, err: '' });
      drawStatus();
      let r;
      try { r = await api.store(pkg); } catch (err) { console.warn('스토어 정보를 읽지 못했어요', err); r = { error: 'fail' }; }
      if (no !== turnNo) return; // 그 사이 주소를 바꿨다
      Object.assign(S, { busy: false, page: r.page || null, err: r.page ? '' : r.error || 'fail' });
      say('');
      drawStatus();
      drawPreview();
    };
    const reg = $('#op-reg');
    let t0;
    const readUrl = (now) => {
      const v = $('#op-url').value;
      const p = pkgOf(v);
      clearTimeout(t0);
      if (p) { t0 = setTimeout(() => fetchStore(p), now ? 0 : 500); return; }
      turnNo += 1;
      Object.assign(S, { pkg: '', page: null, busy: false, err: v.trim() && now ? 'package' : '' });
      drawStatus();
      drawPreview();
    };
    reg.addEventListener('input', (e) => {
      if (e.target.id === 'op-url') readUrl(false);
      if (e.target.id === 'op-qt') {
        S.rows[S.open].t = e.target.value;
        $('#op-len').textContent = `${[...e.target.value].length}/80`;
        say('');
        drawPreview();
      }
    });
    reg.addEventListener('change', (e) => { if (e.target.id === 'op-url') readUrl(true); });
    reg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.type === 'submit') return;
      if (b.dataset.pkg) { $('#op-url').value = `play.google.com/store/apps/details?id=${b.dataset.pkg}`; readUrl(true); return; }
      if (b.dataset.idea) { S.rows[S.open].t = b.dataset.idea; say(''); drawQs('#op-qt'); return; }
      if (b.dataset.base) { S.rows[S.open].t = null; S.open = -1; say(''); drawQs(); return; }
      if (b.dataset.rm) {
        const r = rows()[Number(b.dataset.rm)];
        if (S.open >= 0 && !shut()) return;
        const at = S.rows.indexOf(r);
        if (at >= 0 && S.rows.length > 1) S.rows.splice(at, 1);
        drawQs();
        return;
      }
      const keepRow = b.dataset.ed ? rows()[Number(b.dataset.ed)] : null;
      if (S.open >= 0 && !shut()) return;
      if (b.dataset.kind) { S.kind = b.dataset.kind; drawQs(`[data-kind="${S.kind}"]`); return; }
      if (keepRow) { S.open = S.rows.indexOf(keepRow); drawQs('#op-qt'); return; }
      if ('add' in b.dataset) {
        // 뺀 기본 질문이 있으면 그것부터 되돌린다
        const gone = [0, 1].find((x) => !S.rows.some((r) => r.b === x));
        if (gone != null) { S.rows.splice(gone === 0 ? 0 : Math.min(1, S.rows.length), 0, { b: gone, t: null }); drawQs(); return; }
        S.rows.splice(rows().length, 0, { t: '' });
        S.open = rows().length - 1;
        drawQs('#op-qt');
        return;
      }
      drawQs();
    });
    reg.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (document.activeElement && document.activeElement.id === 'op-url' && !S.page) { readUrl(true); return; } // 주소 칸에서 Enter
      if (S.open >= 0) { if (!shut()) return; drawQs(); }
      if (!S.page) { say(S.busy ? '스토어에서 가져오는 중이에요' : '스토어 주소를 넣어 주세요'); $('#op-url').focus(); return; }
      const q = rows().map((r) => (r.t === null ? { k: BASE[S.kind][r.b] } : { k: 'own', t: r.t }));
      const go = $('#op-go');
      go.disabled = true;
      try {
        if (E) {
          await api.edit(E.id, S.kind, q);
          toastNext(tr('질문을 고쳤어요'), `opinion?a=${E.id}`);
          return;
        }
        await api.open(S.page.package_name, S.kind, q);
        // 쓰는 사이 다른 앱이 올라왔을 수 있어 새로 읽고 정한다(못 읽으면 열 때 본 값으로)
        const now = live ? await api.list().catch(() => null) : null;
        const left = now && now.me ? now.me.need : mustGive ? need : 0;
        const to = ((now || L).items || []).find((x) => !x.done);
        if (left > 0 && to) toastNext(tr('올렸어요 · 의견 {n}개를 주면 목록에 떠요', { n: left }), `opinion?a=${to.id}`);
        else toastNext(tr('올렸어요 · 지금 목록에 보여요'), 'opinions');
      } catch (err) {
        go.disabled = false;
        const el = $('#op-err');
        el.textContent = saveError(err, '저장');
        el.hidden = false;
      }
    });
    drawStatus();
    drawQs();
  }

  return { opinions: initList, opinion: initApp, 'opinion-new': initNew };
};
