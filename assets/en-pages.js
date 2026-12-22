// 영어 사전 — 소개·출시 가이드·도움말 같은 글 페이지의 HTML 글. 열쇠는 한국어 원문(공백 한 칸), 값은 영어.
// 문장 안에 태그가 섞인 요소는 data-i18n을 달고 innerHTML을 열쇠로 쓴다. 용어는 docs/I18N.md를 따른다.
// 이 파일은 모든 페이지에서 en-app.js 다음에 읽혀 같은 열쇠면 이쪽 값이 이긴다. 그래서 '14일'·'테스터'처럼 짧고 흔한 글은
// 여기 열쇠로 두지 않고, 그 글을 감싼 요소에 data-i18n을 달아 긴 열쇠로 쓴다(앱 화면 사전과 부딪히지 않게).
// 한국어 HTML을 고치면 여기 열쇠도 같이 고친다(헤드리스 크롬 ?lang=en&i18n-debug로 빠진 글을 찾는다).
window.AM_EN = Object.assign(window.AM_EN || {}, {
  // ---------- 공통(글 페이지 머리) ----------
  '안드메이트 · 구글 플레이 비공개 테스트 품앗이 · 테스터 12명, 14일': 'AndMate · Google Play closed testing swap · 12 testers, 14 days',

  // ---------- 소개(index) ----------
  '구글 플레이 비공개 테스트 테스터 12명 구하기 · 무료 품앗이 안드메이트': 'Find 12 testers for Google Play closed testing, free · AndMate',
  '구글 플레이 개인 개발자 계정은 프로덕션 출시 전에 테스터 12명이 14일 동안 비공개 테스트에 참여해야 해요. 안드메이트는 개발자끼리 서로의 앱을 테스트해 주는 무료 품앗이 서비스예요. 크레딧도 점수도 없이, 내 앱을 해 준 사람의 앱을 내가 해 줘요.':
    "New Google Play personal developer accounts need 12 testers in closed testing for 14 days before going to production. AndMate is a free test swap where developers test each other's apps. No credits, no points: you test the app of whoever tested yours.",
  '구글 플레이 비공개 테스트 품앗이': 'Google Play closed testing swap',
  '<b>무료</b> · 구글 플레이 비공개 테스트 품앗이': '<b>Free</b> · Google Play closed testing swap', // 2026-12-21 첫 화면 머리 줄
  // 2026-12-21 첫 화면 소개 글을 한 문장 한 줄로(사용자 '왼쪽 소개 영역도 고급스럽게')
  '구글 플레이 새 개인 계정의 출시 조건이에요.': 'What a new Google Play personal account needs before launch.',
  '크레딧도 점수도 없이 개발자끼리 서로 해 줘요.': 'Developers test for each other, with no credits or points.',
  '대신 받으면 2일 안에 갚아요.': 'In return, you test back within 2 days.',
  '테스터 <span class="lime">12명</span>, <span class="lime">14일</span>.<br>개발자끼리<br>주고받아요.':
    '<span class="lime">12 testers</span>, <span class="lime">14&nbsp;days</span>.<br>Developers<br>swap tests.',
  '구글로 시작하기': 'Continue with Google',
  '이용 순서 보기': 'See how it works',
  '구글 그룹(테스터 명단)에 한 번만 가입하면 모든 앱이 열려요': 'Join the Google Group (the tester list) once and every app opens',
  '소개': 'About',
  '이용 순서': 'How it works',
  '딱 한 번 · 모든 앱 열림': 'Just once · every app opens',
  '설치 확인·14일은 폰에서': 'Install check and 14 days on your phone', // 03 폰 앱 받기(2026-12-04)
  '해 준 만큼 받아요': 'Get back what you give',
  // 2026-12-18 첫 화면 오른쪽 '지금 안드메이트' 전광판(전 '먼저 받고, 받은 만큼 갚아요' 흐름)
  '품앗이 현황': 'Swap activity', // 2026-12-21 '지금 안드메이트'에서 바꿈
  '테스터 받기': 'Get testers',
  '폰 앱 로그인 뒤': 'After phone app sign-in',
  '받은 만큼 갚기': 'Return the favor',
  '내 앱을 설치한 사람의 앱 · 2일 안에': 'Apps of people who installed yours · within 2 days',
  '출시 신청에서 떨어져도 테스터에게 14일 더 부탁할 수 있어요': 'Rejected for production? You can ask your testers for 14 more days',
  '신청서 답 예시 →': 'Sample application answers\u00a0→',
  '앱마다 따로 가입하지 않아요': 'No separate sign-up for each app',
  '안드메이트 그룹': 'AndMate group',
  '처음 <b>1</b>번만 가입하면': 'Just <b>1</b> sign-up',
  '이 앱들 모두<br>테스터 명단에 등록': 'All these apps<br>list you as a tester',
  '+ 앞으로 올라올 앱도': '+ every app added later',
  '내 앱 등록, <span class="lime">5분</span>이면 끝나요': 'Register your app in <span class="lime">5 minutes</span>',
  '앱 이름과 패키지명, 그룹 주소 한 번이면 돼요': 'All it takes is the app name, the package name and the group address, once',
  '비공개 테스트가 처음이면 출시 가이드 →': 'New to closed testing? Release guide\u00a0→',
  '앱 이름·패키지명': 'App name · package name',
  '내 앱 등록은 5분': 'Register your app in 5 minutes',
  '그룹 주소 붙여 넣기': 'Paste the group address',
  '‘테스터 되기’가 보이면 체크': 'Tick when “Become a tester” shows',
  '→ 폰 앱 로그인하면 모집 시작': '→ Sign in on the phone app to start recruiting',
  '지금 테스터를 모으는 앱': 'Apps looking for testers',
  '모집 중인 앱 →': 'Recruiting apps\u00a0→',
  '전체 보기 →': 'See all\u00a0→',
  // 2026-12-14 메인 소개 판(캔버스 intro B): 출시 단계마다 안드메이트가 하는 일
  '출시까지 <span class="lime">같이 가는</span> 테스트 품앗이': 'A test swap that <span class="lime">stays with you</span> until launch',
  '테스터 모으기부터 출시 뒤 정리까지 안드메이트가 옆에서 챙겨요': 'From finding testers to cleaning up after launch, AndMate keeps track for you',
  '안드메이트가 하는 일': 'What AndMate does',
  '출시 뒤': 'After launch',
  '그룹 한 번이면 모든 앱': 'One group, every app',
  '앱마다 따로 신청 없음': 'No sign-up for each app',
  '점수 없이 먼저 받기': 'Get testers first, no points',
  '운영자가 첫 테스터로 참여': 'The operator joins as your first tester',
  '2일 안에 받은 만큼 갚기': 'Return the favor within 2 days',
  '지켰는지 카드에 남아요': 'Your card shows if you kept it',
  '폰 앱이 설치 확인': 'The phone app checks installs',
  '에뮬레이터는 안 세요': 'Emulators don\'t count',
  '신청 가능일 계산': 'Apply date worked out',
  '12명이 14일씩 채운 날<br>빠지면 다시 셈': 'When 12 testers each reach 14 days<br>A dropout resets it',
  '받은 의견까지 옮겨요': 'Tester feedback included',
  '테스트 기록 한 장': 'One-page test record',
  '복사 · PDF': 'Copy · PDF',
  '스토어 출시 알아챔': 'Spots your store launch',
  '하루 안에 저절로': 'On its own, within a day',
  '지워도 되는 앱 정리': 'Clean up apps you can remove',
  '폰에서 바로 지우기': 'Remove them right on your phone',
  '단계마다 지금 할 일만 펼쳐 보여요 · 어디를 누를지는 실제 화면으로': 'Each step opens only what to do now, with real screens showing where to tap',
  '출시 가이드 열 단계 →': 'Release guide, 10 steps\u00a0→',

  // 구조화 데이터(JSON-LD) 설명. 한국어판은 두 언어를 함께 둔다, 영어판(en.html)은 영어만
  '구글 플레이 비공개 테스트(테스터 12명, 14일)를 개발자끼리 주고받는 품앗이 서비스. 웹에서 내 앱을 등록하고 테스터를 모으며, 다른 개발자의 앱 소개를 보고 테스터로 참여한다. 설치 확인과 14일 세기는 안드로이드 폰 앱이 한다. A free exchange where Android developers test each other\'s apps to meet Google Play\'s closed testing requirement (12 testers for 14 days).':
    'A free exchange where Android developers test each other\'s apps to meet Google Play\'s closed testing requirement (12 testers for 14 days). Register your app and gather testers on the web, and sign up to test other developers\' apps. The AndMate Android app checks installs and counts the 14 days.',

  // ---------- 출시 가이드(guide) ----------
  // 펼친 정거장의 화면 그림과 다음 정거장(2026-12-04). 앱 사전에 있는 짧은 말(대시보드·테스터 등)은 그쪽 것을 쓴다
  '다음 단계': 'Next step',
  '홈': 'Home',
  '설정': 'Settings',
  '계정 세부정보': 'Account details',
  '계정 유형': 'Account type',
  '개인': 'Personal',
  '등록비 · 본인 인증': 'Fee · identity check',
  '완료': 'Done',
  '대한민국 개발자 정보': 'South Korea developer info',
  '입력하기': 'Fill in',
  '스토어 등록정보': 'Store listing',
  '앱 설정': 'App setup',
  '앱 콘텐츠': 'App content',
  '개인정보 처리방침': 'Privacy policy',
  '광고': 'Ads',
  '콘텐츠 등급': 'Content rating',
  '타겟층': 'Target audience',
  '데이터 보안': 'Data safety',
  '검토할 변경사항': 'Changes ready for review',
  '새 버전 · 테스터': 'New release · testers',
  '검토를 위해 변경사항 전송': 'Send changes for review',
  '통과하면 · 웹에서 참여': 'Once approved · join on the web',
  '먼저 테스트해 주기': 'Test others first',
  '✓ 폰 앱': '✓ Phone app',
  '12명 · 14일': '12 testers · 14 days',
  '답 초안': 'Draft answers',
  '프로덕션 액세스': 'Production access',
  '승인됨': 'Approved',
  '프로덕션으로': 'Go to production',
  '추가 테스트 필요': 'More testing needed',
  '14일 더': '14 more days',
  '라이브러리에서 추가': 'Add from library',
  '비공개 테스트 버전': 'Closed testing release',
  '국가/지역 · 출시 비율': 'Countries · rollout %',
  '스토어에 뜨면 ‘스토어에 떴어요’': 'Once live, tap ‘It’s live on Play’',
  '구글 플레이 첫 앱부터 정식 출시까지': 'From your first Google Play app to production launch', // 구조화 데이터(HowTo) 이름
  '구글 플레이 앱 출시 가이드 · 개발자 계정부터 비공개 테스트, 정식 출시까지 · 안드메이트': 'How to publish your first Google Play app: closed testing to production, step by step · AndMate',
  '구글 플레이 개인 개발자 계정으로 첫 앱을 정식 출시하는 길을 열 단계로 정리했어요. 개발자 계정, 앱 콘텐츠, 비공개 테스트 트랙, 테스터 12명과 14일, 출시 신청(프로덕션 액세스 신청), 심사, 정식 출시까지 할 일과 막히는 곳을 알려 드려요.':
    'The path to launching your first app on a Google Play personal developer account, in ten steps. Developer account, app content, closed testing track, 12 testers and 14 days, applying for production access, review and production launch: what to do at each step and where people get stuck.',
  '출시 가이드': 'Release guide',
  '첫 앱부터 정식 출시까지,<br><span class="lime">열 단계</span>': 'Your first app to launch,<br><span class="lime">in ten steps</span>',
  '개인 개발자 계정으로 첫 앱을 내는 길이에요. 순조로우면 4~5주 걸려요.': 'The path to your first app on a personal developer account. If all goes well, it takes 4–5 weeks.',
  '먼저, 나도 대상인가요?': 'First, does this apply to you?',
  '2023년 11월 이후 만든 <b>개인 계정</b>이면 테스터 12명 · 14일이 먼저예요.': '<b>Personal accounts</b> created after November 2023 need 12 testers · 14 days first.',
  '조직 계정은 테스터 조건이 없어요': 'Organization accounts have no tester requirement',
  '출시까지 열 단계': 'Ten steps to launch',
  // 노선도 구간과 정거장(짧은 글이라 감싼 요소 통째로)
  '준비 · 플레이 콘솔<span class="g-zt">2~5일</span>': 'Prep · Play Console<span class="g-zt">2–5 days</span>',
  '함께 · 안드메이트<span class="g-zt">3주쯤</span>': 'Together · AndMate<span class="g-zt">~3 weeks</span>',
  '출시<span class="g-zt">1~2주</span>': 'Launch<span class="g-zt">1–2 weeks</span>',
  '<span class="g-node mono">01</span><b>개발자 계정</b><span class="g-time">1~3일</span>': '<span class="g-node mono">01</span><b>Developer account</b><span class="g-time">1–3 days</span>',
  '<span class="g-node mono">02</span><b>앱 만들기</b><span class="g-time">하루</span>': '<span class="g-node mono">02</span><b>Create app</b><span class="g-time">1 day</span>',
  '<span class="g-node mono">03</span><b>비공개 트랙</b><span class="g-time">1시간</span>': '<span class="g-node mono">03</span><b>Closed track</b><span class="g-time">1 hour</span>',
  '<span class="g-node mono">04</span><b>첫 검토</b><span class="g-time">몇 시간~7일</span>': '<span class="g-node mono">04</span><b>First review</b><span class="g-time">Hours to 7 days</span>',
  '<span class="g-node mono">05</span><b>안드메이트 등록</b><span class="g-time">5분</span>': '<span class="g-node mono">05</span><b>Add to AndMate</b><span class="g-time">5 min</span>',
  '<span class="g-node mono">06</span><b>테스터 12명</b><span class="g-time">며칠</span>': '<span class="g-node mono">06</span><b>12 testers</b><span class="g-time">A few days</span>',
  '<span class="g-node mono">07</span><b>14일 테스트</b><span class="g-time">14일</span>': '<span class="g-node mono">07</span><b>14-day test</b><span class="g-time">14 days</span>',
  '<span class="g-node mono">08</span><b>출시 신청</b><span class="g-time">30분</span>': '<span class="g-node mono">08</span><b>Apply for production</b><span class="g-time">30 min</span>',
  '<span class="g-node mono">09</span><b>심사 결과</b><span class="g-time">보통 7일 안</span>': '<span class="g-node mono">09</span><b>Review result</b><span class="g-time">Within ~7 days</span>',
  '<span class="g-node mono">10</span><b>정식 출시</b><span class="g-time">몇 시간~7일</span>': '<span class="g-node mono">10</span><b>Production launch</b><span class="g-time">Hours to 7 days</span>',
  '지금 여기': 'You are here',
  '로그인하면 내 앱이 지금 어느 단계인지 여기에 보여요': 'Sign in to see which step your app is at',
  '구글로 시작하기 →': 'Continue with Google\u00a0→',
  '단계마다 할 일': 'What to do at each step',
  '막히는 곳': 'Watch out',
  // 01
  '<span class="mono stepno">01</span><h2>개발자 계정 만들기</h2><span class="zone">준비 · 플레이 콘솔</span><span class="chip">1~3일</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">01</span><h2>Create a developer account</h2><span class="zone">Prep · Play Console</span><span class="chip">1–3 days</span><i class="g-arr" aria-hidden="true"></i>',
  'Play Console 가입 · 개인과 조직 중 고르기': 'Sign up for Play Console · choose personal or organization',
  '등록비 25달러(한 번)와 본인 인증': '$25 registration fee (one time) and identity verification',
  '계정 세부정보의 대한민국 개발자 정보 채우기': 'In South Korea: fill in the Korean developer info in Account details',
  '<span>Play Console</span><i aria-hidden="true">›</i><span class="last">계정 세부정보</span>': '<span>Play Console</span><i aria-hidden="true">›</i><span class="last">Account details</span>',
  '· 대한민국 개발자 정보가 비어 있으면 나중에 검토 보내기 버튼이 잠겨요.': '· In South Korea, if the Korean developer info is empty, the button to send for review stays locked later.',
  'Play Console 열기 ↗': 'Open Play Console\u00a0↗',
  // 02
  '<span class="mono stepno">02</span><h2>앱 만들기와 앱 콘텐츠</h2><span class="zone">준비 · 플레이 콘솔</span><span class="chip">하루</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">02</span><h2>Create the app and app content</h2><span class="zone">Prep · Play Console</span><span class="chip">1 day</span><i class="g-arr" aria-hidden="true"></i>',
  '앱 만들기: 이름 · 기본 언어 · 무료': 'Create app: name · default language · free',
  '앱 콘텐츠: 개인정보처리방침 · 광고 · 콘텐츠 등급 · 타겟층 · 데이터 보안': 'App content: privacy policy · ads · content rating · target audience · data safety',
  '스토어 등록정보: 설명 · 아이콘 · 그래픽 이미지 · 스크린샷': 'Store listing: description · icon · feature graphic · screenshots',
  '<span>대시보드</span><i aria-hidden="true">›</i><span>앱 설정</span><i aria-hidden="true">›</i><span class="last">앱 콘텐츠</span>':
    '<span>Dashboard</span><i aria-hidden="true">›</i><span>Set up your app</span><i aria-hidden="true">›</i><span class="last">App content</span>',
  '· 심사자는 계정을 새로 만들지 않아요. 로그인이 있는 앱은 심사용 계정을 미리 넣어야 해요.': "· Reviewers don't create new accounts. If your app has sign-in, add a review account ahead of time.",
  // 03
  '<span class="mono stepno">03</span><h2>비공개 테스트 트랙</h2><span class="zone">준비 · 플레이 콘솔</span><span class="chip">1시간</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">03</span><h2>Closed testing track</h2><span class="zone">Prep · Play Console</span><span class="chip">1 hour</span><i class="g-arr" aria-hidden="true"></i>',
  '국가 고르기': 'Choose countries',
  '테스터에 Google 그룹스 · andmate-testers@googlegroups.com': 'Testers: Google Groups · andmate-testers@googlegroups.com',
  '서명한 AAB 올리기와 출시 노트': 'Upload a signed AAB and add release notes',
  '<span>테스트 및 출시</span><i aria-hidden="true">›</i><span>비공개 테스트</span><i aria-hidden="true">›</i><span class="last">테스터</span>':
    '<span>Test and release</span><i aria-hidden="true">›</i><span>Closed testing</span><i aria-hidden="true">›</i><span class="last">Testers</span>',
  '· 내부 테스트가 아니라 비공개 테스트에 넣어요. 내부 테스트에 든 사람은 비공개 테스트에 참여하지 못해요. 테스터는 이메일 목록과 구글 그룹 중 하나만 돼요.': '· Use Closed testing, not Internal testing. People in your internal test can\'t join your closed test. Testers can be an email list or a Google Group, not both.',
  // 04
  '<span class="mono stepno">04</span><h2>첫 검토 통과</h2><span class="zone">준비 · 플레이 콘솔</span><span class="chip">몇 시간~7일</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">04</span><h2>Pass the first review</h2><span class="zone">Prep · Play Console</span><span class="chip">Hours to 7 days</span><i class="g-arr" aria-hidden="true"></i>',
  '게시 개요에서 검토를 위해 변경사항 전송': 'Send changes for review in Publishing overview',
  '통과하면 테스트 참여 링크가 열려요': 'Once approved, the test opt-in link opens',
  '<span class="last">게시 개요</span>': '<span class="last">Publishing overview</span>',
  '· 대시보드에 남은 할 일이 있으면 전송 버튼이 잠겨요.': '· If the dashboard still has tasks left, the send button stays locked.',
  // 05
  '<span class="mono stepno">05</span><h2>안드메이트에 앱 등록</h2><span class="zone">함께 · 안드메이트</span><span class="chip">5분</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">05</span><h2>Register your app on AndMate</h2><span class="zone">Together · AndMate</span><span class="chip">5 min</span><i class="g-arr" aria-hidden="true"></i>',
  '오늘 › 새 앱 등록(이름 · 패키지명)': 'Today › Register a new app (name · package name)',
  '그룹 주소를 넣고 검토까지 보냈는지 체크': 'Check that you added the group address and sent it for review',
  '안드메이트 폰 앱에 로그인해야 모집이 시작돼요': 'Recruiting starts once you sign in to the AndMate phone app',
  '테스터 모으기: 12명에 여유 두세 명': 'Find testers: 12 plus two or three spare',
  '<span>andmate.app</span><i aria-hidden="true">›</i><span>오늘</span><i aria-hidden="true">›</i><span class="last">새 앱 등록</span>':
    '<span>andmate.app</span><i aria-hidden="true">›</i><span>Today</span><i aria-hidden="true">›</i><span class="last">Register a new app</span>',
  '· 갚을 차례가 남아 있으면 그 사람 앱을 설치한 뒤에 모집이 시작돼요.': "· If you still owe a swap back, recruiting starts once you install that person's app.",
  '앱 등록 →': 'Register an app\u00a0→',
  // 06
  '<span class="mono stepno">06</span><h2>테스터 12명 모으기</h2><span class="zone">함께 · 안드메이트</span><span class="chip">며칠</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">06</span><h2>Find 12 testers</h2><span class="zone">Together · AndMate</span><span class="chip">A few days</span><i class="g-arr" aria-hidden="true"></i>',
  '먼저 남의 앱을 테스트하면 그 사람이 내 앱을 해 줘요': "Test someone's app first, and they test yours",
  '출시 진행 ‘밖에 알리기’의 주소 보내기': 'Send the link from “Share it outside” on Launch progress',
  '출시 진행에서 설치 전인 챙길 사람 보기': 'On Launch progress, see who still needs to install',
  '<span>오늘</span><i aria-hidden="true">›</i><span class="last">출시 진행</span>': '<span>Today</span><i aria-hidden="true">›</i><span class="last">Launch progress</span>',
  '· 중간에 빠지는 사람이 있어서 12명보다 두세 명 더 모으는 게 안전해요.': "· Some people drop out midway, so it's safer to get two or three more than 12.",
  // 07
  '<span class="mono stepno">07</span><h2>14일 이어서 채우기</h2><span class="zone">함께 · 안드메이트</span><span class="chip">14일</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">07</span><h2>Complete 14 days in a row</h2><span class="zone">Together · AndMate</span><span class="chip">14 days</span><i class="g-arr" aria-hidden="true"></i>',
  '12명 이상이 14일 동안 이어서 참여': '12 or more testers stay opted in for 14 days in a row',
  '안드메이트 폰 앱이 설치를 확인하고 날을 세요': 'The AndMate phone app checks installs and counts the days',
  '공식 숫자는 플레이 콘솔 대시보드에서 봐요': 'The official numbers are on the Play Console dashboard',
  '<span>대시보드</span><i aria-hidden="true">›</i><span class="last">프로덕션 액세스 신청</span>': '<span>Dashboard</span><i aria-hidden="true">›</i><span class="last">Apply for production</span>',
  '· 12명 아래로 떨어지면 플레이 콘솔의 날 수가 다시 시작될 수 있어요.': '· If you drop below 12 testers, the day count in Play Console may start over.',
  // 08
  '<span class="mono stepno">08</span><h2>출시 신청</h2><span class="zone">출시</span><span class="chip">30분</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">08</span><h2>Apply for production</h2><span class="zone">Launch</span><span class="chip">30 min</span><i class="g-arr" aria-hidden="true"></i>',
  '실제 화면이에요 · 추가 테스트가 필요할 때': 'A real screen · when more testing is needed',
  '실제 화면이에요 · 14일을 채우면 단추가 켜져요': 'A real screen · the button turns on after 14 days',
  '실제 화면이에요 · 계정 세부정보 맨 위': 'A real screen · top of Account details',
  '실제 화면이에요 · 다 하면 ‘조치됨’으로 옮겨져요': 'A real screen · finished items move to ‘Actioned’',
  '실제 화면이에요 · 바뀐 것이 있으면 이 아래에 ‘검토를 위해 변경사항 전송’이 떠요': 'A real screen · when you have changes, ‘Send changes for review’ shows below',
  '실제 화면이에요 · 비공개 테스트 › 테스터 맨 아래': 'A real screen · bottom of Closed testing › Testers',
  '실제 화면이에요 · 예시 앱': 'A real screen · sample app',
  '플레이 콘솔 ‘프로덕션 액세스 신청’ 질문에 답하기': 'Answer the ‘Apply for production’ questions in Play Console',
  '안드메이트 출시 신청 화면의 답 초안 복사': "Copy the draft answers from AndMate's Apply for production screen",
  "‘신청했어요’ 누르기 · 테스터에게 ‘결과 나올 때까지 지우지 마세요’ 알림이 가요": "Tap ‘I applied’ · your testers are told ‘Don’t uninstall until the result is in’",
  '‘통과했어요’를 누르면 테스터에게 ‘지워도 돼요’ 알림이 가요': "Tap ‘Approved’ and your testers are told ‘You can uninstall now’",
  '· 고친 점은 안드메이트가 알 수 없어요. 한 줄 의견을 보고 직접 적어요.': "· AndMate can't know what you changed. Read the one-line feedback and write it yourself.",
  '출시 신청 →': 'Apply for production\u00a0→',
  // 09
  '<span class="mono stepno">09</span><h2>심사 결과</h2><span class="zone">출시</span><span class="chip">보통 7일 안</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">09</span><h2>Review result</h2><span class="zone">Launch</span><span class="chip">Within ~7 days</span><i class="g-arr" aria-hidden="true"></i>',
  '통과하면 10 정식 출시로': 'If approved, go on to 10 Production launch',
  '추가 테스트가 필요하면 검토일부터 14일 더 하고 다시 신청': 'If more testing is needed, test 14 more days from the review date and apply again',
  '<span class="last">대시보드</span>': '<span class="last">Dashboard</span>',
  '· 떨어져도 처음부터가 아니에요. 안드메이트가 검토일부터 다시 세고 테스터에게 14일 더 부탁해요.': "· Not approved doesn't mean starting over. AndMate counts again from the review date and asks your testers for 14 more days.",
  // 10
  '<span class="mono stepno">10</span><h2>정식 출시</h2><span class="zone">출시</span><span class="chip">몇 시간~7일</span><i class="g-arr" aria-hidden="true"></i>':
    '<span class="mono stepno">10</span><h2>Production launch</h2><span class="zone">Launch</span><span class="chip">Hours to 7 days</span><i class="g-arr" aria-hidden="true"></i>',
  '프로덕션 트랙에 버전 올리기(비공개 테스트 버전 그대로도 돼요)': 'Upload a release to the production track (the closed testing release works as is)',
  '국가와 출시 비율을 고르고 검토 보내기': 'Choose countries and the rollout percentage, then send for review',
  '스토어에 뜨면 출시 진행에서 ‘스토어에 떴어요’ 누르기(잊어도 하루 안에 저절로 적혀요)': "Once it’s live, tap ‘It’s live on Play’ in Launch progress (if you forget, it’s marked automatically within a day)",
  '출시 뒤엔 비공개 테스트 › 테스터에서 안드메이트 그룹을 빼도 돼요(새 테스트 버전이 안드메이트 테스터에게 가지 않게)': "After launch, you can remove the AndMate group from Closed testing › Testers (so new test builds don’t go to AndMate testers)",
  '<span>테스트 및 출시</span><i aria-hidden="true">›</i><span class="last">프로덕션</span>': '<span>Test and release</span><i aria-hidden="true">›</i><span class="last">Production</span>',
  '· 프로덕션 버전도 한 번 더 검토를 받아요. 관리형 게시가 꺼져 있으면 통과 즉시 공개돼요.': "· The production release is reviewed once more. If managed publishing is off, it goes live as soon as it's approved.",

  // ---------- 도움말(help) ----------
  '안드메이트 · 도움말 · 자주 묻는 질문': 'AndMate · Help · FAQ',
  '안드메이트 비공개 테스트 품앗이 도움말이에요. 구글 계정이 다를 때, 테스터 되기 페이지가 안 열릴 때, 설치 버튼이 안 보일 때, 14일을 세는 법, 갚을 차례, 테스트를 그만두면 어떻게 되는지 답해요.':
    "Help for AndMate, the closed testing swap. What to do when your Google accounts don't match, the Become a tester page won't open or there's no install button, plus how the 14 days are counted, swap backs, and what happens if you quit a test.",
  '도움말': 'Help',
  '자주 막히는 것부터 모았어요. 답이 없으면 문의를 남겨 주세요.': "The most common snags come first. If your answer isn't here, send us a message.",
  '자주 막히는 것': 'Common snags',
  '구글 계정이 다를 때': "When your Google accounts don't match",
  '안드메이트, 안드메이트 그룹, 플레이 스토어가 모두 같은 구글 계정이어야 테스트가 이어져요.': 'AndMate, the AndMate group and the Play Store must all use the same Google account for your test to count.',
  '폰 플레이 스토어 오른쪽 위 사진을 눌러 지금 계정을 봐요': 'On your phone, tap your photo at the top right of the Play Store to see the current account',
  "안드메이트 폰 앱 '내 기록'에서 로그인한 계정과 같은지 봐요": "Check that it's the same account you signed in with, shown in 'My record' in the AndMate phone app",
  '다르면 내 기록 › 설정에서 로그아웃하고 플레이 스토어 계정으로 다시 들어와요': 'If not, sign out in My record › Settings and sign back in with your Play Store account',
  // 폰 앱 받는 법(2026-12-04 점검 1번)
  '안드메이트 폰 앱은 어떻게 받나요?': 'How do I get the AndMate phone app?',
  // 2026-12-19 스토어 공개 뒤로는 그룹 가입 없이 플레이 스토어에서 받는다
  '설치 확인과 14일 세기는 폰 앱이 해요. 플레이 스토어에서 누구나 받아요.': 'The phone app checks installs and counts the 14 days. Anyone can get it on the Play Store.',
  '플레이 스토어에서 AndMate를 설치해요': 'Install AndMate from the Play Store',
  '웹과 같은 구글 계정으로 로그인해요': 'Sign in with the same Google account as on the web',
  '남의 앱을 테스트하려면 안드메이트 그룹에도 한 번 가입해요.': "To test other members' apps, also join the AndMate group once.",
  '플레이 스토어 ↗': 'Play Store ↗',
  '그룹 페이지 ↗': 'Group page ↗',
  // 실제 폰으로만 테스트(2026-12-13 사용자 '에뮬레이터는 사용하지 못하게끔 · 내용에도 잘 담아줘')
  '실제 폰이 꼭 있어야 하나요?': 'Do I need a real phone?',
  '안드메이트는 실제 폰 설치만 세요 · 에뮬레이터(가상 폰)는 안 세요': 'AndMate counts installs on real phones only · emulators (virtual phones) don\'t count',
  '네. 테스트는 실제 안드로이드 폰에서 해요. 구글은 실제 사람이 실제 기기에서 써 본 테스트를 보고 출시를 허락해요. 에뮬레이터(가상 폰) 설치는 테스터로 안 셀 수 있어서, 앱 주인이 출시 신청에서 떨어질 수 있어요.': 'Yes. Testing happens on a real Android phone. Google approves a launch by looking at testing done by real people on real devices. Installs on an emulator (virtual phone) may not count as testers, so the app owner could be turned down when applying for production.',
  '에뮬레이터(가상 폰)에 설치하면 안드메이트 폰 앱이 설치로 세지 않아요. 실제 폰에 설치하면 바로 확인돼요': 'If you install on an emulator (virtual phone), the AndMate phone app doesn\'t count it as an install. Install on a real phone and it is checked right away',
  '폰 앱에 로그인하기 전에는 설치 전 참여를 3개까지만 할 수 있어요. 폰 앱이 없으면 설치 확인이 안 돼 자리만 차지하게 돼요': 'Until you sign in on the phone app, you can have up to 3 joins waiting to install. Without the phone app installs can\'t be checked, so you would only be holding seats',
  '2026년 12월 13일 전에 에뮬레이터로 확인된 설치는 그대로 세요': 'Emulator installs checked before December 13, 2026 still count',
  "'테스터 되기' 페이지가 안 열릴 때": "When the 'Become a tester' page won't open",
  '안드메이트 그룹에 가입한 계정이어야 테스트 페이지가 열려요.': 'The test page only opens for an account that has joined the AndMate group.',
  '안드메이트 폰 앱 시작하기에서 그룹 가입을 마쳤는지 봐요': 'Check that you finished joining the group during setup in the AndMate phone app',
  '그룹 가입과 플레이 스토어가 같은 계정인지 봐요': 'Check that you joined the group with the same account as your Play Store',
  "그래도 '앱을 찾을 수 없음'이 뜨면 앱 주인이 그룹 주소를 아직 넣지 않은 거예요. 아래 문의로 알려 주세요": "If it still says the app can't be found, the app owner hasn't added the group address yet. Let us know with the contact form",
  '설치 버튼이 안 보일 때': "When there's no install button",
  "테스트 페이지에서 '테스터 되기'를 먼저 눌러야 플레이 스토어에 설치 버튼이 생겨요.": "The Play Store shows the install button only after you tap 'Become a tester' on the test page.",
  "테스트 페이지에서 '테스터 되기'를 눌렀는지 봐요": "Check that you tapped 'Become a tester' on the test page",
  '누른 뒤 플레이 스토어에 반영되기까지 몇 분 걸릴 수 있어요': 'After you tap it, it can take a few minutes to show up in the Play Store',
  "안드메이트 참여 화면에서 '플레이 스토어에서 받기'를 다시 눌러요": "Tap 'Get it on Google Play' again on the join screen in AndMate",
  '14일은 언제부터 세고, 언제 끝나나요?': 'When do the 14 days start, and when am I done?',
  // 2026-12-16 웹 전체 점검 A1: 14일 뒤 지워도 되는 것처럼 읽혀서 '알림까지 두기'를 굵게
  '테스터 되기를 한 때부터 꼭 14×24시간을 세요. 칸은 24시간마다 하나씩 차요(첫날은 비어 있어요). 설치는 안드메이트 폰 앱이 확인해요. <b>14일이 지나도 ‘지워도 돼요’ 알림까지 지우거나 그룹에서 나가지 마세요.</b> 구글은 앱 주인이 신청하는 날 12명이 남아 있는지 봐요. 알림은 그 앱이 출시 심사를 통과하면 가요. 그 앱이 어디쯤인지는 오늘 줄 오른쪽 ‘이 앱 …’에 보여요. 14일을 채운 뒤에 지운 것은 그만둔 것으로 치지 않지만, 그날 12명이 모자라면 앱 주인의 출시 신청이 밀려요.':
    "We count exactly 14×24 hours from when you became a tester. One cell fills every 24 hours (the first day stays empty). The AndMate phone app checks the install. <b>Even after 14 days, don't uninstall or leave the group until the 'You can uninstall now' notification.</b> Google checks that 12 testers are still in on the day the app owner applies. The notification comes once that app passes its production review, and the right side of each row in Today ('This app: …') shows how far along it is. Uninstalling after 14 days doesn't count as quitting, but if fewer than 12 are left that day, the owner's production application gets pushed back.",
  '테스터 되기를 한 때부터 꼭 14×24시간을 세요. 칸은 24시간마다 하나씩 차요(첫날은 비어 있어요). 설치는 안드메이트 폰 앱이 확인해요. 14일이 지나도 ‘지워도 돼요’ 알림까지 지우거나 그룹에서 나가지 마세요. 구글은 앱 주인이 신청하는 날 12명이 남아 있는지 봐요. 알림은 그 앱이 출시 심사를 통과하면 가요. 그 앱이 어디쯤인지는 오늘 줄 오른쪽 ‘이 앱 …’에 보여요. 14일을 채운 뒤에 지운 것은 그만둔 것으로 치지 않지만, 그날 12명이 모자라면 앱 주인의 출시 신청이 밀려요.':
    "We count exactly 14×24 hours from when you became a tester. One cell fills every 24 hours (the first day stays empty). The AndMate phone app checks the install. Even after 14 days, don't uninstall or leave the group until the 'You can uninstall now' notification. Google checks that 12 testers are still in on the day the app owner applies. The notification comes once that app passes its production review, and the right side of each row in Today ('This app: …') shows how far along it is. Uninstalling after 14 days doesn't count as quitting, but if fewer than 12 are left that day, the owner's production application gets pushed back.",
  '갚기 규칙이 뭐예요?': 'What are the test-back rules?',
  "누가 내 앱을 설치해 주면 나도 그 사람 앱 하나를 설치해 14일 둬요. 이걸 '갚는다'고 해요. 받은 만큼 갚아요(설치 하나에 하나). 그 사람 앱이 여러 개면 아무 앱이나 설치하면 돼요.":
    "When someone installs your app, you install one of their apps and keep it for 14 days. That's a test back. Test back as many as you got (one install for one). If they have several apps, any one of them works.",
  "2일 안에 갚아요. 그 사람이 내 앱을 설치한 때부터 세고, 내가 그 사람 앱을 설치하면 갚은 거예요":
    "Test back within 2 days. The clock starts when they install your app, and it's done once you install theirs",
  "안 갚은 사람이 3명이 되면 2일이 안 지났어도 내 앱 모집이 멈춰요. 3명 아래로 줄면 바로 다시 열려요":
    "If 3 people are waiting for your test back, your recruiting pauses even before 2 days. It reopens as soon as fewer than 3 are waiting",
  "2일을 넘기면 내 앱 모집이 멈추고 출시 신청 도움도 잠겨요. 내 모집 카드에 '약속 어김'이 남아요. 그리고 내 앱을 설치해 준 그 사람은 14일 전에 그만둬도 '그만둠' 기록이 남지 않아서, 내 테스터가 1명 줄 수 있어요. 갚으면 바로 원래대로 돌아오지만 '약속 어김'은 지워지지 않아요":
    "Past 2 days, your recruiting pauses and production help locks. 'Missed' goes on your recruiting card. And the person who installed your app may quit before the 14 days with nothing marked on their record, so you may lose a tester. Everything goes back to normal as soon as you test back, but 'Missed' stays",
  "모집이 멈추면 내 앱이 모집 중인 앱 아래 '지금은 모집 안 해요'로 옮겨 새 참여를 받지 않아요. 이미 참여한 사람의 14일은 그대로 세요. 자리가 다 찼을 때도 같아요.":
    "While recruiting is paused, your app moves down to Not recruiting now on the recruiting page and takes no new testers. The 14 days of people who already joined keep counting. The same goes when every seat is taken.",
  "내 앱도 모집 중일 때예요. 앱 주인은 2일 안에 내 앱을 설치해 갚아야 해요. 안 갚은 사람이 3명이 되거나 2일을 넘기면 그 주인 앱은 모집이 멈춰 아래 '테스트 진행 중'으로 옮겨요(새 참여는 안 받고, 내가 참여한 앱의 14일은 그대로 세요). 카드의 약속 지킴은 갚을 때가 된 약속 가운데 주인이 2일 안에 지킨 비율이고(아직 2일 전인 건 빼요), 설치해 준 앱은 주인이 남의 앱을 설치해 준 수예요(신호 한 칸 1~2 · 두 칸 3~5 · 세 칸 6~9 · 네 칸 10 이상). <a href=\"help#faq-4\" class=\"tlink\">갚기 규칙 전체 →</a>":
    "This applies when your app is recruiting too. The owner has 2 days to install your app back. If 3 people are waiting for a test back or 2 days pass, their app pauses and moves down to Testing now (it takes no new testers, and the 14 days of apps you joined keep counting). On time on each card is the share of due promises the owner kept within 2 days (ones still within 2 days aren't counted), and Installs is how many other people's apps the owner has installed (signal 1 bar 1–2 · 2 bars 3–5 · 3 bars 6–9 · 4 bars 10+). <a href=\"help#faq-4\" class=\"tlink\">All test-back rules →</a>",
  "모집이 멈추면 내 앱이 모집 중인 앱 목록에서 빠지고 새 참여를 받지 않아요. 이미 참여한 사람에게는 그대로 보이고 14일도 그대로 세요. 자리가 다 찼을 때도 같아요.":
    "While recruiting is paused, your app leaves the recruiting list and takes no new testers. People who already joined still see it and their 14 days keep counting. The same goes when every seat is taken.",
  "갚은 걸로 세는 때는 안드메이트 폰 앱이 설치를 확인한 때예요. 폰 앱에 로그인하지 않으면 설치해도 세지 않아요. 설치한 앱은 14일을 채워야 하고, 그 전에 그만두면 다시 갚을 차례가 돼요. 다만 그 앱 주인이 나에게 2일 넘게 안 갚으면 14일 전에 그만둬도 '그만둠' 기록이 남지 않아요.":
    "A test back counts once the AndMate phone app confirms the install. If you aren't signed in to the phone app, an install doesn't count. Keep the app for the full 14 days; quitting earlier makes it your turn again. But if that app's owner hasn't tested you back within 2 days, you may quit before the 14 days with nothing on your record.",
  "갚지 않아도 되는 때도 있어요. 서로 이미 설치해 준 사이면 맞셈해요. 그 사람에게 모집 중인 앱이 없으면 기한을 세지 않고, 앱을 올리면 그때부터 2일이에요. 그 사람이 14일 전에 내 앱을 그만두면 갚지 않아도 돼요.":
    "Sometimes you don't need to test back. If you've already installed each other's apps, they cancel out. If that person has no recruiting app, no clock runs; it starts (2 days) when they post one. If they quit your app before 14 days, you owe nothing.",
  "갚을 차례가 남아 있으면 새로 올린 내 앱 모집은 갚은 뒤에 시작돼요.":
    "If you still owe a test back, recruiting for a new app of yours starts after you test back.",
  "모집 카드의 설치해 준 앱은 그 주인이 남의 앱을 설치해 둔 수예요(14일 채운 것도 세요). 옆의 약속 기록은 약속을 어긴 적이 있는지예요. 갚기 2일을 넘긴 일은 주황 약속 어김(늦게라도 갚았어도 남아요), 설치하고 14일 전에 그만둔 앱은 주황 그만둠으로 남고, 둘 다 없으면 어긴 적 없음이에요. 설치하기 전에 그만둔 참여는 세지 않아요.":
    "Installs on a recruiting card is how many other people's apps that owner has installed (14-day-done ones count too). Track record next to it shows whether they ever broke a promise: going past the 2-day payback shows an orange Missed count (it stays even if they paid back late), quitting an app within 14 days of installing shows an orange Quit count, and with neither it says None broken. Quitting before installing doesn't count.",
  '테스트를 그만두면 어떻게 되나요?': 'What happens if I quit a test?',
  "14일을 채우기 전에 '그만두기'를 누르면 그만둔 것이 돼요. 채운 날은 해 준 테스트로 세지 않고, 약속 기록에 '그만둔 테스트' 하나가 남아요. 그 사람이 내 앱을 설치해 줬으면 다시 갚을 차례가 돼요(그만둔 때부터 2일). 앱만 지운 건 그만둔 게 아니에요. 안드메이트가 '다시 설치해 주세요'를 알려 줘요. 앱 주인이 앱을 지워서 끝난 것은 그만둔 것으로 치지 않고, 그 앱으로 갚은 것이었으면 갚은 것으로 그대로 세요.":
    "If you tap 'Quit' before 14 days, you've quit. The days you did don't count as a test given, and one 'quit test' stays on your track record. If that person installed your app, you'll owe them a test back again (2 days from when you quit). Just uninstalling the app isn't quitting. AndMate will ask you to reinstall it. If the test ended because the app owner deleted the app, it doesn't count as quitting, and if that was how you paid them back, it still counts as paid.",
  '안드메이트 그룹에서 나가면 참여 중인 테스트에서 한꺼번에 빠져요.': "Leaving the AndMate group drops you from every test you're in.",
  '심사에서 떨어지면 어떻게 되나요?': "What if my app isn't approved?",
  "플레이가 테스트를 더 해 달라고 하면 검토일부터 14일을 더 테스트한 뒤 다시 신청해요. 출시 신청 화면에서 '떨어졌어요'를 누르면 안드메이트가 그날부터 다시 세고, 테스터들에게 14일 더 둬 달라는 부탁 알림을 보내요. 꼭 지켜야 하는 건 아니라서 품앗이 셈은 바뀌지 않아요. 참여한 테스터가 모집 인원보다 적으면 모집이 다시 열려 새 테스터를 받아요.":
    "If Play asks for more testing, test 14 more days from the review date, then apply again. Tap 'Not approved' on the Apply for production screen, and AndMate starts counting again from that day and asks your testers to keep the app 14 more days. It's a request, not a must, so the swap count doesn't change. If fewer testers than your spots remain, recruiting reopens for new testers.",
  '문의 남기기': 'Contact us',
  '공개 게시판은 없어요. 남긴 문의는 운영자만 봐요.': "There's no public board. Only the operator reads your message.",
  '운영자 메일': 'Operator email',
  '메일로 문의하기': 'Email us',
  '로그인하고 여기서 쓰기': 'Sign in to write here',
  '무엇이 막혔나요': 'What are you stuck on?',
  '참여·설치': 'Joining & install',
  '품앗이 계산': 'Swap count',
  '내 앱·신청서': 'My apps & application',
  '그 밖에': 'Other',
  '어떤 일이 있었나요': 'What happened?',
  "예: 테스터 되기를 눌렀는데 '앱을 찾을 수 없음'이 떠요": "e.g. I tapped Become a tester, but it says the app can't be found",
  '화면 사진 붙이기': 'Attach a screenshot',
  '(선택)': '(optional)',
  '빼기': 'Remove',
  '답을 받을 곳': 'Reply to',
  '문의 보내기': 'Send message',
  // 의견 · 문의(2026-12-21 기능 제안 · 버그)
  '의견 · 문의': 'Feedback & contact',
  '있었으면 하는 기능, 버그, 막힌 곳 모두 좋아요. 운영자만 봐요.': 'Feature ideas, bugs, places you got stuck: all welcome. Only the operator reads it.',
  '무엇에 대한 건가요': 'What is it about?',
  '기능 제안': 'Feature idea',
  '버그': 'Bug',
  '보내기': 'Send',
  '같이 보내기': 'Send along',
  '12월 28일부터 보낸 화면과 기기 정보도 같이 가요': 'From December 28, the screen you came from and device info go along too',
  '보통 하루 안에 이메일로 답해요': 'We usually reply by email within a day',

  // ---------- 문서 쪽 제목(본문은 각 페이지에 두 언어를 나란히) ----------
  '개인정보처리방침 · 안드메이트': 'Privacy policy · AndMate',
  '이용 약관 · 안드메이트': 'Terms of service · AndMate',
  '계정 삭제 안내 · 안드메이트': 'Account deletion · AndMate',
  // 문서 쪽 설명(검색 · 링크 미리보기, 2026-12-12 점검 11)
  '안드메이트 이용 약관이에요. 비공개 테스트 품앗이(테스터 12명, 14일)를 쓰는 규칙과 회원·운영자의 책임을 적었어요.': 'AndMate terms of service: the rules for the closed testing swap (12 testers, 14 days) and the responsibilities of members and the operator.',
  '안드메이트 개인정보처리방침이에요. 어떤 정보를 왜 받고 얼마나 두는지, 누가 볼 수 있는지 적었어요.': 'AndMate privacy policy: what information we collect and why, how long we keep it, and who can see it.',
  '안드메이트 계정과 데이터를 지우는 방법이에요. 지우는 것과 남는 것을 적었어요.': 'How to delete your AndMate account and data, and what is deleted or kept.',

  // ---------- 없는 주소(404.html) ----------
  '안드메이트 · 페이지를 찾을 수 없어요': 'AndMate · Page not found',
  '페이지를 찾을 수 없어요': 'Page not found',
  '주소가 바뀌었거나 지워진 페이지예요.': 'The address may have changed, or the page was removed.',
  '소개로': 'Go to About',
  '첫 화면으로': 'Go to home',
  // 모집 중인 앱 참여하는 법 4 돌려받기(2026-12-13, 전 '맞품앗이 약속' 줄)
  '돌려받기': 'Get one back',
  '2일 안에 상대도 내 앱 설치': 'They install yours in 2 days',
  '안 지키면 모집 멈춤': 'If not, their recruiting pauses',
  '규칙': 'Rules',
  '안드메이트 폰 앱에 로그인하면 시작': 'Starts once you sign in to the AndMate phone app',
  '바로': 'Right away',
  '내 앱을 설치한 사람의 앱을 설치해 14일 두기': 'Install the app of whoever installed yours and keep it 14 days',
  '2일 안에': 'Within 2 days',
  '출시 신청서 질문이 걱정되면 · 떨어져도 테스터에게 14일 더 부탁할 수 있어요': 'Worried about the production application? Even if rejected, you can ask testers for 14 more days',
  '참여 중 · 내 앱': 'Joined · My apps',
  '모집이 멈추면 어떻게 되나요?': 'What happens when recruiting pauses?',
  '내 앱이 모집 중인 앱 아래 \'지금은 모집 안 해요\'로 옮겨 새 참여를 받지 않아요. 이미 참여한 사람의 14일은 그대로 세요. 자리가 다 찼을 때도 같아요.': 'Your app moves down to Not recruiting now on the recruiting page and takes no new testers. The 14 days of people who already joined keep counting. The same goes when every seat is taken.',
  '갚으면 바로 다시 열려요. \'약속 어김\'은 지워지지 않아요. 갚을 차례가 남아 있으면 새로 올린 내 앱 모집도 갚은 뒤에 시작돼요.': 'It reopens as soon as you test back. \'Missed\' stays on your record. If you still owe a test back, recruiting for a new app of yours also starts after you test back.',
  '갚지 않아도 되는 때': 'When you don\'t need to test back',
  '서로 이미 설치해 준 사이면 맞셈해요': 'If you\'ve already installed each other\'s apps, they cancel out',
  '그 사람에게 모집 중인 앱이 없으면 기한을 세지 않아요. 앱을 올리면 그때부터 2일이에요': 'If that person has no recruiting app, no clock runs. It starts (2 days) when they post one',
  '그 사람이 14일 전에 내 앱을 그만두면 갚지 않아도 돼요': 'If they quit your app before 14 days, you owe nothing',
  '해외에 있으면 나라 때문에 못 받는 앱은 갚을 앱에서 빠져요': "If you're outside Korea, apps you can't get in your country aren't the ones to pay back on",
  '갚은 걸로 세는 때': 'When a test back counts',
  '안드메이트 폰 앱이 설치를 확인한 때예요. 폰 앱에 로그인하지 않으면 설치해도 세지 않아요.': 'Once the AndMate phone app confirms the install. If you aren\'t signed in to the phone app, an install doesn\'t count.',
  '설치한 앱은 14일을 채워야 하고, 그 전에 그만두면 다시 갚을 차례가 돼요. 다만 그 앱 주인이 나에게 2일 넘게 안 갚으면 14일 전에 그만둬도 \'그만둠\' 기록이 남지 않아요.': 'Keep the app for the full 14 days; quitting earlier makes it your turn again. But if that app\'s owner hasn\'t tested you back within 2 days, you may quit before the 14 days with nothing on your record.',
  // ---------- 검색 · AI용(2026-12-22): 도움말 질문 셋 · 첫 화면 구조화 데이터 ----------
  "안드메이트가 뭐예요? 무료인가요?": "What is AndMate? Is it free?",
  "구글 플레이 비공개 테스트(테스터 12명, 14일)를 개발자끼리 서로 해 주는 무료 품앗이 서비스예요. 누가 내 앱을 테스트해 주면 나도 그 사람 앱을 테스트해요.": "AndMate is a free swap where Android developers test each other's apps to meet Google Play's closed testing rule (12 testers, 14 days). When someone tests your app, you test one of theirs.",
  "크레딧, 점수, 결제가 없고 모든 기능이 무료예요. 개인 개발자가 운영하고 구글과 관계가 없어요. 웹과 안드로이드 폰 앱이 있어요.": "There are no credits, points or payments, and every feature is free. It's run by an individual developer and isn't affiliated with Google. There's a website and an Android app.",
  "유료 테스터 대행이나 크레딧 방식과 뭐가 달라요?": "How is it different from paid testers or credit-based exchanges?",
  "유료 대행은 돈을 내면 테스터를 붙여 주고, 크레딧 방식은 보통 먼저 남의 앱을 테스트해 점수를 모아야 내 앱을 올릴 수 있어요. 안드메이트는 돈도 점수도 없이 먼저 테스터를 받고, 받은 만큼 2일 안에 갚아요.": "Paid services supply testers for money. In a credit-based exchange, you usually test other apps first to earn points before you can list yours. On AndMate there's no money and no points: you get testers first, then test back one app per install within 2 days.",
  "대신 남의 앱을 실제 폰에 설치해 14일 둬야 해요. 그럴 시간이 없으면 유료 대행이 맞을 수 있어요.": "The trade-off is that you have to install other developers' apps on a real phone and keep them for 14 days. If you don't have time for that, a paid service may suit you better.",
  "해외에서도 쓸 수 있나요?": "Can I use it outside Korea?",
  "네. 웹과 폰 앱은 한국어와 영어로 나와요. 폰 앱은 중국을 뺀 177개 나라의 플레이 스토어에서 받을 수 있어요.": "Yes. The website and the Android app are in English and Korean. The Android app is on Google Play in 177 countries, not including China.",
  "앱마다 받을 수 있는 나라가 달라요. 한국에서만 받을 수 있는 앱은 해외 회원의 목록에서 빠져요.": "Each app chooses which countries can install it. Apps limited to Korea are left out of the list for members abroad.",
  "구글 플레이 비공개 테스트를 개발자끼리 서로 해 주는 무료 품앗이 서비스. 개인 개발자가 운영하며 구글과 관계가 없다.": "A free swap where Android developers test each other's apps for Google Play closed testing. Run by an individual developer and not affiliated with Google.",
  "구글 그룹 하나로 모든 앱의 테스터 명단에 등록": "One Google Group puts you on every app's tester list",
  "안드로이드 폰 앱이 설치를 확인하고 14일을 셈": "An Android app confirms installs and counts the 14 days",
  "설치를 받으면 2일 안에 갚는 규칙": "You test back within 2 days of getting an install",
  "12명이 14일씩 채우는 출시 신청 가능일 계산": "Works out the date you can apply, when 12 testers have each done 14 days",
  "프로덕션 액세스 신청서 답 초안": "Drafts answers for the production access application",
});
