// 구글 애널리틱스 방문 통계(2026-12-02 사용자 '구글 애널리틱스로 해줘'). 속성 'AndMate', 웹 스트림 andmate.app.
// 공개 사이트(andmate.app)에서만 돈다. 맥 안 서버와 예시 화면에서는 아무것도 보내지 않는다.
// 구글 로그인에서 돌아올 때 주소 뒤에 붙는 로그인 값(#id_token, ?code 같은 것)은 지우고 보낸다.
// 운영자(operators) 방문은 세지 않는다(아래 OFF). 개인정보처리방침 2·4·7·12항에 적어 두었다. START 전에는 켜지지 않는다(방침 변경을 미리 알리는 기간).
(function () {
  var ID = 'G-QM83YD0V8W';
  var START = null; // 예: '2026-12-09T00:00:00+09:00'. null이면 바로 켠다
  var OFF = 'am_ga_off';
  if (location.hostname !== 'andmate.app') return;
  if (START && Date.now() < Date.parse(START)) return;
  // 운영자 방문은 세지 않는다(2026-12-09 사용자 '네, 빼 줘'). 운영자로 로그인하면 andmate.js가 이 브라우저에 OFF를 적는다.
  // 로그인 없이 확인할 때는 주소 뒤에 ?ga=off(끄기)·?ga=on(다시 켜기)를 붙인다.
  var u = new URL(location.href);
  try {
    var ga = u.searchParams.get('ga');
    if (ga === 'off') localStorage.setItem(OFF, '1');
    if (ga === 'on') localStorage.removeItem(OFF);
    if (localStorage.getItem(OFF) === '1') { window['ga-disable-' + ID] = true; return; }
  } catch (e) { /* 저장소를 못 쓰면 그대로 센다 */ }
  u.hash = '';
  ['code', 'state', 'error', 'error_description', 'error_code', 'ga'].forEach(function (k) { u.searchParams.delete(k); });
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID, { page_location: u.href });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
})();
