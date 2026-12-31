#!/usr/bin/env node
// 앱마다 공개 쪽(2026-12-11 경쟁 비교 개선점 2번 → 사용자 '앱 공개 쪽부터'): https://andmate.app/apps/<패키지명>
// - 사이트 폴더의 app.html(앱 상세)을 틀로 apps/<패키지명>.html을 만든다.
//   머리: 앱 이름·소개·아이콘과 대표 주소. 검색 결과와 카톡 같은 링크 미리보기는 JS를 돌리지 않아서 HTML에 바로 적는다.
//   몸: 이름과 소개(data-static). JS 없이 읽는 수집기용이고, JS가 도는 브라우저에서는 숨긴 채 andmate.js가 늘 그리던 대로 그린다.
//   body data-r: 요청 id. andmate.js가 이걸로 public_app()을 읽어 참여·모집 현황을 그린다.
// - 공유 주소 s/<패키지명>.html(2026-12-26, 아래 buildShare): 모집 글에 넣는 링크. 폰 앱이 있으면 폰 앱이 열리고(앱 링크), 없으면 apps/<패키지명>으로 넘긴다.
// - apps/index.json: 쪽이 있는 앱의 요청 id → 패키지명. andmate.js가 링크와 공유 주소를 이 주소로 바꾼다. 사이트맵 날짜도 여기 둔다.
// - sitemap.xml의 apps/ 줄을 맞춘다. 날짜는 이름·소개·아이콘이 바뀐 날(틀만 바뀐 날은 그대로).
// - 지운 앱(목록에서 빠진 앱)의 쪽은 지운다.
// - 품앗이 모집(browse.html과 정적 영어판 · 일본어판)의 <!--apps:s--> ~ <!--apps:e--> 사이에 앱 이름 링크를 채운다(2026-12-24, 아래 writeNames).
// - 첫 화면(index.html · en.html · ja.html)의 굵은 줄 '첫 앱을 올린 n명 중 m명이 2일 안에 12명을 모았습니다'를 서버 public_first12()로 새로 적는다(2026-12-27, 아래 writeFirst12).
//   그 아래 '자주 묻는 것'의 #hq12(같은 셈) · #hqapps(지금까지 모집한 앱 수)도 날짜와 함께 적는다(2026-12-29, 아래 writeHome).
// 목록은 서버 public_app_pages()(모집을 시작했고 지우지 않은 앱)이고, 서버 주소와 publishable 키는 <사이트 폴더>/assets/config.js에서 읽는다.
// 서버를 못 읽으면 쪽은 그대로 두고 사이트맵만 지난 목록(apps/index.json)으로 맞춘다.
// 쓰는 곳: scripts/prod/deploy-web.sh(웹을 올릴 때), 웹 저장소 GitHub Actions(.github/workflows/app-pages.yml, 30분마다).
//   웹 저장소에는 deploy-web.sh가 이 파일을 .github/app-pages.js로 복사해 둔다. 고칠 때는 이 파일을 고치고 웹을 올린다.
// 쓰기: node scripts/prod/build-app-pages.js <사이트 폴더> [--no-sitemap]
//   맥 안 확인: node scripts/prod/build-app-pages.js web --no-sitemap  (web/apps/는 깃에 넣지 않고, 올릴 때도 빼고 새로 만든다.
//   이때는 사이트맵도 품앗이 모집의 이름 목록도 첫 화면 숫자도 안 건드린다: 원본 web/에 앱 이름이나 그날 숫자가 적히지 않게)
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = 'https://andmate.app';
const args = process.argv.slice(2);
const dir = path.resolve(args.find((a) => !a.startsWith('--')) || '.');
const noSitemap = args.includes('--no-sitemap');
const OUT = path.join(dir, 'apps');
const SHARE = path.join(dir, 's');
const MANIFEST = path.join(OUT, 'index.json');
// 패키지명은 서버가 소문자로 준다. 파일 이름이 되니 여기서 한 번 더 모양을 본다(서버 apps 표와 같은 모양, 소문자만)
const PKG = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ICON = /^[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,80}$/; // apps.icon_path와 같은 모양
const pngOf = (p) => p.replace(/\.webp$/, '.png'); // 화면용 WebP 옆에 같은 이름의 원본 PNG가 있다(2026-12-22)

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// 한 줄로 모아(줄바꿈·여러 칸은 한 칸) n글자까지. 글자는 사람이 보는 글자로 센다(이모지 하나 = 1)
const cut = (s, n) => {
  const a = Array.from(String(s || '').replace(/\s+/g, ' ').trim());
  return a.length > n ? `${a.slice(0, n - 1).join('').trim()}…` : a.join('');
};
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜

