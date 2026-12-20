// 미술 학원 강사(at_)·웹툰 작가(wt_)가 되는 길과 생활 (v1.53). 예전엔 붓을 놓은 작가만 될 수 있었고 전용 이벤트가 없었다.
// - 강사: 다니던 학원의 전화(alum) · 주민센터 토요 교실(center) · 작가 출신(proPivot, alFrom 없음)
// - 웹툰: 누구나 올리는 게시판(board) · 글을 쓰던 사람(story) · 회사원의 만화(office) · 일러스트레이터(illust) · 작가 출신
// - illust 말고는 이름 없는 단계(unknown)로 시작해 3년마다 판정. 이름·수입은 data/pro.js 의 unknown
// - 이어지는 이야기: 학생 그림을 대신 고쳐 주면 5년 뒤 '내 것이 아닌 선', 말 없는 아이를 기다려 주면 9년 뒤 '초대장', 사진을 베끼면 3년 뒤 '겹쳐진 두 장'
// - 금액·목표치는 모두 게임 값. 실제 작품·플랫폼·학교는 쓰지 않는다 (14장 규칙 5·8)
(function (E) {
  const FREE = window.GAME_DATA.freeAdult;   // events_showbiz.js
  const ADULT = [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }];
  const AGAIN = { breakAt: 3 };
  const rookie = (stage, from) => ({ startPro: { field: 'art', stage }, setFlag: { alFrom: from, unknown: true }, setFlagAge: AGAIN, effects: { mental: 4, sense: 1 } });

  // ── 들어가는 길 ──
  const entry = (id, title, ageMax, weight, text, choices, who) => E.push({ id, title, ageMin: 21, ageMax, route: [], weight, once: true, text, choices,
    condition: Object.assign({}, FREE, { anyOf: ADULT.flatMap(a => who.map(w => Object.assign({}, a, w, { flags: { has: [].concat((a.flags || {}).has || [], (w.flags || {}).has || []) } }))) }) });
  entry('at_in_alum', '원장님의 전화', 38, 24,
    '예전에 그림을 배우던 곳의 원장님에게서 전화가 왔다. "토요일에 애들 좀 봐 줄 수 있니? 연필만 깎아 줘도 돼." 수화기 너머로 물통 헹구는 소리가 들렸다.', [
      { label: '토요일에 나가 본다', check: { id: 'check_at_teach',
          onSuccess: Object.assign({ result: '연필을 마흔 자루 깎았다. 마지막 아이가 물었다. "선생님, 다음 주에도 와요?" 선생님이라는 말에 뒤를 돌아볼 뻔했다.' }, rookie('teacher', 'alum')),
          onFail: { effects: { bond: 1, mental: -1 }, result: '아이가 "왜 이렇게 그려요?"라고 물었는데 대답이 나오지 않았다. 원장님이 웃었다. "그리는 거랑 가르치는 건 다르지?"' } } },
      { label: '다음에 찾아뵙겠다고 한다', effects: { bond: 1 }, result: '귤 한 상자를 들고 갔다. 원장님은 귤보다 내 손을 먼저 보았다. "요즘은 안 그리는구나."' }
    ], [{ flags: { has: ['artTrack'] } }, { flags: { has: ['artPrep'] } }, { flagIn: { major: ['painting', 'design'] } }]);
  entry('at_in_center', '토요일의 주민센터', 42, 14,
    '주민센터 게시판에 종이가 붙어 있었다. "어린이 토요 미술 교실, 도와주실 분." 지난달에도, 그 전달에도 붙어 있던 종이였다. 모서리가 말려 있었다.', [
      { label: '전화를 건다', check: { id: 'check_at_teach',
          onSuccess: Object.assign({ result: '여섯 명이 왔고 일곱 명이 남았다. 데리러 온 동생까지 앉아서 그렸다. 석 달 뒤 동네 학원에서 나를 찾았다.' }, rookie('teacher', 'center')),
          onFail: { effects: { mental: -1, social: 1 }, result: '두 시간 동안 물감 뚜껑만 열어 주었다. 다음 날 어깨가 올라가지 않았다. 종이는 다시 붙었다.' } } },
      { label: '집에 남은 색연필을 기부한다', effects: { bond: 2 }, result: '다음 주 게시판에 색연필로 그린 "고맙습니다"가 붙었다. "맙"이 조금 컸다.' }
    ], [{ hiddenTalent: ['aesthetic'] }, { sense: { min: 45 }, social: { min: 50 } }]);
  entry('wt_in_board', '누구나 올리는 게시판', 36, 16,
    '누구나 만화를 올릴 수 있는 게시판이 있었다. 올라온 만화는 수만 편이었다. 휴대폰으로 그린 여덟 컷을 올리려다가 손가락이 멈췄다. 제목 칸이 아직 비어 있었다.', [
      { label: '제목을 적고 올린다', check: { id: 'check_wt_story',
          onSuccess: Object.assign({ result: '조회수 사십삼. 그중 열은 나였다. 그런데 밑에 한 줄이 달렸다. "다음 화 언제 나와요?" 그 한 줄 때문에 2화를 그렸다.' }, rookie('webtoon', 'board')),
          onFail: { effects: { mental: -1, sense: 1 }, result: '조회수는 열하나에서 멈췄다. 친구 하나가 봤다고 했다. "주인공이 강아지야?" 사람이었다.' } } },
      { label: '공책에만 남겨 둔다', effects: { mental: 2 }, result: '책장에 공책이 늘었다. 이사할 때마다 제일 먼저 싼 상자였다.' }
    ], [{ hiddenTalent: ['aesthetic'] }, { sense: { min: 55 } }, { plan: ['yo_art'] }]);
  entry('wt_in_story', '막대 사람의 사랑', 38, 22,
    '몇 해 동안 써 둔 이야기가 있었다. 소설이라기엔 짧고, 일기라기엔 사람이 너무 많이 죽었다. 글을 읽은 친구가 말했다. "이거 만화네. 네가 그려." "나 그림 못 그려." "막대 사람은 그리잖아."', [
      { label: '막대 사람으로 그려서 올린다', check: { id: 'check_wt_story',
          onSuccess: Object.assign({ result: '동그라미 하나에 선 다섯 개짜리 주인공이었다. 12화에서 그 동그라미가 울자 사람들이 따라 울었다. 그날부터 손 그리는 법을 배웠다.' }, rookie('webtoon', 'story')),
          onFail: { effects: { mental: -1, sense: 1 }, result: '주인공 둘이 똑같이 생겨서 누가 죽었는지 아무도 몰랐다. 나도 세어 보고 알았다.' } } },
      { label: '글로 남겨 둔다', effects: { study: 2, mental: 1 }, result: '죽은 사람 중 둘을 살렸다. 이야기가 조금 나아졌다.' }
    ], [{ flagIn: { major: ['korean'] } }, { hiddenTalent: ['language'] }]);
  entry('wt_in_office', '회의 시간의 낙서', 38, 18,
    '회의록 귀퉁이에 그린 네 칸짜리 만화가 사내 대화방에 돌았다. 부장님은 너구리, 나는 물에 젖은 식빵이었다. 부장님이 나를 불렀다. "이 너구리, 나지?"', [
      { label: '"맞습니다" 하고 밖에도 올린다', check: { id: 'check_wt_story',
          onSuccess: Object.assign({ result: '모르는 회사의 사람들이 "우리 부장님인 줄"이라고 적었다. 식빵이 유명해지자 사직서를 냈다. 너구리가 송별회에서 제일 많이 울었다.' }, rookie('webtoon', 'office')),
          onFail: { effects: { social: 1, mental: -1 }, result: '회사 밖에서는 아무도 너구리가 왜 웃긴지 몰랐다. 부장님만 다음 화를 기다렸다.' } } },
      { label: '"식빵은 접니다"라고만 답한다', effects: { bond: 2, social: 1 }, result: '부장님은 만화를 인쇄해 모니터 옆에 붙였다. 너구리는 실물보다 잘생겼다.' }
    ], [{ jobKind: ['company'], sense: { min: 45 } }, { jobKind: ['company'], hiddenTalent: ['aesthetic'] }]);
  // 일러스트레이터에서 (이름이 알려진 뒤, 바로 웹툰 작가로)
  E.push({ id: 'wt_in_illust', title: '다음 장면이 궁금한 그림', ageMin: 24, ageMax: 50, route: ['art'], weight: 14, once: true,
    condition: { pro: { field: 'art', stage: ['illustrator'] }, flags: { not: ['inService', 'unknown'] } },
    text: '웹툰 편집자가 내 그림 한 장을 들고 왔다. 비 오는 정류장에 한 사람이 서 있는 그림이었다. "작가님, 이 사람 이다음에 어떻게 돼요?" 생각해 본 적 없는 질문이었다.',
    choices: [
      { label: '이다음을 그려 본다', check: { id: 'check_webtoon',
          onSuccess: { proStage: 'webtoon', setFlag: { alFrom: 'illust' }, effects: { fame: 5, mental: 3 }, result: '버스가 왔고, 그 사람은 타지 않았다. 거기서 1화가 끝났다. 편집자가 말했다. "이제 매주 궁금하게 해 주세요."' },
          onFail: { effects: { mental: -1, sense: 1 }, result: '그 사람은 버스를 타고 집에 갔다. 편집자가 조용히 물었다. "그게… 끝인가요?"' } } },
      { label: '"그건 보는 사람 몫이에요"라고 한다', effects: { mental: 2, sense: 1 }, result: '편집자는 그림을 사 갔다. 자기는 그 사람이 걸어갔을 것 같다고 했다.' }
    ] });

  // ── 공통 도우미. KNOWN: 이름이 알려진 뒤에만 나오는 것 ──
  // 정식 연재 전의 웹툰 작가에게는 편집자·원고료·조수가 없으니 아래 다섯 개만 나온다
  const EARLY = ['wt_zero', 'wt_family', 'wt_note', 'wt_chair', 'wt_name'];
  const KNOWN = ['at_open', 'at_poach', 'at_few'];
  const add = (stage, id, title, ageMin, ageMax, weight, text, choices, cond, forced) => {
    const known = stage === 'webtoon' ? !EARLY.includes(id) : KNOWN.includes(id);
    E.push({ id, title, ageMin, ageMax, route: ['art'], weight, forced: !!forced, once: true, text, choices,
      condition: Object.assign({ pro: { field: 'art', stage: [stage] }, flags: { not: known ? ['inService', 'unknown'] : ['inService'] } }, cond) });
  };
  const breakEv = (stage, id, title, text, choices) => E.push({ id, title, ageMin: 20, ageMax: 68, route: ['art'], forced: true, weight: 1, once: false, text, choices,
    condition: { pro: { field: 'art', stage: [stage] }, ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } } });

  // ════ 미술 학원 강사 ════
  const at = (...a) => add('teacher', ...a);
  breakEv('teacher', 'at_break', '내 이름이 붙은 반',
    ['새 시간표를 짜는 날이었다. 지금까지 내 칸에는 늘 "보조"라고 적혀 있었다. 원장님이 물었다. "수요일 반, 혼자 맡아 볼래?" 학생은 열한 명이었다.',
      '그만두는 선생님의 반을 이어받을 사람을 찾는다고 했다. 지난번에 내 시범 수업을 보던 원장님이 이번에도 맨 뒤에 앉았다.',
      '아이들이 원장님께 편지를 썼다고 했다. "보조 선생님이 그냥 선생님 하면 안 돼요?" 맞춤법이 네 군데 틀려 있었다.'], [
      { label: '시범 수업을 한다', setFlagAge: AGAIN, check: { id: 'check_at_teach',
          onSuccess: { setFlag: { unknown: false }, effects: { social: 2, mental: 6 }, milestone: { icon: '🖍️', text: '시간표에 내 이름이 붙은 반이 생겼다' }, result: '교실 문에 내 이름이 붙었다. 아이 하나가 이름 옆에 작은 왕관을 그려 놓았다. 떼지 않았다.' },
          onFail: { effects: { mental: -3 }, result: '준비한 말이 10분 만에 끝났다. 남은 50분이 아주 길었다. 시간표의 글자는 그대로 "보조"였다.' } } },
      { label: '보조로 몇 군데를 더 돈다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, health: -1, social: 1 }, result: '학원 세 곳의 화장실 위치를 다 외웠다. 앞치마도 세 개가 되었다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '마지막 날 아이들이 내 얼굴을 그려 주었다. 열한 명의 나는 모두 웃고 있었다.' }
    ]);
  at('at_apple', '파란 사과', 22, 52, 18,
    '사과를 그리는 시간이었다. 한 아이가 사과를 파랗게 칠했다. 옆자리 아이가 손을 들었다. "선생님, 쟤 틀렸어요." 교실이 조용해지고 모두 나를 보았다.', [
      { label: '왜 파란지 아이에게 묻는다', effects: { bond: 3, sense: 1 }, result: '"추워서요." 듣고 보니 냉장고에서 막 꺼낸 사과였다. 옆자리 아이가 자기 사과에 입김을 그렸다.' },
      { label: '다 같이 빨갛지 않은 사과를 그리자고 한다', check: { id: 'check_at_teach',
          onSuccess: { effects: { social: 3, mental: 3 }, result: '열한 개의 사과가 벽에 걸렸다. 투명한 사과도 있었다. 벌레가 다 먹은 사과라고 했다.' },
          onFail: { effects: { mental: -1 }, result: '"그럼 시험에 나오면 무슨 색으로 칠해요?" 그 질문에는 준비한 답이 없었다.' } } },
      { label: '사과를 깎아서 나눠 준다', effects: { mental: 2, bond: 2 }, result: '속은 다 하얗다는 결론이 났다. 그림에는 씨만 남았다.' }
    ]);
  at('at_talent', '"소질이 있나요?"', 22, 64, 17,
    '상담 시간에 보호자가 목소리를 낮췄다. "솔직하게요. 우리 애, 소질 있어요?" 창문 너머로 아이가 보였다. 아이는 붓이 아니라 우리를 보고 있었다.', [
      { label: '좋아한다는 것부터 이야기한다', check: { id: 'check_at_teach',
          onSuccess: { effects: { bond: 3, social: 2 }, result: '"한 시간 동안 한 번도 시계를 안 봐요." 보호자는 한참 있다가 말했다. "집에서는 5분도 못 앉아 있는데요."' },
          onFail: { effects: { mental: -2 }, result: '"그러니까 없다는 말씀이시죠?" 아이는 다음 달부터 오지 않았다. 앞치마가 걸려 있었다.' } } },
      { label: '솔직하게 보통이라고 말한다', effects: { mental: -1, study: 1 }, result: '보호자는 오히려 편한 얼굴이 되었다. "그럼 그냥 재밌게 다니면 되겠네요." 아이는 6년을 더 다녔다.' },
      { label: '아이가 그린 것을 모두 꺼내 보여 준다', effects: { bond: 2, sense: 1 }, result: '처음 그린 것과 지난주 것을 나란히 놓았다. 아무 설명도 하지 않았는데 보호자가 사진을 찍었다.' }
    ]);
  at('at_fix', '대신 그은 선', 23, 56, 18,
    '실기 대회가 내일이었다. 학생의 그림에서 손 하나가 자꾸 어긋났다. 아이는 세 번을 지우고 붓을 내려놓았다. "선생님이 한 번만 해 주시면 안 돼요?" 내가 하면 30초면 될 일이었다.', [
      { label: '내 손을 보여 주고 다시 그리게 한다', effects: { bond: 2, sense: 1, health: -1 }, result: '아이는 내 손을 잡고 이리저리 돌려 보았다. 밤 아홉 시에 어설프지만 살아 있는 손이 나왔다.' },
      { label: '30초만 고쳐 준다', setFlagAge: { atFixAt: 5 }, effects: { social: 1, mental: -1 }, result: '아이는 은상을 받았다. 심사평에는 "특히 손의 표현이 뛰어나다"라고 적혀 있었다. 아이는 웃지 않았다.' },
      { label: '손을 주머니에 넣은 그림으로 바꾸자고 한다', check: { id: 'check_at_teach',
          onSuccess: { effects: { mental: 3, social: 1 }, result: '주머니에 손을 넣자 그림 속 사람에게 사연이 생겼다. 상은 못 받았지만 그 그림이 제일 오래 벽에 걸렸다.' },
          onFail: { effects: { mental: -1 }, result: '"그건 도망가는 거잖아요." 맞는 말이었다. 아이는 끝까지 손을 그려서 나갔다.' } } }
    ]);
  at('at_fix_after', '내 것이 아닌 선', 28, 64, 50,
    '예전에 손을 고쳐 주었던 학생이 찾아왔다. 다 큰 어른이 되어 있었다. 그때 받은 상장을 들고 왔다. "이거 볼 때마다 제가 그린 게 아니라는 생각이 들었어요. 그 뒤로 손을 못 그리겠더라고요."', [
      { label: '미안하다고 말한다', effects: { bond: 4, mental: 2 }, milestone: { icon: '✋', text: '대신 그어 준 선을 제자에게 사과했다' }, result: '"선생님도 급하셨잖아요." 그 애가 나를 달랬다. 그날 우리는 서로의 손을 그렸다. 둘 다 어긋났다.' },
      { label: '지금 손을 한번 그려 보자고 한다', check: { id: 'check_at_teach',
          onSuccess: { effects: { bond: 5, mental: 4 }, milestone: { icon: '✋', text: '제자가 다시 손을 그리기 시작했다' }, result: '두 시간이 걸렸다. 나는 주머니에 손을 넣고 있었다. 다 그린 뒤 그 애가 상장 뒷면에 그 손을 붙였다.' },
          onFail: { effects: { mental: -2, bond: 1 }, result: '연필을 들었다가 내려놓았다. "다음에요." 다음이 언제인지는 묻지 않았다.' } } },
      { label: '그 뒤로 학생 그림에 손대지 않는다', effects: { mental: 1, study: 2 }, result: '교실 벽에 적어 두었다. "선생님 손은 선생님 종이에만." 새로 온 강사들이 제일 먼저 묻는 글이 되었다.' }
    ], { ageReached: 'atFixAt' });
  at('at_quiet', '대답하지 않는 아이', 23, 54, 16,
    '새로 온 아이는 무엇을 물어도 대답하지 않았다. 두 달째 종이 구석에 작은 네모만 그렸다. 다른 아이들이 한 장을 그리는 동안 네모는 하나씩 늘었다.', [
      { label: '아무것도 묻지 않고 옆에서 네모를 그린다', setFlagAge: { atQuietAt: 9 }, effects: { bond: 3, mental: 1 }, result: '석 달째 되던 날 아이가 내 네모에 창문을 그려 넣었다. 그러고는 자기 네모를 가리켰다. 우리는 아파트를 그리고 있었다.' },
      { label: '더 큰 종이를 준다', effects: { sense: 2, bond: 1 }, result: '네모도 커졌다. 전지 한 장이 꽉 차던 날 아이가 처음으로 말했다. "하나 더 주세요."' },
      { label: '놀이를 해서 말을 걸어 본다', check: { id: 'check_at_teach',
          onSuccess: { effects: { social: 3, mental: 2 }, result: '눈을 감고 그리는 놀이에서 아이가 웃었다. 소리가 아주 작아서 나만 들었다.' },
          onFail: { effects: { mental: -1 }, result: '아이는 네모를 더 작게 그렸다. 기다리는 일이 제일 어려웠다.' } } }
    ]);
  at('at_quiet_after', '손으로 만든 초대장', 32, 68, 50,
    '학원으로 초대장이 왔다. 건축 모형 전시였다. 종이로 접은 작은 네모 건물에 창문이 하나 나 있었다. 보낸 사람 이름을 보고도 한참 생각했다. 그 아이의 목소리를 들은 기억이 거의 없어서였다.', [
      { label: '꽃을 들고 간다', effects: { bond: 5, mental: 5 }, milestone: { icon: '🏠', text: '말이 없던 제자의 전시에 초대받았다' }, result: '네모난 집 앞에 이렇게 적혀 있었다. "옆에서 같이 그려 준 사람에게." 이번에는 내가 아무 말도 못 했다.' },
      { label: '네모 하나를 그려 답장을 보낸다', effects: { bond: 3, sense: 2, mental: 2 }, result: '창문은 비워 두었다. 일주일 뒤 창문이 그려져서 돌아왔다.' },
      { label: '지금 아이들을 데리고 간다', effects: { social: 3, bond: 3 }, result: '아이 하나가 물었다. "이 사람도 처음엔 못 그렸어요?" 그 제자가 웃으며 대답했다. 목소리가 생각보다 낮았다.' }
    ], { ageReached: 'atQuietAt' });
  at('at_dday', '실기 시험 백 일 전', 24, 60, 17,
    '칠판의 숫자가 100이 되었다. 입시반은 밤 열 시까지 불이 켜져 있었다. 한 학생이 똑같은 그림을 열두 번째 그리고 있었다. 첫 번째 것이 제일 좋았다.', [
      { label: '첫 번째 그림을 다시 꺼내 보여 준다', check: { id: 'check_at_teach',
          onSuccess: { effects: { bond: 3, mental: 2, social: 1 }, result: '"이거 제가 그린 거예요?" 학생은 그날 일찍 집에 갔다. 시험장에서는 열세 번째가 아니라 첫 번째처럼 그렸다고 했다.' },
          onFail: { effects: { mental: -2 }, result: '"그건 어쩌다 잘 나온 거예요." 학생은 열세 번째 종이를 붙였다.' } } },
      { label: '오늘은 다 같이 밖에 나가자고 한다', effects: { health: 1, bond: 3, money: -10 }, result: '어묵을 먹으며 국물에서 나는 김을 오래 보았다. 다음 날 그림마다 김이 나고 있었다.' },
      { label: '끝까지 옆에 앉아 있는다', effects: { bond: 2, health: -2 }, result: '열한 시에 둘이 불을 껐다. 열두 장은 버리지 않고 묶어 두었다.' }
    ]);
  at('at_fail', '문자가 오지 않은 학생', 24, 64, 16,
    '합격 발표 날이었다. 휴대폰이 하루 종일 울렸다. 일곱 명이 붙었다. 저녁이 되도록 한 명에게서만 연락이 없었다. 학원 앞에는 벌써 합격 현수막을 주문하는 전화가 오가고 있었다.', [
      { label: '"밥 먹었니"라고 보낸다', effects: { bond: 4, mental: 1 }, result: '한 시간 뒤 답이 왔다. "아니요." 국밥집에서 둘이 한 마디도 안 하고 두 그릇씩 먹었다.' },
      { label: '현수막에 이름을 넣지 말자고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 2, bond: 3 }, result: '현수막에는 "모두 수고했습니다"라고만 적혔다. 지나가던 사람이 사진을 찍어 갔다. 그해 등록은 오히려 늘었다.' },
          onFail: { effects: { mental: -2 }, result: '"선생님, 그거 안 걸면 내년에 누가 와요." 일곱 개의 이름이 바람에 흔들렸다.' } } },
      { label: '그 학생의 그림을 한 장 남겨 둔다', effects: { sense: 1, mental: 1 }, result: '다음 해 봄, 그 학생이 다시 와서 그 그림 앞에 앉았다. 이젤 높이가 아직 그대로였다.' }
    ]);
  at('at_change', '바뀐 시험', 26, 60, 15,
    '대학의 실기 시험 방식이 바뀌었다는 소식이 왔다. 석고상이 사라지고 주제 하나만 주어진다고 했다. 창고에는 이름까지 붙인 석고상이 여덟 개 있었다. 나는 그 얼굴들을 눈 감고도 그릴 수 있었다.', [
      { label: '학생들과 처음부터 새로 배운다', check: { id: 'check_at_teach',
          onSuccess: { effects: { study: 3, social: 2, mental: 2 }, result: '"선생님도 모르세요?" "응, 몰라." 그날부터 수업이 이상하게 재미있어졌다.' },
          onFail: { effects: { mental: -2, study: 1 }, result: '학생들이 옆 학원의 자료를 들고 왔다. 거기 적힌 말을 나도 처음 보았다.' } } },
      { label: '그래도 석고상을 한 달은 그리게 한다', effects: { sense: 2 }, result: '"이거 시험에 안 나오잖아요." 한 달 뒤 그 학생이 친구 얼굴을 그려 왔다. 코가 정말 서 있었다.' },
      { label: '석고상을 창가에 내놓는다', effects: { mental: 2, bond: 1 }, result: '아이들이 모자를 씌우고 목도리를 둘렀다. 지나가던 사람들이 제일 좋아하는 간판이 되었다.' }
    ]);
  at('at_pay', '다음 주라는 말', 22, 54, 15,
    '강사료가 두 달째 들어오지 않았다. 원장님은 "다음 주에는 꼭"이라고 했다. 물감은 새것으로 채워져 있었고 원장님의 구두는 작년 것이었다. 나쁜 사람이 아니라서 더 말하기 어려웠다.', [
      { label: '날짜를 적은 종이를 내민다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 400, social: 2 }, result: '원장님은 종이에 서명하고 조금씩 나누어 보냈다. 마지막 입금에는 "미안했어요"라고 찍혀 있었다.' },
          onFail: { effects: { mental: -3 }, result: '"우리 사이에 이런 걸 써야 해?" 사이가 무엇인지 그날 밤 오래 생각했다.' } } },
      { label: '고용노동부에 상담을 받는다', effects: { money: 300, study: 1, bond: -1 }, result: '상담원이 물었다. "일한 날짜 적어 두셨어요?" 수업 일지에 다 있었다. 석 달 뒤 받지 못한 돈이 들어왔다.' },
      { label: '한 달만 더 기다린다', effects: { mental: -2, bond: 2 }, result: '원장님은 차를 팔아 강사들부터 챙겼다. 다음 달부터 둘이 같은 버스를 탔다.' }
    ]);
  at('at_water', '물통이 엎어진 날', 22, 64, 14,
    '석 달 걸린 그림 위로 옆자리 아이의 물통이 쏟아졌다. 파란 물이 천천히 번졌다. 쏟은 아이는 굳었고, 그림의 주인은 아직 울지 않았다. 3초쯤 남은 것 같았다.', [
      { label: '"바다가 됐네" 하고 붓을 쥐여 준다', check: { id: 'check_at_teach',
          onSuccess: { effects: { sense: 3, bond: 2 }, result: '번진 자리에 배가 떴다. 쏟은 아이가 물고기를 그려도 되냐고 물었다. 그림 아래 이름이 두 개가 되었다.' },
          onFail: { effects: { mental: -2 }, result: '"바다 아니에요. 우리 집이에요." 3초가 지났다. 교실에서 두 아이가 같이 울었다.' } } },
      { label: '먼저 두 아이를 안아 준다', effects: { bond: 4, mental: -1 }, result: '앞치마에 파란 물이 들었다. 빨아도 지지 않아서 그대로 입었다.' },
      { label: '드라이어를 가져온다', effects: { bond: 1, study: 1 }, result: '말리고 나니 하늘이 생겼다. 셋이서 교대로 팔이 아플 때까지 들고 있었다.' }
    ]);
  at('at_english', '그만두는 이유', 24, 64, 15,
    '제일 먼저 오고 제일 늦게 가던 아이가 이번 달까지만 나온다고 했다. 새 학년이 되어 수학 학원을 하나 더 다녀야 했다. 아이는 쓰던 물감을 두고 가겠다고 했다. "이제 쓸 데가 없어서요."', [
      { label: '물감에 이름을 붙여 맡아 둔다', effects: { bond: 4, mental: 1 }, result: '2년 뒤 여름 방학에 그 아이가 와서 물감을 찾았다. 파란색만 굳어 있었다. 새 파란색을 하나 줬다.' },
      { label: '주머니에 들어가는 수첩을 준다', effects: { bond: 3, sense: 1, money: -1 }, result: '"수학 시간에 그리면 안 돼." 아이가 처음으로 장난스럽게 웃었다. 안 된다고 했으니 그릴 것이다.' },
      { label: '보호자에게 한 달에 한 번만이라도 부탁한다', check: { id: 'check_at_teach',
          onSuccess: { effects: { social: 2, mental: 3 }, result: '매달 마지막 토요일에 아이가 왔다. 한 달 치 이야기를 한 장에 다 그리느라 종이가 늘 모자랐다.' },
          onFail: { effects: { mental: -2 }, result: '"선생님, 저희도 보내고 싶죠." 그 말 뒤의 침묵이 길었다. 더 조르지 못했다.' } } }
    ]);
  at('at_poach', '길 건너의 새 학원', 27, 54, 14,
    '길 건너에 다섯 층짜리 큰 학원이 생겼다. 그곳 부원장이 커피를 들고 왔다. "강사료를 더 드릴게요. 대신 지금 반 아이들도 같이 오시면 좋겠어요."', [
      { label: '혼자만 옮긴다 (500만원)', effects: { money: 500, bond: -2, social: 1 }, result: '부원장의 웃음이 조금 작아졌다. 새 교실은 넓고 물통이 모두 같은 모양이었다. 누가 쏟아도 표가 나지 않았다.' },
      { label: '남겠다고 한다', effects: { bond: 4, mental: 2 }, result: '원장님은 어디서 들었는지 다음 날 난로를 하나 더 들여놓았다. 아무 말도 하지 않으셨다.' },
      { label: '그 조건을 원장님께 그대로 말한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 300, social: 2, bond: 1 }, result: '"거기만큼은 못 줘. 그런데 이만큼은 줄 수 있어." 원장님이 계산기를 내밀었다. 생각보다 큰 숫자였다.' },
          onFail: { effects: { mental: -2 }, result: '"가고 싶으면 가야지." 원장님은 붓을 씻으며 말했다. 물소리가 한참 났다.' } } }
    ]);
  at('at_few', '학생이 세 명 남은 반', 32, 66, 16,
    '가까운 초등학교의 한 학년이 두 반으로 줄었다. 스무 명이던 화요일 반에 세 명이 앉아 있었다. 이젤이 더 많아서 교실이 숲처럼 보였다.', [
      { label: '낮에 어른들의 반을 연다', check: { id: 'check_at_teach',
          onSuccess: { effects: { money: 400, social: 3, mental: 2 }, result: '첫날 온 아홉 명 중 여섯 명이 같은 말을 했다. "저 그림 못 그려요." 저녁에는 아무도 집에 가려 하지 않았다.' },
          onFail: { effects: { mental: -2, money: -50 }, result: '전단지 천 장에 전화 두 통이 왔다. 한 통은 잘못 건 전화였다.' } } },
      { label: '세 명에게 벽 하나씩을 준다', effects: { bond: 4, sense: 2 }, result: '스무 명일 때는 못 하던 일이었다. 벽화가 끝난 날, 옮겨 갔던 아이 둘이 구경하러 왔다.' },
      { label: '학교를 찾아가 방과 후 수업을 맡는다', effects: { money: 200, health: -1, social: 1 }, result: '물감을 실은 손수레가 과학실 앞에서 자꾸 멈췄다. 한 학년이 다 내 학생이 되었다. 서른한 명이었다.' }
    ]);
  at('at_grandma', '일흔두 살의 신입생', 25, 62, 16,
    '일흔두 살의 할머니가 등록하러 오셨다. 초등반밖에 자리가 없다고 하자 괜찮다고 하셨다. 앞치마를 챙겨 오셨는데 꽃무늬가 있는 부엌 앞치마였다. 아이들이 일제히 인사했다. "할머니 안녕하세요!"', [
      { label: '아이들과 똑같이 대한다', effects: { bond: 3, social: 2 }, result: '할머니도 지각하면 노래를 불렀다. 2절까지 아는 사람이 할머니뿐이라 아이들이 일부러 늦게 오시라고 했다.' },
      { label: '무엇을 그리고 싶은지 묻는다', check: { id: 'check_at_teach',
          onSuccess: { effects: { bond: 4, mental: 4 }, result: '"우리 집 마당. 사진이 한 장도 없어." 감나무의 위치를 일곱 번 고쳤다. 다 그린 날 할머니가 그림 속 문을 쓰다듬으셨다.' },
          onFail: { effects: { bond: 1 }, result: '"그걸 알면 왔겠어?" 한 달 동안 동그라미만 그리셨다. 점점 둥글어졌다.' } } },
      { label: '평일 낮에 따로 봐 드린다', effects: { bond: 2, health: -1 }, result: '석 달 뒤 할머니가 정중히 거절하셨다. "조용해서 재미가 없어. 애들 있을 때 갈게."' }
    ]);
  at('at_undo', '되돌리기 단추', 24, 60, 14,
    '새로 온 학생은 태블릿으로만 그려 왔다고 했다. 종이에 선을 하나 잘못 긋더니 두 손가락으로 종이를 톡톡 두드렸다. 아무 일도 일어나지 않자 나를 보았다. 눈이 커져 있었다.', [
      { label: '잘못 그은 선을 살리는 법을 보여 준다', check: { id: 'check_at_teach',
          onSuccess: { effects: { sense: 3, bond: 2 }, result: '선은 지붕이 되고, 새가 되고, 마지막엔 코가 되었다. "되돌리기보다 이게 더 세네요."' },
          onFail: { effects: { mental: -1 }, result: '"그냥 종이 한 장 더 주시면 안 돼요?" 그날 종이를 스물세 장 썼다.' } } },
      { label: '태블릿 쓰는 법을 배운다', effects: { study: 3, mental: 1 }, result: '학생이 선생님이 되었다. 나는 되돌리기를 마흔 번 눌렀다. 편해서 조금 무서웠다.' },
      { label: '종이와 화면을 하루씩 번갈아 쓴다', effects: { social: 2, sense: 1 }, result: '두 그림을 나란히 걸었다. 어느 쪽인지 맞히는 사람은 거의 없었다. 지우개 가루로 알 수 있었다.' }
    ]);
  at('at_mine', '비어 있는 내 이젤', 25, 60, 16,
    '아이가 교실 구석의 천을 들췄다. 작년에 시작하고 멈춘 내 그림이었다. "이건 누구 거예요? 왜 안 끝났어요?" 나는 아이들에게 늘 끝까지 그리라고 말해 왔다.', [
      { label: '아이들 앞에서 이어 그린다', effects: { sense: 3, bond: 2 }, result: '다들 자기 그림을 멈추고 내 뒤에 섰다. 한 아이가 말했다. "선생님, 거기 좀 어색해요." 어색한 게 맞았다.' },
      { label: '밤에 혼자 남아 완성한다', check: { id: 'check_draw',
          onSuccess: { effects: { sense: 3, fame: 4, mental: 4 }, result: '동네 전시에 이름표를 달고 걸었다. "작가"라고 적힌 것을 아이들이 먼저 발견하고 소리를 질렀다.' },
          onFail: { effects: { mental: -2, health: -1 }, result: '작년의 내가 무엇을 그리려 했는지 생각나지 않았다. 천을 다시 덮고 불을 껐다.' } } },
      { label: '"선생님도 가끔 못 끝내"라고 한다', effects: { mental: 3 }, result: '아이가 자기 서랍에서 구겨진 그림 세 장을 꺼내 왔다. 우리는 못 끝낸 그림만 모아 전시를 했다.' }
    ]);
  at('at_shoulder', '올라가지 않는 팔', 36, 66, 14,
    '이젤 위쪽을 고쳐 주려는데 팔이 어깨 위로 올라가지 않았다. 오랫동안 남의 그림 앞에서 팔을 들고 서 있었다. 키 작은 아이가 의자를 끌고 왔다. "선생님, 이거 밟으세요."', [
      { label: '치료를 받으러 다닌다 (150만원)', effects: { health: 4, money: -150 }, result: '물리치료사가 벽에 손가락으로 거미처럼 기어오르라고 했다. 아이들이 그걸 보고 거미 그림을 그렸다.' },
      { label: '앉아서 말로만 가르쳐 본다', check: { id: 'check_at_teach',
          onSuccess: { effects: { social: 3, health: 1, mental: 2 }, result: '손을 못 대니 질문이 늘었다. "거기가 왜 답답해 보일까?" 아이들이 스스로 고치기 시작했다.' },
          onFail: { effects: { mental: -2 }, result: '"조금 위. 아니, 조금 더. 아니, 거기 말고." 둘 다 지쳐서 그날은 일찍 끝냈다.' } } },
      { label: '이젤을 모두 한 칸씩 낮춘다', effects: { bond: 2, health: 1 }, result: '알고 보니 아이들에게도 그 높이가 맞았다. 그동안 다 같이 까치발을 하고 있었다.' }
    ]);
  at('at_rain', '아무도 오지 않은 날', 22, 66, 13,
    '비가 너무 많이 와서 수업 시간이 지나도록 아무도 오지 않았다. 난로 위에서 주전자가 끓었다. 열두 개의 의자가 나를 보고 있었다. 문이 열리더니 우비를 입은 아이 하나가 들어왔다. 양말이 다 젖어 있었다.', [
      { label: '난로 옆에 양말을 널고 둘이 그린다', effects: { bond: 4, mental: 3 }, result: '아이는 널린 양말을 그렸고 나는 아이를 그렸다. 양말이 더 닮았다.' },
      { label: '창문에 손가락으로 그린다', effects: { sense: 3, mental: 1 }, result: '김이 서린 창마다 그림이 생겼다. 비가 그치자 한 줄씩 흘러내렸다. 아이는 아까워하지 않았다.' },
      { label: '집에 전화하고 우산을 씌워 데려다준다', effects: { bond: 3, health: -1 }, result: '가는 길에 웅덩이 색깔을 열 가지까지 셌다. 한쪽 어깨가 다 젖었다. 그게 그날의 수업이었다.' }
    ]);
  at('at_open', '원장님의 열쇠', 36, 58, 18,
    '원장님이 열쇠 꾸러미를 책상에 올려놓았다. "나는 이제 무릎이 안 돼. 자네가 맡아 주면 좋겠는데." 열쇠마다 색 테이프가 감겨 있었다. 어느 것이 어느 문인지 나는 이미 다 알고 있었다.', [
      { label: '학원을 이어받는다 (2,000만원)', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: -800, fame: 4, social: 2, mental: 5 }, milestone: { icon: '🗝️', text: '오래 일한 미술 학원을 이어받았다' }, result: '원장님은 2,000만원 중 절반을 돌려주셨다. 나머지도 첫해에 거의 벌었다. 간판은 바꾸지 않았다. 원장님이 매주 화요일에 놀러 오신다.' },
          onFail: { effects: { money: -2000, mental: -2 }, milestone: { icon: '🗝️', text: '오래 일한 미술 학원을 이어받았다' }, result: '보일러, 간판, 지붕이 차례로 고장 났다. 원장님이 미안해하며 공구함을 들고 오셨다. 그래도 문은 매일 열었다.' } } },
      { label: '가르치는 일만 하고 싶다고 한다', effects: { mental: 3, bond: 2 }, result: '"나도 그랬는데." 원장님이 웃었다. 새 원장이 와도 노란 테이프 열쇠는 내가 가지고 있었다.' },
      { label: '원장님의 마지막 전시를 열어 드리자고 한다', effects: { bond: 5, social: 1, mental: 2 }, result: '옛 제자가 이백 명 넘게 왔다. 한 사람씩 앞치마에 이름을 적었다. 원장님은 무릎이 아프다면서 끝까지 서 계셨다.' }
    ]);
  at('at_kid', '"선생님"이라고 불러야 하는 아이', 28, 60, 40,
    '우리 아이가 내 반에 들어왔다. 다른 아이들이 있으니 교실에서는 선생님이라고 부르기로 약속했다. 첫날, 아이가 손을 번쩍 들었다. "선생님! 오늘 저녁 뭐 먹어요?"', [
      { label: '"김치찌개요"라고 대답한다', effects: { bond: 4, mental: 3 }, result: '교실의 모두가 부러워했다. 그날 이후 아이들은 매일 나에게 저녁 메뉴를 물었다.' },
      { label: '다른 아이와 똑같이 대한다', effects: { bond: 1, social: 2 }, result: '집에 오는 길에 아이가 말했다. "선생님은 내 그림 칭찬 안 하더라." 그날 밤 엄청 길게 칭찬했다.' },
      { label: '다른 선생님 반으로 옮겨 준다', effects: { bond: 2, mental: 1 }, result: '아이는 그 반에서 훨씬 자유로웠다. 벽 너머로 웃음소리가 들리면 내 붓이 잠깐 멈췄다.' }
    ], { kidAge: [6, 15] });
  at('at_names', '이젤 뒤의 이름들', 38, 68, 22,
    '낡은 이젤을 버리려고 뒤집었다. 뒷면에 이름들이 빼곡했다. 연필로, 물감으로, 칼로 새긴 것도 있었다. 하면 안 된다고 늘 혼내던 일이었다. 맨 아래에 비뚤어진 글씨로 "선생님 바보"라고 적혀 있었다.', [
      { label: '이름들을 하나씩 떠올려 본다', effects: { mental: 5, bond: 2 }, result: '마흔일곱 명 중 마흔한 명의 얼굴이 떠올랐다. "바보"의 글씨체는 확실히 알았다. 지금 치과 의사가 되었다.' },
      { label: '고쳐서 다시 쓴다', effects: { sense: 1, mental: 3 }, result: '다리를 새로 달았다. 빈자리에 작게 내 이름을 적었다. 혼날 사람이 없어서 조금 심심했다.' },
      { label: '사진을 찍어 옛 제자들에게 보낸다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 6, social: 2 }, result: '그해 가을 서른두 명이 모였다. "바보는 누가 썼어?" 손을 든 사람이 여섯 명이었다.' },
          onFail: { effects: { bond: 1, mental: -1 }, result: '번호가 바뀐 사람이 많았다. 답장은 세 통이었다. 세 통 다 길었다.' } } }
    ], { stageYears: { min: 14 } });
  at('at_last', '마지막 수업', 69, 69, 1,
    '마지막 수업의 주제를 정하지 못했다. 아이들이 물었다. "오늘 뭐 그려요?" 그동안 하루도 빠짐없이 들은 질문이었다. 창가의 물통에 햇빛이 들어 벽에 무지개가 생겼다.', [
      { label: '"그리고 싶은 거"라고 답한다', effects: { mental: 6, bond: 2 }, milestone: { icon: '🖍️', text: '"그리고 싶은 거"를 주제로 마지막 수업을 했다' }, result: '평소에는 다들 어려워하던 주제였다. 그날은 아무도 묻지 않았다. 열한 명이 모두 같은 것을 그렸다. 앞치마를 입은 나였다.' },
      { label: '처음 가르치던 날처럼 사과를 놓는다', effects: { sense: 2, mental: 5 }, milestone: { icon: '🖍️', text: '사과 한 알을 그리며 가르치는 일을 마쳤다' }, result: '빨간 사과, 파란 사과, 한 입 먹은 사과. 수업이 끝나고 남은 사과는 내가 먹었다. 달았다.' },
      { label: '아이들 옆에 앉아 같이 배운다', effects: { bond: 5, mental: 4 }, milestone: { icon: '🖍️', text: '마지막 수업은 아이들에게 배웠다' }, result: '제일 어린 아이가 앞에 나와 고양이 그리는 법을 가르쳤다. "틀려도 돼요." 내가 하던 말이었다.' }
    ], null, true);

  // ════ 웹툰 작가 ════
  const wt = (...a) => add('webtoon', ...a);
  breakEv('webtoon', 'wt_break', '정식 연재',
    ['플랫폼 편집자에게서 메일이 왔다. "작품 잘 보고 있습니다. 정식 연재를 이야기해 보고 싶어요." 사기 메일인지 확인하려고 주소를 다섯 번 읽었다. 조건은 완성된 원고 세 화였다.',
      '지난번에 떨어진 공모전이 다시 열렸다. 심사평에는 "다음 작품을 보고 싶다"라고 적혀 있었다. 인사말인지 진심인지 확인할 방법은 하나였다.',
      '게시판에서 같이 시작한 사람이 연재를 시작했다. 축하한다고 적고 나서 내 원고를 열었다. 이번에는 내 쪽으로도 메일이 한 통 와 있었다.'], [
      { label: '원고 세 화를 보낸다', setFlagAge: AGAIN, check: { id: 'check_webtoon',
          onSuccess: { setFlag: { unknown: false }, effects: { fame: 8, mental: 6 }, milestone: { icon: '📱', text: '첫 웹툰이 정식 연재를 시작했다' }, result: '금요일 밤 열한 시, 내 만화가 요일 칸에 올라왔다. 동네를 세 바퀴 돌고 와서 다시 보았다. 아직 있었다.' },
          onFail: { effects: { mental: -3 }, result: '"그림은 좋은데 1화에서 아무 일도 일어나지 않아요." 주인공이 이사하는 데 1화를 다 썼다.' } } },
      { label: '다른 작가의 배경을 그리며 배운다 (500만원)', setFlagAge: AGAIN, effects: { money: 500, sense: 1, health: -1 }, result: '남의 만화 속 편의점을 예순 번 그렸다. 삼각김밥 줄은 이제 눈 감고도 맞춘다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '마지막 화에 "그동안 고마웠습니다"라고 적었다. 댓글이 네 개 달렸다. 네 사람의 아이디를 다 외우고 있었다.' }
    ]);
  wt('wt_zero', '조회수 열두 번', 21, 48, 18,
    '일주일을 꼬박 그린 화의 조회수가 열둘이었다. 그중 일곱은 내가 휴대폰, 컴퓨터, 또 휴대폰으로 본 것이었다. 남은 다섯 명이 누구인지 궁금했다.', [
      { label: '그 다섯 명을 위해 다음 화를 그린다', effects: { mental: 3, sense: 2 }, result: '다음 화 맨 아래에 "다섯 분께"라고 적었다. 댓글이 처음으로 다섯 개 달렸다. 정말 다섯 명이었다.' },
      { label: '첫 칸을 다시 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 5, sense: 1, mental: 2 }, result: '주인공이 자는 장면 대신 뛰는 장면으로 시작했다. 조회수가 사백이 되었다. 주인공이 왜 뛰는지는 아직 나도 몰랐다.' },
          onFail: { effects: { mental: -2 }, result: '열셋이 되었다. 늘어난 하나도 나였다.' } } },
      { label: '아는 사람들에게 주소를 보낸다', effects: { bond: 1, social: 1, mental: -1 }, result: '"오 재밌다!"라는 답이 4초 만에 왔다. 다 읽으려면 5분은 걸리는 만화였다.' }
    ]);
  wt('wt_family', '우리 집이 나온 회', 21, 56, 15,
    '소재가 떨어져서 지난 명절 이야기를 그렸다. 전을 부치다 싸우고, 싸우다 전을 다 먹은 이야기였다. 반응이 제일 좋았다. 그런데 사촌에게서 전화가 왔다. "여기 이 뚱한 오징어, 나야?"', [
      { label: '맞다고 하고 밥을 산다', effects: { bond: 3, money: -10 }, result: '사촌은 화를 내다가 물었다. "오징어, 다음 화에도 나와?" 다음 명절부터 다들 내 앞에서 말을 골라 했다. 그것도 그렸다.' },
      { label: '"그냥 오징어야"라고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { mental: 2, social: 1 }, result: '"그렇지? 나는 저렇게 안 생겼지." 사촌은 안심했다. 온 가족이 말없이 전을 먹었다.' },
          onFail: { effects: { bond: -2 }, result: '"오징어가 내 조끼를 입고 있잖아." 조끼까지 그린 것이 실수였다.' } } },
      { label: '앞으로는 먼저 보여 주기로 한다', effects: { bond: 4, study: 1 }, result: '우리 집에 검열단이 생겼다. 모두 자기 얼굴만 조금 더 갸름하게 해 달라고 했다.' }
    ]);
  wt('wt_note', '새벽 세 시의 메모', 21, 60, 14,
    '자다가 엄청난 이야기가 떠올라 휴대폰에 적고 다시 잤다. 아침에 보니 이렇게 적혀 있었다. "문어가 사실은 문. 열면 어. 대박." 대박이라고 적은 사람은 분명히 나였다.', [
      { label: '문어가 문인 이야기를 정말 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 5, sense: 3 }, result: '문어를 열자 바다가 나왔다. 독자들이 "천재인가 피곤한 건가"를 두고 토론했다. 둘 다였다.' },
          onFail: { effects: { mental: -1, sense: 1 }, result: '열어 보니 정말 "어"밖에 없었다. 새벽의 나에게 속은 것이 이번이 네 번째였다.' } } },
      { label: '머리맡에 공책을 둔다', effects: { sense: 2, mental: 1 }, result: '이번에는 글씨를 읽을 수 없었다. 그림은 알아볼 수 있었다. 문어였다.' },
      { label: '그냥 푹 자기로 한다', effects: { health: 2, mental: 2 }, result: '좋은 이야기는 낮에도 왔다. 주로 씻을 때 와서 물기 있는 손으로 적었다.' }
    ]);
  wt('wt_chair', '의자에서 일어나는 법', 26, 64, 15,
    '하루에 열네 시간을 앉아 있었다. 초인종 소리에 일어나려는데 허리가 펴지지 않았다. 기역 자로 문을 열자 택배 기사님이 같이 허리를 숙여 인사했다.', [
      { label: '50분마다 일어나는 알람을 맞춘다', effects: { health: 3, mental: 1 }, result: '알람이 울릴 때마다 거실을 한 바퀴 돌았다. 주인공도 자꾸 산책을 나갔다.' },
      { label: '서서 그리는 책상을 산다 (80만원)', effects: { health: 3, money: -80 }, result: '사흘은 서서 그렸다. 지금은 높은 빨래 건조대로 쓴다. 그래도 빨래를 널 때는 일어난다.' },
      { label: '이번 화만 끝내고 병원에 간다', effects: { health: -4, sense: 1 }, result: '"이번 화만"을 열한 번 했다. 의사가 사진을 보여 주며 말했다. "뼈가 만화처럼 생겼네요."' }
    ]);
  wt('wt_name', '이름이 바뀐 주인공', 21, 62, 13,
    '올린 지 다섯 시간 뒤에 알았다. 주인공의 이름이 중간부터 바뀌어 있었다. 민수가 문을 열고 나갔는데 거리를 걷는 사람은 민호였다. 댓글에서는 이미 쌍둥이라는 추리가 나와 있었다.', [
      { label: '바로 고치고 사과한다', effects: { mental: -1, social: 2 }, result: '"민호는 이제 못 보나요?" 아쉬워하는 사람이 많았다. 민호의 생일을 챙기는 사람도 생겼다.' },
      { label: '정말 쌍둥이로 만든다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 6, sense: 2 }, result: '10화 뒤에 민호가 돌아왔다. "처음부터 계획하셨죠?" 작가의 말에 "네"라고 적었다. 손이 조금 떨렸다.' },
          onFail: { effects: { mental: -2 }, result: '쌍둥이가 되자 앞의 이야기가 모두 이상해졌다. 엄청 똑똑한 독자가 이상한 점 서른 개를 정리해 주었다.' } } },
      { label: '등장인물 이름표를 만들어 벽에 붙인다', effects: { study: 2, mental: 1 }, result: '민수, 민호, 민주, 민지. 문제가 무엇이었는지 보였다.' }
    ]);
  wt('wt_thursday', '목요일 밤 열한 시', 22, 58, 18,
    '마감까지 한 시간이 남았다. 남은 컷은 열아홉 개였다. 편집자의 문자가 왔다. "작가님, 혹시…" 그 뒤는 없었다. 점 세 개가 시계보다 크게 들렸다.', [
      { label: '주인공이 정전된 방에 있는 것으로 한다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 5, sense: 2 }, result: '새까만 칸 열 개에 말풍선만 떠 있었다. "역대급 연출"이라는 댓글이 달렸다. 편집자만 진실을 알았다.' },
          onFail: { effects: { mental: -2 }, result: '"작가님 바쁘셨구나." 댓글 천 개가 모두 알고 있었다. 화를 내는 사람이 없어서 더 부끄러웠다.' } } },
      { label: '한 시간 늦는다고 솔직히 말한다', effects: { social: 2, mental: 1 }, result: '"주무시지만 마세요." 자정에 둘이 통화를 켜 놓고 아무 말 없이 일했다. 이상하게 든든했다.' },
      { label: '어떻게든 열아홉 컷을 그린다', effects: { health: -4, fame: 2 }, result: '열한 시 오십구 분에 보냈다. 주인공의 손가락이 한 칸에서만 여섯 개였다. 아직 아무도 모른다.' }
    ]);
  wt('wt_trace', '시간을 줄이는 방법', 23, 54, 18,
    '격투 장면이 풀리지 않았다. 마감은 내일이었다. 검색하다가 딱 맞는 사진을 찾았다. 어느 사진작가의 작품이었다. 사진 위에 선을 따라 긋기만 하면 10분이면 끝날 일이었다.', [
      { label: '거울 앞에서 직접 자세를 잡는다', effects: { sense: 2, health: -1 }, result: '발차기를 하다가 화분을 깼다. 그 화에는 화분이 깨지는 장면도 들어갔다. 아주 생생했다.' },
      { label: '사진 위에 선을 따라 긋는다', setFlagAge: { wtTraceAt: 3 }, effects: { fame: 3, mental: -1 }, result: '그 장면의 반응이 제일 좋았다. 캡처가 여기저기 돌았다. 칭찬이 달릴 때마다 창을 내렸다.' },
      { label: '사진작가에게 써도 되는지 묻는다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: -30, bond: 2, social: 2 }, result: '"사용료 30만원에 다음 화 먼저 보여 주기." 사진작가는 알고 보니 독자였다.' },
          onFail: { effects: { mental: -1 }, result: '답장은 마감이 지나고 왔다. 그 화의 격투는 먼지구름 속에서 벌어졌다.' } } }
    ]);
  wt('wt_trace_after', '겹쳐진 두 장', 26, 64, 50,
    '누군가 두 그림을 겹친 움직이는 이미지를 올렸다. 하나는 그때의 사진, 하나는 내 격투 장면이었다. 어깨선이 한 치도 어긋나지 않았다. 게시물의 조회수가 내 만화보다 빨리 올랐다.', [
      { label: '그린 과정을 그대로 밝히고 사과한다', effects: { fame: -5, mental: 2, bond: 2 }, milestone: { icon: '🖼️', text: '베껴 그린 장면을 밝히고 다시 그렸다' }, result: '장면을 모두 새로 그려 바꾸고 사진작가에게 사용료를 보냈다. 떠난 독자도 있었다. 남은 사람들은 조용히 다음 화를 눌렀다.' },
      { label: '사진작가를 직접 찾아간다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: -2, mental: 4, social: 2 }, milestone: { icon: '🖼️', text: '베껴 그린 사진의 작가를 찾아가 사과했다' }, result: '"물어보셨으면 됐는데요." 그 말이 제일 아팠다. 헤어질 때 사진작가가 말했다. "다음엔 제가 자세를 잡아 드릴게요."' },
          onFail: { effects: { fame: -5, mental: -3 }, result: '문은 열리지 않았다. 편지와 사용료를 두고 왔다. 돌아오는 길에 연재를 한 달 쉬기로 했다.' } } },
      { label: '"우연히 비슷한 것"이라고 한다', effects: { fame: -8, mental: -4 }, result: '다음 날 겹쳐진 그림이 세 쌍 더 올라왔다. 그중 하나는 정말 우연이었다. 아무도 믿지 않았다.' }
    ], { ageReached: 'wtTraceAt' });
  wt('wt_spare', '"살려 주세요"', 23, 60, 16,
    '다음 주에 죽기로 되어 있는 인물이 있었다. 1화부터 정해 둔 일이었다. 그런데 독자들이 그 인물을 제일 좋아했다. 눈치 빠른 누군가 댓글을 달았다. "작가님, 설마… 살려 주세요."', [
      { label: '정해 둔 대로 보낸다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 7, mental: 1, sense: 1 }, result: '그 화의 댓글은 한 글자도 욕이 없었다. 국화가 화면 끝까지 이어졌다. 나도 하나 달았다.' },
          onFail: { effects: { fame: -3, mental: -3 }, result: '별점이 하루 만에 바닥으로 갔다. 메일함에는 그 인물의 이름으로 된 편지가 와 있었다.' } } },
      { label: '살린다', effects: { fame: 2, mental: 2, sense: -1 }, result: '다친 팔로 돌아온 그를 모두 반겼다. 준비해 둔 마지막 화는 쓸 수 없게 되었다. 새 마지막을 떠올리는 데 1년이 걸렸다.' },
      { label: '한 달 동안 생사를 알려 주지 않는다', effects: { fame: 4, mental: -2 }, result: '추리 글이 수백 편 올라왔다. 그중 하나가 내 계획보다 좋았다. 모른 척하고 조금 부러워했다.' }
    ]);
  wt('wt_assist', '배경을 그리는 사람', 25, 60, 15,
    '조수로 일하는 사람이 새벽에 배경을 보내왔다. 골목의 전선까지 살아 있었다. 독자들이 "배경 미쳤다"라고 적었다. 만화 어디에도 그 사람의 이름은 없었다.', [
      { label: '마지막 칸에 이름을 넣는다', effects: { bond: 4, mental: 2 }, result: '다음 날 그 사람이 화면을 찍어 보냈다. 집 냉장고에 붙어 있었다. 배경은 더 살아났다. 전선 위에 새가 앉았다.' },
      { label: '원고료를 올려 준다 (200만원)', effects: { bond: 3, money: -200 }, result: '"작가님, 이거 잘못 보내신 거 아니에요?" 잘못 보낸 것은 지난달까지였다.' },
      { label: '그 사람의 만화를 편집자에게 보여 준다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, social: 2, health: -1 }, result: '그 사람의 연재가 시작되었다. 나는 다시 전선을 직접 그렸다. 새는 도무지 앉지 않았다.' },
          onFail: { effects: { bond: 2 }, result: '"아직은 조금…" 편집자의 말을 전하자 그 사람이 웃었다. "저 그 \'조금\' 들으려고 하는 거예요."' } } }
    ]);
  wt('wt_contract', '"그 밖의 모든 것"', 23, 50, 17,
    '새 연재 계약서가 왔다. 원고료는 지난번보다 높았다. 열한 번째 장에 이런 줄이 있었다. "드라마, 게임, 상품, 그 밖의 모든 것에 대한 권리는 회사가 정한다." "그 밖의 모든 것"이 무엇인지 물어도 되는지 망설여졌다.', [
      { label: '무엇인지 묻는다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 500, social: 2, fame: 2 }, result: '담당자도 몰랐다. 둘이 전화로 하나씩 지워 나가자 여섯 줄이 남았다. 여섯 줄 옆에 내 몫이 적혔다.' },
          onFail: { effects: { mental: -2 }, result: '"표준이라서요." 표준이 누구의 표준인지는 적혀 있지 않았다. 계약은 다음 달로 미뤄졌다.' } } },
      { label: '작가들의 모임에 가져간다', effects: { bond: 3, study: 2 }, result: '여섯 명이 계약서를 꺼냈다. 모두 같은 줄이 있었다. 한 명은 "우주 공간을 포함한다"도 있었다.' },
      { label: '원고료만 보고 서명한다 (700만원)', effects: { money: 700, mental: -2 }, result: '2년 뒤 내 주인공이 그려진 물티슈를 식당에서 받았다. 잘 닦였다.' }
    ]);
  wt('wt_pirate', '먼저 올라온 다음 화', 24, 58, 16,
    '돈을 내고 먼저 보는 내일 치 만화가 어느 사이트에 그대로 올라와 있었다. 조회수는 정식 연재의 열 배였다. 댓글도 있었다. "작가님 사랑해요. 매일 여기서 봐요."', [
      { label: '화면을 모아 신고한다', effects: { mental: -1, study: 2, money: 100 }, result: '주소를 바꿔 가며 세 번 다시 생겼고 네 번 신고했다. 다섯 번째는 생기지 않았다. 담당 수사관이 사인을 받아 갔다.' },
      { label: '그 이야기를 만화로 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 7, bond: 2, money: 200 }, result: '주인공이 밤새 만든 빵을 누군가 매일 가져가는 이야기였다. "저 오늘부터 돈 내고 볼게요"라는 댓글이 줄을 이었다.' },
          onFail: { effects: { mental: -3 }, result: '그 화도 그 사이트에 올라왔다. 추천이 제일 많았다.' } } },
      { label: '그 댓글에 직접 답한다', effects: { social: 2, mental: 1 }, result: '"저도 사랑해요. 그런데 여기서 보시면 저는 라면만 먹어요." 며칠 뒤 정식 연재에 같은 아이디가 나타났다. 전권 소장이었다.' }
    ]);
  wt('wt_drama', '배우가 된 주인공', 26, 60, 15,
    '내 만화가 드라마로 만들어진다고 했다. 대본을 받아 보니 주인공의 직업과 성격, 강아지의 이름이 바뀌어 있었다. 남은 것은 제목이었다. 제목에도 부제가 붙었다.', [
      { label: '강아지 이름만은 지켜 달라고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 8, money: 1500, mental: 3 }, result: '"콩떡이"라고 부르는 첫 장면에서 독자들이 울었다. 다른 게 다 바뀌어도 콩떡이는 콩떡이였다.' },
          onFail: { effects: { fame: 5, money: 1500, mental: -2 }, result: '강아지는 "맥스"가 되었다. 맥스의 연기는 훌륭했다.' } } },
      { label: '다른 작품이라 생각하고 즐긴다 (1,500만원)', effects: { fame: 6, money: 1500, mental: 3 }, result: '다음 회가 정말 궁금했다. 원작자가 결말을 모르는 드라마였다.' },
      { label: '권리를 팔지 않는다', effects: { mental: 2, sense: 2 }, result: '통장을 보면 가끔 후회했고 만화를 보면 후회하지 않았다. 콩떡이는 계속 종이 위에서만 짖었다.' }
    ]);
  wt('wt_pause', '휴재 공지', 25, 60, 16,
    '3년 동안 한 주도 쉬지 않았다. 어느 날 펜을 들었는데 주인공의 얼굴이 생각나지 않았다. 천 번 넘게 그린 얼굴이었다. 휴재 공지를 쓰다가 "죄송합니다"를 아홉 번 적은 것을 알았다.', [
      { label: '"죄송합니다"를 다 지우고 올린다', effects: { mental: 6, health: 3, money: -300 }, result: '"두 달 쉬겠습니다." 첫 댓글은 "드디어 쉬시네요"였다. 두 달 동안 밥을 씹어서 먹었다.' },
      { label: '짧은 일상 만화로 바꿔 한 달을 버틴다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 3, mental: 3 }, result: '선 몇 개로 그린 낮잠 이야기가 본편보다 인기를 끌었다. 조금 섭섭하고 많이 쉬었다.' },
          onFail: { effects: { mental: -3, health: -2 }, result: '쉬는 만화를 그리느라 쉬지 못했다. 한 달 뒤에도 얼굴은 생각나지 않았다.' } } },
      { label: '쉬지 않고 그린다', effects: { health: -4, mental: -4, fame: 2, money: 300 }, result: '주인공은 한 달 동안 뒷모습만 나왔다. 독자들이 무슨 일이 있느냐고 물었다. 주인공에게 묻는 줄 알았다.' }
    ], { stageYears: { min: 3 } });
  wt('wt_twin', '비슷한 1화', 23, 58, 14,
    '새로 시작한 다른 작가의 만화가 내가 준비하던 이야기와 똑같았다. 섬, 등대, 편지를 배달하는 아이. 아직 아무에게도 보여 준 적 없는 이야기였다. 그쪽이 훔쳤을 리가 없었다.', [
      { label: '그 작가에게 편지를 쓴다', effects: { bond: 4, mental: 2 }, result: '답장에는 "저도 등대를 본 적이 없어요"라고 적혀 있었다. 여름에 둘이 등대를 보러 갔다. 생각보다 작았다.' },
      { label: '내 이야기를 처음부터 바꾼다', check: { id: 'check_wt_story',
          onSuccess: { effects: { sense: 4, fame: 4 }, result: '섬을 버스로, 등대를 정류장으로 바꿨다. 바꾸고 나니 이게 원래 하고 싶던 이야기였다.' },
          onFail: { effects: { mental: -3 }, result: '무엇을 바꿔도 등대가 자꾸 서 있었다. 원고는 서랍으로 들어갔다.' } } },
      { label: '준비한 그대로 연재한다', effects: { fame: 2, mental: -3 }, result: '"따라 한 거 아님?" 첫 댓글이었다. 100화쯤 되자 두 이야기는 전혀 다른 바다에 가 있었다.' }
    ]);
  wt('wt_rank', '목요일의 스물여섯 번째', 23, 56, 15,
    '요일마다 만화가 순위대로 놓였다. 내 것은 목요일의 스물여섯 번째였다. 목요일에는 스물여섯 편이 있었다. 화면을 끝까지 내려야 보이는 자리라 엄지손가락이 먼저 아팠다.', [
      { label: '맨 아래까지 내려온 사람들에게 인사를 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 6, mental: 3 }, result: '"여기까지 오느라 고생하셨습니다." 바닥을 일부러 찾아오는 사람이 늘었다. 바닥의 순위가 자꾸 올라서 곤란해졌다.' },
          onFail: { effects: { mental: -1 }, result: '인사를 본 사람이 적었다. 그래도 한 명이 인사를 받아 주었다.' } } },
      { label: '순위를 보지 않고 다음 화를 그린다', effects: { mental: 2, sense: 2 }, result: '한 달 뒤에 보니 스물다섯 번째였다. 한 편이 완결되었기 때문이었다.' },
      { label: '자극적인 장면을 넣는다', effects: { fame: 4, mental: -3, sense: -1 }, result: '열한 번째까지 올라갔다. 다음 주에는 더 센 것이 필요했다. 주인공이 낯설어 보였다.' }
    ]);
  wt('wt_birthday', '주인공의 생일', 24, 58, 14,
    '지하철역에 커다란 생일 축하 광고가 걸렸다. 내 만화의 주인공이었다. 팬들이 돈을 모았다고 했다. 광고 앞에 쪽지가 수백 장 붙어 있었다. 정작 나는 그날이 주인공의 생일인 줄 몰랐다. 7화에 한 번 적은 날짜였다.', [
      { label: '모자를 눌러쓰고 쪽지를 읽는다', effects: { mental: 6, bond: 2 }, result: '"덕분에 시험 기간을 버텼어." 주인공에게 쓴 말인데 내 눈이 뜨거워졌다. 옆 사람이 휴지를 건넸다. "오래 좋아하셨나 봐요."' },
      { label: '밤에 몰래 답장 그림을 붙인다', effects: { bond: 4, fame: 3, sense: 1 }, result: '주인공이 케이크를 들고 쪽지를 읽는 그림이었다. 다음 날 아침 사진이 온 인터넷에 돌았다.' },
      { label: '생일 특별편을 급히 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 6, health: -1 }, result: '주인공이 생일을 혼자 잊고 있다가 축하받는 이야기였다. 그린 사람의 실화였다.' },
          onFail: { effects: { health: -2, mental: -1 }, result: '급하게 그리다가 나이를 한 살 틀렸다. 팬들이 정확히 알고 있었다.' } } }
    ]);
  wt('wt_trend', '"요즘은 다시 태어나야 해요"', 25, 58, 16,
    '새 작품 회의에서 편집자가 말했다. "요즘은 주인공이 1화에서 죽고 다시 태어나야 해요." 내 주인공은 세탁소를 하는 사람이었다. 죽을 이유가 없었다.', [
      { label: '세탁소 주인을 다시 태어나게 한다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 7, money: 500 }, result: '다른 세계에서도 세탁소를 열었다. 마왕의 망토에서 얼룩을 빼는 화가 제일 인기였다.' },
          onFail: { effects: { mental: -3, fame: 1 }, result: '다시 태어난 주인공이 열여덟 명인 요일이었다. 세탁소는 눈에 띄지 않았다.' } } },
      { label: '죽지 않는 이야기로 밀고 나간다', effects: { sense: 3, mental: 2, money: -100 }, result: '아무도 죽지 않고 셔츠만 깨끗해지는 만화였다. 자기 전에 보는 사람이 많다고 했다.' },
      { label: '편집자에게 요즘 무엇이 재밌는지 묻는다', effects: { bond: 3, social: 1 }, result: '편집자는 한참 생각하다가 말했다. "사실 저는 세탁소가 궁금해요." 회의는 거기서 끝났다.' }
    ]);
  wt('wt_cut', '서른 화만 더', 24, 60, 16,
    '편집자가 전화해서 날씨 이야기를 오래 했다. 좋은 소식이 아니라는 뜻이었다. "작가님, 이번 작품은 서른 화 안에 마무리하면 어떨까요." 내 계획으로는 이제 겨우 절반이었다.', [
      { label: '서른 화 안에 제대로 끝낸다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 6, sense: 3, mental: 3 }, result: '군더더기가 다 빠지자 이야기가 달리기 시작했다. "이 작품은 끝이 제일 좋다"라는 말이 오래 따라다녔다.' },
          onFail: { effects: { mental: -3 }, result: '마지막 화에서 여덟 명의 사연이 한꺼번에 풀렸다. 독자가 물었다. "우체부 아저씨는요?" 잊고 있었다.' } } },
      { label: '남은 이야기를 혼자 이어 그린다', effects: { mental: 2, bond: 2, money: -200, health: -1 }, result: '정식 연재가 끝난 뒤에도 매달 한 화씩 내 계정에 올렸다. 끝까지 온 사람은 구백 명이었다. 우체부 아저씨도 행복해졌다.' },
      { label: '"주인공은 잠에서 깼다"로 끝낸다', effects: { mental: -2, fame: -3 }, result: '댓글 창이 이틀 동안 불탔다. 사흘째에는 나도 잠에서 깨고 싶었다.' }
    ]);
  wt('wt_translate', '번역할 수 없는 농담', 25, 60, 13,
    '만화가 다른 나라 말로 번역되었다. 번역가가 긴 메일을 보냈다. "\'배가 배를 타고 배를 먹는다\'를 어떻게 하면 좋을까요?" 그 화는 처음부터 끝까지 배 이야기였다.', [
      { label: '나라마다 새 농담을 같이 만든다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 7, bond: 2, money: 300 }, result: '어느 나라에서는 배가 시계가 되고 어느 나라에서는 양말이 되었다. 같은 화인데 모두 다른 데서 웃었다.' },
          onFail: { effects: { mental: -1 }, result: '석 주 동안 메일이 마흔 통 오갔다. 결국 각주가 만화보다 길어졌다.' } } },
      { label: '번역가에게 모두 맡긴다', effects: { bond: 2, mental: 1, fame: 3 }, result: '그 나라 독자들이 꼽은 최고의 농담은 내가 쓴 적 없는 것이었다. 번역가에게 과일 배 한 상자를 보냈다.' },
      { label: '그 화는 말 없이 그림으로 다시 그린다', effects: { sense: 4, health: -1 }, result: '말풍선이 하나도 없는 화가 되었다. 원래 것보다 나았다. 한국판도 바꿨다.' }
    ]);
  wt('wt_color', '자동 채색 단추', 26, 62, 14,
    '새 프로그램에는 단추를 누르면 색이 저절로 칠해지는 기능이 있었다. 이틀 걸리던 일이 2분에 끝났다. 하늘이 정말 예뻤다. 그런데 주인공의 낡은 빨간 운동화까지 새것처럼 반짝였다.', [
      { label: '하늘은 맡기고 운동화는 직접 칠한다', effects: { health: 2, sense: 2, mental: 1 }, result: '이틀이 하루로 줄었다. 남은 하루에는 운동화의 뒤축을 더 닳게 했다.' },
      { label: '채색을 맡던 사람에게 먼저 이야기한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, social: 2 }, result: '그 사람은 이제 장면마다 빛을 설계한다. 단추를 누르는 것은 그 사람이고, 어디서 멈출지 정하는 것도 그 사람이다.' },
          onFail: { effects: { bond: -2, mental: -2 }, result: '"그럼 저는 이제…" 뒷말을 듣고 나서야 내가 무슨 말을 꺼냈는지 알았다.' } } },
      { label: '단추를 쓰지 않는다', effects: { health: -2, sense: 2, mental: 1 }, result: '여전히 이틀이 걸렸다. "이 만화는 색에서 손때가 느껴져요"라는 댓글을 저장해 두었다.' }
    ]);
  wt('wt_waiting', '마지막 화를 기다리는 사람', 26, 66, 16,
    '긴 메일이 왔다. 큰 수술을 앞둔 독자였다. "부탁이 있어요. 결말을 미리 알 수 있을까요? 혹시 몰라서요." 마지막 화까지는 아직 반년이 남아 있었다. 나도 결말을 다 정하지 못했다.', [
      { label: '결말을 정해서 그 사람에게만 보낸다', effects: { bond: 5, mental: 2, sense: 2 }, result: '한 사람을 위해 열두 칸을 그렸다. 반년 뒤 마지막 화의 첫 댓글은 그 사람이었다. "알고 봐도 좋네요."' },
      { label: '"끝까지 같이 봐요"라고 답한다', effects: { bond: 4, mental: 3 }, result: '매주 금요일 짧은 메일이 왔다. "이번 주도 봤어요." 병원 창문, 집 창문, 나중에는 바다 사진이 함께 왔다.' },
      { label: '그 사람을 닮은 인물을 만화에 넣는다', check: { id: 'check_wt_story',
          onSuccess: { effects: { bond: 4, fame: 4, mental: 3 }, result: '수술을 앞두고도 농담을 하는 사람이었다. 독자들이 그 인물을 제일 좋아했다. 메일이 왔다. "저 이렇게 안 웃긴데요."' },
          onFail: { effects: { bond: 1, mental: -1 }, result: '조심스럽게 그리다 보니 착하기만 한 사람이 되었다. "저는 좀 더 못됐어요"라는 답이 왔다.' } } }
    ]);
  wt('wt_gap', '연재가 끝난 금요일', 26, 64, 15,
    '5년 동안 그린 만화가 끝났다. 금요일 밤 열한 시가 되자 저절로 컴퓨터 앞에 앉았다. 할 일이 없었다. 원고료도 이번 달이 마지막이었다. 주인공이 이사 간 집 같았다.', [
      { label: '새 이야기를 준비한다', check: { id: 'check_webtoon',
          onSuccess: { effects: { money: 800, fame: 5, mental: 2 }, result: '여덟 달 만에 돌아왔다. 1화에 예전 주인공이 지나가는 사람으로 나왔다. 독자들이 먼저 찾아냈다.' },
          onFail: { effects: { money: -300, mental: -3 }, result: '세 번 거절당했다. "전작이 워낙 좋아서요." 나의 경쟁자는 나였다.' } } },
      { label: '짐을 싸서 한 달 여행을 간다 (300만원)', effects: { money: -300, health: 2, mental: 6, sense: 1 }, result: '금요일 밤 열한 시에 파도 소리를 들었다. 세 번째 금요일이 되어서야 시계를 보지 않았다.' },
      { label: '1화부터 다시 읽는다', effects: { mental: 4, sense: 2 }, result: '처음에는 손이 이상했고 뒤로 갈수록 나아졌다. 다 읽으니 아침이었다. 모르는 사람이 그린 것처럼 재미있었다.' }
    ], { stageYears: { min: 5 } });
  wt('wt_seat', '옆자리의 독자', 23, 60, 15,
    '지하철 옆자리 사람이 내 만화를 보고 있었다. 오늘 아침에 올라간 화였다. 곧 내가 제일 공들인 농담이 나올 차례였다. 엄지손가락이 천천히 올라갔다. 내릴 역이 지나가고 있었다.', [
      { label: '웃는지 보려고 계속 타고 간다', effects: { mental: 4, sense: 1 }, result: '농담에서는 웃지 않았다. 아무 생각 없이 그린 고양이 꼬리에서 크게 웃었다. 두 정거장을 더 가서 내렸다.' },
      { label: '"그거 재밌어요?"라고 묻는다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 2, mental: 4, social: 1 }, result: '"처음엔 별로인데 30화부터 진짜예요." 30화까지 무슨 일이 있었는지 집에 와서 다시 보았다.' },
          onFail: { effects: { mental: -2 }, result: '"그냥 습관이에요." 그 사람은 이어폰을 꼈다. 습관도 좋은 말이라고 생각하기로 했다.' } } },
      { label: '제 역에서 내린다', effects: { mental: 2 }, result: '계단을 오르는데 뒤에서 웃음소리가 들린 것 같았다. 그렇게 믿기로 했다.' }
    ]);
  wt('wt_kid', '작가의 말에 나온 아이', 27, 62, 40,
    '작가의 말에 아이 이야기를 몇 번 적었다. 이를 뽑은 일, 받아쓰기 30점 받은 일. 독자들이 무척 좋아했다. 어느 날 아이가 학교에서 돌아와 가방을 내려놓지 않고 말했다. "애들이 나 30점인 거 다 알아."', [
      { label: '미안하다고 하고 모두 지운다', effects: { bond: 5, mental: 1 }, result: '"앞으로는 먼저 물어볼게." 아이가 조건을 달았다. "90점 넘으면 써도 돼." 아직 쓴 적이 없다.' },
      { label: '아이에게 작가의 말을 한 번 맡긴다', effects: { bond: 4, fame: 2 }, result: '"우리 집 작가는 양말을 거꾸로 신고 잔다." 그 주의 작가의 말이 본편보다 많이 읽혔다. 공평했다.' },
      { label: '내 받아쓰기 점수도 공개한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, mental: 2 }, result: '본가에서 찾은 시험지는 20점이었다. 아이가 다음 날 친구들에게 자랑했다. "내가 10점 이겼어."' },
          onFail: { effects: { bond: -1, mental: -1 }, result: '"그게 무슨 상관이야." 아이 방문이 닫혔다. 문 앞에 간식을 두고 작가의 말을 지웠다.' } } }
    ], { kidAge: [7, 15] });
  wt('wt_paper', '책장에 꽂힌 만화', 34, 68, 22,
    '첫 만화를 실었던 플랫폼이 문을 닫는다고 했다. 다음 달이면 화면에서 모두 사라진다. 그 만화를 그리던 해의 나도 함께 지워지는 것 같았다. 원본 파일은 고장 난 컴퓨터 안에 있었다.', [
      { label: '종이책으로 펴낸다 (500만원)', check: { id: 'check_wt_story',
          onSuccess: { effects: { money: 300, fame: 5, mental: 4 }, milestone: { icon: '📚', text: '사라질 뻔한 첫 만화를 종이책으로 남겼다' }, result: '옛 독자 이천 명이 먼저 주문했다. 들인 돈이 돌아왔다. 책은 생각보다 무거웠다. 화면에서는 몰랐던 무게였다.' },
          onFail: { effects: { money: -500, mental: 2 }, milestone: { icon: '📚', text: '사라질 뻔한 첫 만화를 종이책으로 남겼다' }, result: '세로로 긴 만화를 종이에 맞추느라 칸을 다 잘랐다. 많이 팔리지는 않았다. 그래도 책장에 꽂혀 있다.' } } },
      { label: '독자들에게 마지막 날을 알린다', effects: { bond: 4, mental: 2 }, result: '마지막 날 밤 댓글 창에 사람들이 모였다. "여기서 중학교를 보냈어요." 자정에 화면이 하얘졌다. 다들 한동안 나가지 않았다.' },
      { label: '고장 난 컴퓨터를 고친다 (40만원)', effects: { money: -40, mental: 3, sense: 1 }, result: '파일이 살아났다. 올리지 않은 화가 한 편 섞여 있었다. 그때의 내가 부끄러워서 숨긴 화였다. 제일 좋았다.' }
    ], { stageYears: { min: 12 } });
  wt('wt_last', '마지막 칸', 69, 69, 1,
    '마지막 만화의 마지막 칸이 남았다. 그동안 그린 칸을 세어 보니 십만 개쯤 되었다. 딱 한 칸이 비어 있었다. 밖에서는 새벽 첫차가 지나갔다.', [
      { label: '주인공이 손을 흔드는 모습을 그린다', effects: { mental: 6, bond: 2 }, milestone: { icon: '📱', text: '손을 흔드는 마지막 칸으로 연재를 마쳤다' }, result: '독자를 향해 흔드는 손인데 그리고 보니 나를 보고 있었다. 나도 손을 흔들었다.' },
      { label: '빈칸으로 남긴다', effects: { sense: 3, mental: 5 }, milestone: { icon: '📱', text: '마지막 칸을 비워 두고 연재를 마쳤다' }, result: '독자들이 저마다의 마지막을 그려 올렸다. 만 개가 넘었다. 하나도 같은 것이 없었다.' },
      { label: '첫 화의 첫 칸을 다시 그린다', effects: { mental: 6, fame: 2 }, milestone: { icon: '📱', text: '첫 칸을 다시 그리며 연재를 마쳤다' }, result: '같은 방, 같은 창문, 같은 사람. 선만 조금 느려졌다. 나란히 놓으니 한 사람의 얼굴이었다.' }
    ], null, true);

  // ── 출신별 ──
  const from = (stage, key, id, title, ageMin, ageMax, weight, text, choices, cond) => add(stage, id, title, ageMin, ageMax, weight, text, choices,
    Object.assign(key === 'artist' ? { flags: { has: ['proPivot'], not: ['drFrom', 'alFrom', 'inService'] } } : { flagIs: { alFrom: key } }, cond));
  // 작가 출신
  from('teacher', 'artist', 'at_ar_poster', '도록 속의 이름', 24, 62, 22,
    '학생이 헌책방에서 전시 도록을 사 왔다. 여러 작가의 그림이 실린 얇은 책이었다. 44쪽에 내 이름이 있었다. "이거 선생님이에요? 선생님 진짜 화가였어요?" "였어요"라는 말이 귀에 남았다.', [
      { label: '그때 이야기를 들려준다', effects: { bond: 4, mental: 2 }, result: '난방이 안 되던 작업실, 안 팔린 그림, 딱 한 번 본 빨간 스티커. 아이들은 안 팔린 이야기를 제일 좋아했다.' },
      { label: '44쪽의 그림을 함께 따라 그린다', check: { id: 'check_at_teach',
          onSuccess: { effects: { sense: 3, bond: 2, mental: 2 }, result: '열 명이 열 가지로 그렸다. 그중 하나는 내가 그때 정말 그리고 싶었던 것에 더 가까웠다.' },
          onFail: { effects: { mental: -1 }, result: '"선생님, 이거 왜 이렇게 어두워요?" 그때는 어두운 줄 몰랐다.' } } },
      { label: '"지금도 화가야"라고 답한다', effects: { mental: 4, sense: 2 }, result: '말해 놓고 나니 그려야 했다. 그날 밤 오랜만에 캔버스를 주문했다.' }
    ]);
  from('teacher', 'artist', 'at_ar_show', '제자의 개인전', 30, 66, 20,
    '가르쳤던 학생이 개인전을 열었다. 내가 끝내 열지 못한 큰 전시장이었다. 축하하는 마음과 다른 마음이 같은 문으로 들어왔다. 제자가 멀리서 손을 흔들었다.', [
      { label: '제일 큰 그림 앞에 오래 선다', effects: { mental: 4, bond: 2 }, result: '왼쪽 아래의 붓질이 익숙했다. 내가 가르친 버릇이었다. 저 큰 벽에 내 것도 조금은 걸려 있었다.' },
      { label: '"부럽다"라고 솔직히 말한다', effects: { bond: 5, mental: 2 }, result: '제자가 웃다가 말했다. "저는 선생님 수요일 반이 부러웠어요. 저는 이제 같이 그릴 사람이 없거든요."' },
      { label: '방명록에만 이름을 남기고 나온다', effects: { mental: -1 }, result: '역에 도착하기 전에 전화가 왔다. "선생님, 왜 그냥 가셨어요. 거기 계세요." 제자가 뛰어왔다.' }
    ], { stageYears: { min: 5 } });
  from('webtoon', 'artist', 'wt_ar_gallery', '액자가 없는 그림', 24, 60, 22,
    '전시회에서는 하루에 서른 명이 내 그림을 보았다. 첫 화를 올리자 하루에 삼만 명이 보았다. 대신 한 사람이 한 칸을 보는 시간은 1초였다. 사흘 그린 배경도 1초였다.', [
      { label: '1초 안에 보이게 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 5, sense: 2 }, result: '덜어 내고 덜어 냈다. 어느 칸에서 사람들의 손가락이 멈췄다. 처음으로 3초였다.' },
          onFail: { effects: { mental: -2 }, result: '덜어 내다 보니 내 그림이 아닌 것 같았다. 그날은 빈 하늘만 세 칸 그렸다.' } } },
      { label: '한 화에 한 칸은 사흘을 들인다', effects: { sense: 3, health: -2, mental: 2 }, result: '"이 칸 배경 화면으로 쓰고 있어요." 액자는 없지만 주머니에 넣고 다니는 그림이 되었다.' },
      { label: '원화를 작은 전시장에 건다', effects: { fame: 3, bond: 2, money: -100 }, result: '독자들이 줄을 서서 한 칸 앞에 5분씩 서 있었다. 두 세계의 시간이 처음으로 같아졌다.' }
    ]);
  // 다니던 학원
  from('teacher', 'alum', 'at_al_desk', '내가 앉던 자리', 22, 50, 24,
    '새로 온 아이가 창가 세 번째 자리에 앉았다. 내가 다닐 때 앉던 자리였다. 책상 모서리에 아직 내가 파 놓은 작은 별이 있었다. 아이가 그 별을 손톱으로 만지고 있었다.', [
      { label: '"그거 내가 팠어"라고 말한다', effects: { bond: 4, mental: 2 }, result: '아이가 나를 다시 보았다. 다음 날 별 옆에 작은 달이 생겼다. 못 본 척했다.' },
      { label: '그때 내가 듣고 싶던 말을 해 준다', check: { id: 'check_at_teach',
          onSuccess: { effects: { mental: 5, bond: 2 }, result: '"천천히 해도 돼." 아이의 어깨가 내려갔다. 이상하게 내 어깨도 내려갔다.' },
          onFail: { effects: { mental: -1 }, result: '"천천히 하면 혼나는데요." 이 아이에게 필요한 말은 다른 말이었다.' } } },
      { label: '별을 사포로 지운다', effects: { mental: -1, study: 1 }, result: '지우고 나니 자리가 환해졌다. 아이가 물었다. "어, 별 어디 갔어요?"' }
    ]);
  from('teacher', 'alum', 'at_al_record', '원장님의 수첩', 24, 58, 20,
    '창고를 정리하다가 원장님의 오래된 수첩을 보았다. 학생마다 한 줄씩 적혀 있었다. 내 이름 옆에는 이렇게 적혀 있었다. "손은 느림. 눈이 좋음. 울면 사탕 말고 물을 줄 것."', [
      { label: '나도 수첩을 만든다', effects: { bond: 3, study: 2, mental: 2 }, result: '"웃을 때 그림도 웃음." "배고프면 선이 굵어짐." 한 달 만에 아이들이 다르게 보였다.' },
      { label: '원장님께 물을 한 잔 드린다', effects: { bond: 5, mental: 2 }, result: '원장님이 물을 받아 들고 한참 있다가 웃으셨다. "그걸 봤구나."' },
      { label: '"손은 느림"을 오래 들여다본다', effects: { sense: 2, mental: 1 }, result: '지금도 느리다. 느린 손을 가진 아이가 오면 제일 먼저 알아보게 되었다.' }
    ]);
  // 주민센터
  from('teacher', 'center', 'at_ce_degree', '"어디 나오셨어요?"', 23, 54, 24,
    '상담을 온 보호자가 벽을 둘러보았다. 다른 강사들의 벽에는 졸업장이 있었다. 내 벽에는 주민센터 아이들이 그려 준 상장이 있었다. "미술상. 선생님은 물을 잘 갈아 줍니다." 보호자가 물었다. "선생님은 어디 나오셨어요?"', [
      { label: '상장을 가리킨다', check: { id: 'check_at_teach',
          onSuccess: { effects: { social: 3, mental: 4 }, result: '보호자가 상장을 끝까지 읽었다. "물을 잘 갈아 주신다고요." 아이는 그날 등록했다. 물을 제일 많이 쓰는 아이였다.' },
          onFail: { effects: { mental: -3 }, result: '"아, 네." 보호자는 옆 반의 시간표를 물었다. 상장이 조금 비뚤어져 있어서 바로 걸었다.' } } },
      { label: '야간 과정에서 아동 미술을 공부한다 (200만원)', effects: { money: -200, study: 4, mental: 1 }, result: '배우면서 이름을 알게 된 것들이 많았다. 이미 토요일마다 하고 있던 일들이었다.' },
      { label: '한 번 수업을 보고 정하시라고 한다', effects: { bond: 2, social: 1 }, result: '보호자는 맨 뒤에 앉아 있다가 어느새 붓을 들고 있었다. 둘 다 등록했다.' }
    ]);
  from('teacher', 'center', 'at_ce_saturday', '아직 붙어 있는 종이', 24, 60, 20,
    '오랜만에 주민센터에 갔더니 그 종이가 다시 붙어 있었다. "어린이 토요 미술 교실, 도와주실 분." 모서리가 똑같이 말려 있었다. 이제 토요일은 내 수업이 제일 많은 날이었다.', [
      { label: '한 달에 한 번은 간다', effects: { bond: 5, health: -1, mental: 3 }, result: '첫 교실의 막내가 키가 나만 해져서 물통을 나르고 있었다. "저도 도와주실 분이에요."' },
      { label: '학원 학생들과 함께 간다', check: { id: 'check_at_teach',
          onSuccess: { effects: { bond: 4, social: 3 }, result: '열다섯 살 선생님 네 명이 생겼다. 아이들은 나보다 그 선생님들을 더 좋아했다. 종이를 뗐다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '학생들끼리 떠들다가 시간이 다 갔다. 그래도 다음 달에 두 명이 또 가겠다고 했다.' } } },
      { label: '종이를 새로 그려서 붙인다', effects: { sense: 2, bond: 2 }, result: '글자 대신 그림으로 그렸다. 일주일 만에 전화가 세 통 왔다고 했다.' }
    ]);
  // 게시판
  from('webtoon', 'board', 'wt_bo_first', '첫 댓글의 주인', 22, 58, 24,
    '사인회에 온 사람이 종이를 내밀었다. 맨 처음 게시판에 올린 여덟 컷을 인쇄한 것이었다. "\'다음 화 언제 나와요\'라고 쓴 사람이 저예요." 그 한 줄이 아니었으면 2화는 없었을 것이다.', [
      { label: '그 사람에게 다음 화를 직접 건넨다', effects: { bond: 5, mental: 5 }, result: '아직 올리지 않은 원고를 보여 주었다. 다 읽은 그 사람이 말했다. "다음 화 언제 나와요?" 둘이 한참 웃었다.' },
      { label: '왜 그 댓글을 달았는지 묻는다', effects: { mental: 3, bond: 3 }, result: '"심심해서요." 인생이 바뀐 이유치고는 가벼워서 마음에 들었다.' },
      { label: '나도 게시판에 가서 댓글을 단다', effects: { bond: 4, sense: 1 }, result: '조회수가 열둘인 만화에 적었다. "다음 화 언제 나와요?" 그날 밤 2화가 올라왔다.' }
    ]);
  from('webtoon', 'board', 'wt_bo_old', '지우고 싶은 첫 화', 23, 56, 20,
    '독자들이 내 첫 게시판 만화를 찾아냈다. 손가락이 네 개였다가 여섯 개였다가 했다. "작가님도 이런 시절이 있었네요." 놀리는 말인지 응원인지 알 수 없는 댓글이 이천 개였다.', [
      { label: '그대로 둔다', effects: { mental: 4, fame: 2 }, result: '"저 내일부터 만화 그립니다." 이천한 번째 댓글이었다. 손가락 여섯 개가 처음으로 자랑스러웠다.' },
      { label: '같은 장면을 지금 다시 그린다', check: { id: 'check_draw',
          onSuccess: { effects: { fame: 5, sense: 2 }, result: '두 장을 나란히 올렸다. 손가락은 다섯 개가 되었다. 그런데 표정은 예전 것이 더 좋았다.' },
          onFail: { effects: { mental: -1 }, result: '더 잘 그렸는데 덜 재미있었다. 무엇이 빠졌는지 일주일을 생각했다.' } } },
      { label: '몰래 지운다', effects: { mental: -2 }, result: '이미 백 군데에 퍼져 있었다. "지운 것도 귀엽다"라는 말이 붙어서.' }
    ]);
  // 이야기를 쓰던 사람
  from('webtoon', 'story', 'wt_st_review', '"그림만 빼면"', 23, 54, 24,
    '기사에 내 만화가 실렸다. "그림만 빼면 흠잡을 데 없는 작품." 칭찬인 줄 알고 캡처했다가 다시 읽었다. 주인공의 손은 아직도 주머니에 들어가 있을 때가 많았다.', [
      { label: '손이 나오는 화를 그린다', check: { id: 'check_draw',
          onSuccess: { effects: { fame: 5, sense: 3, mental: 3 }, result: '두 사람이 처음 손을 잡는 화였다. 서툰 손이라서 더 떨려 보였다. 댓글에 "그림을 빼면 안 되겠네"라고 적혔다.' },
          onFail: { effects: { mental: -1 }, result: '"저 장갑 예쁘네요." 맨손이었다. 다음 화에서 정말 장갑을 벗는 장면을 넣었다.' } } },
      { label: '이야기가 보이는 화로 답한다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 6, mental: 3 }, result: '두 사람이 식탁에서 말만 하는 화였다. 배경은 식탁 하나였다. "대사 때문에 잠을 못 잤다"라는 댓글이 달렸다.' },
          onFail: { effects: { mental: -1 }, result: '말풍선이 너무 커서 그림을 다 가렸다. 그림만 빼는 데는 성공했다.' } } },
      { label: '기사를 액자에 넣어 건다', effects: { mental: 4, social: 1 }, result: '"그림만 빼면" 부분을 노란색으로 칠했다. 그릴 때마다 보였다. 이상하게 힘이 났다.' }
    ]);
  from('webtoon', 'story', 'wt_st_line', '"그는 슬펐다"', 24, 58, 20,
    '대본에 "그는 말할 수 없이 슬펐다"라고 적어 두었다. 막상 그리려니 슬픈 얼굴이 나오지 않았다. 지우고 또 지우다가, 혼자 사는 그가 두 사람분의 밥을 푸는 모습을 그렸다. 문장이 필요 없어졌다.', [
      { label: '그 문장을 지운다', effects: { sense: 4, mental: 2 }, result: '그 뒤로 대본이 점점 짧아졌다. 어느 화는 "비가 온다" 한 줄이었다. 제일 좋은 화였다.' },
      { label: '아까워서 그림 아래에 넣는다', effects: { mental: -1, study: 1 }, result: '넣고 보니 밥솥이 하는 말 같았다. 올리기 5분 전에 다시 뺐다.' },
      { label: '지운 문장들을 모아 책으로 낸다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 4, money: 400, mental: 3 }, result: '그림 옆에 있었을 뻔한 문장들이었다. 독자들이 어느 칸의 문장인지 맞히며 읽었다.' },
          onFail: { effects: { money: -50, mental: 1 }, result: '이백 권을 찍어 백여든 권이 남았다. 이사할 때 제일 무거운 상자가 되었다.' } } }
    ]);
  // 회사원
  from('webtoon', 'office', 'wt_of_monday', '월요일이 없는 사람', 24, 52, 24,
    '회사를 그만두고 나니 월요일이 사라졌다. 좋았는데 문제가 생겼다. 내 만화는 회사 이야기였다. 석 달이 지나자 소재가 떨어졌다. 식빵은 출근한 지 오래되어 말라 가고 있었다.', [
      { label: '예전 동료들과 점심을 먹는다', effects: { bond: 4, money: -10, sense: 1 }, result: '한 시간 만에 열두 화 분량이 나왔다. 다들 밥값 대신 자기를 잘생긴 동물로 그려 달라고 했다.' },
      { label: '단기로 다시 회사에 다녀 본다 (300만원)', effects: { money: 300, health: -1, sense: 2 }, result: '이틀 만에 소재가 넘쳤고 나흘 만에 왜 그만뒀는지 생각났다.' },
      { label: '식빵이 퇴사하는 이야기를 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 7, mental: 3 }, result: '식빵이 사원증을 반납하던 화에 댓글이 만 개 달렸다. 다음 날 출근길에 다들 조금 울었다고 했다.' },
          onFail: { effects: { fame: -2, mental: -2 }, result: '"저는 아직 다니는데 식빵만 나갔네요." 독자들이 배신감을 느꼈다. 식빵은 두 달 만에 재입사했다.' } } }
    ]);
  from('webtoon', 'office', 'wt_of_raccoon', '너구리의 퇴직', 26, 60, 20,
    '만화 속 너구리의 모델이었던 부장님에게서 전화가 왔다. "나 이번 달에 퇴직해." 잠깐 조용하더니 물었다. "너구리는… 어떻게 되나?" 만화 속 너구리는 아직 한창 회식을 하고 있었다.', [
      { label: '너구리의 퇴직 날을 그린다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 6, bond: 5, mental: 3 }, result: '너구리는 빈 상자를 들고 나가다가 화분 하나만 챙겼다. 부장님이 실제로 그렇게 했다. 온 회사가 그 화를 벽에 붙였다.' },
          onFail: { effects: { bond: 2 }, result: '너무 슬프게 그려서 부장님이 전화했다. "나 안 죽었어. 낚시 다녀."' } } },
      { label: '너구리는 영원히 다니게 한다', effects: { bond: 3, mental: 2 }, result: '부장님은 월요일 아침마다 만화를 본다고 했다. "쟤는 아직도 출근하네." 웃음소리가 편안했다.' },
      { label: '퇴직 파티에 너구리 탈을 쓰고 간다', effects: { bond: 5, social: 2, health: -1 }, result: '너구리 둘이 나란히 사진을 찍었다. 누가 부장님인지 아무도 헷갈리지 않았다. 탈을 쓴 쪽이 말랐다.' }
    ]);
  // 일러스트레이터
  from('webtoon', 'illust', 'wt_il_count', '한 장과 예순 장', 25, 54, 24,
    '예전에는 일주일에 한 장을 그렸다. 지금은 일주일에 예순 칸이었다. 다섯 번째 칸까지는 내 그림이었고 쉰 번째 칸부터는 누구의 그림인지 몰랐다. 편집자는 "다 예뻐요"라고만 했다.', [
      { label: '힘줄 칸과 뺄 칸을 나눈다', check: { id: 'check_wt_story',
          onSuccess: { effects: { sense: 3, fame: 4, health: 1 }, result: '쉰여섯 칸을 쉽게 그리자 네 칸이 빛났다. 한 장을 그릴 때는 몰랐던 일이었다.' },
          onFail: { effects: { mental: -2 }, result: '뺀 칸이 하필 주인공이 고백하는 칸이었다. 주인공의 코가 없었다.' } } },
      { label: '예순 칸을 모두 한 장처럼 그린다', effects: { sense: 2, fame: 3, health: -4 }, result: '"매 화가 전시회"라는 말을 들었다. 전시회는 원래 일주일에 한 번 열리지 않는다.' },
      { label: '2주에 한 번으로 바꿔 달라고 한다', effects: { health: 3, mental: 3, money: -300 }, result: '원고료는 절반이 되었고 잠은 두 배가 되었다. 그림 속 사람들도 혈색이 좋아졌다.' }
    ]);
  from('webtoon', 'illust', 'wt_il_stop', '정류장의 그 사람', 26, 60, 20,
    '첫 그림에서 비 오는 정류장에 서 있던 사람이 어느새 200화를 걸어왔다. 예전 그림을 산 사람이 편지를 보냈다. "거실에 걸린 그 사람이 요즘 어디쯤 있는지 매주 확인하고 있어요."', [
      { label: '주인공을 그 정류장에 다시 데려간다', check: { id: 'check_wt_story',
          onSuccess: { effects: { fame: 6, mental: 4 }, result: '이번에는 맑은 날이었다. 버스가 왔고, 주인공은 다른 사람에게 자리를 비켜 주었다. 편지가 또 왔다. "거실이 환해졌어요."' },
          onFail: { effects: { mental: -1 }, result: '200화 동안 정류장의 모양을 잊고 있었다. 의자가 세 개에서 두 개가 되어 있었다.' } } },
      { label: '그 집 거실로 작은 그림을 보낸다', effects: { bond: 5, mental: 2 }, result: '우산을 접은 모습을 그려 보냈다. 두 그림 사이에 시계를 걸었다는 사진이 왔다.' },
      { label: '답장에 "거의 다 왔어요"라고 쓴다', effects: { mental: 3, bond: 2 }, result: '쓰고 보니 나에게도 하는 말이었다. 마지막 화까지 스무 편이 남아 있었다.' }
    ], { stageYears: { min: 4 } });
})(window.GAME_DATA.events);
