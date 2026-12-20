// 게임 코치·감독이 되는 길과 생활 (v1.48). 예전엔 은퇴한 프로게이머만 될 수 있었고, 감독 제의는 평생 한 번이었다.
// - 들어가는 길: 은퇴 선수(events_esports.js es_pivot, gcFrom 없음) · 경기를 분석하던 사람(analyst) · 입단 테스트에 떨어진 연습생(trainee) · 스트리머·해설(media)
// - 분석가·연습생 출신은 전력 분석관(unknown)으로 시작해 3년마다 '1군 코치' 판정. 이름·수입은 data/pro.js coach.unknown
// - 이어지는 이야기: 자퇴하려는 선수에게 졸업을 권하면 4년 뒤부터 '졸업장', 방출을 문자로 알리면 3년 뒤부터 '상대 팀의 그 선수'
// - 금액·목표치는 모두 게임 값. 실제 팀·선수·경기는 쓰지 않는다 (14장 규칙 5·8)
(function (E) {
  const FREE = window.GAME_DATA.freeAdult;   // events_showbiz.js
  const ADULT = [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }];
  const STAFF = ['coach', 'manager'];
  const AGAIN = { breakAt: 3 };

  // ── 들어가는 길 ──
  const rookie = from => ({ startPro: { field: 'esports', stage: 'coach' }, setFlag: { gcFrom: from, unknown: true }, setFlagAge: AGAIN, effects: { mental: 4, study: 1 } });
  E.push({ id: 'gc_in_analyst', title: '열일곱 장짜리 글', ageMin: 21, ageMax: 32, route: [], weight: 18, once: true,
    condition: Object.assign({}, FREE, { anyOf: ADULT.flatMap(a => [{ hiddenTalent: ['math', 'reflex'], study: { min: 45 } }, { study: { min: 55 }, reflex: { min: 35 } }].map(w => Object.assign({}, a, w))) }),
    text: '어젯밤 결승에서 왜 졌는지를 열일곱 장으로 써서 인터넷에 올렸다. 아침에 쪽지가 와 있었다. 진 팀의 감독이었다. "9쪽이 맞습니다. 저희가 사흘 걸려 찾은 건데요."',
    choices: [
      { label: '전력 분석관 면접을 본다', check: { id: 'check_gc_analyst',
          onSuccess: Object.assign({ result: '면접 대신 어제 경기를 같이 봤다. 세 시간 뒤 감독이 자리 하나를 가리켰다. 화장실 옆자리였다.' }, rookie('analyst')),
          onFail: { effects: { mental: -2 }, result: '"분석은 좋은데, 선수한테 열일곱 장을 읽힐 수는 없어서요." 맞는 말이었다.' } } },
      { label: '고맙다고 답하고 다음 글을 쓴다', effects: { study: 2, mental: 2 }, result: '다음 글은 스물두 장이었다. 그 팀은 다음 시즌 9쪽대로 했고 이겼다.' }
    ] });
  E.push({ id: 'gc_in_trainee', title: '예전 아카데미 코치의 전화', ageMin: 21, ageMax: 33, route: [], weight: 24, once: true,
    condition: Object.assign({}, FREE, { anyOf: ADULT.flatMap(a => ['academy', 'solo'].map(t => Object.assign({}, a, { flagIs: { esTried: t } }))) }),
    text: '입단 테스트를 보던 시절의 코치에게서 몇 년 만에 전화가 왔다. "너 손은 보통이었는데, 자기 경기를 세 번씩 돌려 보던 애는 너밖에 없었어. 그 일, 돈 받고 해 볼래?"',
    choices: [
      { label: '연습실로 다시 간다', check: { id: 'check_gc_analyst',
          onSuccess: Object.assign({ result: '테스트를 보던 그 의자였다. 이번에는 등을 기대고 앉았다.' }, rookie('trainee')),
          onFail: { effects: { mental: -1, bond: 1 }, result: '자리는 경력자에게 갔다. 코치와 국밥을 먹고 헤어졌다. 손이 보통이었다는 말은 한 번 더 들었다.' } } },
      { label: '"이제는 즐기기만 할래요"라고 한다', effects: { mental: 3 }, result: '전화를 끊고 오랜만에 한 판 했다. 졌는데 돌려 보지 않았다.' }
    ] });
  E.push({ id: 'gc_in_media', title: '작전실의 빈 의자', ageMin: 25, ageMax: 56, route: ['esports'], weight: 12, once: true,
    condition: { pro: { field: 'esports', stage: ['streamer', 'caster'] }, stageYears: { min: 3 }, flags: { not: ['inService'] } },
    text: '한 팀의 단장이 연락했다. "밖에서 우리 팀 문제를 제일 정확하게 말하는 분이더라고요." 그리고 덧붙였다. "안에 들어와서도 말할 수 있으세요?"',
    choices: [
      { label: '팀으로 들어간다', check: { id: 'check_cast_read',
          onSuccess: { proStage: 'coach', setFlag: { gcFrom: 'media' }, setFlagAge: { managerAt: 4 }, effects: { fame: 3, mental: 2 }, result: '첫날 선수들이 내 예전 영상을 틀어 놓고 기다리고 있었다. 자기들을 욕하던 부분이었다.' },
          onFail: { effects: { mental: -1 }, result: '일주일 동안 같이 지내 보고 서로 악수했다. 밖에서 보던 것이 더 잘 보이는 사람도 있었다.' } } },
      { label: '한 달만 조언해 준다 (300만원)', effects: { money: 300, social: 1 }, result: '한 달 뒤 팀은 3연승을 했다. 방송에서는 말할 수 없어서 혼자 웃었다.' },
      { label: '밖에서 계속 말한다', effects: { mental: 2 }, result: '다음 방송에서 그 팀을 더 세게 말했다. 단장이 웃는 표시를 보냈다.' }
    ] });

  // ── 전력 분석관: 3년마다 1군 코치의 기회가 온다 ──
  E.push({ id: 'gc_break', title: '1군 코치', ageMin: 20, ageMax: 68, route: ['esports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'esports', stage: ['coach'] }, ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } },
    text: ['1군 코치 자리가 났다. 지금까지 내 자료는 늘 다른 사람의 입으로 선수들에게 전해졌다. 감독이 말했다. "다음 경기 준비, 네가 직접 해 봐."',
      '다시 코치 자리가 났다. 지난번에는 아는 것을 다 말하다 시간이 끝났다. 이번에는 한 장만 준비했다.',
      '새 감독이 왔다. 분석실 책상 위의 커피 자국을 보더니 물었다. "여기서 몇 년 계셨어요?"'],
    choices: [
      { label: '선수들 앞에서 직접 설명한다', setFlagAge: AGAIN, check: { id: 'check_cast_read',
          onSuccess: { setFlag: { unknown: false }, setFlagAge: { managerAt: 4 }, effects: { fame: 6, mental: 6 }, milestone: { icon: '📋', text: '1군 코치가 되었다' }, result: '선수 한 명이 말없이 메모를 시작했다. 그러자 다섯 명이 다 썼다. 다음 경기부터 무대 뒤에 내 의자가 있었다.' },
          onFail: { effects: { mental: -3 }, result: '"그러니까 어떻게 하라는 거예요?" 열아홉 살의 질문에 바로 답하지 못했다.' } } },
      { label: '다른 팀 자료까지 맡아 경력을 쌓는다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, study: 2, health: -1 }, result: '한 해에 경기 천이백 개를 보았다. 눈을 감아도 지도가 보였다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '자료 폴더의 비밀번호를 넘겨주었다. 비밀번호는 내 첫 입사일이었다.' }
    ] });

  // ── 공통. KNOWN: 1군 코치가 된 뒤에만. stage 를 주면 그 자리에만 ──
  const KNOWN = ['gc_offer', 'gc_world', 'gc_secret_card', 'gc_pupil_coach', 'gc_assistant', 'gc_timeout'];
  const add = (id, title, ageMin, ageMax, weight, text, choices, cond, stage) => E.push({ id, title, ageMin, ageMax, route: ['esports'], weight, once: true, text, choices,
    condition: Object.assign({ pro: { field: 'esports', stage: stage ? [stage] : STAFF }, flags: { not: KNOWN.includes(id) || stage ? ['inService', 'unknown'] : ['inService'] } }, cond) });

  add('gc_feedback', '첫 피드백', 18, 42, 20,
    '진 경기를 선수들과 돌려 보는 시간이었다. 열아홉 살 선수의 실수가 화면에 멈춰 있었다. 다들 화면 대신 나를 보고 있었다.', [
      { label: '왜 그렇게 했는지 먼저 묻는다', effects: { bond: 4, social: 1 }, result: '"보였는데 손이 안 나갔어요." 실수의 이름이 바뀌었다. 판단이 아니라 겁이었다.' },
      { label: '무엇이 틀렸는지 정확히 짚는다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 2, study: 2 }, result: '틀린 순간은 화면보다 8초 앞에 있었다. 선수가 고개를 끄덕였다. 다음 경기에서 그 8초가 사라졌다.' },
          onFail: { effects: { bond: -2, mental: -1 }, result: '말하다 보니 열한 가지를 짚었다. 선수는 하나도 기억하지 못했다.' } } },
      { label: '잘한 장면부터 튼다', effects: { mental: 2, bond: 2 }, result: '잘한 장면은 1분 20초였다. 그 1분 20초 덕분에 나머지 40분을 볼 수 있었다.' }
    ]);
  add('gc_dawn', '새벽 네 시의 불빛', 19, 58, 16,
    '새벽 네 시, 연습실에 불이 켜져 있었다. 막내가 혼자 같은 장면을 연습하고 있었다. 책상에는 빈 에너지 음료가 여섯 캔 있었다.', [
      { label: '불을 끄고 재운다', effects: { bond: 3, health: 1 }, result: '"30분만요." "나도 그 말 많이 했어." 막내는 눕자마자 잠들었다. 손가락은 한참 더 움직였다.' },
      { label: '연습 시간 규칙을 만든다', check: { id: 'check_cast',
          onSuccess: { effects: { social: 2, bond: 3, health: 1 }, result: '밤 1시에 연습실 전원이 내려간다. 첫 달에는 원망을 들었고 석 달 뒤에는 순위가 올랐다.' },
          onFail: { effects: { mental: -2 }, result: '"다른 팀은 5시까지 하는데요." 그 말 앞에서 규칙은 일주일을 갔다.' } } },
      { label: '옆에 앉아 같이 본다', effects: { bond: 4, health: -2 }, result: '해가 뜰 때쯤 그 장면이 됐다. 둘이 편의점 앞에서 컵라면을 먹었다. 이러면 안 되는 줄은 둘 다 알았다.' }
    ]);
  add('gc_dropout', '자퇴서', 20, 60, 18,
    '열일곱 살 연습생이 종이를 내밀었다. 자퇴서였다. "어차피 프로 될 건데 학교 갈 시간이 아까워요." 보호자 칸은 비어 있었다.', [
      { label: '졸업까지 시간표를 같이 짠다', setFlagAge: { dropoutAt: 4 }, effects: { bond: 4, social: 1 }, result: '오전은 학교, 오후는 연습실. 시험 기간에는 나도 같이 영어 단어를 외웠다.' },
      { label: '프로가 되지 못한 선수를 만나게 해 준다', check: { id: 'check_cast',
          onSuccess: { setFlagAge: { dropoutAt: 4 }, effects: { bond: 3, mental: 2 }, result: '두 사람은 한 시간을 이야기했다. 연습생은 자퇴서를 접어 주머니에 넣었다. 다음 날 교복을 입고 왔다.' },
          onFail: { effects: { mental: -2 }, result: '"저는 그 형이랑 달라요." 자퇴서는 다음 주에 처리되었다.' } } },
      { label: '본인의 선택이라고 말한다', effects: { mental: -1, study: 1 }, result: '틀린 말은 아니었다. 다만 그 애가 열일곱 살이라는 것이 자꾸 마음에 걸렸다.' }
    ]);
  add('gc_dropout_after', '졸업장', 24, 66, 50,
    '자퇴하겠다던 연습생이 찾아왔다. 프로는 되지 못했다고 했다. 손에 봉투를 들고 있었다. 대학 합격증이었다.', [
      { label: '연습실에 합격증을 붙여 놓자고 한다', effects: { bond: 5, mental: 4 }, milestone: { icon: '🎓', text: '자퇴를 말린 연습생이 합격증을 들고 왔다' }, result: '우승 트로피 사진 옆에 붙었다. 새로 온 연습생들이 트로피보다 그것을 오래 보았다.' },
      { label: '밥을 사며 그동안의 이야기를 듣는다', effects: { bond: 6, money: -5 }, result: '게임 이야기는 마지막에 잠깐 했다. "그때 영어 단어, 코치님이 더 많이 틀렸어요."' },
      { label: '분석 일을 해 볼 생각이 있는지 묻는다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 3, bond: 4 }, result: '방학마다 오던 학생이 졸업하고 정식으로 들어왔다. 통계학과였고 나보다 빨랐다.' },
          onFail: { effects: { bond: 3 }, result: '"이제 게임은 재미로만 하고 싶어요." 그렇게 말하는 얼굴이 좋아 보였다.' } } }
    ], { ageReached: 'dropoutAt' });
  add('gc_cut', '방출 통보', 22, 62, 17,
    '시즌이 끝났다. 한 명과는 재계약하지 않기로 했다. 선수 본인만 아직 몰랐다. 그 선수는 연습실에서 다음 시즌 이야기를 하고 있었다.', [
      { label: '직접 만나서 말한다', effects: { bond: 3, mental: -2, social: 2 }, result: '산책을 하며 말했다. 선수는 한참 뒤에 물었다. "제가 뭘 못했어요?" 준비해 간 종이를 펴고 끝까지 답했다.' },
      { label: '갈 수 있는 팀을 먼저 찾아 놓는다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, social: 2 }, result: '통보와 제안을 함께 건넸다. 선수는 울다가 웃었다. 새 팀에서는 주장이 되었다.' },
          onFail: { effects: { mental: -2, bond: 1 }, result: '일곱 팀에 전화했다. 자리가 없다는 말을 일곱 번 듣고 나서 선수를 불렀다.' } } },
      { label: '문자로 알린다', setFlagAge: { cutAt: 3 }, effects: { mental: -3, bond: -3 }, result: '"그동안 수고했다." 답장은 없었다. 다음 날 자리가 비어 있었고 키보드만 남아 있었다.' }
    ]);
  add('gc_cut_after', '상대 팀의 그 선수', 25, 66, 50,
    '순위 결정전 상대 팀에 낯익은 이름이 있었다. 예전에 문자로 방출을 알린 선수였다. 이제는 그 팀의 에이스였다. 무대 뒤 복도에서 마주쳤다.', [
      { label: '그때 일을 사과한다', effects: { bond: 5, mental: 4 }, result: '"그 문자, 아직 있어요." 선수가 휴대폰을 꺼내 지우는 것을 보여 주었다. 그날 경기는 우리가 졌다.' },
      { label: '경기에서 최선을 다해 막는다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, study: 1 }, result: '버릇 세 개를 아직 기억하고 있었다. 이겼는데, 그 선수가 악수하며 말했다. "기억은 하시네요."' },
          onFail: { effects: { mental: -3 }, result: '내가 알던 버릇은 하나도 남아 있지 않았다. 다 고친 것이었다. 혼자서.' } } },
      { label: '눈인사만 하고 지나간다', effects: { mental: -2 }, result: '선수가 먼저 꾸벅 인사했다. 열아홉 살 때와 같은 각도였다.' }
    ], { ageReached: 'cutAt' });
  add('gc_two_aces', '말을 안 하는 두 사람', 20, 60, 15,
    '제일 잘하는 두 선수가 서로 말을 하지 않았다. 경기 중에도 하지 않았다. 이유를 물으니 둘 다 말했다. "쟤한테 물어보세요."', [
      { label: '둘을 한 방에 앉혀 놓는다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, fame: 3 }, result: '발단은 냉장고의 푸딩이었다. 4개월 전 일이었다. 푸딩을 사 왔고 팀은 6연승을 했다.' },
          onFail: { effects: { mental: -2 }, result: '40분 동안 아무도 말하지 않았다. 에어컨 소리만 잘 들렸다.' } } },
      { label: '말이 필요 없는 작전을 짠다', effects: { study: 3, fame: 1 }, result: '서로 화가 난 채로도 되는 작전이었다. 상대 팀은 우리가 눈빛으로 통한다고 생각했다.' },
      { label: '둘에게 요리를 시킨다', effects: { bond: 3, mental: 2 }, result: '볶음밥은 짰다. 짜다는 말을 하려고 4개월 만에 한 명이 입을 열었다.' }
    ]);
  add('gc_bench', '한 번도 나가지 못한 선수', 20, 62, 15,
    '후보 선수 한 명이 1년 동안 한 경기도 나가지 못했다. 연습은 제일 먼저 와서 제일 늦게 갔다. 오늘 경기는 이미 순위와 상관이 없었다.', [
      { label: '오늘 내보낸다', effects: { bond: 5, mental: 2 }, result: '졌다. 하지만 그 선수가 만든 한 장면에서 관중석이 일어났다. 선수의 누나가 그 장면을 휴대폰 첫 화면으로 해 두었다.' },
      { label: '상대 역할을 맡기던 일을 모두에게 말한다', effects: { bond: 4, social: 1 }, result: '"우리가 이긴 경기마다 얘가 먼저 져 줬다." 선수들이 처음 안 얼굴이었다.' },
      { label: '다른 팀에서 뛸 기회를 알아본다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, bond: 3 }, result: '반 시즌을 빌려 주기로 했다. 돌아왔을 때는 주전 자리를 두고 다투는 선수가 되어 있었다.' },
          onFail: { effects: { mental: -1 }, result: '"기록이 없어서 판단이 안 되네요." 기록을 만들 자리가 없었다는 말을 삼켰다.' } } }
    ]);
  add('gc_contract', '할머니가 들고 온 계약서', 21, 60, 14,
    '열여덟 살 선수의 할머니가 계약서를 들고 연습실에 왔다. 돋보기를 쓰고 사흘을 읽었다고 했다. "선생님, 이 줄이 무슨 말인지 아무리 봐도 모르겠어요."', [
      { label: '한 줄씩 쉬운 말로 풀어 준다', effects: { bond: 5, study: 1 }, result: '두 시간이 걸렸다. 설명하다 보니 나도 이상한 줄을 하나 찾았다. 할머니는 호박떡을 두고 가셨다.' },
      { label: '그 줄을 고치자고 구단에 말한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, mental: 3, bond: 2 }, result: '다친 선수의 치료비를 선수가 내는 줄이었다. 그 줄은 다른 선수들의 계약서에서도 사라졌다.' },
          onFail: { effects: { mental: -2, bond: 1 }, result: '"표준 양식이라서요." 할머니는 그 줄 옆에 연필로 물음표를 그리고 돌아가셨다.' } } },
      { label: '무료 법률 상담소를 알려 준다', effects: { social: 2 }, result: '할머니는 버스 노선까지 적어 달라고 하셨다. 다음 주에 빨간 줄이 쳐진 계약서를 들고 다시 오셨다.' }
    ]);
  add('gc_nameless', '이름을 가린 테스트', 21, 62, 13,
    '신인 선발 테스트를 이름도 얼굴도 가리고 보기로 했다. 결과를 열자 1등은 여자 선수였다. 회의실에서 누군가 말했다. "숙소 문제도 있고, 이건 좀 생각해 봐야…"', [
      { label: '"1등을 뽑는 자리였습니다"라고 한다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, fame: 4, mental: 3 }, milestone: { icon: '🎮', text: '이름을 가린 테스트의 1등을 그대로 뽑았다' }, result: '숙소 문제는 방 하나를 더 구하니 끝났다. 그 선수는 두 시즌 뒤 주전이 되었다.' },
          onFail: { effects: { mental: -3 }, result: '2등이 뽑혔다. 1등은 다른 팀으로 갔고, 우리는 그 시즌에 그 팀에게 네 번 졌다.' } } },
      { label: '본인에게 상황을 알리고 뜻을 묻는다', effects: { bond: 3, social: 2 }, result: '"방이 문제면 저는 집에서 다닐게요. 게임은 누가 제일 잘했어요?" 회의실이 조용해졌다.' },
      { label: '다음부터는 이름을 열고 본다', effects: { mental: -4, social: -1 }, result: '편한 방법이었다. 그해 선발 명단을 볼 때마다 빈칸 하나가 보였다.' }
    ]);
  add('gc_squat', '체육 시간', 22, 58, 13,
    '선수들의 건강 검진 결과가 나왔다. 열아홉 살의 허리 나이가 마흔여섯이었다. 트레이너가 말했다. "이 팀은 계단이 제일 큰 상대입니다."', [
      { label: '매일 아침 다 같이 달린다', effects: { health: 4, bond: 2 }, result: '첫날은 400미터였다. 시즌이 끝날 때는 5킬로미터를 달렸고, 마지막 세트에서 무너지지 않는 팀이 되었다.' },
      { label: '지면 스쿼트 서른 번을 건다', check: { id: 'check_talk',
          onSuccess: { effects: { health: 2, bond: 4, mental: 2 }, result: '나도 같이 했다. 연패한 달에 온 팀의 허벅지가 단단해졌다.' },
          onFail: { effects: { mental: -1, health: 1 }, result: '"이겨도 하면 안 돼요?" 아무도 하고 싶지 않다는 뜻이었다.' } } },
      { label: '의자와 책상부터 바꿔 달라고 한다', effects: { social: 2, health: 1 }, result: '새 의자가 왔다. 선수들은 거기 앉아 더 오래 게임을 했다. 절반의 성공이었다.' }
    ]);
  add('gc_shaking', '결승 전날 밤', 20, 64, 15,
    '결승 전날 밤, 에이스가 문을 두드렸다. 손이 떨리고 있었다. "내일 못 하겠어요." 밖에서는 다른 선수들이 웃으며 내일 이야기를 하고 있었다.', [
      { label: '나도 떨린다고 말한다', effects: { bond: 5, mental: -1 }, result: '내 손을 보여 주었다. 둘 다 떨고 있었다. 이상하게 그걸 보고 나서 둘 다 조금 나아졌다.' },
      { label: '전문 상담사를 바로 연결한다', effects: { bond: 3, mental: 2, money: -20 }, result: '밤 열한 시에 한 시간을 통화했다. 그 뒤로 우리 팀에는 상담 선생님의 자리가 생겼다.' },
      { label: '내일의 첫 5분만 함께 정한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, bond: 3 }, result: '처음 5분은 외운 대로, 그다음은 네 마음대로. 5분이 지나자 손이 멈춰 있었다.' },
          onFail: { effects: { mental: -2 }, result: '첫 5분은 외운 대로 되지 않았다. 그래도 에이스는 끝까지 자리에 앉아 있었다.' } } }
    ]);
  add('gc_secret_card', '숨겨 둔 한 장', 22, 62, 14,
    '아무도 쓰지 않는 조합을 한 달 동안 몰래 준비했다. 결승에서 꺼내려던 것이었다. 그런데 준결승에서 지고 있었다. 지금 쓰면 결승에는 쓸 것이 없었다.', [
      { label: '지금 쓴다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, mental: 2 }, result: '중계진이 3초 동안 말을 잃었다. 이겼고, 결승까지 남은 이틀 동안 아무도 자지 못했다.' },
          onFail: { effects: { mental: -3 }, result: '한 달 동안 준비한 것이 11분 만에 끝났다. 그래도 그 11분은 오래 이야기되었다.' } } },
      { label: '결승까지 아낀다', effects: { study: 2, mental: -1 }, result: '지금 있는 것으로 겨우 버텨 올라갔다. 결승에서 꺼내자, 상대도 똑같은 것을 준비해 왔다.' },
      { label: '선수들에게 묻는다', effects: { bond: 4, social: 1 }, result: '"지금이요." 다섯 명이 동시에 말했다. 이기고 지는 것보다 그 목소리가 기억에 남았다.' }
    ]);
  add('gc_timeout', '30초', 22, 64, 13,
    '작전 시간은 30초였다. 선수들이 헤드셋을 쓴 채 나를 보았다. 머릿속에는 할 말이 2분어치 있었다.', [
      { label: '한 문장만 말한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, social: 1 }, result: '"위쪽은 버려." 네 글자가 조금 넘는 말이었다. 방송에 나간 그 장면이 그해의 작전 시간으로 뽑혔다.' },
          onFail: { effects: { mental: -2 }, result: '말하는 사이에 마이크가 꺼졌다. 선수들이 들은 것은 "그러니까"까지였다.' } } },
      { label: '물을 마시라고 한다', effects: { health: 1, bond: 3 }, result: '30초 동안 다섯 명이 물을 마셨다. 다 아는 선수들이었다. 숨만 쉬면 되는 때도 있었다.' },
      { label: '손뼉을 치며 웃긴 이야기를 한다', effects: { mental: 2, bond: 2 }, result: '어제 막내의 잠꼬대 이야기를 했다. 중계진은 우리가 대단한 작전을 찾은 줄 알았다.' }
    ]);
  add('gc_foreign', '통역 없는 밤', 22, 58, 12,
    '외국인 선수가 밤마다 혼자 밥을 먹었다. 통역은 저녁 여섯 시에 퇴근했다. 냉장고에는 그 선수의 글씨로 적은 쪽지가 붙어 있었다. 맞춤법이 다 틀린 "맛있게 먹었읍니다".', [
      { label: '저녁마다 말을 한 마디씩 바꿔 배운다', effects: { bond: 5, study: 2 }, result: '시즌이 끝날 때 나는 그 나라 말로 장을 볼 수 있었고 그 선수는 "아 배고파"를 완벽하게 했다.' },
      { label: '그 나라 음식을 시켜 다 같이 먹는다', effects: { bond: 4, money: -10 }, result: '매워서 모두 울었다. 그 선수만 웃었다. 그날 처음으로 큰 소리로 웃는 것을 보았다.' },
      { label: '게임 안의 신호로 이야기한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 3, bond: 3 }, result: '지도에 찍는 표시 열두 개로 거의 모든 말이 통했다. 다른 팀들이 우리 신호를 해독하려고 했다.' },
          onFail: { effects: { mental: -1 }, result: '"배고프다"와 "후퇴"가 같은 신호였다. 중요한 순간에 다들 뒤로 물러났다.' } } }
    ]);
  add('gc_offer', '두 배의 제안', 24, 56, 13,
    '다른 팀에서 연락이 왔다. 지금보다 많은 돈, 더 큰 연습실. 대신 이번 주 안에 정해야 했다. 우리 팀은 다음 주가 플레이오프였다.', [
      { label: '옮긴다 (2,000만원)', teamMove: true, effects: { money: 2000, bond: -4, mental: -1 }, result: '짐을 싸는데 막내가 상자를 들어 주었다. "거기서도 네 시에 불 끄실 거예요?"' },
      { label: '시즌이 끝나고 이야기하자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1000, bond: 3, fame: 2 }, result: '그 사실을 안 우리 구단이 먼저 새 계약서를 내밀었다. 연습실 의자도 바뀌었다.' },
          onFail: { effects: { bond: 2 }, result: '그 자리는 다른 사람이 갔다. 플레이오프에서 그 팀을 만났고, 이겼다.' } } },
      { label: '거절하고 아무에게도 말하지 않는다', effects: { mental: 2, bond: 1 }, result: '석 달 뒤 선수들이 어떻게 알았는지 케이크를 사 왔다. 초가 두 배로 꽂혀 있었다.' }
    ]);
  add('gc_world', '공항의 뒷문', 23, 64, 13,
    '국제 대회에서 일찍 떨어졌다. 귀국하는 날, 구단은 뒷문으로 나가자고 했다. 앞문에는 사람이 몇 명 있다고 했다. 좋은 일인지 나쁜 일인지는 아무도 몰랐다.', [
      { label: '앞문으로 나간다', effects: { bond: 4, mental: 2, fame: 2 }, result: '열두 명이 있었다. "고생했어요"라고 적힌 종이를 들고 있었다. 선수들이 그 앞에서 처음 울었다.' },
      { label: '선수들은 뒤로 보내고 혼자 앞으로 나간다', effects: { bond: 5, mental: -1 }, result: '기자 두 명에게 "제 잘못입니다"라고 했다. 선수들이 뒤늦게 뛰어와 옆에 섰다.' },
      { label: '비행기에서 다음 계획을 다 세워 둔다', check: { id: 'check_cast_read',
          onSuccess: { effects: { study: 2, fame: 4 }, result: '냅킨 여섯 장에 적은 계획이 이듬해 우리 팀의 뼈대가 되었다. 냅킨은 액자에 있다.' },
          onFail: { effects: { health: -1, mental: -1 }, result: '열한 시간 동안 썼다. 내려서 보니 전부 "더 잘하자"라는 말이었다.' } } }
    ]);
  add('gc_sponsor', '이름이 사라지는 팀', 25, 62, 13,
    '모기업이 팀 운영을 그만둔다고 했다. 석 달 뒤면 팀 이름도, 숙소도, 월급도 없어진다. 선수들은 아직 유니폼을 빨고 있었다.', [
      { label: '새 후원사를 찾아다닌다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 5, social: 3, mental: 2 }, milestone: { icon: '🤝', text: '해체될 뻔한 팀의 새 후원사를 찾았다' }, result: '마흔한 번째로 찾아간 곳은 김치 회사였다. 사장님 딸이 우리 팀 팬이었다. 숙소에 김치가 떨어지지 않았다.' },
          onFail: { effects: { mental: -3, social: 1 }, result: '서른아홉 곳에서 거절당했다. 다행히 다른 구단이 팀을 통째로 넘겨받았다. 유니폼 색은 바뀌었다.' } } },
      { label: '선수들이 갈 곳부터 정해 준다', effects: { bond: 6, mental: -1 }, result: '열 명의 다음 자리를 모두 찾고 나서 내 자리를 생각했다. 새 주인이 나타나 다시 다 불러 모은 것은 그다음 일이었다.' },
      { label: '밀린 것 없이 정산해 달라고 요구한다', effects: { social: 2, money: 200 }, result: '선수들 것까지 표로 만들어 갔다. 마지막 월급은 하루도 늦지 않았다. 팀은 다른 회사의 이름으로 이어졌다.' }
    ]);
  add('gc_ai', '승률 0.3퍼센트 높은 쪽', 28, 66, 13,
    '구단이 인공지능 분석 프로그램을 들였다. 내가 고른 선택보다 다른 선택의 승률이 0.3퍼센트 높다고 했다. 선수들이 화면과 나를 번갈아 보았다.', [
      { label: '선수가 편한 쪽을 고른다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, bond: 3 }, result: '"이 화면은 네 손이 차가운 걸 모른다." 이겼다. 프로그램은 다음 날 그 선택의 승률을 올려놓았다.' },
          onFail: { effects: { mental: -2 }, result: '졌다. 0.3퍼센트 때문인지는 아무도 몰랐지만 모두 0.3퍼센트를 이야기했다.' } } },
      { label: '프로그램이 왜 그렇게 봤는지 파고든다', effects: { study: 4 }, result: '일주일 만에 이유를 찾았다. 내가 오래 당연하게 여긴 것이 틀려 있었다. 조금 분하고 많이 재미있었다.' },
      { label: '지루한 일은 모두 맡긴다', effects: { health: 2, bond: 2 }, result: '영상을 자르던 시간에 선수들과 밥을 먹었다. 프로그램이 절대 못 하는 일이었다.' }
    ]);
  add('gc_slang', '알아듣지 못한 말', 36, 62, 15,
    '선수들이 나를 보고 웃으며 한마디 했다. 칭찬인지 흉인지 알 수 없었다. 검색해 보니 두 달 전에 생긴 말이었고, 이미 유행이 지났다고 나왔다.', [
      { label: '막내에게 매주 하나씩 배운다', effects: { bond: 4, social: 2 }, result: '배운 말을 작전 회의에서 썼다. 선수들이 제발 하지 말아 달라고 빌었다. 그게 제일 재미있었다.' },
      { label: '내 때의 말로 대답한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 3, fame: 2, mental: 2 }, result: '오히려 그 말이 유행했다. 선수 하나가 인터뷰에서 쓰자 열일곱 살들이 뜻을 검색했다.' },
          onFail: { effects: { mental: -1 }, result: '아무도 알아듣지 못했다. 선수들도 검색을 했고 "박물관"이라는 결과가 나왔다고 했다.' } } },
      { label: '못 들은 척 리플레이를 튼다', effects: { mental: 1, study: 1 }, result: '나중에 알고 보니 "우리 코칭스태프가 최고"라는 뜻이었다. 리플레이를 세 시간 틀었다.' }
    ]);
  add('gc_one_on_one', '일대일', 40, 64, 15,
    '신인이 장난스럽게 말했다. "저랑 한 판 하실래요? 봐드릴게요." 연습실이 조용해졌다. 누군가 벌써 의자를 가져다 놓았다.', [
      { label: '받아들인다', check: { id: 'check_stream_play',
          onSuccess: { effects: { mental: 5, bond: 3, fame: 2 }, result: '손은 졌지만 그 애가 어디로 갈지 세 번 먼저 알았다. 이겼다. 다음 날 손목에 파스를 붙이고 출근했다.' },
          onFail: { effects: { mental: 1, bond: 3, reflex: 1 }, result: '2분 11초 만에 졌다. "한 판 더"라고 말하는 내 목소리가 열일곱 살 같았다.' } } },
      { label: '"나를 이기면 휴가 하루"라고 건다', effects: { bond: 4, mental: 1 }, result: '열 명이 줄을 섰다. 열 명 모두 휴가를 갔다. 텅 빈 연습실에서 혼자 커피를 마셨다.' },
      { label: '상대의 버릇 다섯 개를 적어서 건넨다', effects: { study: 2, fame: 2, bond: 1 }, result: '신인은 종이를 한참 보다가 자리로 돌아갔다. 한 달 뒤 다섯 개 중 네 개가 사라졌다.' }
    ]);
  add('gc_kid_hour', '"한 시간만"', 28, 58, 40,
    '하루 열두 시간 게임을 시키는 일을 하고 집에 오니, 아이가 게임기를 들고 말했다. "한 시간만 더." 배우자가 나를 보았다.', [
      { label: '나란히 앉아 같이 한다', effects: { bond: 5, mental: 3 }, result: '아이가 이겼다. 봐준 게 아니라고 해도 아이는 믿지 않았다. 정말 봐주지 않았다.' },
      { label: '끄는 시간은 아이가 정하게 한다', effects: { bond: 3, social: 1 }, result: '아이는 여덟 시로 정했고 여덟 시에 껐다. 우리 팀 선수들에게 이 이야기를 해 주었다.' },
      { label: '"안 돼"라고 한다', effects: { bond: -2, mental: -1 }, result: '"거기 선수들은 하루 종일 하잖아." 할 말이 없어서 귤을 까 주었다.' }
    ], { kidAge: [6, 14] });
  add('gc_class', '게임을 가르치는 교실', 34, 66, 13,
    '고등학교에서 특강을 부탁했다. 서른 명 중 스물여덟 명이 프로게이머가 꿈이라고 손을 들었다. 손을 들지 않은 한 명은 선생님이었고 한 명은 자고 있었다.', [
      { label: '프로가 되는 숫자를 솔직하게 말한다', effects: { social: 2, study: 1 }, result: '교실이 조용해졌다. 한 명이 물었다. "그럼 코치님은 왜 하셨어요?" 그 질문에 제일 오래 답했다.' },
      { label: '게임을 만드는 여러 일을 소개한다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, fame: 2, mental: 2 }, result: '통역, 영상, 분석, 심판, 조명. 칠판이 모자랐다. 자던 아이가 "조명"에서 고개를 들었다.' },
          onFail: { effects: { mental: -1 }, result: '"그래서 랭크가 몇이세요?" 준비한 자료 서른 장이 그 질문 하나를 이기지 못했다.' } } },
      { label: '다 같이 한 경기를 분석한다', effects: { bond: 3, sense: 1 }, result: '맨 뒷자리 아이가 프로 선수도 놓친 것을 찾아냈다. 이름을 적어 왔다.' }
    ]);
  add('gc_pupil_coach', '제자와 마주 보는 무대', 42, 66, 16,
    '결승의 상대 팀 감독은 내가 처음 가르친 선수였다. 무대 양쪽에서 마주 보고 섰다. 그 애는 예전의 나처럼 팔짱을 끼고 있었다.', [
      { label: '먼저 손을 내민다', effects: { bond: 6, mental: 3 }, result: '"선생님, 오늘 네 시에 불 끄고 오셨죠?" 둘이 웃는 사진이 다음 날 기사 첫 장에 실렸다.' },
      { label: '내가 가르친 것의 반대로 간다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 6, mental: 2 }, result: '제자가 나를 너무 잘 알아서, 나를 버리고 이겼다. 끝나고 제자가 말했다. "마지막 수업이네요."' },
          onFail: { effects: { mental: 2, bond: 2 }, result: '제자는 그것까지 알고 있었다. 졌는데 자꾸 웃음이 나와 화면에 잡혔다.' } } },
      { label: '평소처럼 한다', effects: { mental: 3, study: 1 }, result: '이긴 쪽도 진 쪽도 같은 공책에서 나온 작전이었다. 아는 사람은 둘뿐이었다.' }
    ], { stageYears: { min: 12 } });
  add('gc_old_game', '서비스 종료', 44, 67, 14,
    '내가 청춘을 바친 게임이 문을 닫는다고 했다. 마지막 날 자정까지 접속할 수 있었다. 예전 동료들의 이름 옆에 하나둘 불이 들어왔다.', [
      { label: '옛 동료들과 마지막 한 판을 한다', effects: { bond: 5, mental: 4 }, milestone: { icon: '🌙', text: '청춘을 보낸 게임의 마지막 한 판을 했다' }, result: '자정이 되어도 아무도 나가지 않았다. 화면이 꺼지기 직전까지 누군가 춤추는 동작을 하고 있었다.' },
      { label: '지금 선수들을 불러 보여 준다', effects: { bond: 3, sense: 2 }, result: '"그래픽이 왜 이래요?"라던 아이들이 30분 뒤에는 조용히 보고 있었다.' },
      { label: '혼자 처음 시작하던 마을에 앉아 있는다', effects: { mental: 3, sense: 2 }, result: '모르는 사람들이 하나둘 옆에 앉았다. 아무도 말하지 않았고 다들 같은 이유로 온 것 같았다.' }
    ]);
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  E.push({ id: 'gc_last', title: '마지막 리플레이', ageMin: 69, ageMax: 69, route: ['esports'], weight: 1, forced: true, once: true,
    condition: { pro: { field: 'esports', stage: STAFF }, flags: { not: ['inService'] } },
    text: '마지막 시즌의 마지막 경기가 끝났다. 선수들이 돌아간 연습실에서 리플레이 파일을 하나 골라야 했다. 구단이 기념으로 액자에 넣어 준다고 했다.',
    choices: [
      { label: '가장 크게 이긴 경기를 고른다', effects: { mental: 4, fame: 2 }, milestone: { icon: '📋', text: '가장 크게 이긴 경기를 남기고 팀을 떠났다' }, result: '화면 속 벤치에서 내가 펄쩍 뛰고 있었다. 저렇게 높이 뛰었는지 몰랐다.' },
      { label: '가장 아프게 진 경기를 고른다', effects: { mental: 5, study: 1 }, milestone: { icon: '📋', text: '가장 아프게 진 경기를 남기고 팀을 떠났다' }, result: '제일 많이 돌려 본 경기였다. 이제야 끝까지 편하게 보았다. 좋은 경기였다.' },
      { label: '연습 경기 하나를 고른다', effects: { bond: 5, mental: 4 }, milestone: { icon: '📋', text: '이름 없는 연습 경기를 남기고 팀을 떠났다' }, result: '아무 기록에도 없는 화요일 오후의 연습이었다. 다섯 명이 다 웃고 있었다.' }
    ] });

  // ── 코치일 때만 ──
  add('gc_co_disagree', '감독과 다른 생각', 21, 58, 14,
    '감독의 작전이 틀린 것 같았다. 회의실에는 선수들이 다 있었다. 감독이 물었다. "다른 의견 있나?" 아무도 말하지 않았다.', [
      { label: '그 자리에서 말한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, mental: 2 }, result: '근거 세 개를 말했다. 감독이 작전판을 지우며 말했다. "그걸 왜 지금 말해. 더 빨리 말해야지."' },
          onFail: { effects: { mental: -2, social: -1 }, result: '"그럼 네 작전은 뭔데?" 반대만 준비했고 대안은 준비하지 못했다.' } } },
      { label: '회의가 끝나고 따로 말한다', effects: { bond: 3, social: 2 }, result: '감독이 한참 듣더니 고쳤다. 다음 날 그 작전은 "감독과 코치가 함께" 만든 것이 되어 있었다.' },
      { label: '감독의 뜻을 따른다', effects: { mental: -1, bond: 1 }, result: '이겼다. 내가 틀렸던 것이다. 말하지 않아서 다행이라고 생각한 것이 오래 부끄러웠다.' }
    ], null, 'coach');
  add('gc_co_shadow', '화면 끝의 어깨', 21, 56, 14,
    '우승 사진이 나왔다. 선수 다섯 명과 감독이 트로피를 들고 있었다. 나는 화면 오른쪽 끝에 어깨만 나와 있었다.', [
      { label: '그 사진을 크게 뽑아 건다', effects: { mental: 4, money: -5 }, result: '집에 온 사람마다 물었다. "어디 있어?" 어깨를 가리키면 다들 한참 웃었다.' },
      { label: '선수들이 다시 찍자고 부른다', effects: { bond: 5, mental: 2 }, result: '이번에는 가운데였다. 트로피는 생각보다 무거웠고, 어깨를 맞댄 선수들은 생각보다 컸다.' },
      { label: '코칭스태프 이름도 기록에 남기자고 제안한다', check: { id: 'check_cast',
          onSuccess: { effects: { social: 3, fame: 3 }, result: '그해부터 우승 기록에 코치와 분석관의 이름이 들어갔다. 명단이 다섯 줄에서 열한 줄이 되었다.' },
          onFail: { effects: { mental: -1 }, result: '"칸이 모자라서요." 칸은 정말 모자랐다. 다음 해 트로피가 커지면서 이야기가 다시 나왔다.' } } }
    ], null, 'coach');
  add('gc_co_replay', '213번째 리플레이', 21, 60, 13,
    '다음 상대의 경기를 213개째 보고 있었다. 사흘 동안 집에 가지 않았다. 문득 상대 선수가 매번 같은 순간에 마우스를 한 번 흔든다는 것을 알아차렸다.', [
      { label: '그 버릇을 작전으로 만든다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, study: 1, health: -1 }, result: '흔들면 온다. 세 번 다 맞혔다. 인터뷰에서 선수가 "그냥 느낌이었다"고 말해 주었다. 비밀을 지켜 준 것이다.' },
          onFail: { effects: { mental: -2, health: -1 }, result: '그날 상대는 마우스를 새것으로 바꿔 왔다. 흔들리지 않는 마우스였다.' } } },
      { label: '집에 가서 잔다', effects: { health: 3, bond: 2 }, result: '열한 시간을 잤다. 깨어나니 213개 중 정말 필요한 것은 네 개였다는 걸 알았다.' },
      { label: '후배 분석관과 나눠 본다', effects: { bond: 3, social: 1 }, result: '후배는 70개 만에 다른 버릇을 두 개 더 찾았다. 커피를 샀다.' }
    ], null, 'coach');
  add('gc_assistant', '이번에도 코치', 32, 62, 13,
    '후배가 먼저 감독이 되었다. 축하 문자를 쓰다 지우고 다시 썼다. 나는 이번에도 코치였다. 선수들은 여전히 고민이 있으면 내 방문을 두드렸다.', [
      { label: '코치로 남는 것이 내 일이라고 정한다', effects: { mental: 5, bond: 3 }, result: '명함의 "코치" 두 글자를 처음으로 편하게 보았다. 방문은 늘 조금 열어 두었다.' },
      { label: '감독 교육 과정을 듣는다 (150만원)', setFlagAge: { managerAt: 2 }, setFlag: { managerTries: 1 }, effects: { money: -150, social: 3 }, result: '첫 수업은 작전이 아니라 말하는 법이었다. 과제로 하루에 한 번 남을 칭찬해야 했다.' },
      { label: '후배 감독에게 먼저 전화한다', effects: { bond: 4, social: 1 }, result: '"선배, 저 무서워요." 첫마디였다. 두 시간을 통화했고 부러움은 어디론가 갔다.' }
    ], null, 'coach');

  // ── 감독일 때만 ──
  add('gc_mg_truck', '트럭이 왔다', 24, 66, 22,
    '연패가 이어지자 숙소 앞에 전광판을 단 트럭이 왔다. 내 사진 옆에 커다란 글씨가 지나갔다. "밴픽은 제발 생각하고 하세요." 사진은 잘 나온 것이었다.', [
      { label: '나가서 트럭 기사님께 커피를 드린다', effects: { mental: 2, social: 2 }, result: '기사님은 게임을 모른다고 했다. "그런데 사장님, 진짜 생각을 안 하고 하세요?"' },
      { label: '팬들과 만나는 자리를 만든다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, bond: 3, mental: 3 }, result: '두 시간 동안 질문을 받았다. 맞는 말이 세 개 있었다. 다음 달에 온 트럭에는 "생각하셨네요"라고 적혀 있었다.' },
          onFail: { effects: { mental: -3, fame: -2 }, result: '해명이 길어졌다. 다음 날 트럭이 두 대로 늘었다.' } } },
      { label: '선수들이 보기 전에 창문을 가린다', effects: { bond: 3, mental: -2 }, result: '선수들은 이미 사진을 찍어 돌려 보고 있었다. "감독님 사진 잘 나왔어요." 그 말에 웃고 말았다.' }
    ], null, 'manager');
  add('gc_mg_budget', '스타 한 명과 신인 세 명', 25, 64, 20,
    '남은 예산으로 할 수 있는 일은 둘 중 하나였다. 이름난 스타 한 명, 또는 아무도 모르는 신인 세 명. 단장은 스타를 원했고 분석관은 말이 없었다.', [
      { label: '신인 세 명을 고른다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 6, bond: 3 }, result: '첫해는 꼴찌에서 두 번째였다. 두 번째 해에 그 셋의 이름이 유니폼 판매 1, 2, 3위가 되었다.' },
          onFail: { effects: { mental: -3 }, result: '세 명 중 한 명은 한 달 만에 그만두었다. 스타가 간 팀이 우승했다.' } } },
      { label: '스타를 데려온다', effects: { fame: 4, money: 300, mental: -1 }, result: '관중이 두 배가 되었다. 스타는 첫날 막내의 이름부터 물었다. 좋은 선택이었다고 그때 알았다.' },
      { label: '예산을 숙소와 상담 선생님에 쓴다', effects: { bond: 4, health: 2 }, result: '아무도 기사로 쓰지 않았다. 그해 우리 팀에서는 그만둔 선수가 한 명도 없었다.' }
    ], null, 'manager');
  add('gc_mg_press', '"할 말 없습니다"', 24, 66, 18,
    '진 경기의 기자 회견. 첫 질문은 막내의 실수에 대한 것이었다. 옆자리의 막내가 책상 아래로 손을 내렸다.', [
      { label: '"그 선택은 제가 시켰습니다"라고 한다', effects: { bond: 6, fame: 1, mental: -1 }, result: '시킨 적이 없었다. 막내가 나를 보았다. 다음 경기에서 막내는 정말로 내가 시킨 것을 해냈다.' },
      { label: '실수가 나온 이유를 차분히 설명한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, bond: 3 }, result: '"저 선택은 열 번 중 일곱 번 맞습니다. 오늘이 세 번이었습니다." 다음 날 기사 제목이 부드러워졌다.' },
          onFail: { effects: { mental: -2 }, result: '설명은 정확했고 기사에는 "감독도 인정한 실수"라고 나갔다.' } } },
      { label: '"할 말 없습니다"라고 하고 일어난다', effects: { fame: -2, mental: 1, bond: 1 }, result: '그 여섯 글자가 움직이는 그림으로 만들어졌다. 나도 가끔 쓴다.' }
    ], null, 'manager');
  add('gc_mg_final', '마지막 세트', 25, 67, 26,
    '결승 마지막 세트. 선수들은 무대 위 유리 부스 안에 있었고, 내가 할 수 있는 일은 이제 하나도 없었다. 무대 뒤 복도에는 나와 정수기뿐이었다.', [
      { label: '마지막 선택을 걸고 지켜본다', check: { id: 'check_gc_title',
          onSuccess: { effects: { fame: 12, money: 3000, mental: 6, bond: 3 }, milestone: { icon: '🏆', text: '감독으로 리그 우승을 차지했다' }, result: '함성이 벽을 타고 왔다. 화면을 보지 않아도 알 수 있었다. 종이컵을 든 채 무대로 뛰었다.' },
          onFail: { effects: { mental: -3, bond: 2 }, result: '무대 위에서 다섯 명이 고개를 숙이고 있었다. 먼저 올라가 한 명씩 헤드셋을 벗겨 주었다.' } } },
      { label: '"재미있게 하고 와"라고만 한다', effects: { bond: 5, mental: 3, fame: 2 }, result: '선수들은 정말 재미있게 했다. 준우승 시상대에서 다섯 명이 다 웃고 있어서, 사람들이 우승 팀으로 착각했다.' }
    ], null, 'manager');
  add('gc_mg_national', '태극마크', 30, 64, 18,
    '국가대표 감독을 맡아 달라는 연락이 왔다. 다섯 자리에 후보는 스무 명이었다. 우리 팀 선수도 둘 있었다. 누구를 뽑아도 절반은 화를 낼 명단이었다.', [
      { label: '기준을 먼저 공개하고 뽑는다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 8, mental: 4, social: 2 }, milestone: { icon: '🇰🇷', text: '국가대표 감독으로 국제 대회 메달을 땄다' }, result: '우리 팀 선수는 한 명만 뽑혔다. 시상대에서 선수들이 메달을 벗어 내 목에 걸어 주었다. 다섯 개는 무거웠다.' },
          onFail: { effects: { fame: 3, mental: -3 }, result: '기준은 공정했고 결과는 4위였다. 떨어진 선수 한 명이 먼저 "고생하셨다"고 문자를 보냈다.' } } },
      { label: '코치로만 돕겠다고 한다', effects: { social: 2, fame: 2, bond: 2 }, result: '이름은 작게 나왔다. 선수촌 식당의 밥이 맛있었다. 그걸로 충분한 여름이었다.' },
      { label: '소속 팀에 집중한다', effects: { bond: 3, mental: 1 }, result: '응원석에서 목이 쉬도록 소리를 질렀다. 감독이 아닌 채로 보는 경기는 훨씬 길었다.' }
    ], null, 'manager');
  add('gc_mg_fired', '단장의 점심', 27, 66, 18,
    '단장이 평일 점심을 먹자고 했다. 평일 점심은 좋은 소식이 아니었다. 8연패 중이었다. 물이 나오기도 전에 단장이 말했다. "구단에서 변화가 필요하다고 합니다."', [
      { label: '남은 시즌의 계획을 꺼내 설득한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '"다섯 경기만 더 보죠." 네 경기를 이겼다. 다음 점심에는 단장이 고기를 샀다.' },
          onFail: { proStage: 'coach', setFlag: { managerTries: 1 }, setFlagAge: { managerAt: 4 }, effects: { mental: -4 }, result: '계획은 좋다고 했다. 다음 감독에게 전해 주겠다고 했다. 나는 다른 팀의 코치로 다시 시작했다.' } } },
      { label: '선수들을 부탁하고 스스로 물러난다', proStage: 'coach', setFlag: { managerTries: 1 }, setFlagAge: { managerAt: 4 }, effects: { bond: 5, mental: -2 }, result: '마지막 날 선수들이 한 줄씩 적은 공책을 주었다. 막내는 "네 시 전에 잘게요"라고 썼다. 새 팀에서는 코치가 되었다.' },
      { label: '남은 계약을 지켜 달라고 한다', effects: { money: 1000, mental: -2, social: 1 }, result: '구단은 계약을 깨는 값을 계산해 보더니 시즌 끝까지 가기로 했다. 순위는 그대로였고 약속은 지켜졌다.' }
    ], null, 'manager');

  // ── 출신별 ──
  const from = (key, id, title, ageMin, ageMax, weight, text, choices) => add(id, title, ageMin, ageMax, weight, text, choices,
    key === 'player' ? { flags: { has: ['proPivot'], not: ['gcFrom', 'inService'] } } : { flagIs: { gcFrom: key } });
  // 은퇴 선수
  from('player', 'gc_pl_hands', '"이렇게 하면 되잖아"', 19, 38, 22,
    '선수가 몇 번을 해도 안 되는 장면이 있었다. 답답해서 마우스를 뺏어 직접 해 보였다. 한 번에 됐다. 선수의 얼굴이 굳었다.', [
      { label: '사과하고 손이 아니라 말로 다시 한다', effects: { bond: 4, social: 3 }, result: '내 손이 하던 일을 말로 바꾸는 데 한 시간이 걸렸다. 내가 어떻게 했는지 나도 처음 알았다.' },
      { label: '될 때까지 옆에서 같이 한다', effects: { bond: 3, health: -1 }, result: '아흔여덟 번째에 됐다. 선수가 나보다 빨랐다. 조금 서운하고 많이 좋았다.' },
      { label: '나도 못 하던 때의 영상을 보여 준다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, mental: 2 }, result: '열일곱 살의 내가 화면에서 똑같이 틀리고 있었다. 선수가 배를 잡고 웃더니 다시 앉았다.' },
          onFail: { effects: { mental: -1 }, result: '영상 속 나는 생각보다 금방 해냈다. 위로가 되지 않았다.' } } }
    ]);
  from('player', 'gc_pl_jersey', '아직 남은 유니폼', 20, 46, 18,
    '관중석에 내 선수 시절 유니폼을 입은 사람이 있었다. 10대 때 이름이 등에 적혀 있었다. 그 사람은 지금 우리 팀이 아니라 나를 보고 손을 흔들었다.', [
      { label: '경기 뒤에 찾아가 인사한다', effects: { bond: 4, mental: 4 }, result: '"선수일 때도 좋았는데 지금이 더 좋아 보여요." 낡은 유니폼에 새 이름으로 사인했다. 이름 뒤에 "코칭스태프"라고 적었다.' },
      { label: '선수들에게 그 팬 이야기를 해 준다', effects: { bond: 3, social: 1 }, result: '"너희도 10년 뒤에 저런 사람이 생긴다." 막내가 그날따라 사인을 정성껏 했다.' },
      { label: '경기에 집중한다', effects: { study: 1, fame: 1 }, result: '이기고 나서야 그쪽을 보았다. 자리는 비어 있었고 응원봉 하나가 켜진 채 놓여 있었다.' }
    ]);
  from('player', 'gc_pl_rival', '라이벌과 같은 벤치', 22, 48, 18,
    '새로 온 코치는 선수 시절 내 제일 큰 라이벌이었다. 내가 제일 아프게 진 날 무대 반대편에 있던 사람이었다. 자리는 하필 옆자리였다.', [
      { label: '그날 경기를 같이 돌려 본다', effects: { bond: 5, study: 2 }, result: '"여기서 나 진짜 무서웠어." 몇 년 만에 듣는 말이었다. 나도 무서웠다고 했다.' },
      { label: '서로 다른 생각을 선수들 앞에서 겨룬다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, bond: 2 }, result: '선수들이 팔짱을 끼고 심판을 보았다. 둘의 작전을 합친 것이 그해 가장 많이 이긴 작전이 되었다.' },
          onFail: { effects: { mental: -2 }, result: '또 졌다. 이번에는 관객이 우리 선수들이었다.' } } },
      { label: '필요한 말만 한다', effects: { mental: -1, study: 1 }, result: '한 시즌이 조용했다. 헤어지는 날 그 사람이 커피를 놓고 갔다. 내가 마시는 걸 알고 있었다.' }
    ]);
  // 분석가
  from('analyst', 'gc_an_rank', '"랭크가 몇이에요?"', 21, 40, 24,
    '첫 회의에서 선수가 물었다. "코치님은 랭크가 몇이에요?" 나는 가운데쯤이었다. 연습실에서 제일 낮은 숫자였다. 청소하시는 분 다음이었다.', [
      { label: '솔직하게 말한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, mental: 3 }, result: '"그래서 여러분이 왜 안 보이는지 저는 압니다. 저도 안 보였거든요." 선수가 의자를 끌고 왔다.' },
          onFail: { effects: { mental: -3 }, result: '3초 뒤 누군가 기침을 했다. 그날은 아무도 질문하지 않았다.' } } },
      { label: '선수의 지난 경기 100개를 읊는다', effects: { fame: 3, study: 2 }, result: '선수 본인도 잊은 경기까지 말했다. 랭크를 묻는 사람은 그 뒤로 없었다.' },
      { label: '밤마다 몰래 연습한다', effects: { reflex: 3, health: -1, mental: 1 }, result: '두 단계를 올렸다. 청소하시는 분을 이겼다. 그분이 다음 날 더 열심히 하셨다.' }
    ]);
  from('analyst', 'gc_an_short', '열일곱 장을 한 장으로', 21, 46, 22,
    '밤새 만든 자료 열일곱 장이 쓰레기통에 있었다. 1쪽에는 과자 부스러기가 묻어 있었다. 2쪽부터는 깨끗했다.', [
      { label: '한 장으로 줄인다', effects: { study: 2, social: 3 }, result: '열여섯 장을 버리는 데 사흘이 걸렸다. 한 장짜리는 선수의 모니터 옆에 시즌 내내 붙어 있었다.' },
      { label: '그림으로 바꾼다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, bond: 2 }, result: '지도 위에 화살표 세 개. 선수가 말했다. "처음부터 이렇게 주셨어야죠." 처음부터 그랬어야 했다.' },
          onFail: { effects: { mental: -1 }, result: '화살표가 열일곱 개였다. 줄이지 못한 것은 종이가 아니라 나였다.' } } },
      { label: '왜 버렸는지 묻는다', effects: { bond: 3, social: 2 }, result: '"글씨가 많으면 경기 때 머리가 하얘져요." 자료보다 그 한마디가 더 좋은 자료였다.' }
    ]);
  from('analyst', 'gc_an_family', '"컴퓨터 앞에 앉아서"', 22, 46, 18,
    '가족 모임에서 무슨 일을 하느냐는 질문을 받았다. "프로게임단에서 경기를 분석해요." 이모부가 고개를 끄덕였다. "아, 컴퓨터 고치는구나."', [
      { label: '이모부의 컴퓨터를 고쳐 준다', effects: { bond: 4, mental: 2 }, result: '전원이 빠져 있었다. 온 친척이 손뼉을 쳤다. 전문가라고 했다.' },
      { label: '결승전 표를 보낸다', effects: { bond: 5, money: -20 }, result: '이모부는 관중 만 명 앞에서 화면에 잠깐 나온 나를 보았다. 그 뒤로 아무에게나 설명을 하신다. 반쯤 맞는 설명이다.' },
      { label: '지도를 그려 가며 설명한다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 3, social: 2 }, result: '"그러니까 장기구먼." 정확했다. 그날 밤 이모부와 장기를 세 판 두었다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '40분을 설명했다. "그래서 월급은 나오고?" 나온다고 했다. 모두 안심했다.' } } }
    ]);
  // 연습생 출신
  from('trainee', 'gc_tr_chair', '테스트를 보는 쪽', 21, 48, 24,
    '입단 테스트가 있는 날이었다. 이번에는 내가 뒤에 서 있었다. 의자에 앉은 아이의 다리가 떨리고 있었다. 그 의자가 얼마나 큰지 나는 알고 있었다.', [
      { label: '의자 높이를 맞춰 주고 시작한다', effects: { bond: 4, mental: 2 }, result: '아이의 발이 바닥에 닿았다. 떨림이 멈췄다. 떨어졌지만 인사를 두 번 하고 갔다.' },
      { label: '한 판을 더 하게 해 준다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, bond: 3 }, result: '두 번째 판은 다른 사람 같았다. 그 아이가 우리 팀의 다음 주전이 되었다.' },
          onFail: { effects: { bond: 2, mental: -1 }, result: '두 번째 판도 첫 번째와 같았다. 이번에는 내가 떨어졌다고 말해 주어야 했다.' } } },
      { label: '떨어진 아이들에게 긴 편지를 쓴다', effects: { bond: 5, health: -1 }, result: '무엇이 모자랐고 무엇이 좋았는지. 내가 받고 싶던 편지였다. 스물세 통을 썼다.' }
    ]);
  from('trainee', 'gc_tr_peer', '붙은 친구', 21, 42, 20,
    '같은 날 테스트를 본 친구가 우리 팀으로 왔다. 그 애는 붙었고 나는 떨어졌었다. 이제 친구는 선수였고 나는 그 친구를 가르쳐야 했다.', [
      { label: '첫날부터 존댓말로 시작한다', effects: { social: 3, bond: 1 }, result: '연습실에서는 존댓말, 떡볶이집에서는 반말. 선수들은 둘이 사이가 나쁜 줄 알았다.' },
      { label: '"내가 너 떨어지길 바랐었다"고 털어놓는다', effects: { bond: 5, mental: 3 }, result: '"나도." 친구가 말했다. 둘이 한참 웃었다. 그 시즌 친구는 내 말을 제일 잘 듣는 선수였다.' },
      { label: '그 친구의 약점을 정확히 짚는다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, bond: 2 }, result: '테스트 날부터 있던 버릇이었다. 친구가 말했다. "그걸 그때부터 봤어?" 옆자리였으니까.' },
          onFail: { effects: { bond: -2, mental: -1 }, result: '말끝에 오래된 마음이 조금 섞였다. 친구가 먼저 알아차렸다.' } } }
    ]);
  from('trainee', 'gc_tr_keyboard', '침대 밑의 상자', 22, 56, 18,
    '본가에 갔다가 침대 밑에서 상자를 찾았다. 테스트에 떨어진 날 넣어 둔 키보드였다. 글자가 지워진 네 개의 키가 반질반질했다.', [
      { label: '연습실 내 책상에 놓는다', effects: { mental: 4, bond: 1 }, result: '연습생들이 만져 보고 간다. "몇 시간 하면 이렇게 돼요?" 몇 시간이 아니라 몇 년이라고 했다.' },
      { label: '가장 형편이 어려운 연습생에게 준다', effects: { bond: 5 }, result: '글자가 없어도 손이 알았다. 그 아이가 테스트에 붙은 날 키보드를 닦아서 다시 가져왔다.' },
      { label: '다시 상자에 넣는다', effects: { mental: 2 }, result: '이번에는 침대 밑이 아니라 책장에 올려 두었다.' }
    ]);
  // 스트리머·해설 출신
  from('media', 'gc_md_clip', '내가 했던 말', 26, 58, 24,
    '연패를 하자 예전에 내가 했던 말이 돌아다녔다. "이 정도 선수들로 못 이기면 코치진 문제죠." 조회 수가 빠르게 올랐다. 목소리가 아주 자신 있었다.', [
      { label: '"그 말이 맞습니다"라고 올린다', effects: { fame: 4, mental: 2 }, result: '댓글이 잠깐 멈췄다가 응원으로 바뀌었다. 다음 경기에서 이기자 그 영상에 "문제 해결"이라는 자막이 붙었다.' },
      { label: '선수들과 그 영상을 같이 본다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, mental: 3 }, result: '선수들이 대사를 외웠다. 작전 시간마다 누군가 "코치진 문제죠"를 했고 그때마다 다들 웃었다.' },
          onFail: { effects: { mental: -3 }, result: '아무도 웃지 않았다. 생각해 보니 선수들도 그때 그 말을 들었을 것이다.' } } },
      { label: '예전에 함부로 말한 팀들에 연락한다', effects: { bond: 3, social: 2, mental: -1 }, result: '네 곳에 전화했다. 한 곳은 받지 않았고 세 곳은 같은 말을 했다. "이제 아시겠죠?"' }
    ]);
  from('media', 'gc_md_camera', '카메라가 없는 자리', 26, 56, 20,
    '좋은 장면이 나올 때마다 나도 모르게 카메라를 찾았다. 연습실에는 카메라가 없었다. 방금 한 멋진 말을 들은 사람은 막내 한 명이었다.', [
      { label: '한 사람에게 말하는 법을 다시 배운다', effects: { bond: 4, social: 2 }, result: '만 명에게 하던 말은 한 명에게 너무 컸다. 목소리를 줄이자 막내가 말을 하기 시작했다.' },
      { label: '연습실 이야기를 영상으로 남기자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 5, money: 500 }, result: '지는 날까지 다 보여 주었다. 유니폼 매출이 세 배가 되었고 선수들의 가족이 제일 좋아했다.' },
          onFail: { effects: { mental: -1 }, result: '"작전이 새면 어떡해요." 맞는 말이었다. 찍어 둔 영상은 선수들의 생일 선물이 되었다.' } } },
      { label: '저녁에 혼잣말로 중계를 한다', effects: { mental: 3 }, result: '빈 연습실에서 내일의 우승을 미리 중계했다. 청소하시는 분이 문밖에서 박수를 쳐 주셨다.' }
    ]);
  from('media', 'gc_md_old_fan', '옛 채팅창의 이름', 27, 60, 18,
    '경기장 앞에서 누군가 조심스럽게 닉네임을 말했다. 예전 방송에 매일 오던 사람이었다. 5년 동안 글자로만 알던 사람의 얼굴을 처음 보았다.', [
      { label: '닉네임으로 부르며 안부를 묻는다', effects: { bond: 5, mental: 3 }, result: '"요즘은 어디서 보세요?" "경기장에서요. 이제 여기 계시잖아요."' },
      { label: '연습실을 구경시켜 준다', effects: { bond: 4, social: 1 }, result: '그 사람은 내 의자를 보더니 말했다. "방송 때 의자보다 안 좋네요." 정확했다.' },
      { label: '오랜만에 하루만 방송을 켠다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 4, bond: 3, mental: 3 }, result: '예전 이름들이 하나둘 들어왔다. 다들 나이를 먹었고 인사는 그대로였다.' },
          onFail: { effects: { mental: 1, bond: 2 }, result: '세 명이 왔다. 셋 다 아는 이름이었다. 두 시간을 떠들었다.' } } }
    ]);
})(window.GAME_DATA.events);