function readConfig() {
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'assets', 'config.js'), 'utf8'), box, { timeout: 1000 });
  return box.window.ANDMATE_CONFIG || {};
}

async function rpc(cfg, name) {
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${name} ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function loadRows(cfg) {
  const rows = await rpc(cfg, 'public_app_pages');
  if (!Array.isArray(rows)) throw new Error('public_app_pages가 목록을 주지 않았어요');
  return rows;
}

function readManifest() {
  try {
    const list = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    return Array.isArray(list) ? list.filter((x) => x && UUID.test(x.r || '') && PKG.test(x.p || '')) : [];
  } catch (e) {
    return [];
  }
}

// app.html 한 곳을 바꾼다. 틀이 바뀌어 못 찾으면 멈춘다(반쯤 바뀐 쪽을 올리지 않게).
// 바꿀 글은 늘 함수로 넣는다(이름·소개에 $가 있어도 그대로 들어가게)
function swap(html, re, to) {
  if (!re.test(html)) throw new Error(`app.html에서 못 찾았어요: ${re}`);
  return html.replace(re, typeof to === 'function' ? to : () => to);
}

function buildPage(tpl, x, iconBase) {
  const url = `${SITE}/apps/${x.package}`;
  const name = String(x.app).trim();
  const intro = String(x.intro || '').trim();
  const icon = x.icon_path && ICON.test(x.icon_path) ? iconBase + x.icon_path : '';
  const og = pngOf(icon); // 링크 미리보기는 원본 PNG로(WebP를 못 읽는 메신저가 있을 수 있다)
  const title = `${name} 테스터 모집 · 구글 플레이 비공개 테스트 · 안드메이트`;
  const desc = intro
    ? `${cut(intro, 110)} · 구글 플레이 비공개 테스트 테스터 모집`
    : `${name} 개발자가 구글 플레이 비공개 테스트 테스터를 모집하고 있습니다. 설치한 뒤 출시 심사가 끝날 때까지 그대로 두면 됩니다.`;
  const ogDesc = intro ? cut(intro, 100) : '설치한 뒤 출시 심사가 끝날 때까지 그대로 두면 됩니다. 먼저 테스트하면 그 개발자가 내 앱을 설치해 갚습니다.';
  const tile = icon ? `<img src="${esc(icon)}" alt="" width="64" height="64">` : esc(Array.from(name)[0] || '?');

  // 앱 이름·소개가 든 머리 글은 사람이 쓴 글이라 translate="no"(영어 화면 번역기 i18n.js가 건드리지 않게)
  let h = tpl;
  h = swap(h, /<meta charset="utf-8">/, '<meta charset="utf-8">\n'
    + '<!-- 이 파일은 scripts/prod/build-app-pages.js가 app.html을 틀로 만든다(웹을 올릴 때 · 30분마다). 여기서 고치지 않는다 -->\n'
    + '<base href="/">'); // /apps/ 아래에서도 assets·링크가 사이트 맨 위를 기준으로(404.html과 같다)
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  h = swap(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}" translate="no">\n<link rel="canonical" href="${url}">`);
  // app.html(app?r=)은 noindex, 이 쪽은 검색에 나온다(그 설명 한 줄도 뺀다)
  h = h.replace(/<!--[^\n]*noindex[^\n]*-->\n/g, '').replace(/<meta name="robots" content="[^"]*">\n?/g, '');
  h = swap(h, /<meta property="og:title" content="[^"]*">/, `<meta property="og:url" content="${url}">\n<meta property="og:title" content="${esc(`${name} · 비공개 테스트 테스터 모집`)}" translate="no">`);
  h = swap(h, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(ogDesc)}" translate="no">`);
  if (icon) {
    // 아이콘은 192×192(웹 앱 등록에서 줄여 올림). 작은 네모 미리보기로
    h = swap(h, /<meta property="og:image" content="[^"]*">(\n<meta property="og:image:[a-z]+" content="[^"]*">)*/,
      `<meta property="og:image" content="${esc(og)}">\n<meta property="og:image:width" content="192">\n<meta property="og:image:height" content="192">\n<meta property="og:image:alt" content="${esc(`${name} 아이콘`)}" translate="no">`);
    h = swap(h, /<meta name="twitter:card" content="[^"]*">/, '<meta name="twitter:card" content="summary">');
  }
  h = swap(h, /<body data-page="app">/, `<body data-page="app" data-r="${x.request_id}">`);
  h = swap(h, /<b id="crumb-app">[^<]*<\/b>/, `<b id="crumb-app"><bdi translate="no">${esc(name)}</bdi></b>`);
  h = swap(h, /(<section class="app-head[^"]*" id="head"[^>]*>)<\/section>/, (m, open) => open
    + `<span class="tile" aria-hidden="true" translate="no" data-static>${tile}</span>`
    + `<div style="min-width:0" data-static><h1 translate="no">${esc(name)}</h1><div class="sub">구글 플레이 비공개 테스트 · 테스터 모집</div></div>`
    + '</section>');
  h = swap(h, /<div class="stack" id="main"><\/div>/, '<div class="stack" id="main">'
    + '<section class="panel" aria-label="앱 소개" style="padding:26px 30px 28px" data-static><div class="intro-top"><div class="label">앱 소개</div></div>'
    + (intro ? `<p class="intro" translate="no">${esc(intro)}</p>` : '<p class="intro empty">아직 앱 소개가 없습니다.</p>')
    + '</section></div>');
  return h;
}

