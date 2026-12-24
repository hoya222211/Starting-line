// 방송인·배우가 되는 길과 출신별 이야기 (v1.45). 예전엔 아이돌 '그룹 다음'으로만 될 수 있었다.
// - 방송인: 개그 공채(comic) · 스트리머 섭외(streamer) · 은퇴 선수(athlete, events_sports.js sp_pivot) · 아이돌(idolDebut)
// - 배우: 극단(theater) · 단역(extra) · 아이돌(idolDebut)
// - 출신은 플래그 bcFrom / acFrom. 공통 이벤트는 events_broadcaster.js · events_actor.js
// - 개그 공채·극단·단역은 무명(unknown)으로 시작한다: 수입이 적고(music.js 의 unknown), 이름을 알리는 판정을 넘어야 벗어난다.
(function (E) {
  // 아직 다른 길에 묶이지 않은 어른 (남성은 병역을 마친 뒤)
  const FREE = {
    graduated: true, jobKind: ['none', 'survival', 'company'],
    flags: { not: ['inService', 'examTrack', 'teacherTrack', 'academy', 'retaking', 'proField', 'musicTrainee', 'musicPivot', 'medical', 'publicCareer', 'rotcPending', 'kyodae', 'sabeom', 'acFrom', 'bcFrom', 'cpFrom', 'scFrom', 'gcFrom', 'drFrom', 'alFrom', 'ldFrom', 'mlFrom', 'slFrom', 'gsFrom', 'suFrom'] }
  };
  window.GAME_DATA.freeAdult = FREE;   // 작곡가·체육 해설이 되는 길도 같은 조건 (events_composer.js, events_sportscast.js)
  const entry = (id, title, ageMin, ageMax, weight, text, choices, who) => {
    E.push({ id, title, ageMin, ageMax, route: [], weight, once: true, text, choices,
      condition: Object.assign({}, FREE, { anyOf: who.flatMap(w => [Object.assign({ gender: 'f' }, w), Object.assign({ gender: 'm' }, w, { flags: { has: ['served'] } })]) }) });
  };
  const ROOKIE_BC = { musicStage: 'broadcaster', setFlag: { bcFrom: 'comic', unknown: true }, setFlagAge: { breakAt: 3 }, effects: { mental: 4, fame: 2 } };
  const rookieActor = from => ({ musicStage: 'actor', setFlag: { acFrom: from, unknown: true }, setFlagAge: { breakAt: 3 }, effects: { mental: 4, sense: 2 } });

  // ── 들어가는 길 ──
  entry('sb_comic_test', '개그 공채', 21, 31, 20,
    '공개 코미디 프로그램이 신인을 뽑는다고 했다. 지원서의 마지막 칸은 이랬다. "심사위원 다섯 명을 3분 안에 웃겨 보세요."', [
      { label: '3분을 준비해 간다', check: { id: 'check_comic',
          onSuccess: Object.assign({ result: '합격자 명단은 방송국 복도 벽에 종이로 붙었다. 출연료 봉투도 종이처럼 얇았다.' }, ROOKIE_BC),
          onFail: { effects: { mental: -3 }, result: '2분 40초에 심사위원 한 명이 기침을 했다. 웃음인 줄 알았다.' } } },
      { label: '친구들을 웃기는 것으로 충분하다', effects: { bond: 3, mental: 1 }, result: '그날 저녁 그 3분으로 모임 하나를 뒤집었다.' }
    ], [{ hiddenTalent: ['speech'] }, { social: { min: 50 } }]);
  entry('sb_troupe', '단원 모집', 21, 31, 20,
    '지하 소극장 계단 벽에 손글씨 공고가 붙어 있었다. "극단 단원 모집. 청소와 연기를 함께 하실 분." 청소가 먼저 적혀 있었다.', [
      { label: '오디션을 본다', check: { id: 'check_troupe',
          onSuccess: Object.assign({ result: '첫날 받은 것은 대본이 아니라 빗자루였다. 무대를 쓸면서 처음으로 조명 아래에 섰다.' }, rookieActor('theater')),
          onFail: { effects: { mental: -2 }, result: '"목소리는 좋은데 아직 본인밖에 안 보여요." 지하 계단은 올라갈 때 더 길었다.' } } },
      { label: '표를 사서 객석에 앉는다', effects: { sense: 3, money: -3 }, result: '맨 앞줄에 앉았다. 배우의 이마에서 떨어지는 땀이 보였다.' }
    ], [{ sense: { min: 50 } }, { hiddenTalent: ['aesthetic'], sense: { min: 40 } }]);
  entry('sb_extra', '하루짜리 아르바이트', 21, 33, 20,
    '친구 대신 드라마 보조출연 아르바이트에 나갔다. 길을 건너는 사람 역이었다. 조감독이 나를 한참 보더니 물었다. "저기, 대사 한 줄 해 보실래요?"', [
      { label: '해 본다', revealTalent: 'looks', check: { id: 'check_first_line',
          onSuccess: Object.assign({ result: '"거기 조심하세요!" 한 줄이었다. 다음 주에 조감독이 다시 전화했다. 그다음 주에도.' }, rookieActor('extra')),
          onFail: { effects: { mental: -1 }, result: '한 줄을 세 번 틀렸다. 다시 길을 건너는 사람이 되었다.' } } },
      { label: '길만 건너고 온다 (9만원)', revealTalent: 'looks', effects: { money: 9, mental: 1 }, result: '방송에는 내 왼쪽 어깨가 나왔다. 친구들에게 어깨를 알아보겠느냐고 물었다.' }
    ], [{ hiddenTalent: ['looks'] }]);
  // '연기·코미디 연습' 계획을 고른 청년에게는 반드시 한 번 (음악 활동의 공개 오디션과 같은 방식)
  E.push({ id: 'sb_plan', title: '두 장의 공고', ageMin: 21, ageMax: 29, route: [], forced: true, weight: 1, once: true,
    condition: Object.assign({}, FREE, { plan: ['yo_stage'], anyOf: [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }] }),
    text: '연습실 게시판에 공고 두 장이 나란히 붙었다. 하나는 극단 단원 모집, 하나는 방송국 개그 공채. 날짜가 같은 날이었다.',
    choices: [
      { label: '극단 오디션을 본다', check: { id: 'check_troupe',
          onSuccess: Object.assign({ result: '첫날 받은 것은 대본이 아니라 빗자루였다. 무대를 쓸면서 처음으로 조명 아래에 섰다.' }, rookieActor('theater')),
          onFail: { effects: { mental: -3 }, result: '"내년에 또 봅시다." 빈말인 줄 알면서도 달력에 적었다.' } } },
      { label: '개그 공채를 본다', check: { id: 'check_comic',
          onSuccess: Object.assign({ result: '합격 전화를 받고 혼자 골목에서 소리를 질렀다. 이웃이 창문을 열었다.' }, ROOKIE_BC),
          onFail: { effects: { mental: -3 }, result: '준비한 3분 중에 웃음이 나온 곳은 내가 넘어진 순간이었다. 진짜로 넘어진 것이었다.' } } },
      { label: '아직은 연습이 더 필요하다', effects: { sense: 2, social: 1 }, result: '공고 두 장을 사진으로 찍어 두었다.' }
    ] });
  E.push({ id: 'sb_streamer_call', title: '방송국에서 온 메일', ageMin: 25, ageMax: 52, route: ['esports'], weight: 18, once: true,
    condition: { pro: { field: 'esports', stage: ['streamer'] }, flags: { not: ['inService'] } },
    text: '방송국 예능 작가가 메일을 보냈다. "방송 잘 보고 있어요. 텔레비전에서도 한번 해 보시면 어때요?" 고정 출연 자리였다. 녹화가 잦아 내 방송은 거의 접어야 했다.',
    choices: [
      { label: '텔레비전으로 옮긴다', check: { id: 'check_talk',
          onSuccess: { musicStage: 'broadcaster', setFlag: { bcFrom: 'streamer' }, effects: { fame: 4 }, result: '마지막 개인 방송을 켜고 소식을 알렸다. "우리가 키웠다"는 말이 채팅창을 덮었다.' },
          onFail: { effects: { mental: -2 }, result: '첫 녹화를 마치고 고정 이야기는 조용히 사라졌다. 다음 날 저녁 평소처럼 방송을 켰다.' } } },
      { label: '한 회만 손님으로 나간다', effects: { fame: 3, social: 1 }, result: '카메라 여덟 대 중에 어디를 봐야 할지 끝까지 몰랐다.' },
      { label: '내 방에 남는다', effects: { bond: 2, mental: 2 }, result: '메일 이야기를 하자 시청자들이 나보다 더 놀랐다.' }
    ] });

  // ── 무명: 3년마다 이름을 알릴 기회가 온다 ──
  const chance = (id, stage, title, text, choices) => E.push({ id, title, ageMin: 20, ageMax: 68, route: ['music'], forced: true, weight: 1, once: false, text, choices,
    condition: { musicStage: [stage], ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } } });
  const AGAIN = { breakAt: 3 };
  const QUIT = { changeRoute: 'survival', setFlag: { unknown: false } };
  chance('act_break', 'actor', '이름이 있는 배역',
    ['드라마의 조연 오디션이었다. 이번 배역에는 이름이 있었다. 나이도, 고향도, 좋아하는 노래도 적혀 있었다.',
      '다시 이름이 있는 배역의 오디션이었다. 대기실에 낯익은 얼굴들이 앉아 있었다. 서로 몇 년째인지 묻지 않았다.',
      '오디션 공지에 "신인 환영"이라고 적혀 있었다. 여러 해를 한 나도 아직 신인이었다.'], [
      { label: '오디션을 본다', setFlagAge: AGAIN, check: { id: 'check_act',
          onSuccess: { setFlag: { unknown: false }, effects: { fame: 10, mental: 6 }, milestone: { icon: '🎬', text: '이름이 있는 배역으로 얼굴을 알렸다' }, result: '방송 다음 날 버스 기사님이 배역 이름으로 나를 불렀다. 한 정거장을 더 갔다.' },
          onFail: { effects: { mental: -3 }, result: '배역은 다른 사람에게 갔다.' } } },
      { label: '작은 배역을 차곡차곡 맡는다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, sense: 2 }, result: '의사 3, 행인 1, 상주 2. 이력서가 조금씩 길어졌다.' },
      Object.assign({ label: '여기까지 하고 다른 일을 찾는다', effects: { mental: -2 }, result: '마지막으로 대본들을 묶었다. 생각보다 무거웠다.' }, QUIT)
    ]);
  chance('bc_break', 'broadcaster', '고정이 되는 날',
    ['예능 프로그램에서 한 자리가 비었다. 석 주만 나와 보고 정하자고 했다. 석 주 안에 이름을 알려야 했다.',
      '또 한 자리가 비었다는 연락이 왔다. 지난번에 안 된 이유를 공책에 적어 두었다.',
      '후배들이 먼저 고정이 되었다. 축하 문자를 보낸 날, 내게도 석 주짜리 자리가 왔다.'], [
      { label: '석 주에 모두 건다', setFlagAge: AGAIN, check: { id: 'check_talk',
          onSuccess: { setFlag: { unknown: false }, effects: { fame: 10, mental: 6 }, milestone: { icon: '📺', text: '첫 고정 프로그램으로 이름을 알렸다' }, result: '셋째 주 녹화가 끝나자 작가가 다음 주 대본을 건넸다. 내 이름이 인쇄되어 있었다.' },
          onFail: { effects: { mental: -3 }, result: '넷째 주 전화는 오지 않았다.' } } },
      { label: '행사장을 돌며 실력을 쌓는다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, social: 2 }, result: '마트 개업식에서 휴지를 나눠 주며 두 시간을 웃겼다. 지나가던 사람들이 멈춰 섰다.' },
      Object.assign({ label: '여기까지 하고 다른 일을 찾는다', effects: { mental: -2 }, result: '출입증을 반납했다. 경비 아저씨가 늘 하던 대로 인사했다.' }, QUIT)
    ]);

  // ── 방송인: 출신별 ──
  const bc = (from, id, title, ageMin, ageMax, weight, text, choices, cond) => E.push({ id, title, ageMin, ageMax, route: ['music'], weight, once: true, text, choices,
    condition: Object.assign({ musicStage: ['broadcaster'], flagIs: { bcFrom: from }, flags: { not: ['inService'] } }, cond) });
  // 개그 공채
  bc('comic', 'bc_co_check', '월요일의 검사', 21, 40, 22,
    '매주 월요일은 새 코너를 검사받는 날이었다. 선배들 앞에서 웃기지 못하면 그 주 방송에 나갈 수 없었다. 우리 앞 팀이 조용히 걸어 나왔다.', [
      { label: '밤새 짠 코너를 보여 준다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, social: 2 }, result: '제일 안 웃는다는 PD가 볼펜을 떨어뜨렸다. 줍는 척하며 웃고 있었다.' },
          onFail: { effects: { mental: -3 }, result: '"다음 팀." 일주일이 세 글자로 끝났다.' } } },
      { label: '앞 팀과 코너를 합쳐 본다', effects: { bond: 4, social: 1 }, result: '안 웃긴 것 둘을 합쳤더니 이상하게 웃겼다. 이유는 아무도 몰랐다.' },
      { label: '소품부터 정성껏 만든다', effects: { sense: 2, health: -1 }, result: '스티로폼 대게 한 마리를 사흘 동안 만들었다. 코너는 떨어졌고 대게는 다른 팀이 빌려 갔다.' }
    ]);
  bc('comic', 'bc_co_partner', '짝꿍', 22, 46, 20,
    '늘 둘이서 무대에 서던 짝꿍에게만 예능 섭외가 왔다. 짝꿍은 그 이야기를 사흘 뒤에야 꺼냈다.', [
      { label: '"가서 다 웃기고 와"라고 말한다', effects: { bond: 5, mental: -1 }, result: '첫 방송에서 짝꿍은 내 이야기를 네 번 했다. 다음 달에 내게도 연락이 왔다.' },
      { label: '혼자 하는 코미디를 시작한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, mental: 3 }, result: '마이크 하나와 물 한 잔. 한 시간을 혼자 채우고 내려오니 짝꿍이 맨 뒤에 서 있었다.' },
          onFail: { effects: { mental: -3 }, result: '내가 말하고 기다렸다. 받아 줄 사람이 없다는 것을 무대 위에서 알았다.' } } },
      { label: '서운하다고 솔직하게 말한다', effects: { bond: 3, mental: 2 }, result: '둘이 새벽까지 이야기했다. 중간에 웃긴 말이 나와서 코너 하나를 건졌다.' }
    ]);
  bc('comic', 'bc_co_funny', '"웃겨 보세요"', 21, 62, 16,
    '친척 결혼식장에서 누군가 내 팔을 잡았다. "코미디 한다며? 한번 웃겨 봐." 하객 스무 명이 동그랗게 모였다.', [
      { label: '정말 웃겨 본다', check: { id: 'check_live',
          onSuccess: { effects: { bond: 3, fame: 1, mental: 1 }, result: '신랑 신부보다 먼저 박수를 받았다. 둘에게 사과했다.' },
          onFail: { effects: { mental: -2 }, result: '"방송이 더 낫네." 잔치국수가 식어 있었다.' } } },
      { label: '"출연료부터 주세요" 하며 손을 내민다', effects: { social: 2, mental: 1 }, result: '그 말에 다들 웃었다. 만 원짜리 한 장이 정말 손에 놓였다.' },
      { label: '오늘은 쉬는 날이라고 한다', effects: { mental: 2 }, result: '치과 의사인 사촌이 고개를 깊이 끄덕였다. "나한테도 입 벌리고 온다니까."' }
    ]);
  bc('comic', 'bc_co_closed', '불 꺼진 공개홀', 26, 62, 18,
    '공개 코미디 프로그램이 문을 닫았다. 막내부터 선배까지 쉰 명이 하루에 일터를 잃었다. 분장실 거울에 이름표 자국이 남아 있었다.', [
      { label: '동료들과 작은 극장을 연다 (1,000만원)', effects: { money: -1000 }, check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, bond: 5 }, milestone: { icon: '🎭', text: '동료들과 코미디 소극장을 열었다' }, result: '첫 공연 관객은 열한 명, 반년 뒤에는 보조 의자를 깔았다.' },
          onFail: { effects: { bond: 3, mental: -2 }, result: '1년을 채우고 극장 문을 닫았다. 마지막 공연이 제일 웃겼다고 했다.' } } },
      { label: '후배들의 일자리를 알아본다', effects: { bond: 5, social: 2 }, result: '사흘 동안 전화 예순 통을 했다. 열한 명이 일을 구했다.' },
      { label: '다른 예능에 힘을 쏟는다', effects: { fame: 3, mental: -1 }, result: '새 프로그램에는 웃어 줄 방청객이 없었다. 조용한 데서 웃기는 법을 다시 배웠다.' }
    ]);
  // 스트리머
  bc('streamer', 'bc_st_silent', '채팅창이 없는 방송', 25, 56, 24,
    '텔레비전 녹화장에는 채팅창이 없었다. 농담을 하고 나도 모르게 오른쪽 아래를 보았다. 거기에는 소화기가 있었다.', [
      { label: '옆 사람의 얼굴을 채팅창으로 삼는다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, fame: 3 }, result: '얼굴은 채팅보다 느렸지만 거짓말을 덜 했다.' },
          onFail: { effects: { mental: -2 }, result: '옆 사람이 물었다. "제 얼굴에 뭐 묻었어요?"' } } },
      { label: '쉬는 시간마다 시청자 게시판을 읽는다', effects: { bond: 2, mental: -1 }, result: '예전 시청자들이 남긴 글이 제일 위에 있었다. "또 오른쪽 아래 봄."' },
      { label: '소화기에 이름을 붙인다', effects: { mental: 3, fame: 1 }, result: '"소식이"라고 불렀다. 석 달 뒤 소식이의 팬이 생겼다.' }
    ]);
  bc('streamer', 'bc_st_words', '못 쓰는 말들', 25, 54, 20,
    '작가가 종이 한 장을 건넸다. 방송에서 쓰면 안 되는 말 목록이었다. 절반이 내가 매일 쓰던 말이었다.', [
      { label: '종이를 외운다', effects: { study: 2, social: 2 }, result: '집에서도 조심하게 되었다. 다들 무슨 일 있느냐고 물었다.' },
      { label: '바꿔 쓸 말을 새로 만든다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 4, sense: 2 }, result: '"이런 호두과자!"가 그해 아이들의 말버릇이 되었다.' },
          onFail: { effects: { mental: -1 }, result: '새로 만든 말에도 "삐" 소리가 붙어 나갔다. 더 나쁜 말처럼 들렸다.' } } },
      { label: '말이 나오려 할 때마다 물을 마신다', effects: { health: 1, mental: 1 }, result: '녹화가 끝날 때마다 빈 물병이 줄을 섰다. 피부가 좋아졌다는 말을 들었다.' }
    ]);
  bc('streamer', 'bc_st_old_viewer', '닉네임의 얼굴', 27, 66, 20,
    '방청석에 종이를 든 사람이 앉아 있었다. 예전 내 방송에 매일 오던 시청자의 닉네임이 적혀 있었다. 얼굴은 처음 보았다.', [
      { label: '녹화 중에 닉네임을 부른다', effects: { bond: 5, fame: 1 }, result: '그 사람이 벌떡 일어났다. "기억하시네요!" 몇 년 동안 매일 본 이름이었다.' },
      { label: '끝나고 찾아가 인사한다', effects: { bond: 6 }, result: '"처음에 시청자 네 명일 때부터 봤어요." 나는 그 네 명의 닉네임을 다 말할 수 있었다.' },
      { label: '그날 밤 오랜만에 개인 방송을 켠다', check: { id: 'check_stream',
          onSuccess: { effects: { bond: 4, mental: 5, money: 100 }, result: '알림을 끄지 않은 사람이 이렇게 많을 줄 몰랐다. 새벽 다섯 시에 껐다.' },
          onFail: { effects: { bond: 2, mental: 1 }, result: '서른 명이 들어왔다. 예전처럼 아무 이야기나 했다.' } } }
    ]);
  // 은퇴 선수
  bc('athlete', 'bc_at_fit', '운동만 하던 사람', 20, 56, 24,
    '첫 녹화 날, 진행자가 나를 이렇게 소개했다. "평생 운동만 하던 분이라 말은 잘 못합니다!" 다들 웃었다. 큐카드에도 그렇게 적혀 있었다.', [
      { label: '정말 말을 아낀다', effects: { fame: 3, sense: 1 }, result: '한 시간에 세 마디를 했다. 세 마디가 다 자막이 되었다.' },
      { label: '경기 이야기를 길게 꺼낸다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, social: 2 }, result: '마지막 5분의 이야기를 하자 스튜디오가 조용해졌다. 진행자가 큐카드를 내려놓았다.' },
          onFail: { effects: { mental: -1 }, result: '규칙 설명이 길어졌다. 규칙은 편집되고 "그래서요?"만 남았다.' } } },
      { label: '말하기 수업에 등록한다 (150만원)', effects: { money: -150, social: 3, study: 1 }, result: '수업 첫날 선생님이 말했다. "호흡은 이미 완벽하시네요."' }
    ]);
  bc('athlete', 'bc_at_rival', '예능 족구의 결승전', 20, 58, 22,
    '웃자고 하는 족구였다. 벌칙은 라면 끓이기. 공이 넘어오는 순간 몸이 먼저 움직였다. 상대 팀에는 배우와 요리사가 있었다.', [
      { label: '봐주지 않는다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 5, health: -1 }, result: '15 대 0. "저 사람 눈빛 봐"라는 자막이 붙었다. 라면은 요리사가 끓여서 맛있었다.' },
          onFail: { effects: { health: -4, fame: 3 }, result: '있는 힘껏 차다가 허벅지를 잡고 쓰러졌다. 은퇴한 이유가 그제야 생각났다.' } } },
      { label: '일부러 한 점을 내준다', effects: { bond: 3, social: 2 }, result: '요리사가 평생 처음 이겨 본 사람처럼 뛰었다.' },
      { label: '상대 팀을 가르친다', effects: { bond: 4, fame: 2 }, result: '두 시간 뒤 배우가 제법 공을 받았다. 프로그램 이름이 "족구 교실"로 바뀌었다.' }
    ]);
  bc('athlete', 'bc_at_teammate', '벤치의 비밀', 20, 60, 18,
    '옛 팀 동료와 함께 출연했다. 진행자가 물었다. "선수 시절 이야기 중에 아직 안 한 거 있죠?" 동료와 눈이 마주쳤다.', [
      { label: '내가 실수했던 경기를 말한다', effects: { bond: 3, fame: 3, mental: 2 }, result: '"그날 저, 유니폼을 거꾸로 입고 뛰었습니다." 옛날 사진이 화면에 떴다. 정말이었다.' },
      { label: '동료가 나를 감싸 준 날을 말한다', effects: { bond: 6 }, result: '동료는 천장을 보았다. 선수 때도 우는 걸 들킬 것 같으면 천장을 보던 사람이었다.' },
      { label: '그 자리에서 옛 작전 신호를 해 보인다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 4, bond: 3 }, result: '동료가 아무 말 없이 정확히 왼쪽으로 뛰었다. 몸은 잊지 않았다.' },
          onFail: { effects: { fame: 1, bond: 2 }, result: '둘이 같은 쪽으로 뛰어 부딪쳤다. 현역 때도 그랬다.' } } }
    ]);
  bc('athlete', 'bc_at_coach', '다시 온 호루라기', 22, 54, 16,
    '어릴 때 뛰던 유소년 팀이 감독을 구하지 못해 문을 닫을 처지라고 했다. 주말마다 네 시간 거리였다. 주말은 녹화가 제일 많은 날이었다.', [
      { label: '한 해 동안 주말을 비운다 (포기한 일 1,000만원)', effects: { money: -1000, bond: 6, mental: 5, health: 1 }, result: '아이들은 내가 텔레비전에 나오는 사람이라는 것을 한 달쯤 지나 잊었다.' },
      { label: '프로그램으로 만들자고 제안한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 6, bond: 4, money: 800 }, milestone: { icon: '📣', text: '방송으로 어릴 때 뛰던 유소년 팀을 살렸다' }, result: '열두 명이던 팀이 방송이 끝날 때 마흔 명이 되었다. 유니폼도 새로 맞췄다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '"그림이 좀 약해요." 혼자 공 서른 개를 사서 보냈다.' } } },
      { label: '함께 뛰던 후배를 소개한다', effects: { bond: 3, social: 1 }, result: '후배는 첫 주말을 보내고 전화했다. "선배들이 왜 소리를 질렀는지 알겠어요."' }
    ]);

  // ── 배우: 출신별 ──
  const ac = (from, id, title, ageMin, ageMax, weight, text, choices, cond) => E.push({ id, title, ageMin, ageMax, route: ['music'], weight, once: true, text, choices,
    condition: Object.assign({ musicStage: ['actor'], flagIs: { acFrom: from }, flags: { not: ['inService'] } }, cond) });
  // 극단
  ac('theater', 'act_th_poster', '포스터 이백 장', 21, 42, 22,
    '공연 전날 밤, 포스터 이백 장과 풀 한 통을 받았다. 내 이름은 맨 아래 줄, 우표만 한 크기였다.', [
      { label: '밤새 다 붙인다', effects: { health: -2, bond: 3, sense: 1 }, result: '새벽에 돌아보니 골목마다 우리 얼굴이 있었다. 아침이 되자 절반 위에 다른 포스터가 붙어 있었다.' },
      { label: '지나가는 사람에게 직접 표를 판다', check: { id: 'check_act_cast',
          onSuccess: { effects: { social: 3, mental: 3 }, result: '서른네 장을 팔았다. 첫 공연 날 객석의 절반이 나를 아는 사람 같았다.' },
          onFail: { effects: { mental: -1 }, result: '두 장을 팔았다. 한 장은 길을 묻던 관광객이었다.' } } },
      { label: '부모님께 표를 보낸다', showIf: { parentsAlive: true }, effects: { bond: 5 }, result: '공연이 끝나고도 한참 객석에 앉아 계셨다. "대사가 많더라." 네 줄이었다.' }
    ]);
  ac('theater', 'act_th_loud', '너무 큰 목소리', 22, 50, 22,
    '첫 드라마 촬영이었다. 감독이 헤드폰을 벗었다. "무대에서 오셨죠? 마이크가 있으니까 맨 뒷줄까지 안 들려도 돼요."', [
      { label: '카메라 앞의 연기를 처음부터 배운다', check: { id: 'check_act',
          onSuccess: { effects: { sense: 3, fame: 3 }, result: '눈썹을 1밀리미터만 올렸다. 화면에서는 그게 소리치는 것보다 컸다.' },
          onFail: { effects: { mental: -2 }, result: '줄이고 줄였더니 아무것도 하지 않는 사람이 되었다.' } } },
      { label: '큰 목소리가 어울리는 배역을 찾는다', effects: { fame: 2, social: 1 }, result: '시장 상인, 교관, 그리고 화난 이웃. 할 일은 많았다.' },
      { label: '극단 선배에게 전화한다', effects: { bond: 4 }, result: '"나도 첫날 음향 기사 귀를 놀라게 했어." 선배의 전화 목소리도 컸다.' }
    ]);
  ac('theater', 'act_th_closing', '마지막 달의 극장', 30, 66, 20,
    '처음 빗자루를 받았던 지하 극장이 문을 닫는다고 했다. 건물 임대료가 세 배가 되었다. 무대 바닥에는 아직 내가 붙인 위치 표시 테이프가 있었다.', [
      { label: '돈을 모으는 공연을 연다 (500만원)', effects: { money: -500 }, check: { id: 'check_act_cast',
          onSuccess: { effects: { bond: 6, fame: 4 }, milestone: { icon: '🎭', text: '처음 섰던 소극장을 동료들과 지켜 냈다' }, result: '흩어졌던 단원 마흔 명이 왔다. 극장은 옆 골목 지하로 옮겨 이름을 이어 갔다.' },
          onFail: { effects: { bond: 5, mental: -2 }, result: '돈은 모자랐다. 마지막 공연이 끝나고 다 함께 무대를 쓸었다.' } } },
      { label: '마지막 공연의 단역을 맡는다', effects: { sense: 3, bond: 4 }, result: '첫 공연 때처럼 네 줄이었다. 이번에는 네 줄이 모자랐다.' },
      { label: '바닥의 테이프를 떼어 간직한다', effects: { mental: 3 }, result: '지갑 안에 파란 테이프 한 조각이 오래 있었다.' }
    ]);
  // 단역
  ac('extra', 'act_ex_bus', '새벽 네 시의 버스', 21, 48, 24,
    '새벽 네 시, 보조출연자들을 태운 버스가 출발했다. 오늘은 피난민이었다. 어제는 궁녀, 그제는 하객이었던 사람들이 좌석에서 자고 있었다.', [
      { label: '옆자리 사람에게 일을 배운다', effects: { bond: 4, sense: 1 }, result: '"카메라를 안 보는 게 아니라, 볼 게 따로 있어야 해." 30년째 피난을 다닌 분이었다.' },
      { label: '피난민의 보따리에 무엇이 들었을지 정한다', check: { id: 'check_act',
          onSuccess: { effects: { sense: 3, fame: 3 }, result: '두고 온 사람의 신발이라고 정했다. 감독이 카메라를 내 보따리 쪽으로 돌렸다.' },
          onFail: { effects: { sense: 2 }, result: '화면에는 뒷모습이 1초 나왔다. 보따리는 잘 나왔다.' } } },
      { label: '잔다', effects: { health: 2 }, result: '도착해서 눈을 뜨니 다들 벌써 피난민이었다.' }
    ], { flags: { has: ['unknown'], not: ['inService'] } });
  ac('extra', 'act_ex_where', '어디서 봤더라', 24, 58, 22,
    '식당 주인이 반찬을 내려놓다 말고 나를 빤히 보았다. "어디서 봤는데… 우리 조기 축구 나와요?"', [
      { label: '"지난주에 죽은 택시 기사요"라고 답한다', effects: { mental: 3, fame: 2 }, result: '주인이 무릎을 쳤다. 계란찜이 나왔다. "살아 있어서 다행이네."' },
      { label: '축구한다고 한다', effects: { social: 1, mental: 1 }, result: '포지션을 묻기에 골키퍼라고 했다. 일요일 아침에 정말로 전화가 왔다.' },
      { label: '지금까지 맡은 배역을 세어 본다', effects: { sense: 2, mental: 2 }, result: '밥이 식을 때까지 셌다. 백스물세 명이었다. 대부분 이름이 없었고, 나는 다 기억하고 있었다.' }
    ]);
  ac('extra', 'act_ex_bus_again', '그 버스의 사람들', 26, 66, 24,
    '내가 조연으로 나오는 사극 현장이었다. 새벽에 도착한 버스에서 아는 얼굴들이 내렸다. 여전히 피난민이었다. 점심 줄이 배우와 보조출연자로 나뉘어 있었다.', [
      { label: '버스 쪽 줄에 선다', effects: { bond: 5, mental: 3 }, result: '"거기 서면 혼나." 오래 피난 중인 분이 말했다. 그날은 아무도 혼나지 않았다.' },
      { label: '밥차를 하나로 합치자고 제안한다', check: { id: 'check_act_cast',
          onSuccess: { effects: { bond: 6, social: 2 }, result: '다음 날부터 줄이 하나였다. 길었지만 아무도 불평하지 않았다.' },
          onFail: { effects: { mental: -2, bond: 2 }, result: '예산표에 줄이 그렇게 나뉘어 있다고 했다. 커피라도 백 잔을 샀다.' } } },
      { label: '감독에게 한 분을 추천한다', effects: { bond: 4, social: 1 }, result: '그분의 첫 대사는 "물 좀 주시오"였다. 컷 소리가 나자 버스 사람들이 박수를 쳤다.' }
    ], { flags: { not: ['inService', 'unknown'] } });
})(window.GAME_DATA.events);
