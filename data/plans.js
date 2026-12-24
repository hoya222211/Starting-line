// 시기별 계획. 성장치·비용은 게임 밸런스 값.
// 계획 바꾸기 (v0.60): 한 시기에 한 번은 대가 없이, 그다음부터 멘탈 -1 (게임 값. 예전엔 매번 -5)
window.GAME_DATA.planChange = {
  mental: 1,
  free: '지금 계획: {plan} · 바꾸기 (이번 시기 한 번은 무료)',
  paid: '지금 계획: {plan} · 바꾸기 (멘탈 -{n})',
  freeNote: '이번 시기에 처음 바꾸는 거라 대가가 없습니다.',
  paidNote: '이번 시기에 이미 한 번 바꿔서 멘탈이 {n} 줄어듭니다.'
};
// 성인기 계획의 돈 수입은 2차 계획(회사 생활·연봉)이 들어오기 전까지 쓰는 임시 값이다.
(function (P) {
  const add = (plan) => P.push(plan);

  // ── 초등 (8~13) ──
  add({ id: 'el_academy', periods: ['elementary'], label: '동네 학원', emoji: '📚',
    growth: { study: 3 }, cost: 200, lockedIf: { wealth: ['poor'] }, lockedReason: '학원비를 낼 형편이 아니었다',
    yearText: ['학원 차량 시간에 맞춰 하루가 돌아갔다.', '받아쓰기 점수가 조금 올랐다.'] });
  add({ id: 'el_library', periods: ['elementary'], label: '도서관 다니기', emoji: '📖',
    growth: { study: 2, sense: 1 }, cost: 0, talentHint: { talent: 'language', chance: 0.2, text: '사서 선생님이 "책을 정말 빨리 읽는구나" 하고 놀랐다.' },
    yearText: ['방과 후엔 늘 도서관 창가 자리에 앉았다.', '읽은 책 목록이 공책 한 권을 채웠다.'] });
  add({ id: 'el_art', periods: ['elementary'], label: '미술 학원', emoji: '🎨',
    growth: { sense: 3 }, cost: 150, lockedIf: { wealth: ['poor'] }, lockedReason: '재료비까지 낼 형편이 아니었다',
    talentHint: { talent: 'aesthetic', chance: 0.25, text: '미술 선생님이 감각이 남다르다고 했다.' },
    yearText: ['손톱 밑에 늘 물감이 끼어 있었다.', '스케치북이 금방금방 닳았다.'] });
  add({ id: 'el_dance', periods: ['elementary'], label: '방송댄스 학원', emoji: '💃',
    growth: { health: 3, social: 1 }, cost: 200, lockedIf: { wealth: ['poor'] }, lockedReason: '댄스 학원비를 낼 형편이 아니었다',
    talentHint: { talent: 'dance', chance: 0.25, text: '댄스 선생님이 "한 번 보고 따라 하네?" 하며 눈을 크게 떴다.' },
    yearText: ['학원 거울 앞에서 같은 동작을 수십 번 맞췄다.', '발표회 영상을 가족 단톡방에 올렸다.'] });
  add({ id: 'el_play', periods: ['elementary'], label: '동네에서 뛰어놀기', emoji: '⚽', default: true,
    growth: { health: 2, social: 2 }, cost: 0,
    talentHint: { talent: 'athletic', chance: 0.15, text: '운동회 이어달리기에서 혼자 두 명을 제쳤다.' },
    yearText: ['해가 질 때까지 놀이터에 있었다.', '무릎에 반창고가 떨어질 날이 없었다.'] });

  // ── 중등 (14~16) ──
  add({ id: 'mid_academy', periods: ['middle'], label: '종합 학원', emoji: '📚',
    growth: { study: 4, mental: -1 }, cost: 400, lockedIf: { wealth: ['poor'] }, lockedReason: '학원비를 낼 형편이 아니었다',
    talentHint: { talent: 'math', chance: 0.2, text: '수학 선생님이 풀이를 보고 잠깐 말을 멈췄다.' },
    yearText: ['학원 생활에 익숙해졌다.', '밤 10시 버스가 익숙해졌다.'] });
  add({ id: 'music_lesson', periods: ['middle'], label: '음악 레슨', emoji: '🎤',
    growth: { sense: 4 }, cost: 300, lockedIf: { wealth: ['poor'] }, lockedReason: '레슨비를 낼 형편이 아니었다',
    talentHint: { talent: 'pitch', chance: 0.25, text: '레슨 선생님이 "음정이 원래 이렇게 정확했니?" 하고 물었다.' },
    yearText: ['연습실 거울 앞에서 같은 소절을 백 번 불렀다.', '목이 쉬어도 연습은 쉬지 않았다.'] });
  add({ id: 'mid_dance', periods: ['middle'], label: '댄스 학원', emoji: '💃',
    growth: { health: 3, sense: 1 }, cost: 300, lockedIf: { wealth: ['poor'] }, lockedReason: '댄스 학원비를 낼 형편이 아니었다',
    talentHint: { talent: 'dance', chance: 0.25, text: '학원 원장님이 기획사 오디션 영상을 찍어 보자고 했다.' },
    yearText: ['연습실 바닥에 운동화 자국이 늘었다.', '안무 영상을 0.5배속으로 돌려 보며 밤을 샜다.'] });
  add({ id: 'mid_sports', periods: ['middle'], label: '운동부', emoji: '🏃',
    setFlag: { sportsKid: true },   // 종목을 못 고르고 졸업해도 고등학교에서 늦은 시작으로 치지 않는다
    growth: { health: 4, social: 1 }, cost: 0,
    talentHint: { talent: 'athletic', chance: 0.2, text: '체육 선생님이 기록지를 두 번 확인했다.' },
    yearText: ['아침 운동 때문에 6시에 일어났다.', '운동화 밑창이 한 해에 두 번 닳았다.'] });
  add({ id: 'mid_game', periods: ['middle'], label: '게임 랭크 올리기', emoji: '🎮',
    growth: { reflex: 4, study: -1 }, cost: 0,
    talentHint: { talent: 'reflex', chance: 0.2, text: '같이 하던 친구가 "너 손 진짜 빠르다"고 했다.' },
    yearText: ['티어가 한 단계 올랐다.', '엄마의 잔소리도 한 단계 올랐다.'] });
  add({ id: 'mid_default', periods: ['middle'], label: '그럭저럭 지낸다', emoji: '🙂', default: true,
    growth: { social: 2, study: 1 }, cost: 0,
    yearText: ['친구들과 떡볶이를 먹으며 하루를 보냈다.', '특별한 일 없이 한 해가 지나갔다.'] });

  // ── 고등 (17~19) ──
  add({ id: 'hi_academy', periods: ['high'], label: '학원 두 개', emoji: '📚',
    growth: { study: 5, mental: -2 }, cost: 800, lockedIf: { wealth: ['poor'] }, lockedReason: '학원 하나도 벅찬 형편이었다',
    yearText: ['자정 넘어 귀가하는 날이 많아졌다.', '모의고사 성적표를 받을 때마다 숨을 참았다.'] });
  add({ id: 'hi_self', periods: ['high'], label: '혼자 공부 (인강·자습)', emoji: '✏️',
    growth: { study: 3, mental: -1 }, cost: 0,
    yearText: ['독서실 칸막이 안에서 한 해를 보냈다.', '무료 인강 진도표에 형광펜이 늘어갔다.'] });
  add({ id: 'hi_music', periods: ['high'], label: '입시 음악 레슨', emoji: '🎤',
    growth: { sense: 5 }, cost: 600, lockedIf: { wealth: ['poor'] }, lockedReason: '입시 레슨비는 꿈도 못 꿀 형편이었다',
    talentHint: { talent: 'pitch', chance: 0.25, text: '입시 선생님이 "너는 될 수도 있겠다"고 말했다.' },
    yearText: ['연습실 불을 마지막으로 끄는 사람이 되었다.'] });
  add({ id: 'hi_parttime', periods: ['high'], label: '알바하며 학교 다니기', emoji: '🏪',
    growth: { social: 2, study: 1, money: 300 }, cost: 0,
    talentHint: { talent: 'business', chance: 0.15, text: '사장님이 "너 장사 감각 있다"며 웃었다.' },
    yearText: ['주말마다 편의점 계산대에 섰다.', '번 돈의 절반은 집에 보탰다.'] });
  // 재능 루트 (기획서 7-4-2, v0.10)
  add({ id: 'hi_athlete', periods: ['high'], label: '선수 생활', emoji: '🏅', showIf: { flags: { has: ['sport'] } },
    growth: { health: 5, study: -1 }, cost: 0,
    talentHint: { talent: 'athletic', chance: 0.25, text: '감독이 "저 녀석 몸이 다르다"고 스카우트에게 말하는 걸 들었다.' },
    yearText: ['새벽 훈련과 야간 훈련 사이에 수업을 들었다.', '전국대회 원정 버스에서 잠들었다.', '유니폼 등번호가 한 자리 숫자로 바뀌었다.'] });
  // v1.49: 중학교 때 종목을 고르지 못했어도 고등학교에서 시작할 수 있다 (예전엔 운동 계획이 아예 안 보였다)
  add({ id: 'hi_sports', periods: ['high'], label: '운동부에 늦게 들어간다', emoji: '🏃', showIf: { ageMax: 17, flags: { not: ['sport', 'proField'] } },
    perks: '종목을 고르고 18세 드래프트에 도전',
    growth: { health: 4, study: -1 }, cost: 0,
    talentHint: { talent: 'athletic', chance: 0.25, text: '감독이 초시계를 흔들어 보더니 "한 번만 더 뛰어 봐"라고 했다.' },
    yearText: ['기본기를 배우느라 공보다 바닥을 더 많이 보았다.', '남들이 쉬는 시간에 혼자 운동장을 돌았다.'] });
  add({ id: 'hi_art', periods: ['high'], label: '입시 미술', emoji: '🎨',
    growth: { sense: 5, study: -1 }, cost: 600, lockedIf: { wealth: ['poor'] }, lockedReason: '입시 미술 학원비를 낼 형편이 아니었다',
    setFlag: { artPrep: true },   // 미대 학과가 열린다 (v0.40)
    talentHint: { talent: 'aesthetic', chance: 0.25, text: '입시 선생님이 내 그림 앞에서 한참 서 있었다.' },
    yearText: ['석고상 앞에서 연필을 깎는 소리로 하루가 시작됐다.', '물감 냄새가 교복에 배었다.'] });
  add({ id: 'hi_game', periods: ['high'], label: '랭커 도전', emoji: '🎮',
    growth: { reflex: 5, study: -2, health: -1 }, cost: 0,
    talentHint: { talent: 'reflex', chance: 0.25, text: '랭킹 게시판 상위권에 내 닉네임이 올라갔다.' },
    yearText: ['새벽 3시까지 랭크 게임을 돌렸다.', '티어가 오를 때마다 손목 보호대가 하나씩 늘었다.'] });
  add({ id: 'hi_default', periods: ['high'], label: '그럭저럭 지낸다', emoji: '🙂', default: true,
    growth: { study: 2, social: 1 }, cost: 0,
    yearText: ['수업은 들었고, 나머지는 흘러갔다.'] });

  // ── 청년 (20~29) ──
  // v0.64: 직장인에게 학업은 쓸 데가 없어, 직장이 없거나 시험을 준비할 때만 보인다 (직장인은 '자기계발·자격증')
  add({ id: 'yo_study', periods: ['youth'], label: '공부·자격증', emoji: '📘',
    showIf: { anyOf: [{ jobKind: ['none', 'business', 'music', 'pro', 'survival'] }, { flags: { has: ['examTrack'] } }] },
    perks: '공무원 시험·고시 +2',
    growth: { study: 3, mental: -1 }, cost: 200,
    yearText: ['자격증 문제집이 책상에 쌓였다.', '도서관 열람실 자리를 맡는 게 일과가 되었다.'] });
  add({ id: 'yo_work', periods: ['youth'], label: '일해서 돈 모으기', emoji: '💼',
    growth: { social: 1, money: 1200 }, cost: 0,
    yearText: ['통장 잔고가 조금씩 늘었다.', '월급날만 기다리며 한 달을 버텼다.'] });
  add({ id: 'yo_people', periods: ['youth'], label: '사람 만나기', emoji: '🤝',
    growth: { social: 3, bond: 2 }, cost: 300,
    talentHint: { talent: 'speech', chance: 0.2, text: '모임에서 당신이 말할 때마다 다들 웃었다.' },
    yearText: ['주말 약속이 빈 적이 없었다.'] });
  add({ id: 'yo_music', periods: ['youth'], label: '음악 활동', emoji: '🎸',
    perks: '공개 오디션·작곡에 도전할 기회 · 판정 +2',
    growth: { sense: 3, social: 1 }, cost: 200,
    talentHint: { talent: 'pitch', chance: 0.25, text: '합주실 사장님이 "너 귀가 좋다"며 녹음을 공짜로 해 줬다.' },
    yearText: ['합주실 예약표에 내 이름이 매주 있었다.', '작은 공연장 무대에 세 번 섰다.'] });
  // v1.45: 배우·방송인은 아이돌이 아니어도 도전할 수 있다 (events_showbiz.js sb_plan)
  add({ id: 'yo_stage', periods: ['youth'], label: '연기·코미디 연습', emoji: '🎭',
    perks: '극단·개그 공채에 도전할 기회 · 판정 +2',
    growth: { sense: 2, social: 2 }, cost: 150,
    talentHint: { talent: 'speech', chance: 0.25, text: '연습실에서 한마디 했을 뿐인데 다들 배를 잡았다.' },
    yearText: ['지하 연습실에서 같은 장면을 마흔 번 했다.', '거울 앞에서 우는 법과 웃기는 법을 번갈아 연습했다.', '독백 하나를 외워 버스 맨 뒷자리에서 중얼거렸다.'] });
  add({ id: 'yo_art', periods: ['youth'], label: '작업에 몰두', emoji: '🎨',
    growth: { sense: 3, mental: 1 }, cost: 200,
    talentHint: { talent: 'aesthetic', chance: 0.25, text: '작업실 옆자리 작가가 "색을 쓰는 게 다르다"고 했다.' },
    yearText: ['작업실 형광등 아래서 밤을 새웠다.', '캔버스가 방 한쪽 벽을 다 채웠다.'] });
  // 재능 루트 직업 계획: 선수·프로게이머일 때만 보인다
  add({ id: 'yo_train', periods: ['youth'], label: '훈련에 매진', emoji: '🏋️', showIf: { pro: { field: 'sports', stage: ['rookie', 'regular', 'star'] } },
    growth: { health: 4, mental: -1 }, cost: 0,
    yearText: ['전지훈련지에서 한 해의 절반을 보냈다.', '경기 영상을 돌려 보며 밤을 보냈다.'] });
  add({ id: 'yo_scrim', periods: ['youth'], label: '스크림에 매진', emoji: '🖱️', showIf: { pro: { field: 'esports', stage: ['semi', 'pro', 'star'] } },
    growth: { reflex: 4, health: -1 }, cost: 0,
    yearText: ['하루 열두 시간 연습 경기를 돌렸다.', '숙소 모니터 불빛이 새벽까지 꺼지지 않았다.'] });
  // officeText: 회사·공직·전문직일 때만 섞어 쓰는 문장 (v0.32, 해설위원·가게 주인에게 "상사"가 나오지 않게)
  // 직장 계획: 회사원·전문직일 때만 보인다 (취직하면 공부·그럭저럭 계획에서 자동으로 바뀐다)
  add({ id: 'yo_job', periods: ['youth'], label: '일에 몰두', emoji: '💼', showIf: { jobKind: ['company', 'medical', 'public'] },
    growth: { social: 2, mental: -2, bond: -1 }, cost: 0, checkBonus: 3, bonusLabel: '일에 몰두', payBonus: 0.05,
    perks: '승진·진급·역량평가·이직 +3 · 일하면 성과급(연봉의 5%)',
    yearText: ['업무 메신저 알림음에 몸이 먼저 반응하게 되었다.', '처음 맡은 일을 끝까지 해냈다.', '선배가 알려 준 엑셀 단축키를 손이 먼저 기억했다.'] });
  add({ id: 'yo_selfdev', periods: ['youth'], label: '자기계발·자격증', emoji: '📘', showIf: { jobKind: ['company', 'medical', 'public'] },
    growth: { study: 2, social: 1, mental: -1 }, cost: 200, checkBonus: 2, bonusLabel: '자기계발',
    perks: '이직·역량평가 +2',
    yearText: ['퇴근 후 자격증 강의를 틀어 놓고 졸았다.', '주말 아침 스터디에 빠지지 않았다.'] });
  add({ id: 'yo_default', periods: ['youth'], label: '그럭저럭 지낸다', emoji: '🙂', default: true,
    growth: { mental: 2, money: 600 }, cost: 0,
    yearText: ['아르바이트와 휴식 사이를 오갔다.'] });

  // ── 30대 (30~39) ──
  add({ id: 'th_career', periods: ['thirties'], label: '일에 몰두', emoji: '💼',
    growth: { social: 2, mental: -2, bond: -1, money: 2000 }, cost: 0, checkBonus: 3, bonusLabel: '일에 몰두', payBonus: 0.05,
    perks: '승진·진급·역량평가·이직 +3 · 일하면 성과급(연봉의 5%)',
    yearText: ['야근이 일상이 되었다.', '맡은 일의 크기가 조금씩 커졌다.'],
    officeText: ['명함의 직함이 조금 길어졌다.'] });
  add({ id: 'th_family', periods: ['thirties'], label: '가족과 시간 보내기', emoji: '🏠',
    growth: { bond: 3, money: 1200 }, cost: 0,
    yearText: ['저녁 식탁에 둘러앉는 날이 많았다.'] });
  add({ id: 'th_selfdev', periods: ['thirties'], label: '자기계발·자격증', emoji: '📘',
    growth: { study: 2, social: 1, money: 1000 }, cost: 200, checkBonus: 2, bonusLabel: '자기계발',
    perks: '이직·역량평가 +2',
    yearText: ['퇴근 후 온라인 강의를 들었다.'] });
  add({ id: 'th_default', periods: ['thirties'], label: '그럭저럭 지낸다', emoji: '🙂', default: true,
    growth: { mental: 1, money: 1000 }, cost: 0,
    yearText: ['비슷한 하루가 비슷하게 지나갔다.'] });

  // ── 중년 (40~59) ──
  add({ id: 'md_work', periods: ['midlife'], label: '일에 몰두', emoji: '💼',
    growth: { money: 1800, mental: -1, bond: -1 }, cost: 0, checkBonus: 3, bonusLabel: '일에 몰두', payBonus: 0.05,
    perks: '승진·진급·역량평가·이직 +3 · 일하면 성과급(연봉의 5%)',
    yearText: ['일이 손에 익어 실수가 줄었다.', '쉬는 날에도 일 생각이 났다.'],
    officeText: ['후배들이 하나둘 상사가 되었다.', '출근길 지하철 자리가 익숙해졌다.'] });
  add({ id: 'md_health', periods: ['midlife'], label: '건강 챙기기', emoji: '🏃',
    growth: { health: 3, money: 1000 }, cost: 100,
    yearText: ['건강검진 결과지를 꼼꼼히 읽기 시작했다.'] });
  add({ id: 'md_bond', periods: ['midlife'], label: '관계 챙기기', emoji: '☎️',
    growth: { bond: 3, money: 1000 }, cost: 0,
    yearText: ['오래된 친구에게 먼저 전화를 걸었다.'] });
  add({ id: 'md_default', periods: ['midlife'], label: '그럭저럭 지낸다', emoji: '🙂', default: true,
    growth: { money: 1000 }, cost: 0,
    yearText: ['한 해가 눈 깜짝할 새 지나갔다.'] });

  // ── 노년 (60~79) ──
  // v0.64: 노년·황혼 계획은 스탯 말고도 병·관계·수명·이벤트에 닿는다 (배율은 모두 게임 값)
  add({ id: 'sn_walk', periods: ['senior'], label: '매일 걷기', emoji: '🚶',
    growth: { health: 2, mental: 1 }, cost: 0,
    eventMul: { hl_joint: 0.7, hl_fall: 0.7, hl_emergency: 0.7 }, perks: '관절·낙상·심장/뇌혈관 병이 덜 생김',
    yearText: ['동네 공원을 한 바퀴씩 돌았다.'] });
  add({ id: 'sn_family', periods: ['senior'], label: '가족·친구와 지내기', emoji: '🏠',
    growth: { bond: 3 }, cost: 0, bondFadeMul: 0, perks: '해마다 멀어지는 관계가 멈춤',
    yearText: ['명절이 아니어도 전화가 왔다.'] });
  add({ id: 'sn_hobby', periods: ['senior'], label: '취미 배우기', emoji: '🎨',
    growth: { mental: 2, social: 1 }, cost: 100, bondFadeMul: 0.5, perks: '복지관 친구 덕에 관계가 덜 멀어짐',
    yearText: ['복지관 수업에서 새 친구를 사귀었다.'] });
  add({ id: 'sn_work', periods: ['senior'], label: '일을 계속한다', emoji: '🧹', showIf: { ageMax: 74, jobKind: ['none'] },
    growth: { money: 700, health: -1, social: 1 }, cost: 0, incomeUntil: 74, perks: '74세까지 경비·노인 일자리로 해마다 작은 수입',
    yearText: ['새벽 6시, 아파트 경비실 불을 켰다.', '노인 일자리 조끼를 입고 횡단보도에 섰다.', '일당이 들어온 날엔 손주 용돈부터 따로 떼어 두었다.'] });
  add({ id: 'sn_default', periods: ['senior'], label: '그럭저럭 지낸다', emoji: '🙂', default: true,
    growth: { mental: 1 }, cost: 0,
    yearText: ['창밖 계절이 바뀌는 걸 지켜보았다.'] });

  // ── 황혼 (80~, v0.11) ──
  add({ id: 'tw_family', periods: ['twilight'], label: '가족·이웃과 시간 보내기', emoji: '🍵',
    growth: { bond: 3, mental: 1 }, cost: 0, bondFadeMul: 0, perks: '관계가 멀어지지 않음',
    yearText: ['주말마다 누군가 반찬통을 들고 찾아왔다.', '경로당 문을 열면 "왔어?" 소리가 먼저 들렸다.'] });
  add({ id: 'tw_body', periods: ['twilight'], label: '몸 돌보기', emoji: '🧘',
    growth: { health: 2, mental: 1 }, cost: 50, deathMul: 0.85, perks: '그해 세상을 떠날 확률이 조금 낮아짐',
    yearText: ['아침마다 맨손 체조를 했다.', '복지관 건강 체조 반에서 개근상을 받았다.'] });
  add({ id: 'tw_memory', periods: ['twilight'], label: '기억 정리하기', emoji: '📔',
    growth: { mental: 2 }, cost: 0, eventMul: { tw_memoir: 2, tw_will: 2, sn_tidy: 2 }, perks: '자서전·유언장·정리 이야기가 더 자주',
    yearText: ['옛 사진에 날짜와 이름을 적어 넣었다.', '공책에 하루 한 줄씩 적었다.'] });
  add({ id: 'tw_default', periods: ['twilight'], label: '그럭저럭 지낸다', emoji: '🙂', default: true,
    growth: { mental: 1 }, cost: 0,
    yearText: ['햇볕 좋은 자리를 따라 의자를 옮겼다.'] });
})(window.GAME_DATA.plans);