// 공유 주소 쪽(2026-12-26): 링크 미리보기(메신저는 JS를 안 돌린다)에 쓰는 머리는 공개 쪽 것을 그대로 옮기고, 열면 바로 공개 쪽으로 넘긴다.
// 폰 앱은 s/만 앱 링크로 받는다: apps/를 받으면 폰 크롬으로 품앗이 모집을 보다가 카드를 누를 때마다 폰 앱으로 튕긴다.
// 대표 주소가 apps/라 검색에는 공개 쪽만 나온다(사이트맵에도 안 넣는다)
function buildShare(page, pkg) {
  const head = page.slice(0, page.indexOf('</head>')).split('\n')
    .filter((l) => /^<(title>|meta name="(description|viewport|theme-color|twitter:[a-z]+)"|meta property="og:|link rel="canonical")/.test(l));
  if (!head.some((l) => l.startsWith('<title>')) || !head.some((l) => l.includes('og:title')) || !head.some((l) => l.includes('rel="canonical"'))) {
    throw new Error(`공유 주소에 옮길 머리를 못 찾았어요: ${pkg}`);
  }
  return '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n'
    + '<!-- 이 파일은 scripts/prod/build-app-pages.js가 만든다. 여기서 고치지 않는다 -->\n'
    + head.join('\n')
    + `\n<script>location.replace('/apps/${pkg}' + location.search + location.hash)</script>\n`
    + `<noscript><meta http-equiv="refresh" content="0;url=/apps/${pkg}"></noscript>\n`
    + '<style>body{background:#0B0C0E}a{color:#F4F5F7}</style>\n</head>\n'
    + `<body><noscript><a href="/apps/${pkg}">andmate.app/apps/${pkg}</a></noscript></body>\n</html>\n`;
}

// 사이트맵의 apps/ 줄을 목록대로 다시 적는다(다른 줄은 그대로)
function writeSitemap(list) {
  const f = path.join(dir, 'sitemap.xml');
  let s = fs.readFileSync(f, 'utf8');
  if (!/<\/urlset>/.test(s)) throw new Error('sitemap.xml에 </urlset>이 없어요');
  s = s.replace(/\n {2}<!-- 앱마다 공개 쪽[^\n]*-->/g, '')
    .replace(/\n {2}<url>\n {4}<loc>https:\/\/andmate\.app\/apps\/[^<]*<\/loc>[\s\S]*?\n {2}<\/url>/g, '');
  const rows = list.map((x) => `  <url>\n    <loc>${SITE}/apps/${x.p}</loc>\n    <lastmod>${x.m}</lastmod>\n  </url>`);
  s = s.replace(/\n?<\/urlset>\s*$/, () => (rows.length ? `\n  <!-- 앱마다 공개 쪽(scripts/prod/build-app-pages.js가 넣는다) -->\n${rows.join('\n')}` : '') + '\n</urlset>\n');
  fs.writeFileSync(f, s);
}

// 품앗이 모집의 올라온 앱 이름 목록(2026-12-24 서치 콘솔 점검): 모집 카드는 JS가 그려서 정적 HTML에는 앱 쪽으로 가는 링크가 없었다
// (앱 쪽 155개 가운데 48개가 '발견됨 - 색인 안 됨'). 이름과 링크만 적는다: 주인 이름 · 참여 수는 넣지 않는다.
// 화면에서는 숨겨 두고(data-static) 서버 읽기에 실패했을 때만 andmate.js가 보인다. 같은 목록이면 파일을 다시 쓰지 않는다(30분마다 도는 작업이 빈 커밋을 만들지 않게).
// names: [{ p 패키지명, n 이름(이미 HTML로 바꾼 글) }]. onlyEmpty면 비어 있는 자리만 채운다(서버를 못 읽었을 때 지난 목록으로)
const NAME_FILES = ['browse.html', 'browse.en.html', 'browse.ja.html'];
const NAME_SPOT = /<!--apps:s-->[\s\S]*?<!--apps:e-->/;
function writeNames(names, onlyEmpty) {
  const rows = names.map((x) => `<li><a href="apps/${x.p}" translate="no">${x.n}</a></li>`).join('\n');
  for (const f of NAME_FILES) {
    const file = path.join(dir, f);
    let s;
    try { s = fs.readFileSync(file, 'utf8'); } catch (e) { continue; } // 맥 안에는 영어판 · 일본어판이 없다
    if (!NAME_SPOT.test(s)) { console.warn(`앱 쪽: ${f}에 앱 이름 자리(apps:s ~ apps:e)가 없어요`); continue; }
    if (onlyEmpty && !/<!--apps:s-->\s*<!--apps:e-->/.test(s)) continue;
    const next = s.replace(NAME_SPOT, () => `<!--apps:s-->${rows ? `\n${rows}\n` : ''}<!--apps:e-->`);
    if (next !== s) fs.writeFileSync(file, next);
  }
}
// 이미 만든 쪽에서 앱 이름을 읽는다(서버를 못 읽었을 때). 쪽에 적힌 글 그대로라 다시 바꾸지 않는다
function nameInPage(pkg) {
  try {
    const m = /<b id="crumb-app"><bdi translate="no">([^<]*)<\/bdi><\/b>/.exec(fs.readFileSync(path.join(OUT, `${pkg}.html`), 'utf8'));
    return m ? m[1] : '';
  } catch (e) {
    return '';
  }
}

// 첫 화면 굵은 줄(2026-12-27): 처음 온 사람이 가장 궁금한 '정말 12명이 모이나'에 실제 숫자로 답한다. 검색 · AI 수집기도 읽고 첫 장면부터 보이게
// HTML에 바로 적는다(화면은 서버 답이 오면 지금 숫자로 바꾼다, 2026-12-31 lux.js live12). 센 날짜를 늘 같이 적는다. 하루에 열 번쯤 바뀌고, 같으면 파일을 다시 쓰지 않는다.
// 20명이 안 되거나 열에 여섯이 안 되면 줄을 숨긴다(날짜가 지난 좋은 숫자를 남겨 두지 않는다). 서버를 못 읽으면 적힌 것을 그대로 둔다
const HERO_SPOT = /<b id="h12"[^>]*>[\s\S]*?<\/b>/;
const HERO_FILES = { 'index.html': 'ko', 'en.html': 'en', 'ja.html': 'ja' };
const FIRST12 = {
  ko: (n, ok) => `첫 앱을 올린 ${n}명 중 ${ok}명이 2일 안에 12명을 모았습니다.`,
  en: (n, ok) => `${ok} of ${n} first apps got 12 testers within 2 days.`,
  ja: (n, ok) => `初アプリ${n}個中${ok}個が、2日以内に12人を集めました。`,
};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 12.18~24 · 12.28~1.03 / Dec 18–24 · Dec 28–Jan 3 / 12/18〜24 · 12/28〜1/3
function dayRange(from, to, lang) {
  const [m1, d1] = from.slice(5).split('-').map(Number);
  const [m2, d2] = to.slice(5).split('-').map(Number);
  const two = (x) => String(x).padStart(2, '0');
  if (lang === 'en') return `${MON[m1 - 1]} ${d1}–${m1 === m2 ? '' : `${MON[m2 - 1]} `}${d2}`;
  if (lang === 'ja') return `${m1}/${d1}〜${m1 === m2 ? '' : `${m2}/`}${d2}`;
  return `${m1}.${two(d1)}~${m1 === m2 ? '' : `${m2}.`}${two(d2)}`;
}
function heroHtml(x, lang) {
  if (x.n < 20 || x.ok / x.n < 0.6) return '<b id="h12" hidden></b>';
  const say = (l) => FIRST12[l](x.n, x.ok);
  const days = (l) => dayRange(x.from, x.to, l);
  // 한국어 쪽을 영어 · 일본어로 보는 사람에게는 andmate.js heroLine()이 이 글로 바꾼다
  const other = lang === 'ko' ? ` data-en="${say('en')}|${days('en')}" data-ja="${say('ja')}|${days('ja')}"` : '';
  return `<b id="h12"${other}>${say(lang)} <i class="mono">${days(lang)}</i></b>`;
}
// 첫 화면 '자주 묻는 것'의 두 숫자(2026-12-29): AI가 옛 글의 숫자를 인용하지 않게 날짜와 함께 새로 적는다.
// #hq12는 굵은 줄과 같은 셈(날짜를 풀어 씀), #hqapps는 지금까지 테스터를 모집한 앱 수(public_app_pages 줄 수, 지운 앱은 빠짐)
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function longDay(day, lang, year = true) {
  const [y, m, d] = day.split('-').map(Number);
  if (lang === 'en') return `${MONTH[m - 1]} ${d}${year ? `, ${y}` : ''}`;
  return lang === 'ja' ? `${year ? `${y}年` : ''}${m}月${d}日` : `${year ? `${y}년 ` : ''}${m}월 ${d}일`;
}
function longRange(from, to, lang) {
  const oneYear = from.slice(0, 4) === to.slice(0, 4);
  const dash = { en: '–', ja: '〜' }[lang] || '~';
  if (from.slice(0, 7) === to.slice(0, 7)) {
    const end = Number(to.slice(8));
    if (lang === 'en') return `${longDay(from, lang, false)}–${end}, ${to.slice(0, 4)}`;
    return `${longDay(from, lang).slice(0, -1)}${dash}${end}${lang === 'ja' ? '日' : '일'}`;
  }
  return lang === 'en' ? `${longDay(from, lang, !oneYear)} – ${longDay(to, lang)}` : `${longDay(from, lang)}${dash}${longDay(to, lang, !oneYear)}`;
}
const HOME_SAY = {
  hq12: {
    ko: (x) => `첫 앱을 올린 ${x.n}명 중 ${x.ok}명이 2일 안에 12명을 모았습니다(${longRange(x.from, x.to, 'ko')}).`,
    en: (x) => `${x.ok} of ${x.n} first apps got 12 testers within 2 days (${longRange(x.from, x.to, 'en')}).`,
    ja: (x) => `初アプリ${x.n}個中${x.ok}個が、2日以内に12人を集めました（${longRange(x.from, x.to, 'ja')}）。`,
  },
  hqapps: {
    ko: (x) => `${longDay(x.day, 'ko')}까지 앱 ${x.n}개가 여기서 테스터를 모집했습니다.`,
    en: (x) => `As of ${longDay(x.day, 'en')}, ${x.n} apps have recruited testers here.`,
    ja: (x) => `${longDay(x.day, 'ja')}までに、${x.n}個のアプリがここでテスターを募集しました。`,
  },
};
// x가 null이면 자리를 숨긴다(적힌 옛 숫자를 남겨 두지 않는다)
function writeHome(id, x) {
  const spot = new RegExp(`<span id="${id}"[^>]*>[\\s\\S]*?</span>`);
  for (const [f, lang] of Object.entries(HERO_FILES)) {
    const file = path.join(dir, f);
    let s;
    try { s = fs.readFileSync(file, 'utf8'); } catch (e) { continue; }
    if (!spot.test(s)) { console.warn(`첫 화면: ${f}에 숫자 자리(#${id})가 없어요`); continue; }
    const say = HOME_SAY[id];
    const other = lang === 'ko' && x ? ` data-en="${say.en(x)}" data-ja="${say.ja(x)}"` : '';
    const next = s.replace(spot, () => (x ? `<span id="${id}"${other}>${say[lang](x)}</span>` : `<span id="${id}" hidden></span>`));
    if (next !== s) fs.writeFileSync(file, next);
  }
}
function writeFirst12(x) {
  const day = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  if (!x || !day.test(x.from) || !day.test(x.to) || !Number.isInteger(x.n) || !Number.isInteger(x.ok) || x.n < 0 || x.ok < 0 || x.ok > x.n) {
    console.warn(`첫 화면: 모양이 이상한 숫자라 그대로 둬요(${String(JSON.stringify(x)).slice(0, 120)})`);
    return;
  }
  for (const [f, lang] of Object.entries(HERO_FILES)) {
    const file = path.join(dir, f);
    let s;
    try { s = fs.readFileSync(file, 'utf8'); } catch (e) { continue; } // 맥 안에는 영어판 · 일본어판이 없다
    if (!HERO_SPOT.test(s)) { console.warn(`첫 화면: ${f}에 굵은 줄 자리(#h12)가 없어요`); continue; }
    const next = s.replace(HERO_SPOT, () => heroHtml(x, lang));
    if (next !== s) fs.writeFileSync(file, next);
  }
  writeHome('hq12', x.n < 20 || x.ok / x.n < 0.6 ? null : x);
  console.log(`첫 화면: 첫 앱을 올린 ${x.n}명 중 ${x.ok}명(${x.from} ~ ${x.to})`);
}

async function main() {
  const cfg = readConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseKey) {
    console.log('앱 쪽: config.js가 비어 있어요(예시 모드). 만들지 않아요');
    return;
  }
  if (!noSitemap) {
    try { writeFirst12(await rpc(cfg, 'public_first12')); } catch (err) { console.warn(`첫 화면: 숫자를 못 읽었어요(${err.message}). 적힌 것을 그대로 둬요`); }
  }
  const old = readManifest();
  let rows;
  try {
    rows = await loadRows(cfg);
  } catch (err) {
    console.warn(`앱 쪽: 서버 목록을 못 읽었어요(${err.message}). 쪽은 그대로 두고 사이트맵만 지난 목록으로 맞춰요`);
    if (!noSitemap) {
      writeSitemap(old);
      // 올릴 때는 browse.html을 원본으로 덮어써 이름 자리가 비어 있다: 지난 쪽에 적힌 이름으로 채운다(이미 채워진 파일은 그대로)
      writeNames(old.map((x) => ({ p: x.p, n: nameInPage(x.p) })).filter((x) => x.n), true);
    }
    return;
  }
  const tpl = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
  const iconBase = `${cfg.supabaseUrl}/storage/v1/object/public/app-icons/`;
  const before = new Map(old.map((x) => [x.p, x]));
  const seen = new Set();
  const list = [];
  const names = [];
  let added = 0;
  let changed = 0;
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(SHARE, { recursive: true });
  for (const x of rows) {
    const pkg = String(x.package || '').toLowerCase();
    if (!PKG.test(pkg) || !UUID.test(String(x.request_id || '')) || !String(x.app || '').trim()) {
      console.warn(`앱 쪽: 모양이 이상한 줄을 건너뛰어요(${JSON.stringify(x).slice(0, 120)})`);
      continue;
    }
    if (seen.has(pkg)) continue; // 서버가 막지만 혹시 겹치면 먼저 시작한 앱 하나만
    seen.add(pkg);
    const y = { ...x, package: pkg };
    const hash = crypto.createHash('sha1').update([y.request_id, y.app, y.intro || '', pngOf(y.icon_path || '')].join('\0')).digest('hex').slice(0, 12);
    const was = before.get(pkg);
    list.push({ r: y.request_id, p: pkg, m: was && was.h === hash && was.r === y.request_id ? was.m : today(), h: hash });
    names.push({ p: pkg, n: esc(String(y.app).trim()) });
    const file = path.join(OUT, `${pkg}.html`);
    const html = buildPage(tpl, y, iconBase);
    const share = path.join(SHARE, `${pkg}.html`);
    const stub = buildShare(html, pkg);
    let had = null;
    try { had = fs.readFileSync(share, 'utf8'); } catch (e) { /* 새 쪽 */ }
    if (had !== stub) fs.writeFileSync(share, stub);
    let prev = null;
    try { prev = fs.readFileSync(file, 'utf8'); } catch (e) { /* 새 쪽 */ }
    if (prev === html) continue;
    fs.writeFileSync(file, html);
    if (prev === null) added += 1; else changed += 1;
  }
  let removed = 0;
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith('.html') && !seen.has(f.slice(0, -5))) {
      fs.unlinkSync(path.join(OUT, f));
      removed += 1;
    }
  }
  for (const f of fs.readdirSync(SHARE)) {
    if (f.endsWith('.html') && !seen.has(f.slice(0, -5))) fs.unlinkSync(path.join(SHARE, f));
  }
  list.sort((a, b) => (a.p < b.p ? -1 : a.p > b.p ? 1 : 0));
  fs.writeFileSync(MANIFEST, list.length ? `[\n${list.map((x) => JSON.stringify(x)).join(',\n')}\n]\n` : '[]\n');
  if (!noSitemap) {
    writeHome('hqapps', list.length < 20 ? null : { n: list.length, day: today() });
    writeSitemap(list);
    writeNames(names.reverse()); // 서버는 먼저 시작한 순서로 준다: 새로 올라온 앱이 앞에 오게
  }
  console.log(`앱 쪽 ${list.length}개 (새로 ${added} · 바뀜 ${changed} · 지움 ${removed})`);
}

main().catch((err) => {
  console.error(`앱 쪽을 만들지 못했어요: ${err.stack || err}`);
  process.exit(1);
});
