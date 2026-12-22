// 예시 데이터 — 로그인과 저장(Supabase)을 붙이기 전까지 화면을 채운다.
// 사람, 앱, 숫자는 모두 지어낸 것이다. 시안(디자인 캔버스)과 같은 값을 쓴다.
window.ANDMATE = {
  me: { name: '하늘', email: 'ha•••••@gmail.com', joined: '11월 2일' },
  today: '2026.11.30 월',
  groupEmail: 'andmate-testers@googlegroups.com', // 실제 서비스 구글 그룹(2026-12-01 만듦). 예시 모드가 아니어도 이 주소를 보여 준다

  // 시작하기 · 지금 테스터를 모으는 앱
  recruiting: [
    { request_id: 's1', name: '알람 메모', owner: '바다', testers: 1, seats: 15 },
    { request_id: 's2', name: '단어 카드', owner: '해', testers: 3, seats: 20 },
    { request_id: 's4', name: '식물 물주기', owner: '구름', testers: 7, seats: 30 },
    { request_id: 's5', name: '가계부 한 줄', owner: '달', testers: 10, seats: 15 },
  ],

  // 내 앱 · status: ready(신청 가능) · recruiting(모집 중) · review(심사 중)
  // my_apps() 한 줄 모양(날짜는 오늘 기준으로 만든다)
  myApps: (() => {
    const ago = (d) => new Date(Date.now() - d * 86400000).toISOString();
    const row = (o) => ({ id: null, request_id: null, seats: 20, decided_at: null, launched_at: null, applied_at: null, ready_on: null, ...o });
    return [
      row({ name: '버스 언제 와', package_name: 'kr.sample.buswhen', status: 'ready', started_at: ago(19), testers: 13, done: 13, ready_on: ago(0), created_at: ago(22) }),
      row({ name: '물 한 잔', package_name: 'kr.sample.water', request_id: 'sample', status: 'recruiting', started_at: ago(4), testers: 12, done: 0, ready_on: ago(-12), created_at: ago(5) }),
      row({ name: '하루 한 줄', package_name: 'kr.sample.oneline', status: 'review', started_at: ago(21), testers: 12, done: 12, applied_at: ago(4), created_at: ago(24) }),
      row({ name: '식단 한 컷', package_name: 'kr.sample.mealshot', status: 'done', started_at: ago(27), testers: 12, done: 12, applied_at: ago(8), decided_at: ago(1), created_at: ago(33) }),
    ];
  })(),

  // 품앗이 · 갚을(내가 테스트해 줄 차례) · 받을(내 다음 앱을 해 줄 사람) · 갚는 중
  poomasi: {
    // 갚을 차례에는 갚을 시계(2026-12-10): 그 사람이 내 앱을 설치하고 2일 안. due_at이 지나면 late
    owe: [{ who: '나무', app: '독서 타이머', request_id: 's7', due_at: new Date(Date.now() + 1.21 * 86400000).toISOString(), late: false },
      { who: '바다', count: 2 }], // 바다님은 지금 모집 중인 앱이 없어 '다음 앱이 생기면'(칸 숫자에는 안 셈)
    receive: [{ who: '윤슬', now: true, due_at: new Date(Date.now() + 1.6 * 86400000).toISOString(), late: false }, { who: '새벽', now: false }],
    repaying: [{ who: '별', app: '영수증 정리', days: 3, request_id: 's8', state: 'keeping' },
      { who: '루나', app: '사진 정리', days: 0, request_id: 's3', state: 'todo', due_at: new Date(Date.now() + 0.8 * 86400000).toISOString(), late: false }],
    // 해 준 테스트(14일 채운 것, app_record finished) · 약속 기록
    kept: 3, quit: 0,
    finished: [
      { app: '출근 알람', owner: '바다', done_at: new Date(Date.now() - 2 * 86400000).toISOString(), request_id: 's4', free: true, launched: true, package_name: 'kr.sample.alarm' },
      { app: '물 마시기', owner: '구름', done_at: new Date(Date.now() - 9 * 86400000).toISOString(), request_id: 's5', free: true },
      { app: '하루 한 컷', owner: '솔', done_at: new Date(Date.now() - 15 * 86400000).toISOString(), request_id: 's6', free: false },
    ],
  },

  // 앱 등록 · 테스터 모으기 예시 앱
  newApp: { name: '알뜰 장보기', pkg: 'kr.sample.cartsaver', intro: '장 보기 전에 살 것을 적어 두고, 마트에서 지난번에 산 값과 비교해 주는 앱이에요.' },
  recruit: { count: 20, note: '장보기 목록을 하나 만들어 보고, 불편했던 점을 한 줄로 남겨 주세요.', ask: '지난번 값과 비교하는 화면을 바로 찾았나요?', owe: { who: '나무', app: '독서 타이머', days: 0, request_id: 's7' }, start: { month: 12, day: 14, weekday: '월요일' } },

  // 신청서 초안 · 버스 언제 와
  apply: {
    app: '버스 언제 와',
    stats: [
      { label: { ko: '테스터', en: 'Testers' }, num: 14, unit: { ko: '명', en: '' } },
      { label: { ko: '이어서 테스트한 날', en: 'Days in a row' }, num: 14, unit: { ko: '일', en: '' } },
      { label: { ko: '14일 내내 설치해 둔 사람', en: 'Kept it all 14 days' }, num: 13, unit: { ko: '명', en: '' } },
      { label: { ko: '받은 의견', en: 'Feedback answers' }, num: 9, unit: { ko: '개', en: '' } },
    ],
    questions: [
      {
        key: 'recruit',
        ko: { q: '테스터는 어떻게 모았나요?', a: '안드로이드 개발자들이 서로의 앱을 테스트해 주는 서비스(안드메이트)에서 테스터 14명을 모았어요. 14일 동안 이어서 비공개 테스트를 했어요.', src: '기록에서 가져온 내용이에요 · 테스터 수, 참여 기간' },
        en: { q: 'How did you recruit testers?', a: 'We recruited 14 testers through AndMate, a service where Android developers test each other\'s apps. The closed test ran for 14 days in a row.', src: 'From your records · tester count, test period' },
      },
      {
        key: 'took_part',
        ko: { q: '테스터들은 어떻게 참여했나요?', a: '14명 가운데 13명은 14일 내내 앱을 설치해 두었고, 9명은 써 본 뒤 어땠는지 답했어요. 얼마나 써 봤는지 답한 9명 가운데 7명은 주요 기능을 끝까지 쓰거나 여러 번 썼어요.', src: '기록에서 가져온 내용이에요 · 설치 기록, 한 줄 의견', tip: '콘솔은 테스터가 써 본 기능도 물어요 · 붙여 넣은 뒤 한 줄 덧붙여요' },
        en: { q: 'How did testers take part?', a: '13 of the 14 testers kept the app installed for all 14 days, and 9 told us how it went after trying it. Of the 9 who said how much they used it, 7 used a main feature end to end or used it several times.', src: 'From your records · installs, one-line comments', tip: 'The console also asks which features testers used · Add a line after pasting' },
      },
      {
        key: 'feedback',
        ko: { q: '테스터에게서 어떤 의견을 받았나요?', a: '테스트 중에 안드메이트 테스트 화면으로 써 보니 어땠는지 물었고(앱에 맞춘 질문 \'자주 타는 버스를 바로 찾았나요?\'도 함께), 9명이 답했어요. 그 가운데 5명은 문제가 없었다고, 1명은 오류나 멈춤이 있었다고, 3명은 헷갈린 곳이 있었다고 답했어요. 문제가 생긴 곳으로는 \'출발 알림을 켜고 앱을 닫았을 때\' 같은 것을 알려 줬어요. 남긴 의견으로는 \'도착 시간이 1분씩 늦게 보여요.\', \'자주 가는 정류장을 맨 위에 두고 싶어요.\' 같은 것이 있었어요. 의견 2개에는 직접 답장했어요.', src: '받은 의견 9개에서 가져왔어요' },
        en: { q: 'What feedback did you receive?', a: 'During the test, AndMate\'s test page asked testers how the app went (along with our own question, "Did you find your usual bus right away?"), and 9 answered. 5 had no problems, 1 hit an error or freeze and 3 found something confusing. Where things went wrong, they told us: "After turning on departure alerts and closing the app". Comments included "Arrival times show about a minute late." and "I want my usual stops at the top." We replied to 2 of them.', src: 'From the 9 answers you received' },
      },
      {
        // 출시 진행에서 '고쳤어요'로 적은 의견으로 만든 답(2026-12-14)
        key: 'fix',
        ko: { q: '테스트 뒤에 무엇을 고쳤나요?', a: '테스터 의견 2개를 보고 앱을 고쳤어요(1.0.3에 반영). 고친 의견은 \'도착 시간이 1분씩 늦게 보여요.\', \'자주 가는 정류장을 맨 위에 두고 싶어요.\' 같은 것이었어요.', src: '\'고쳤어요\'로 적은 의견 2개에서 가져왔어요', tip: '무엇을 어떻게 고쳤는지 한 줄 덧붙이면 좋아요' },
        en: { q: 'What did you change after the test?', a: 'We fixed 2 issues raised by testers (shipped in 1.0.3). For example: "Arrival times show about a minute late." and "I want my usual stops at the top."', src: 'From the 2 comments you marked as fixed', tip: 'Add a line on what you changed and how' },
      },
      {
        key: 'ease',
        choice: true,
        ko: { q: '테스터를 모으기는 얼마나 쉬웠나요?', a: '요청을 올린 뒤 9일 만에 테스터 12명이 모였어요', src: '기록에서 가져온 내용이에요 · 모집 기간' },
        en: { q: 'How easy was it to recruit testers?', a: '12 testers joined within 9 days of posting the request', src: 'From your records · recruiting period' },
      },
      { key: 'who', write: true, ko: { q: '누구를 위한 앱인가요?', ph: '직접 써 주세요', src: '' }, en: { q: 'Who is the app for?', ph: 'Write this yourself', src: '' } },
      { key: 'help', write: true, ko: { q: '사람들에게 어떤 도움이 되나요?', ph: '직접 써 주세요', src: '' }, en: { q: 'How does it help people?', ph: 'Write this yourself', src: '' } },
      { key: 'installs', choice: true, ko: { q: '첫해에 설치가 몇 번쯤 될까요?', a: '' }, en: { q: 'How many installs do you expect in the first year?', a: '' } },
      { key: 'ready', write: true, ko: { q: '출시할 준비가 됐다고 어떻게 판단했나요?', ph: '직접 써 주세요', src: '' }, en: { q: 'How did you decide it is ready to launch?', ph: 'Write this yourself', src: '' } },
    ],
  },

  // 예시 앱 아이콘 자리에 넣는 그림 글자. 실제 앱은 이름 첫 글자를 쓴다.
  marks: {
    '물 한 잔': '💧', '알람 메모': '⏰', '단어 카드': '🗃️', '오늘 뭐 먹지': '🍚', '식물 물주기': '🪴',
    '가계부 한 줄': '💰', '타자 연습': '⌨️', '버스 언제 와': '🚌', '하루 한 줄': '✏️',
  },

  // 내 앱 진행판 · 물 한 잔 (서버 my_progress()와 같은 모양)
  progress: {
    app: { id: 'sample', name: '물 한 잔', package_name: 'kr.sample.water' },
    request: { id: 'sample', status: 'recruiting', seats: 20, keep_open: false, ask: '목표 잔 수를 바꾸는 곳을 바로 찾았나요?', started_at: '2026-11-24T10:00:00+09:00', applied_at: null, testers: 12, done: 0, ready_on: new Date(Date.now() + 12 * 86400000).toISOString() }, // 신청 가능일은 오늘 예시(내 앱 물 한 잔)와 같게 12일 뒤(점검 13)
    participants: [
      // swap: 맞품앗이(2026-12-10 갚을 시계) — due 내 차례(swap_at까지) · late 밀림 · done 갚음 · 없으면 갚을 것 없음
      { who: '나무', joined_at: '2026-11-24T10:00:00+09:00', state: 'keeping', days: 6, commented: true, care: false, kept: 12, quits: 0, version: '1.2.0',
        swap: 'due', swap_at: new Date(Date.now() + 1.21 * 86400000).toISOString(), swap_req: 's7', swap_joined: false },
      { who: '바다', joined_at: '2026-11-25T10:00:00+09:00', state: 'keeping', days: 6, commented: true, care: false, kept: 8, quits: 0, version: '1.2.0', swap: 'done' },
      { who: '해', joined_at: '2026-11-26T10:00:00+09:00', state: 'keeping', days: 5, commented: false, care: false, kept: 3, quits: 1 },
      { who: '구름', joined_at: '2026-11-27T10:00:00+09:00', state: 'keeping', days: 4, commented: true, care: false, kept: 5, quits: 0, install: 'missing', missing_at: '2026-12-02T09:00:00+09:00', swap: 'done' },
      { who: '달', joined_at: '2026-11-27T11:00:00+09:00', state: 'todo', days: 0, commented: false, care: true, kept: 0, quits: 0, id: 'demo-dal' },
      { who: '하람', joined_at: '2026-11-28T10:00:00+09:00', state: 'keeping', days: 3, commented: false, care: false, kept: 9, quits: 0, version: '1.1.0', emulator: true, swap: 'done' },
      { who: '윤슬', joined_at: '2026-11-29T10:00:00+09:00', state: 'keeping', days: 2, commented: false, care: false, kept: 2, quits: 0, version: '1.2.0' },
      { who: '새벽', joined_at: '2026-11-30T09:00:00+09:00', state: 'todo', days: 0, commented: false, care: false, kept: 1, quits: 0, blocked_at: '2026-12-01T10:20:00+09:00' },
      { who: '이슬', joined_at: '2026-11-30T10:00:00+09:00', state: 'keeping', days: 1, commented: false, care: false, kept: 6, quits: 0, swap: 'done' },
      { who: '노을', joined_at: '2026-11-30T11:00:00+09:00', state: 'keeping', days: 1, commented: false, care: false, kept: 4, quits: 0 },
      { who: '다래', joined_at: '2026-11-30T12:00:00+09:00', state: 'keeping', days: 1, commented: false, care: false, kept: 7, quits: 0 },
      { who: '소라', joined_at: '2026-11-30T13:00:00+09:00', state: 'todo', days: 0, commented: false, care: false, kept: 2, quits: 0 },
      { who: '가람', joined_at: '2026-11-26T12:00:00+09:00', state: 'quit', days: 2, commented: false, care: false, kept: 4, quits: 2 },
      // 설치가 안 돼 취소함(2026-12-10): 그만둠과 따로 '설치 안 됨 · 이유'
      { who: '별', joined_at: '2026-11-28T15:00:00+09:00', state: 'quit', days: 0, commented: false, care: false, kept: 3, quits: 0, cant: 'country', cant_device: { country: 'VN', model: 'Samsung SM-A245F', os: '14', api: 34, abi: 'arm64-v8a' } },
      { who: '달', joined_at: '2026-11-29T10:00:00+09:00', state: 'quit', days: 0, commented: false, care: false, kept: 1, quits: 0, cant: 'other', cant_note: '설치 버튼이 회색으로 눌리지 않아요' },
    ],
    comment_count: 5,
    comments: [
      // 한 줄 의견 답장(2026-12-11): id는 참여 id, 답장한 의견엔 reply · replied_at
      // 써 보니 어땠나요 B(2026-12-15): used(open · one · many) · issues(none · confused · slow · bug, 여럿) · what(문제일 때) · device(12월 22일부터), 고쳤어요는 fixed_at · fixed_version
      { id: 'c1', who: '구름', used: 'one', issues: ['confused'], what: '목표 잔 수를 바꾸려고 설정을 찾다가', comment: '목표 잔 수를 바꾸는 곳을 찾기 어려웠어요.', at: '2026-12-01T10:00:00+09:00' },
      { id: 'c4', who: '윤슬', used: 'many', issues: ['none'], comment: null, at: '2026-11-30T21:00:00+09:00' },
      { id: 'c5', who: '하늘', used: 'open', issues: ['slow', 'bug'], what: '첫 화면에서 기록 탭으로 넘어갈 때', device: { country: 'KR', model: 'Samsung SM-A325N', os: '13', api: 33 }, shot: 'demo/c5.jpg', comment: null, at: '2026-11-30T18:00:00+09:00' },
      { id: 'c2', who: '바다', used: 'many', issues: ['none'], comment: '위젯이 있으면 더 자주 쓸 것 같아요.', at: '2026-11-30T10:00:00+09:00' },
      { id: 'c3', who: '나무', used: 'one', issues: ['bug'], what: '알림을 켜 둔 다음 날 아침', fixed_at: '2026-12-02T09:00:00+09:00', fixed_version: '1.2.1', comment: '알림이 두 번 울려요. 한 번이면 좋겠어요.', at: '2026-11-29T10:00:00+09:00', reply: '1.2.1에서 알림을 한 번만 울리게 고쳤어요. 고마워요!', replied_at: '2026-11-30T09:00:00+09:00' },
    ],
    receive: [
      { who: '별', app: '영수증 정리', state: 'done', days: 14 },
      { who: '루나', app: '사진 정리', state: 'keeping', days: 3 },
    ],
  },

  // 테스트 기록 한 장(2026-12-11): 출시 진행 '테스트 기록'(record). andmate.js가 오늘 기준 날짜로 바꿔 서버 my_test_record() 모양을 만든다.
  // b 며칠 전에 테스터가 됨 · q 며칠 전에 그만둠 · v 설치된 버전 · emu 에뮬레이터. 9일 전에 12명이 되고, 앞의 넷은 14일을 채웠다
  record: {
    testers: [
      { who: '나무', b: 17, v: '1.2.1' }, { who: '바다', b: 17, v: '1.2.1' }, { who: '해', b: 16, v: '1.2.0' },
      { who: '구름', b: 15, v: '1.2.1' }, { who: '가람', b: 15, q: 11 }, { who: '하람', b: 13, v: '1.1.0', emu: true },
      { who: '윤슬', b: 13, v: '1.2.1' }, { who: '이슬', b: 12, v: '1.2.1' }, { who: '노을', b: 12, v: '1.2.0' },
      { who: '다래', b: 11, v: '1.2.1' }, { who: '별', b: 10, v: '1.2.1' }, { who: '루나', b: 10, v: '1.2.1', emu: true },
      { who: '새벽', b: 9 }, { who: '소라', b: 7, v: '1.2.1' },
    ],
  },

  // 둘러보기 (서버 public_browse()와 같은 모양, 모자란 순)
  // seen: 앱 주인 최근 접속(2026-12-11, 0 오늘 · 1 어제 · n일 전, 없으면 안 보임. 가계부 한 줄 주인은 없음)
  // 안드메이트로 출시한 앱(2026-12-11, launched 쪽 예시): 지어낸 앱. 주인 이름은 서버도 주지 않는다
  launched: [
    { app: '걸음 수 일기', package_name: 'kr.sample.steps', icon_path: null, intro: '하루 걸음 수를 한 줄 일기와 함께 남겨요.', launched_at: '2026-12-10T15:00:00+09:00', testers: 14 },
    { app: '분리수거 알림', package_name: 'kr.sample.recycle', icon_path: null, intro: '동네 분리수거 요일을 전날 저녁에 알려 줘요.', launched_at: '2026-12-06T11:00:00+09:00', testers: 12 },
    { app: '주차 위치 메모', package_name: 'kr.sample.parking', icon_path: null, intro: '어디에 주차했는지 사진 한 장으로 남겨요.', launched_at: '2026-12-02T10:00:00+09:00', testers: 13 },
  ],
  // 첫 화면 연결 그림(2026-12-21, 서버 public_swap_graph()와 같은 모양, 12월 21일부터. 그 전 날짜로 볼 땐 ?graph=1): 지어낸 앱 · 이름 없는 점 여덟 개,
  // 선은 정해진 차례의 수로 만든다(앱끼리 더 자주 · 서로 설치가 더 많게). n: [앱, 아이콘, 요청 id, 패키지명, 설치해 준 앱] · e: [점, 점, 서로 설치면 1]
  swapGraph: (() => {
    const apps = [['알람 메모', 's1', 4], ['단어 카드', 's2', 0], ['오늘 뭐 먹지', 's3', 12], ['식물 물주기', 's4', 7], ['가계부 한 줄', 's5', 1], ['타자 연습', 's6', 9],
      ['물 한 잔', 'sample', 5], ['독서 타이머', 's7', 6], ['하루 한 줄', 'p1', 8], ['주차 메모', 'p2', 6], ['산책 기록', 'p3', 10], ['습관 체크', 'p4', 3],
      ['소리 일기', 'p5', 2], ['퍼즐 타임', 'p6', 5], ['메모 카드', 'p7', 4]];
    const n = apps.map(([a, r, g]) => [a, null, r, null, g]);
    [['걸음 수 일기', 'kr.sample.steps'], ['분리수거 알림', 'kr.sample.recycle'], ['주차 위치 메모', 'kr.sample.parking']].forEach(([a, p]) => n.push([a, null, null, p, 6]));
    for (let i = 0; i < 8; i += 1) n.push([null, null, null, null, 0]);
    let seed = 11;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const e = [];
    for (let i = 0; i < n.length; i += 1) {
      for (let j = i + 1; j < n.length; j += 1) {
        const both = n[i][0] && n[j][0];
        if (rnd() < (both ? 0.34 : 0.16)) e.push([i, j, rnd() < (both ? 0.7 : 0.3) ? 1 : 0]);
      }
    }
    // 짝 비추기(2026-12-21): 서버 p와 같은 모양 [먼저 설치한 점, 갚은 점, 날, 걸린 시간], 최근 순. 지어낸 날짜 · 시간
    const day = (j) => { const d = new Date(Date.now() - Math.floor(j / 4) * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const p = e.filter((x) => x[2]).reverse().slice(0, 40).map(([a, b], j) => (j % 2 ? [b, a] : [a, b]).concat([day(j), [0, 3, 8, 26, 1, 51][j % 6]]));
    return { n, e, mutual: e.filter((x) => x[2]).length, week: 64, p };
  })(),
  // 출시 준비 중(전 '12명 모였어요') · 지금은 모집 안 해요(2026-12-13 묶음 넷, 처음엔 '테스트 진행 중' 하나, 서버 public_progress()와 같은 모양, 출시에 가까운 순). 지어낸 앱
  // phase: done 심사 통과 · review 출시 심사 중 · ready 14일 끝 · counting 14일 세는 중(day) · paused 모집 멈춤 · full 자리 다 참
  // 출시가 3개 전인 모습은 browse?demo=few
  // 이름은 publicProgress: progress는 위 출시 진행 예시가 쓴다(같은 이름이면 뒤의 것이 덮어 출시 진행 예시가 깨졌다, 2026-12-13)
  // 모집 멈춘 까닭(public_holds, 2026-12-15 A안): 소리 일기는 안 갚은 사람 4명
  holds: [{ request_id: 'p5', hold: 'cap', unpaid: 4 }],
  publicProgress: [
    { request_id: 'p1', app: '하루 한 줄', owner: '봄', icon_path: null, seats: 20, testers: 16, phase: 'review', applied_at: new Date(Date.now() - 86400000).toISOString(), joined: false, mine: false },
    { request_id: 'p2', app: '주차 메모', owner: '제이', icon_path: null, seats: 15, testers: 14, phase: 'ready', joined: false, mine: false },
    { request_id: 'p3', app: '산책 기록', owner: '윤', icon_path: null, seats: 12, testers: 12, phase: 'counting', day: 9, ready_on: new Date(Date.now() + 4.4 * 86400000).toISOString(), joined: false, mine: false },
    { request_id: 'p4', app: '습관 체크', owner: '린', icon_path: null, seats: 12, testers: 12, phase: 'counting', day: 0, ready_on: new Date(Date.now() + 13.6 * 86400000).toISOString(), joined: true, mine: false },
    // 지금은 모집 안 해요(2026-12-13 묶음 넷): 모집 멈춤 · 자리 다 참 · 모집 끝(closed)
    { request_id: 'p5', app: '소리 일기', owner: '단비', icon_path: null, seats: 20, testers: 11, phase: 'paused', joined: false, mine: false },
    { request_id: 'p6', app: '퍼즐 타임', owner: '새벽', icon_path: null, seats: 15, testers: 15, phase: 'full', joined: false, mine: false },
    { request_id: 'p7', app: '메모 카드', owner: '노을', icon_path: null, seats: 20, testers: 9, phase: 'full', closed: true, joined: false, mine: false },
  ],
  browse: [
    // 서로 설치(back_n, 2026-12-14): 서로 앱을 설치한 사람 수라 설치해 준 앱(gave)보다 크지 않다. 약속 어김(late_n)은 따로 센다(back_of는 옛 폰 앱 것)
    // 14일 유지(kept · quit, 2026-12-13 두 칸 A): 14일 채움은 설치해 준 앱(gave) 안에 든다. 둘 다 0이면 카드에 gave가 '설치 중'으로
    { back_n: 3, back_of: 4, request_id: 's1', app: '알람 메모', kr_only: true, gave: 4, kept: 0, quit: 0, seen: 0, late_n: 1, owner: '바다', seats: 15, keep_open: false, started_at: '2026-11-29T10:00:00+09:00', testers: 1, intro: '알람마다 메모를 붙여 두고, 울릴 때 같이 보여 주는 앱이에요.' },
    { back_n: 0, back_of: 2, request_id: 's2', app: '단어 카드', gave: 0, kept: 0, quit: 0, seen: 3, late_n: 2, owner: '해', seats: 20, keep_open: false, started_at: '2026-11-29T09:00:00+09:00', testers: 3, intro: '하루 열 장씩 넘기며 외우는 영어 단어 카드예요.' },
    { back_n: 9, back_of: 9, request_id: 's3', app: '오늘 뭐 먹지', gave: 12, kept: 6, quit: 0, seen: 0, owner: '가을', seats: 20, keep_open: false, started_at: '2026-11-28T10:00:00+09:00', testers: 5, regions: 'kr', intro: '점심 메뉴가 고민될 때 버튼 한 번으로 골라 주는 앱이에요. 회사 근처 식당을 저장해 두고 룰렛처럼 돌려요.' },
    { back_n: 5, back_of: 6, request_id: 's4', app: '식물 물주기', gave: 7, kept: 3, quit: 1, seen: 1, late_n: 1, owner: '구름', seats: 30, keep_open: false, started_at: '2026-11-27T10:00:00+09:00', testers: 7, joined: true, my: { state: 'keeping', days: 5, became: true, missing: false, stop: 6, ready_on: null, applied_at: null, installed: 7 }, intro: '화분마다 물 주는 날을 알려 줘요.' },
    { request_id: 's5', app: '가계부 한 줄', gave: 1, kept: 0, quit: 0, owner: '달', seats: 15, keep_open: false, started_at: '2026-11-25T10:00:00+09:00', testers: 10 },
    { back_n: 8, back_of: 8, request_id: 's6', app: '타자 연습', gave: 9, kept: 5, quit: 0, seen: 0, owner: '하람', seats: 20, keep_open: false, started_at: '2026-11-24T10:00:00+09:00', testers: 11, intro: '짧은 글을 따라 치며 타자 속도를 재요.' },
    // 내 앱(하늘의 물 한 잔): 둘러보기에서 누르면 진행판으로 간다(2026-12-04 B)
    { back_n: 5, back_of: 5, request_id: 'sample', app: '물 한 잔', gave: 5, kept: 2, quit: 0, seen: 0, owner: '하늘', seats: 20, keep_open: false, started_at: '2026-11-24T10:00:00+09:00', testers: 12, intro: '물 마신 잔 수를 하루 목표와 함께 적어요.' },
  ],

  // 모집 중인 앱 갚을 차례(2026-12-14, 서버 app_browse()의 owe와 같은 모양): 품앗이 예시와 같은 나무님 독서 타이머. 2026-12-15부터 ① 맨 앞 카드라 카드 칸(자리 · 기록 · 소개)도 앱 상세 s7과 같게
  browseOwe: [
    { request_id: 's7', app: '독서 타이머', owner: '나무', package_name: 'kr.sample.reading', icon_path: null, their: { app: '물 한 잔', days: 2 }, due_at: new Date(Date.now() + 1.21 * 86400000).toISOString(), late: false,
      seats: 20, testers: 9, started_at: '2026-11-26T10:00:00+09:00', intro: '읽은 쪽수와 시간을 재서 하루 독서량을 막대로 보여 주는 앱이에요.', gave: 6, kept: 5, quit: 0, late_n: 0, seen: 1 },
  ],

  // 업데이트 테스트(2026-12-09, 서버 public_updates()와 같은 모양): 정식 출시한 앱의 새 버전을 3일 써 보고 한 줄 의견.
  // 한 쪽(update.html?t=u1)은 이 줄로 만든다. ?demo=out(로그인 전) · owe(갚을 차례) · group · get(받기 전) · using · note(의견 차례) · done · full · closed · owner
  updates: [
    { test_id: 'u1', app: '출근 알람', package_name: 'kr.sample.alarm', icon_path: null, owner: '바다', version_name: '1.4.0', note: '새로 바꾼 반복 알람 설정을 봐 주세요', seats: 5, joined: 2, started_at: new Date(Date.now() - 86400000).toISOString(), me_joined: false, owe: false, intro: '출근 시간에 맞춰 알람과 날씨를 같이 알려 줘요.' },
    { test_id: 'u2', app: '물 마시기', package_name: 'kr.sample.drink', icon_path: null, owner: '구름', version_name: '2.1.0', note: '', seats: 3, joined: 0, started_at: new Date(Date.now() - 3 * 3600000).toISOString(), me_joined: false, owe: false, intro: '물 마신 잔 수를 하루 목표와 함께 적어요.' },
  ],

  // 앱 상세 (서버 public_app()과 같은 모양). 없는 앱은 둘러보기 줄로 만든다.
  // 예시 모드에서는 주소에 ?demo= 를 붙여 오른쪽 판 상태를 바꿔 볼 수 있다:
  // out(로그인 전) · owe(갚을 차례) · group · tester · install · days · done · quit · full · closed · owner
  detail: {
    s3: {
      request_id: 's3', app: '오늘 뭐 먹지', owner: '가을', seats: 20, testers: 5, started_at: '2026-11-28T10:00:00+09:00',
      intro: '점심 메뉴가 고민될 때 버튼 한 번으로 골라 주는 앱이에요. 회사 근처 식당을 저장해 두고 룰렛처럼 돌려요.',
      note: '점심 한 번 돌려 보고, 고르기 어려웠던 점을 한 줄로 남겨 주세요.',
      open: true, mine: false, app_id: null, installed: 3, kept: 6, quit: 0, received: 7, repaid: 5, late: 0,
    },
    // 갚을 품앗이(나무)·갚는 중(별) 앱. 내 앱 품앗이 판과 테스터 모으기에서 누르면 온다.
    s7: {
      request_id: 's7', app: '독서 타이머', owner: '나무', seats: 20, testers: 9, started_at: '2026-11-26T10:00:00+09:00',
      intro: '읽은 쪽수와 시간을 재서 하루 독서량을 막대로 보여 주는 앱이에요.',
      note: '책 한 권을 등록하고 10분만 재 봐 주세요.',
      open: true, mine: false, app_id: null, kept: 5, quit: 0, received: 4, repaid: 4, late: 0,
    },
    s8: {
      request_id: 's8', app: '영수증 정리', owner: '별', seats: 15, testers: 13, started_at: '2026-11-29T10:00:00+09:00',
      intro: '영수증 사진을 찍으면 날짜와 금액을 읽어 달마다 모아 주는 앱이에요.',
      note: '영수증 한 장만 찍어 보고, 잘못 읽은 곳이 있으면 알려 주세요.',
      open: true, mine: false, app_id: null, kept: 2, quit: 0, received: 3, repaid: 1, late: 0,
    },
  },

  // 운영 현황 (서버 ops_overview()와 같은 모양, 캔버스 '운영 현황' 시안과 같은 숫자). 시각은 지금에서 거꾸로 센다.
  ops: (() => {
    const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
    const row = (kind, today, yesterday, week, days) => ({ kind, today, yesterday, week, days });
    return {
      now: new Date().toISOString(),
      totals: { users: 42, recruiting: 6, testing: 23, inquiries: 3 },
      // 운영 현황 A(2026-12-11 캔버스 opsfeed와 같은 숫자): 지금 챙길 것 · 출시까지 흐름 · 지금 상태 · 이번 주
      dash: {
        todo: {
          asks: 3, reports: 1, waiting: 2, paused: 2, cant: 2, quit: 1, missing: 0,
          waiting_list: [
            { name: '하루 한 줄', icon: null, owner: '별', request_id: 's9', page: true, since: ago(60 * 50) },
            { name: '물 한 잔', icon: null, owner: '새벽', request_id: 's10', page: false, since: ago(60 * 30) },
          ],
          paused_list: [{ name: '단어 카드', icon: null, owner: '해', request_id: 's2', page: false, since: null, why: 'late', unpaid: 1 },
            { name: '영수증 정리', icon: null, owner: '별', request_id: 's8', page: false, since: null, why: 'cap', unpaid: 4 }],
        },
        // 규모: 최근 30일 날마다(2026-12-12)
        scale: {
          from: new Date(Date.now() - 29 * 86400000 + 9 * 3600000).toISOString().slice(0, 10),
          users: [6, 6, 7, 8, 8, 9, 11, 12, 12, 13, 15, 16, 17, 17, 18, 20, 21, 23, 24, 25, 27, 28, 30, 31, 33, 35, 36, 38, 40, 42],
          apps: [2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 10, 11, 12, 12, 13, 13, 14, 15, 15, 16, 16, 17],
          recruiting: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 3, 4, 4, 5, 5, 4, 5, 6, 6, 5, 6, 7, 7, 6, 6, 7, 7, 6, 6],
          testers: [0, 0, 1, 2, 3, 3, 5, 6, 8, 9, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 22, 24, 25, 25, 26, 27, 28, 28, 29],
        },
        funnel: [17, 13, 7, 4, 3, 2, 1],
        // 테스터 14일 채움(2026-12-16): 14일이 최근 30일 안에 끝난 설치 n · 채움 · 그만둠, 앞으로 7일 · 첫 끝나는 때
        kept14: { n: 41, done: 38, quit: 2, next7: 23, next_at: new Date(Date.now() + 0.6 * 86400000).toISOString() },
        now: { recruiting: 6, counting: 3, ready: 1, review: 1 },
        week: {
          from: new Date(Date.now() - 6 * 86400000 + 9 * 3600000).toISOString().slice(0, 10),
          users: 42, bots: 82, bot_signups: 30, signups: 9, signup_days: [0, 1, 2, 1, 1, 1, 3],
          joins: 31, joins_installed: 23, install_days: [2, 3, 4, 3, 5, 4, 2],
          fill_days: 4.5, fill_n: 6, owes: 5, owes_late: 1, empty: 63, to12: 29, phone: 29,
          first48: { n: 8, joined: 5, abroad_n: 3, abroad_joined: 1, by: [{ src: 'reddit', n: 3, joined: 2, abroad_n: 2 }, { src: 'direct', n: 2, joined: 1, abroad_n: 0 }, { src: null, n: 2, joined: 1, abroad_n: 1 }, { src: 'geeknews', n: 1, joined: 1, abroad_n: 0 }] },
        },
      },
      rows: [
        row('signup', 3, 1, 9, [0, 1, 2, 1, 1, 1, 3]),
        row('app', 1, 0, 4, [0, 1, 1, 0, 1, 0, 1]),
        row('recruit', 1, 0, 3, [0, 0, 1, 0, 1, 0, 1]),
        row('join', 5, 2, 17, [1, 2, 3, 2, 2, 2, 5]),
        row('became', 4, 2, 14, [1, 1, 3, 2, 1, 2, 4]),
        row('installed', 3, 1, 11, [0, 1, 2, 2, 2, 1, 3]),
        row('done', 0, 1, 2, [0, 0, 0, 1, 0, 1, 0]),
        row('quit', 0, 0, 1, [0, 0, 1, 0, 0, 0, 0]),
        row('comment', 2, 1, 6, [0, 1, 1, 1, 0, 1, 2]),
      ],
      recent: [
        { kind: 'join', at: ago(8), who: '바다', app: '오늘 뭐 먹지' },
        { kind: 'signup', at: ago(30), who: '하람', app: null },
        { kind: 'installed', at: ago(59), who: '구름', app: '단어 카드' },
        { kind: 'app', at: ago(155), who: '달', app: '가계부 한 줄' },
        { kind: 'comment', at: ago(162), who: '해', app: '알람 메모' },
        { kind: 'recruit', at: ago(200), who: '달', app: '가계부 한 줄' },
        { kind: 'became', at: ago(233), who: '윤슬', app: '식물 물주기' },
        { kind: 'inquiry', at: ago(325), who: 'join', app: null },
      ],
      inquiries: [
        { id: 'q1', created_at: ago(325), topic: 'join', who: '바다', apps: ['오늘 뭐 먹지'], shot_path: 'x/1.png', body: '설치 버튼이 안 보여요. 테스트 페이지에서 계속 기다리라고만 나와요.\n그룹에는 가입했어요.' },
        { id: 'q2', created_at: ago(60 * 26), topic: 'poomasi', who: '구름', apps: null, shot_path: null, body: '갚을 차례가 두 개로 나와요. 하나는 이미 끝낸 것 같아요' },
        // 앱 신고(2026-12-11): 신고한 앱(rapp)과 '모집 내리기'
        { id: 'q3', created_at: ago(60 * 30), topic: 'report', who: '새벽', apps: null, shot_path: null, request_id: 's2',
          rapp: { name: '단어 카드', icon: null, gone: false, down: false }, body: '[spam] 단어 카드 (kr.sample.words)\n설치하면 광고만 떠요' },
      ],
    };
  })(),
  // 운영 · 문의 탭의 답한 문의(2026-12-21, 서버 ops_inquiries('done')의 items와 같은 모양)
  opsAnswered: (() => {
    const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
    return [
      { id: 'q9', created_at: ago(60 * 20), answered_at: ago(60 * 18), topic: 'idea', who: '윤슬', apps: ['식물 물주기'], shot_path: null, body: '모집 중인 앱을 나라별로 거를 수 있으면 좋겠어요', answer: '해외 회원에게는 받을 수 없는 앱을 이미 빼고 보여 드려요. 나라 고르기는 더 살펴볼게요.', by: '하늘', by_me: true },
      { id: 'q8', created_at: ago(60 * 50), answered_at: ago(60 * 47), topic: 'bug', who: '구름', apps: null, shot_path: null, page: '웹 · 오늘', dev: 'Chrome · macOS · 1440', body: '오늘 화면에서 갚을 차례 숫자가 이상해요', answer: '지금 갚을 수 있는 사람만 세도록 고쳤어요.', by: '하늘', by_me: true },
      { id: 'q7', created_at: ago(60 * 80), answered_at: ago(60 * 79), topic: 'other', who: '해', apps: ['알람 메모'], shot_path: null, body: '카톡으로 연락 부탁드려요', answer: null, by: '하늘', by_me: true },
      { id: 'q6', created_at: ago(60 * 100), answered_at: ago(60 * 96), topic: 'report', who: '달', apps: null, shot_path: null, request_id: 's3', rapp: { name: '버스 언제 와', icon: null, gone: false, down: false }, body: '[other] 설명과 다른 앱 같아요', answer: null, by: '하늘', by_me: true },
    ];
  })(),
  // 운영 현황 최근 활동(2026-12-11, 서버 ops_activity()의 items와 같은 모양). 예시는 20개씩 보여서 '더 보기'가 보인다
  opsActivity: (() => {
    const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
    let n = 0;
    const ev = (kind, m, who, target, more) => ({
      kind, key: `${kind}:d${String(++n).padStart(2, '0')}`, at: ago(m), who, me: who === '하늘', target,
      app: null, icon: null, gone: false, owner: null, to_who: null, detail: null, tag: null, req: 's1', ut: null, ...more,
    });
    return [
      ev('installed', 6, '바다', 'app', { app: '오늘 뭐 먹지', owner: '구름', detail: '폰 앱이 확인' }),
      ev('inquiry', 12, '구름', 'ops', { detail: '품앗이 계산 · 갚을 차례가 두 개로 나와요. 하나는 이미 끝낸 것 같아요', req: null }),
      ev('became', 14, '바다', 'app', { app: '오늘 뭐 먹지', owner: '구름' }),
      ev('cancel', 16, '윤슬', 'app', { app: '단어 카드', owner: '해', tag: '갚으러' }),
      ev('join', 18, '바다', 'app', { app: '오늘 뭐 먹지', owner: '구름', tag: '갚으러' }),
      ev('group', 27, '하람', 'group', { req: null }),
      ev('signup', 30, '하람', 'service', { req: null }),
      ev('cant', 45, '윤슬', 'app', { app: '가계부 한 줄', owner: '달', detail: '테스트 버전 없음' }),
      ev('reply', 50, '바다', 'person', { app: '알람 메모', to_who: '해', detail: '“다음 버전에 넣을게요”' }),
      ev('comment', 62, '해', 'app', { app: '알람 메모', owner: '바다', detail: '“알람 소리를 고를 수 있으면 좋겠어요”' }),
      ev('answer', 70, '하늘', 'person', { to_who: '구름', detail: '“이름 창에서 바꿀 수 있어요”', req: null }),
      ev('recruit', 99, '달', 'app', { app: '버스 언제 와', detail: '20명 모집' }),
      ev('page_ok', 100, '달', 'app', { app: '버스 언제 와' }),
      ev('app', 110, '달', 'app', { app: '버스 언제 와', detail: 'kr.sample.bus' }),
      ev('quit', 130, '나무', 'app', { app: '단어 카드', owner: '해', detail: '6일째' }),
      ev('installed', 150, '하늘', 'app', { app: '식물 물주기', owner: '구름', detail: '폰 앱이 확인' }),
      ev('missing', 170, '구름', 'app', { app: '하루 한 줄', owner: '윤슬' }),
      ev('nudge', 190, '구름', 'person', { app: '식물 물주기', to_who: '바다' }),
      ev('report', 220, '해', 'app', { app: '타자 연습', owner: '별', detail: '남의 앱·가짜 · 다른 회사 앱 이름을 그대로 썼어요' }),
      ev('takedown', 230, '하늘', 'app', { app: '무료 코인', gone: true, owner: '별', detail: '광고·도배', req: null }),
      ev('done', 60 * 26, '윤슬', 'app', { app: '물 한 잔', owner: '하늘' }),
      ev('applied', 60 * 27, '구름', 'app', { app: '식물 물주기' }),
      ev('ut_open', 60 * 28, '해', 'app', { app: '단어 카드', detail: '1.3.0 · 5명', req: null, ut: 'u1' }),
      ev('ut_join', 60 * 29, '바다', 'app', { app: '단어 카드', owner: '해', detail: '1.3.0', tag: '갚으러', req: null, ut: 'u1' }),
      ev('ut_got', 60 * 30, '바다', 'app', { app: '단어 카드', owner: '해', detail: '1.3.0', req: null, ut: 'u1' }),
      ev('ut_comment', 60 * 31, '바다', 'app', { app: '단어 카드', owner: '해', detail: '1.3.0 · “목록이 빨라졌어요”', req: null, ut: 'u1' }),
      ev('version', 60 * 32, '하늘', 'app', { app: '물 한 잔', detail: '1.2.1' }),
      ev('installed', 60 * 33, '하람', 'app', { app: '가계부 한 줄', owner: '달', detail: '폰 앱이 확인', tag: '에뮬레이터' }),
      ev('launched', 60 * 34, '윤슬', 'app', { app: '하루 한 줄' }),
      ev('passed', 60 * 35, '윤슬', 'app', { app: '하루 한 줄' }),
      ev('retest', 60 * 50, '별', 'app', { app: '타자 연습' }),
      ev('blocked', 60 * 52, '하람', 'app', { app: '타자 연습', owner: '별' }),
      ev('deleted', 60 * 58, '별', 'app', { app: '메모 한 장', gone: true, req: null }),
      ev('signup', 60 * 62, '별', 'service', { req: null }),
    ];
  })(),
  // 머리 메뉴 숫자(2026-12-10): 예시 모드는 운영자처럼 '운영'이 보이고, 도움말에 새 답 하나
  badges: { op: 3, answers: 1, opinions: 1 }, // op = 운영 현황 예시의 답할 문의 수(3)와 같게(점검 13)
  // 도움말 내 문의(2026-12-10)
  myInquiries: (() => {
    const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
    return [
      { id: 'm1', created_at: ago(60 * 20), topic: 'join', body: '테스터 되기를 눌렀는데 앱을 찾을 수 없다고 나와요', answer: '구글 그룹에 가입한 계정으로 테스트 페이지를 열어 주세요. 가입하고 몇 분 지나야 보이기도 해요.', answered_at: ago(60 * 3), new: true },
      { id: 'm2', created_at: ago(60 * 50), topic: 'other', body: '앱 이름을 바꾸고 싶어요', answer: null, answered_at: null, new: false },
    ];
  })(),
  // 출시한 앱 의견 주고받기(2026-12-22, opinion.js). 지어낸 앱. opinions · opinion?a=o2 · opinion?a=mine(받은 의견) · opinion-new
  opinions: (() => {
    const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
    const q = (k, t) => (t ? { k, t } : { k });
    const app = { id: 'mine', name: '물 한 잔', icon: null, kind: 'look', open: true, got: 3, fresh: 1 };
    const me = { given: 4, received: 3, left: 1, need: 0, can: 5, app, mine: [{ app: '하루 한 줄', package_name: 'kr.sample.dayline' }] };
    const items = [
      { id: 'o1', name: '독서 타이머', owner: '바다', kind: 'look', questions: [q('what'), q('want')], got: 2, cap: 4 },
      { id: 'o2', name: '식물 물주기', owner: '구름', kind: 'use', questions: [q('easy'), q('again'), q('own', '돈을 내고 쓸 만한가요?')], got: 1, cap: 2 },
      { id: 'o3', name: '가계부 한 줄', owner: '달', kind: 'look', questions: [q('what'), q('want'), q('own', '첫 번째 그림에서 멈추게 되나요?')], got: 3, cap: 5 },
      { id: 'o4', name: 'Pocket Tuner', owner: 'Mina', kind: 'look', questions: [q('what'), q('want')], got: 0, cap: 2, lang: 'en' },
      { id: 'o5', name: '단어 카드', owner: '해', kind: 'use', questions: [q('easy'), q('own', '외운 단어를 다시 찾기 쉬웠나요?')], got: 4, cap: 6 },
      { id: 'o6', name: '산책 기록', owner: '하람', kind: 'look', questions: [q('what'), q('want')], got: 1, cap: 2, done: true },
    ].map((x) => ({ icon: null, lang: 'ko', good: x.got > 2 ? 2 : 0, done: false, ...x }));
    const about = {
      o1: ['책 읽은 시간을 재고 모아 보는 타이머', '책을 펼치고 버튼 하나만 누르면 읽은 시간이 쌓여요.\n하루 · 한 주 · 한 달 기록을 한눈에 봐요.'],
      o2: ['화분마다 물 주는 날을 알려 줘요', '화분을 사진으로 등록하면 물 줄 날에 알려 줘요.\n물을 준 날이 달력에 남아요.'],
      o3: ['하루 한 줄만 적는 가계부', '얼마를 어디에 썼는지 한 줄만 적어요.\n한 달이 지나면 어디에 많이 썼는지 보여 줘요.'],
    };
    const one = (x) => ({
      ...x, open: true, mine: false, package_name: `kr.sample.${x.id}`, shots: [], old: false, my: null, me,
      summary: (about[x.id] || ['하루에 한 번 쓰는 작은 앱'])[0], about: (about[x.id] || ['', '필요한 것만 남긴 작은 앱이에요.'])[1],
      next: items.find((y) => y.id !== x.id && !y.done), opinions: [],
    });
    const apps = Object.fromEntries(items.map((x) => [x.id, one(x)]));
    apps.o6.my = { answers: [{ k: 'what', a: '걸은 길을 지도에 남기는 앱' }, { k: 'want', p: 0, a: '산책을 자주 해서 기록이 쌓이면 재밌을 것 같아요' }], created_at: ago(60 * 26), helpful: true, reply: '고마워요, 다음 판에 사진도 넣을게요', replied_at: ago(60 * 20) };
    const got = (id, who, min, what, p, want, more = {}) => ({ id, who, created_at: ago(min), answers: [{ k: 'what', a: what }, { k: 'want', p, a: want }], helpful: false, reply: null, replied_at: null, fresh: false, ...more });
    apps.mine = {
      ...app, questions: [q('what'), q('want')], lang: 'ko', mine: true, package_name: 'kr.sample.water', shots: [], summary: '물 마신 양을 적는 앱', about: '', old: false, owner: '하늘', my: null, me, next: items[0],
      opinions: [
        got('g1', '구름', 40, '물 마실 시간을 알려 주는 앱', 1, '알림이 너무 자주 올 것 같아요. 몇 번 오는지 그림에 있으면 좋겠어요', { fresh: true }),
        got('g2', '해', 60 * 22, '하루 물 양을 적는 앱', 0, '컵 그림이 한눈에 들어와서 쓰기 쉬워 보여요', { helpful: true, reply: '고마워요', replied_at: ago(60 * 20) }),
        got('g3', '달', 60 * 47, '물 알람 앱 같아요', 2, '이미 비슷한 앱을 쓰고 있어요. 다른 점이 첫 그림에 안 보여요'),
      ],
    };
    return { list: { items, me }, apps, page: { package_name: 'kr.sample.dayline', name: '하루 한 줄', icon: null, summary: '하루를 한 줄로 남기는 일기', shots: [], about: '하루에 한 줄만 적어요.\n한 해가 지나면 365줄이 모여요.', lang: 'ko' } };
  })(),
};
