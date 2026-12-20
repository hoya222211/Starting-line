// 일러스트레이터(il_)·디자이너(ds_)가 되는 길과 생활 (v1.50). 예전엔 붓을 놓은 작가만 될 수 있었고 전용 이벤트가 없었다.
// - 일러스트레이터: 그림 계정(sns) · 친구의 책(friend, 그림을 배운 적이 있는 사람) · 작가 출신(proPivot, drFrom 없음)
// - 디자이너: 발표 자료를 만들던 회사원(ppt) · 디자인과 졸업(major) · 회사 디자인 직무에서 독립(studio) · 작가 출신
// - sns·friend·ppt·major 는 이름 없는 단계(unknown)로 시작해 3년마다 판정. 이름·수입은 data/pro.js 의 unknown
// - 이어지는 이야기: 캐릭터의 권리를 통째로 넘기면 5년 뒤부터 '버스를 탄 오리', 해지 버튼을 숨기면 3년 뒤부터 '이모의 전화'
// - 금액·목표치는 모두 게임 값. 실제 회사·작품·상품은 쓰지 않는다 (14장 규칙 5·8)
(function (E) {
  const FREE = window.GAME_DATA.freeAdult;   // events_showbiz.js
  const ADULT = [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }];
  const AGAIN = { breakAt: 3 };
  const rookie = (stage, from) => ({ startPro: { field: 'art', stage }, setFlag: { drFrom: from, unknown: true }, setFlagAge: AGAIN, effects: { mental: 4, sense: 1 } });

  // ── 들어가는 길 ──
  const entry = (id, title, ageMax, weight, text, choices, who) => E.push({ id, title, ageMin: 21, ageMax, route: [], weight, once: true, text, choices,
    condition: Object.assign({}, FREE, { anyOf: ADULT.flatMap(a => who.map(w => Object.assign({}, a, w, { flags: { has: [].concat((a.flags || {}).has || [], (w.flags || {}).has || []) } }))) }) });
  entry('dr_in_sns', '하루 한 장', 35, 16,
    '자기 전에 그린 그림을 하루 한 장씩 올린 지 이백 일이 되었다. 점심에 뭘 먹었는지 같은 그림이었다. 모르는 사람에게서 쪽지가 왔다. "혹시 그림 의뢰도 받으세요?"', [
      { label: '받는다고 답한다', check: { id: 'check_dr_first',
          onSuccess: Object.assign({ result: '값을 물어서 3만원이라고 했다. 이틀을 그렸다. 그래도 그림으로 번 첫 돈이라 통장을 세 번 열어 보았다.' }, rookie('illustrator', 'sns')),
          onFail: { effects: { mental: -2 }, result: '시안을 보냈더니 답이 없었다. 그날은 답장을 기다리는 사람을 그려서 올렸다.' } } },
      { label: '"그냥 취미예요"라고 답한다', effects: { mental: 2, sense: 1 }, result: '이백한 번째 그림은 그 쪽지를 받고 놀란 나였다.' }
    ], [{ hiddenTalent: ['aesthetic'] }, { sense: { min: 55 } }, { plan: ['yo_art'] }]);
  entry('dr_in_friend', '친구가 쓴 동화', 35, 24,
    '고등학교 때 같이 그림을 그리던 친구가 동화를 썼다고 했다. 작은 출판사에서 내기로 했는데 그림 그릴 사람이 없었다. "너 아직 그려?" 마지막으로 붓을 잡은 게 언제인지 생각이 나지 않았다.', [
      { label: '그려 보겠다고 한다', check: { id: 'check_dr_first',
          onSuccess: Object.assign({ result: '열여섯 장면을 그리는 데 일곱 달이 걸렸다. 책 표지에 친구 이름과 내 이름이 나란히 있었다.' }, rookie('illustrator', 'friend')),
          onFail: { effects: { bond: 2, mental: -1 }, result: '손이 마음을 따라오지 못했다. 다른 사람이 그렸고, 친구는 책을 제일 먼저 나에게 주었다.' } } },
      { label: '첫 독자가 되어 준다', effects: { bond: 3 }, result: '세 번 읽고 한 줄에 밑줄을 그어 보냈다. 책에는 그 줄이 맨 앞에 나왔다.' }
    ], [{ flags: { has: ['artTrack'] } }, { flags: { has: ['artPrep'] } }]);
  entry('dr_in_ppt', '발표 자료 장인', 36, 22,
    '회사에서 발표 자료는 늘 내 몫이 되었다. 줄을 맞추고 글자를 줄이고 색을 뺐더니 부장님이 말했다. "이상하네. 똑같은 내용인데 왜 네가 만들면 통과되지?" 그날 밤 디자인 수업을 검색했다.', [
      { label: '저녁 수업을 듣고 디자인 회사에 지원한다 (120만원)', check: { id: 'check_dr_first',
          onSuccess: Object.assign({ result: '포트폴리오 첫 장은 우리 동네 버스 시간표를 다시 그린 것이었다. 면접관이 그 장에서 오래 멈췄다.' }, rookie('designer', 'ppt'), { effects: { money: -120, mental: 3, sense: 1 } }),
          onFail: { effects: { money: -120, study: 2 }, result: '"감각은 있는데 경력이 없네요." 다음 날 회사에서 발표 자료를 만들었다. 이번엔 정말 예뻤다.' } } },
      { label: '지금 자리에서 잘 써먹는다', effects: { social: 2, mental: 1 }, result: '부탁하는 사람이 아홉 명으로 늘었다. 커피는 한동안 사 먹지 않아도 됐다.' }
    ], [{ jobKind: ['company'], sense: { min: 45 } }, { jobKind: ['company'], hiddenTalent: ['aesthetic'] }]);
  entry('dr_in_major', '졸업 전시의 명함', 32, 34,
    '졸업 전시 때 받은 명함이 지갑에서 나왔다. 직원이 네 명인 디자인 스튜디오였다. 뒷면에 손글씨로 적혀 있었다. "자리가 나면 연락할게요." 전화가 온 것은 그걸 거의 잊었을 때였다.', [
      { label: '면접을 보러 간다', check: { id: 'check_dr_first',
          onSuccess: Object.assign({ result: '면접 질문은 하나였다. "요즘 제일 거슬리는 간판이 뭐예요?" 40분을 이야기했다.' }, rookie('designer', 'major')),
          onFail: { effects: { mental: -2 }, result: '거슬리는 간판을 묻기에 이 스튜디오의 간판이라고 했다. 대표가 직접 만든 것이었다.' } } },
      { label: '하던 일을 계속한다', effects: { mental: 1 }, result: '명함은 책갈피가 되었다. 종이가 좋아서 오래 갔다.' }
    ], [{ flagIs: { major: 'design' } }]);
  // 회사의 디자인 직무에서 독립 (경력이 있으니 이름 없는 단계를 거치지 않는다)
  E.push({ id: 'dr_in_studio', title: '내 이름의 스튜디오', ageMin: 30, ageMax: 52, route: [], weight: 24, once: true,
    condition: Object.assign({}, FREE, { jobKind: ['company'], jobYears: { min: 5 }, flagIs: { jobRole: 'design' } }),
    text: '퇴근길에 예전 거래처 사람이 말했다. "회사 말고, 그쪽한테 맡기고 싶은데요." 집에 와서 스튜디오 이름을 열두 개 적었다. 열두 개 다 마음에 들지 않았다.',
    choices: [
      { label: '회사를 나와 스튜디오를 연다 (1,000만원)', check: { id: 'check_stream_deal',
          onSuccess: { startPro: { field: 'art', stage: 'designer' }, setFlag: { drFrom: 'studio' }, effects: { money: -1000, mental: 4, fame: 3 }, result: '이름은 결국 내 이름으로 했다. 첫날 직원도 나, 대표도 나, 화분에 물 주는 사람도 나였다.' },
          onFail: { effects: { mental: -2 }, result: '견적서를 보낸 세 곳이 모두 "내년에"라고 했다. 사직서는 아직 서랍에 있었다.' } } },
      { label: '주말에만 조금씩 해 본다 (200만원)', effects: { money: 200, health: -2 }, result: '토요일의 나는 월요일의 나보다 일을 잘했다. 일요일의 나는 누워 있었다.' },
      { label: '회사에 남는다', effects: { mental: 2 }, result: '열두 개의 이름 중 하나는 나중에 고양이에게 붙였다.' }
    ] });

  // ── 공통 도우미. KNOWN: 이름이 알려진 뒤에만 ──
  const KNOWN = ['il_company', 'il_library', 'il_class', 'ds_weekend', 'ds_jury', 'ds_junior', 'ds_launch'];
  const add = (stage, id, title, ageMin, ageMax, weight, text, choices, cond, forced) => E.push({ id, title, ageMin, ageMax, route: ['art'], weight, forced: !!forced, once: true, text, choices,
    condition: Object.assign({ pro: { field: 'art', stage: [stage] }, flags: { not: KNOWN.includes(id) ? ['inService', 'unknown'] : ['inService'] } }, cond) });
  const breakEv = (stage, id, title, text, choices) => E.push({ id, title, ageMin: 20, ageMax: 68, route: ['art'], forced: true, weight: 1, once: false, text, choices,
    condition: { pro: { field: 'art', stage: [stage] }, ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } } });

  // ════ 일러스트레이터 ════
  const il = (...a) => add('illustrator', ...a);
  breakEv('illustrator', 'il_break', '이름이 적히는 그림',
    ['이름 있는 출판사에서 표지 그림 시안을 부탁했다. 후보는 세 명이었다. 지금까지 내 그림 옆에 내 이름이 적힌 적은 거의 없었다.',
      '지난번에 떨어졌던 출판사에서 다시 연락이 왔다. "그때 그림이 자꾸 생각나서요." 떨어뜨린 사람도 그 사람이었다.',
      '이번에는 잡지 한 권의 그림을 모두 맡을 사람을 찾는다고 했다. 포트폴리오가 어느새 세 권이 되어 있었다.'], [
      { label: '시안을 보낸다', setFlagAge: AGAIN, check: { id: 'check_draw',
          onSuccess: { setFlag: { unknown: false }, effects: { fame: 8, mental: 6 }, milestone: { icon: '✏️', text: '표지에 그린 사람 이름이 실렸다' }, result: '서점에서 책을 집어 들고 날개를 펼쳤다. "그림" 옆에 내 이름이 있었다. 옆 사람에게 보여 줄 뻔했다.' },
          onFail: { effects: { mental: -3 }, result: '다른 사람의 그림이 표지가 되었다. 서점에서 보니 정말 좋아서 할 말이 없었다.' } } },
      { label: '작은 의뢰를 더 많이 받는다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, sense: 1, health: -1 }, result: '전단지 속 웃는 사람을 한 해에 백 명 넘게 그렸다. 다들 조금씩 나를 닮아 갔다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '마지막 의뢰는 결혼식 초대장이었다. 두 사람의 얼굴을 평소보다 오래 그렸다.' }
    ]);
  il('il_brief', '"따뜻하면서 차갑게"', 21, 50, 18,
    '의뢰서에는 이렇게 적혀 있었다. "따뜻하면서도 차갑게, 화려하지만 심플하게, 아무튼 작가님 느낌대로요." 마감은 금요일이었다.', [
      { label: '전화해서 하나씩 묻는다', effects: { social: 3, mental: 1 }, result: '20분 통화 끝에 알아낸 것은 "파란색을 좋아하신다"였다. 그거면 충분했다.' },
      { label: '세 가지로 그려서 보낸다', check: { id: 'check_draw',
          onSuccess: { effects: { fame: 3, sense: 2 }, result: '"세 개 다 쓸게요." 돈도 세 번 받았다. 그런 날도 있었다.' },
          onFail: { effects: { mental: -2, health: -1 }, result: '"첫 번째의 하늘, 두 번째의 사람, 세 번째의 느낌으로 네 번째를 부탁드려요."' } } },
      { label: '내 느낌대로 그린다', effects: { sense: 3 }, result: '"바로 이거예요!" 무엇이 이거였는지는 끝까지 알 수 없었다.' }
    ]);
  il('il_rabbit', '슬픈 토끼', 22, 58, 16,
    '동화책 편집자가 메일을 보냈다. "토끼가 너무 슬퍼 보여요. 조금만 덜 슬프게 해 주세요." 이야기 속에서 토끼는 친구를 잃은 참이었다.', [
      { label: '귀의 각도만 조금 올린다', effects: { sense: 2, social: 1 }, result: '3도를 올렸다. 편집자는 "훨씬 밝네요"라고 했다. 아이들은 다 알아보았다.' },
      { label: '슬픈 채로 두자고 설득한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, mental: 2 }, result: '그 장면에서 아이를 안아 주었다는 편지가 여러 통 왔다. 편집자가 편지를 복사해 보내 주었다.' },
          onFail: { effects: { mental: -2 }, result: '토끼는 웃게 되었다. 친구를 잃고 웃는 토끼가 조금 무서웠다.' } } },
      { label: '토끼의 뒷모습을 그린다', effects: { sense: 3, fame: 1 }, result: '얼굴이 보이지 않자 읽는 사람마다 다른 표정을 떠올렸다. 그 쪽이 책에서 제일 많이 닳았다.' }
    ]);
  il('il_rights', '"모든 권리를 포함하여"', 22, 46, 18,
    '문구 회사가 내 오리 캐릭터를 마음에 들어 했다. 계약서의 금액은 지금까지 본 것 중 제일 컸다. 아래쪽에 작은 글씨가 있었다. "본 캐릭터의 모든 권리를 포함하여 일괄 양도한다."', [
      { label: '그 줄을 고치자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 400, social: 2, fame: 3 }, result: '"문구에만, 3년 동안"으로 바뀌었다. 금액은 줄었고 오리는 내 오리로 남았다.' },
          onFail: { effects: { mental: -1 }, result: '"다른 작가님들은 다 하셨는데요." 계약은 없던 일이 되었다. 오리는 책상 위에서 나를 보고 있었다.' } } },
      { label: '통째로 넘긴다 (800만원)', setFlagAge: { duckAt: 5 }, effects: { money: 800, mental: -1 }, result: '밀린 카드값과 이가 시린 것까지 한 번에 해결되었다. 오리에게 잘 가라고 했다.' },
      { label: '상담 센터에 계약서를 들고 간다', effects: { study: 2, social: 1, mental: 1 }, result: '상담사가 빨간 펜으로 네 줄을 그었다. 그 종이는 그 뒤로 모든 계약 때마다 옆에 놓았다.' }
    ]);
  il('il_rights_after', '버스를 탄 오리', 27, 66, 50,
    '버스 옆면에 내 오리가 있었다. 편의점에도, 아이들 가방에도 있었다. 오리는 이제 춤도 추었다. 나에게 온 것은 아무것도 없었다. 계약서대로였다.', [
      { label: '회사에 연락해 다시 이야기해 보자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1200, fame: 5, mental: 4 }, milestone: { icon: '🦆', text: '넘겼던 캐릭터의 원작자로 이름을 되찾았다' }, result: '담당자도 그 계약이 마음에 걸렸다고 했다. 다음 상품부터 오리 발밑에 내 이름이 작게 적혔다.' },
          onFail: { effects: { mental: -3 }, result: '"법적으로는 문제가 없습니다." 맞는 말이었다. 버스가 지나갈 때마다 번호를 보는 척했다.' } } },
      { label: '젊은 작가들에게 그 계약서 이야기를 한다', effects: { bond: 5, social: 2, mental: 2 }, result: '강의실의 스무 명이 사진을 찍어 갔다. 몇 명은 그해에 자기 캐릭터를 지켰다고 알려 왔다.' },
      { label: '새 캐릭터를 그린다', effects: { sense: 3, mental: 1 }, result: '이번에는 거위였다. 계약서의 모든 줄을 소리 내어 읽고 나서 서명했다.' }
    ], { ageReached: 'duckAt' });
  il('il_copy', '어디서 본 고양이', 22, 62, 15,
    '지하상가에서 파는 양말에 내 고양이가 있었다. 수염 하나까지 같았다. 사장님이 말했다. "이거 요즘 제일 잘 나가요. 두 켤레에 오천 원."', [
      { label: '만든 업체를 찾아 사용을 멈추게 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 300, mental: 3, social: 1 }, result: '사과문과 사용료가 왔다. 남은 양말 마흔 켤레도 왔다. 아직도 신고 있다.' },
          onFail: { effects: { mental: -3 }, result: '업체는 전화번호를 바꿨다. 다음 달에는 같은 고양이가 모자에 있었다.' } } },
      { label: '사장님께 내가 그린 거라고 말한다', effects: { bond: 2, mental: 1 }, result: '사장님이 깜짝 놀라 두 켤레를 그냥 주셨다. 며칠 뒤 업체 이름을 문자로 보내 주셨다.' },
      { label: '원본과 나란히 놓고 글을 올린다', effects: { fame: 4, mental: -1 }, result: '하루 만에 삼만 명이 봤다. 사람들은 화를 내면서 양말이 귀엽다고도 했다.' }
    ]);
  il('il_free', '"쓱쓱 그려 주면 되잖아"', 21, 60, 15,
    '오랜만에 연락한 동창이 가게 벽에 그림을 그려 달라고 했다. "너는 금방 하잖아. 쓱쓱." 돈 이야기는 끝까지 나오지 않았다. 벽은 6미터였다.', [
      { label: '견적서를 보낸다', check: { id: 'check_talk',
          onSuccess: { effects: { money: 250, social: 2 }, result: '"야, 미안. 내가 몰랐다." 동창은 제값을 냈고 커피는 평생 공짜라고 했다.' },
          onFail: { effects: { bond: -2, mental: -1 }, result: '"친구끼리 너무하네." 벽에는 스티커가 붙었다. 조금 비뚤었다.' } } },
      { label: '손바닥만 한 그림을 선물한다', effects: { bond: 3, sense: 1 }, result: '액자에 넣어 계산대 옆에 두었다고 했다. 6미터보다 그게 더 잘 보였다.' },
      { label: '사흘 동안 그려 준다', effects: { bond: 2, health: -2, mental: -1 }, result: '쓱쓱은 사흘이 걸렸다. 동창은 옆에서 보더니 조용히 봉투를 내밀었다.' }
    ]);
  il('il_emoticon', '스물네 개의 표정', 21, 52, 15,
    '이모티콘을 만들어 보기로 했다. 스물네 개가 필요했다. 기쁨, 슬픔, 화남까지는 쉬웠다. 열아홉 번째부터 사람에게 표정이 이렇게 많았나 싶었다.', [
      { label: '회사원의 하루로 채운다', check: { id: 'check_draw',
          onSuccess: { effects: { money: 700, fame: 5, mental: 2 }, result: '"네, 알겠습니다"라고 하면서 녹아내리는 그림이 제일 많이 팔렸다.' },
          onFail: { effects: { mental: -2 }, result: '심사 결과는 "미승인"이었다. 이유는 적혀 있지 않았다. 표정 하나가 더 떠올랐다.' } } },
      { label: '가족의 말버릇으로 만든다', effects: { bond: 4, sense: 1 }, result: '"밥은?"이 열 가지로 나왔다. 많이 팔리지는 않았지만 우리 집 대화방에서는 그것만 쓴다.' },
      { label: '열여덟 개에서 멈춘다', effects: { mental: 1, sense: 1 }, result: '나머지 여섯 개는 살다 보면 알게 될 것 같았다.' }
    ]);
  il('il_wrist', '선이 떨린 날', 28, 64, 15,
    '곧게 긋던 선이 떨렸다. 펜을 바꿔 봐도 떨렸다. 의사는 손목 사진을 보며 물었다. "하루에 몇 시간 그리세요?" 세어 본 적이 없었다.', [
      { label: '두 달을 쉰다', effects: { health: 4, money: -300, mental: -1 }, result: '산책하면서 눈으로 그렸다. 다시 펜을 잡은 날, 첫 선이 길게 나갔다.' },
      { label: '왼손으로 그려 본다', check: { id: 'check_draw',
          onSuccess: { effects: { sense: 4, fame: 3 }, result: '비뚤비뚤한 선이 이상하게 좋았다. 그 그림을 본 사람이 "이 느낌으로 부탁드려요"라고 했다.' },
          onFail: { effects: { mental: -1, health: 1 }, result: '왼손으로 그린 사과를 아무도 사과라고 하지 않았다. 감자라고 했다.' } } },
      { label: '파스를 붙이고 마감을 지킨다', effects: { money: 200, health: -4 }, result: '마감은 지켰다. 그 뒤로 비가 오는 날을 손목이 먼저 알았다.' }
    ]);
  il('il_blackout', '저장하지 않은 여섯 시간', 22, 56, 13,
    '마감 세 시간 전에 온 동네의 전기가 나갔다. 화면이 까매졌다. 마지막으로 저장한 것은 여섯 시간 전이었다.', [
      { label: '촛불을 켜고 종이에 그린다', check: { id: 'check_draw',
          onSuccess: { effects: { fame: 4, sense: 3 }, result: '사진으로 찍어 보냈다. 촛불 그림자까지 들어간 그 그림이 그대로 실렸다.' },
          onFail: { effects: { mental: -2 }, result: '불이 들어와서 보니 사람 손가락이 여섯 개였다.' } } },
      { label: '솔직하게 하루를 달라고 한다', effects: { social: 2, mental: 1 }, result: '"저희 동네도 정전이에요." 담당자도 같은 동네에 살고 있었다.' },
      { label: '베란다에서 깜깜한 동네를 본다', effects: { mental: 3, sense: 2 }, result: '별이 보였다. 다음 날 그린 밤하늘은 평소보다 별이 많았다.' }
    ]);
  il('il_fair', '열두 장의 엽서', 21, 54, 14,
    '그림 장터에 작은 탁자를 얻었다. 엽서 삼백 장을 찍어 갔다. 점심때까지 열두 장이 팔렸다. 옆 탁자에는 줄이 길게 서 있었다.', [
      { label: '앉은 자리에서 얼굴을 그려 준다', check: { id: 'check_draw',
          onSuccess: { effects: { money: 120, social: 3, mental: 3 }, result: '5분에 한 명씩 그렸다. 저녁에는 내 탁자에도 줄이 있었다. 마지막 손님은 옆 탁자의 작가였다.' },
          onFail: { effects: { mental: -1, social: 1 }, result: '첫 손님이 그림을 보고 물었다. "이분은 누구세요?"' } } },
      { label: '옆 탁자의 작가와 엽서를 바꾼다', effects: { bond: 4 }, result: '그 작가도 작년에는 아홉 장을 팔았다고 했다. 우리는 지금도 서로의 마감을 걱정한다.' },
      { label: '남은 엽서로 편지를 쓴다', effects: { bond: 3, mental: 2 }, result: '이백팔십팔 장이면 오래 쓸 수 있었다. 답장이 온 사람이 열두 명이었다.' }
    ]);
  il('il_letter', '곰은 왜 혼자 있어요?', 24, 66, 15,
    '삐뚤빼뚤한 글씨의 편지가 왔다. "작가님 안녕하세요. 저는 일곱 살이에요. 7쪽에 곰은 왜 혼자 있어요?" 7쪽을 펼쳐 보았다. 공간이 남아서 그려 넣은 곰이었다.', [
      { label: '곰의 이야기를 지어 답장한다', effects: { bond: 4, sense: 3 }, result: '세 장을 썼다. 한 달 뒤 또 편지가 왔다. 이번에는 곰의 친구가 그려져 있었다.' },
      { label: '다음 쇄에 친구를 그려 넣자고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 3, fame: 3, mental: 2 }, result: '2쇄부터 곰 옆에 작은 새가 앉았다. 1쇄를 가진 아이들은 자기 책에 직접 새를 그렸다.' },
          onFail: { effects: { mental: 1 }, result: '"그림 하나 바꾸려면 판을 다시 떠야 해서요." 그 아이의 책에만 손으로 그려 보냈다.' } } },
      { label: '"자리가 남아서요"라고 솔직히 쓴다', effects: { mental: 1, social: 1 }, result: '"저도 자리가 남으면 곰을 그려요"라는 답장이 왔다.' }
    ]);
  il('il_quiet', '전화가 울리지 않는 넉 달', 24, 60, 15,
    '넉 달 동안 의뢰가 하나도 없었다. 전화기가 고장 났나 싶어 내 번호로 걸어 보았다. 아주 잘 울렸다.', [
      { label: '그동안 일한 곳에 모두 안부를 보낸다', check: { id: 'check_talk',
          onSuccess: { effects: { money: 400, social: 3 }, result: '쉰 통을 보내 세 통이 왔다. 세 통이면 겨울을 날 수 있었다.' },
          onFail: { effects: { mental: -2 }, result: '"잘 지내시죠? 저희도 어렵네요." 다들 같은 겨울이었다.' } } },
      { label: '아무도 시키지 않은 그림을 그린다', effects: { sense: 4, mental: 2 }, result: '넉 달 동안 그린 마흔 장이 나중에 내 첫 책이 되었다.' },
      { label: '아침마다 시장에서 일한다 (200만원)', effects: { money: 200, health: 1, sense: 1 }, result: '생선을 나르며 사람들의 손을 보았다. 그 뒤로 내가 그리는 손이 좋아졌다는 말을 들었다.' }
    ]);
  il('il_textbook', '교과서 속의 가족', 25, 62, 14,
    '초등학교 교과서의 삽화를 맡았다. 요청서에는 "가족이 저녁을 먹는 장면"이라고 적혀 있었다. 예시 그림에는 어른 둘과 아들, 딸이 있었다. 예시는 20년 전 것이었다.', [
      { label: '여러 모습의 가족을 그린다', check: { id: 'check_draw',
          onSuccess: { effects: { fame: 4, bond: 3, mental: 2 }, milestone: { icon: '📗', text: '교과서에 여러 모습의 가족을 그렸다' }, result: '할머니와 손녀, 둘이 사는 집, 말이 다른 두 사람. 한 선생님이 전화했다. "자기 집이 나왔다고 손을 든 아이가 있었어요."' },
          onFail: { effects: { mental: -2 }, result: '"그림은 좋은데 이번에는 예시대로 부탁드립니다." 식탁에 빈 의자 하나를 그려 넣었다.' } } },
      { label: '식탁과 손만 그린다', effects: { sense: 3 }, result: '누구의 손인지는 보는 아이가 정하게 했다. 반찬에는 공을 들였다.' },
      { label: '예시대로 그린다', effects: { money: 100 }, result: '사흘 만에 끝났다. 네 사람 모두 활짝 웃고 있었다. 웃음이 조금 똑같았다.' }
    ], null);
  il('il_ai', '"작가님 그림체로"', 27, 64, 15,
    '거래처에서 그림을 보내왔다. 내 그림 같은데 그린 기억이 없었다. "작가님 그림체로 인공지능이 뽑은 건데요, 여기 손만 좀 고쳐 주실 수 있나요?" 손가락이 일곱 개였다.', [
      { label: '내 그림을 쓰지 말라고 분명히 말한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { mental: 4, social: 2, fame: 2 }, result: '담당자는 몰랐다며 사과했다. 다음 의뢰서에는 "작가님이 직접"이라는 말에 밑줄이 그어져 있었다.' },
          onFail: { effects: { mental: -3, money: -100 }, result: '거래처 하나가 사라졌다. 그 그림은 손가락 일곱 개인 채로 인쇄되었다.' } } },
      { label: '같은 장면을 처음부터 다시 그려 보낸다', effects: { sense: 3, fame: 2 }, result: '나란히 놓자 담당자가 한참 말이 없었다. "이쪽은 이 사람이 왜 우는지 알겠네요."' },
      { label: '도구로 배워 보기로 한다', effects: { study: 3, mental: -1 }, result: '배경을 잡는 시간이 줄었다. 사람의 얼굴만은 끝까지 손으로 그리기로 정했다.' }
    ]);
  il('il_wall', '벽에 그린 자동차', 25, 46, 40,
    '방에서 나오니 새로 바른 벽지에 커다란 자동차가 그려져 있었다. 아이가 크레파스를 든 채 얼어 있었다. 바퀴가 다섯 개였다. 선이 아주 시원했다.', [
      { label: '옆에 도로를 그려 준다', effects: { bond: 5, mental: 3 }, result: '저녁까지 둘이 도시를 만들었다. 벽지는 이사할 때까지 바꾸지 않았다.' },
      { label: '그 벽만 마음껏 그려도 된다고 정한다', effects: { bond: 4, sense: 2 }, result: '해마다 그림이 키만큼 올라갔다. 키를 재는 눈금보다 정확했다.' },
      { label: '함께 지운다', effects: { bond: 1, health: 1 }, result: '지워지지 않았다. 바퀴 하나가 지금도 희미하게 남아 있다.' }
    ], { kidAge: [2, 7] });
  il('il_company', '"매달 월급이 나옵니다"', 26, 50, 14,
    '같이 일하던 디자인 회사에서 자리를 제안했다. "매달 25일에 월급이 나와요. 4대 보험도 되고요." 25일이라는 숫자가 그렇게 아름다운 줄 몰랐다.', [
      { label: '디자이너로 들어간다', proStage: 'designer', effects: { mental: 2, social: 2 }, result: '첫 월급날 통장을 보며 한참 앉아 있었다. 대신 낮에 산책하는 일은 없어졌다.' },
      { label: '일주일에 이틀만 나가기로 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 600, mental: 2 }, result: '화요일과 목요일의 나는 회사원이었다. 동료들은 내가 나머지 날에 노는 줄 안다.' },
          onFail: { effects: { mental: -1 }, result: '"이틀은 좀…" 25일은 다시 평범한 날이 되었다.' } } },
      { label: '지금처럼 혼자 일한다', effects: { sense: 2, mental: 1 }, result: '다음 날 오후 두 시에 공원에 갔다. 이것도 월급의 일부라고 생각했다.' }
    ]);
  il('il_style', '유행이 지난 선', 42, 64, 16,
    '젊은 담당자가 조심스럽게 말했다. "그림이 정말 좋은데요, 요즘 느낌은 아니라서요." 내 선은 처음부터 그대로였다. 그때는 그게 요즘 느낌이었다.', [
      { label: '요즘 그림을 스무 장 따라 그려 본다', check: { id: 'check_draw',
          onSuccess: { effects: { sense: 4, fame: 3 }, result: '스물한 번째 그림에서 내 선이 새 옷을 입고 나왔다. 담당자가 물었다. "혹시 따님이 그리셨어요?" 칭찬으로 들었다.' },
          onFail: { effects: { mental: -2 }, result: '남의 옷을 입은 것 같았다. 스무 장을 서랍에 넣고 내 선을 하나 그어 보았다.' } } },
      { label: '그대로 그린다', effects: { mental: 3, fame: 1 }, result: '7년 뒤 "복고풍 그림을 찾는데요"라는 전화가 왔다. 나는 한 번도 옛날로 간 적이 없었다.' },
      { label: '오래된 물건을 그리는 연재를 시작한다', effects: { sense: 2, bond: 3 }, result: '석유난로, 공중전화, 도시락. 내 선과 꼭 맞았다. 독자들이 자기 물건 사진을 보내왔다.' }
    ]);
  il('il_class', '한글 교실의 그림책', 34, 66, 15,
    '늦게 한글을 배운 할머니들의 교실에서 그림책 만드는 일을 도와 달라고 했다. 첫날 한 할머니가 말했다. "나는 평생 동그라미도 안 그려 봤어."', [
      { label: '동그라미부터 함께 그린다', effects: { bond: 5, sense: 3 }, result: '찌그러진 동그라미는 감자가 되고, 감자는 일곱 살 때의 밭이 되었다. 내가 가르친 것은 하나도 없었다.' },
      { label: '책으로 묶어 전시를 연다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, fame: 4, mental: 3 }, milestone: { icon: '👵', text: '한글을 배운 할머니들의 그림책을 함께 냈다' }, result: '열한 명의 이름이 표지에 실렸다. 할머니들이 자기 책에 직접 쓴 이름으로 사인을 했다.' },
          onFail: { effects: { bond: 4 }, result: '책을 낼 돈은 구하지 못했다. 복사해서 실로 묶은 열한 권이 세상에 남았다.' } } },
      { label: '그림 재료를 보낸다', effects: { money: -20, bond: 2 }, result: '크레파스 서른여섯 색을 보냈다. 고맙다는 말이 서른여섯 가지 색으로 적혀 왔다.' }
    ]);
  il('il_library', '너덜너덜한 책', 38, 68, 18,
    '도서관에서 오래전에 그림을 그린 책을 찾았다. 모서리가 다 닳고 테이프가 세 겹이었다. 누군가 빌려 간 날짜가 뒷장에 빼곡했다.', [
      { label: '빌려서 집에 가져간다', effects: { mental: 5 }, result: '내가 그린 책을 내 이름으로 빌렸다. 2주 뒤에 하루도 늦지 않게 반납했다.' },
      { label: '사서에게 새 책을 기증하겠다고 한다', effects: { bond: 4, money: -5 }, result: '사서가 고개를 저었다. "아이들이 꼭 이 책을 찾아요." 새 책은 그 옆에 꽂혔고 아무도 빌리지 않았다.' },
      { label: '맨 뒤에 작은 그림을 하나 숨겨 둔다', effects: { sense: 3, mental: 3 }, result: '1년 뒤에 가 보니 그 옆에 누가 그린 작은 그림이 있었다. 그 옆에도 하나 더 있었다.' }
    ], { stageYears: { min: 12 } });
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  il('il_last', '마지막 마감', 69, 69, 1,
    '마지막 의뢰는 달력이었다. 열두 장을 그리면 됐다. 열한 장을 보내고 12월 한 장이 남았다. 창밖에 진짜 12월이 와 있었다.', [
      { label: '지금 창밖을 그린다', effects: { mental: 5, sense: 2 }, milestone: { icon: '✏️', text: '창밖의 겨울을 마지막 마감으로 보냈다' }, result: '눈은 오지 않았지만 오게 했다. 보내기 단추를 누르고 나서 정말 눈이 왔다.' },
      { label: '첫 그림과 같은 구도로 그린다', effects: { mental: 4, sense: 3 }, milestone: { icon: '✏️', text: '첫 그림과 같은 장면을 마지막으로 그렸다' }, result: '나란히 놓자 선이 달랐다. 젊은 선은 빨랐고 지금 선은 멀리 갔다.' },
      { label: '구석에 나를 작게 그려 넣는다', effects: { bond: 3, mental: 5 }, milestone: { icon: '✏️', text: '마지막 그림 구석에 나를 그려 넣었다' }, result: '평생 남만 그렸다. 달력을 받은 사람들 중 세 명이 찾아냈다고 연락했다.' }
    ], null, true);

  // ════ 디자이너 ════
  const ds = (...a) => add('designer', ...a);
  breakEv('designer', 'ds_break', '처음 맡는 프로젝트',
    ['지금까지 내가 한 일은 남이 정한 것의 크기를 맞추는 일이었다. 실장님이 새 의뢰서를 내 책상에 올려놓았다. "이건 네가 처음부터 해 봐."',
      '다시 기회가 왔다. 지난번 발표 때 실장님이 적어 준 쪽지를 모니터 옆에 붙여 두었다. "설명이 길면 디자인이 덜 된 거다."',
      '이번에는 의뢰인이 나를 찍어서 불렀다. "지난번에 구석에서 고개를 젓던 분이요."'], [
      { label: '처음부터 끝까지 혼자 발표한다', setFlagAge: AGAIN, check: { id: 'check_design',
          onSuccess: { setFlag: { unknown: false }, effects: { fame: 6, mental: 6 }, milestone: { icon: '📐', text: '처음으로 프로젝트를 맡은 디자이너가 되었다' }, result: '의뢰인이 한 장을 오래 보더니 말했다. "이걸로 하시죠." 고칠 곳이 없다는 말을 처음 들었다.' },
          onFail: { effects: { mental: -3 }, result: '"잘 봤습니다." 잘 봤다는 말은 안 하겠다는 말이었다.' } } },
      { label: '야근하며 더 배운다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, sense: 2, health: -2 }, result: '글자 사이의 간격만 석 달을 맞췄다. 이제 길에서 간판을 보면 멀미가 났다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '마지막 날 탕비실 안내문을 새로 만들어 붙이고 나왔다. 아직도 붙어 있다고 한다.' }
    ]);
  ds('ds_first_one', '열일곱 번째 시안', 22, 58, 18,
    '시안을 열일곱 번 고쳤다. 석 달이 걸렸다. 의뢰인이 열일곱 번째를 보더니 말했다. "음… 역시 맨 처음 게 낫네요."', [
      { label: '"저도요"라고 한다', effects: { mental: 3, social: 2 }, result: '둘 다 웃었다. 사실 첫 번째 파일의 이름은 "이걸로 되겠지"였다.' },
      { label: '고친 횟수만큼 비용을 청구한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 500, mental: 2 }, result: '계약서의 "3회 이후 별도" 줄을 짚었다. 다음부터 그 의뢰인은 세 번 안에 결정했다.' },
          onFail: { effects: { mental: -2 }, result: '"결국 처음 걸로 했으니 고친 게 없는 거 아닌가요?" 생각할수록 이상하고 반박하기 어려웠다.' } } },
      { label: '열일곱 개를 모두 벽에 붙여 본다', effects: { sense: 3 }, result: '붙여 놓고 보니 열한 번째가 제일 좋았다. 아무에게도 말하지 않았다.' }
    ]);
  ds('ds_bigger', '조금만 더 크게', 22, 60, 16,
    '"로고를 조금만 더 크게요." 키웠다. "조금만 더요." 또 키웠다. 세 번째 전화가 왔을 때 로고는 이미 화면의 절반이었다.', [
      { label: '실제 크기로 뽑아 들고 간다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 3, social: 2 }, result: '벽에 붙이고 열 걸음 물러나게 했다. 의뢰인이 조용히 말했다. "…작게 하죠."' },
          onFail: { effects: { mental: -1 }, result: '열 걸음 물러난 의뢰인이 말했다. "멀리서 보니 작네요."' } } },
      { label: '로고 주변을 비운다', effects: { sense: 3, mental: 1 }, result: '크기는 그대로인데 커 보였다. "그래, 이렇게 키우니까 좋잖아요." 키우지 않았다.' },
      { label: '원하는 대로 키운다', effects: { money: 100, mental: -2 }, result: '거리에서 그 간판은 정말 잘 보였다. 어디로 피해도 보였다.' }
    ]);
  ds('ds_pitch', '여섯 팀의 발표', 24, 60, 15,
    '경쟁 발표에 여섯 팀이 불려 왔다. 완성된 시안을 가져오라고 했다. 떨어지면 시안 값은 없다고 했다. 대기실에서 여섯 팀이 서로의 커다란 가방을 보고 있었다.', [
      { label: '밤새 준비한 시안을 펼친다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, money: 600, mental: 2 }, result: '붙었다. 내려오는 길에 떨어진 팀의 실장이 문을 잡아 주었다. 다음번에는 내가 잡아 주는 쪽일 수도 있었다.' },
          onFail: { effects: { mental: -3, health: -1 }, result: '석 달 뒤 그 회사의 새 간판에서 우리가 낸 시안의 색을 보았다.' } } },
      { label: '시안 대신 질문 열 개를 가져간다', effects: { social: 3, fame: 2 }, result: '"이런 발표는 처음이네요." 일곱 번째 질문에서 의뢰인이 펜을 꺼냈다. 반년 뒤에 다른 일로 연락이 왔다.' },
      { label: '여섯 팀이 함께 시안 값을 요구하자고 한다', effects: { bond: 4, mental: 1 }, result: '대기실에서 처음으로 명함이 돌았다. 그날 여섯 팀 모두 작은 봉투를 받았다.' }
    ]);
  ds('ds_typo', '십만 부의 오타', 23, 62, 16,
    '인쇄소에서 첫 상자를 열었다. 표지 한가운데, 제일 큰 글씨에 오타가 있었다. 여덟 명이 확인한 파일이었다. 십만 부였다.', [
      { label: '바로 알리고 방법을 찾는다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, mental: 1 }, result: '오타 위에 붙일 예쁜 스티커를 만들었다. 사람들은 그 스티커를 모으기 시작했다.' },
          onFail: { effects: { money: -500, mental: -3 }, result: '다시 찍었다. 비용의 절반을 우리가 냈다. 그 글자는 이제 꿈에도 나온다.' } } },
      { label: '여덟 명을 탓하지 않는다', effects: { bond: 5, mental: -1 }, result: '"저도 세 번 봤습니다." 그 말을 하자 다들 고개를 들었다. 다음부터는 소리 내어 읽기로 했다.' },
      { label: '초등학생에게 읽혀 보는 절차를 만든다', effects: { study: 2, social: 2, mental: 1 }, result: '조카가 첫 일주일에 오타 네 개를 찾았다. 과자로 월급을 받았다.' }
    ]);
  ds('ds_kiosk', '주문하지 못한 손님', 25, 64, 16,
    '내가 만든 주문 화면을 보러 가게에 갔다. 한 어르신이 화면 앞에 서 있었다. 처음 화면으로 세 번 돌아갔다. 뒤에 줄이 생기자 그냥 나가셨다.', [
      { label: '따라가서 어디가 어려웠는지 묻는다', effects: { bond: 3, social: 2, study: 1 }, result: '"글씨는 보이는데, 이게 누르는 건지 그림인지를 모르겠어." 회의 열 번보다 정확한 말이었다.' },
      { label: '어르신들과 함께 다시 만든다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, bond: 4, mental: 3 }, milestone: { icon: '👆', text: '누구나 주문할 수 있는 화면을 만들었다' }, result: '단추를 절반으로 줄였다. 젊은 손님의 주문도 빨라졌다. 어르신은 이제 뒤에 선 사람을 도와주신다.' },
          onFail: { effects: { mental: -2 }, result: '"예산은 이미 다 썼는데요." 대신 화면 옆에 작은 종을 하나 놓아 달라고 했다.' } } },
      { label: '회의에서 그 장면을 이야기한다', effects: { social: 2, mental: 1 }, result: '다들 잠깐 조용했다. 한 명이 말했다. "저희 할머니도요."' }
    ]);
  ds('ds_dark', '숨겨진 해지 단추', 24, 56, 18,
    '기획서에 이렇게 적혀 있었다. "해지 버튼은 최대한 찾기 어렵게." 회색 바탕에 회색 글씨, 다섯 번 들어가야 나오는 곳. 숨기는 것도 디자인이라고 했다.', [
      { label: '잘 보이게 만들어 가져간다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 4, mental: 4 }, result: '"쉽게 나갈 수 있어야 다시 들어옵니다." 석 달 뒤 정말 다시 가입한 사람이 늘었다.' },
          onFail: { effects: { mental: -1, money: -200 }, result: '그 일은 다른 사람에게 갔다. 그날 저녁밥이 맛있었다.' } } },
      { label: '시키는 대로 숨긴다 (300만원)', setFlagAge: { darkAt: 3 }, effects: { money: 300, mental: -3 }, result: '아주 잘 숨겼다. 만든 나도 두 번 만에 찾았다.' },
      { label: '법에 걸릴 수 있다고 알려 준다', effects: { study: 2, social: 2 }, result: '관련 규정을 뽑아 갔다. 기획자가 안도하는 얼굴로 말했다. "사실 저도 하기 싫었어요."' }
    ]);
  ds('ds_dark_after', '이모의 전화', 27, 66, 50,
    '이모에게서 전화가 왔다. "얘, 너 컴퓨터 잘하지? 이거 매달 돈이 나가는데 끊는 데가 아무 데도 없어." 이모가 불러 주는 화면의 색깔을 나는 알고 있었다.', [
      { label: '이모 집에 가서 해지해 드린다', effects: { bond: 4, mental: -1 }, result: '"아이고, 이걸 어떻게 알았니." 만든 사람이라고는 말하지 못했다. 이모가 김치를 싸 주셨다.' },
      { label: '내가 만들었다고 털어놓는다', effects: { bond: 3, mental: 3 }, result: '이모가 한참 있다가 말했다. "그럼 이제 잘 보이게도 만들 수 있겠네."' },
      { label: '그 회사에 고치자고 제안한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 4, mental: 4, social: 2 }, milestone: { icon: '🔘', text: '내가 숨겼던 단추를 다시 꺼내 놓았다' }, result: '돈은 받지 않았다. 해지 단추는 첫 화면으로 나왔고 이모에게 제일 먼저 보여 드렸다.' },
          onFail: { effects: { mental: -2 }, result: '담당자는 바뀌어 있었다. 해지하는 방법을 그림으로 그려 인터넷에 올렸다. 많은 사람이 저장했다.' } } }
    ], { ageReached: 'darkAt' });
  ds('ds_sign', '분식집 간판', 22, 62, 15,
    '단골 분식집 사장님이 간판을 바꾼다고 했다. 예산은 떡볶이였다. 정확히는 평생 떡볶이였다.', [
      { label: '사장님의 손글씨로 만든다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 3, bond: 4, mental: 3 }, result: '"떡볶이" 세 글자를 마흔 번 쓰시게 했다. 서른여덟 번째가 간판이 되었다. 사람들이 간판을 찍으러 왔다가 먹고 갔다.' },
          onFail: { effects: { bond: 3 }, result: '글씨가 너무 개성이 있어서 "떡볶이"를 "덕분이"로 읽는 손님이 많았다. 사장님은 그것도 좋다고 하셨다.' } } },
      { label: '메뉴판까지 다시 만들어 준다', effects: { bond: 3, health: -1, sense: 1 }, result: '메뉴를 마흔 개에서 아홉 개로 줄였다. 사장님 무릎이 덜 아프다고 했다.' },
      { label: '정가를 받고 떡볶이는 돈을 낸다', effects: { money: 80, social: 1 }, result: '서로 편했다. 튀김은 늘 하나씩 더 들어 있었다.' }
    ]);
  ds('ds_box', '상자 속의 상자', 24, 62, 14,
    '작은 크림 하나를 담을 상자를 만들었다. 상자 안에 상자, 그 안에 종이, 그 안에 틀. 크림보다 상자가 비쌌다. 의뢰인은 "더 고급스럽게"라고 했다.', [
      { label: '한 겹으로 줄인 상자를 함께 가져간다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, mental: 3 }, result: '여는 순간이 더 좋아졌다고 했다. 한 해에 종이 11톤이 줄었다. 나무를 세어 보려다 그만두었다.' },
          onFail: { effects: { mental: -1 }, result: '네 겹짜리가 뽑혔다. 다섯 겹이 될 뻔한 것을 막은 걸로 하기로 했다.' } } },
      { label: '버리지 않을 상자를 만든다', effects: { sense: 3, fame: 2 }, result: '뚜껑을 뒤집으면 연필꽂이가 되었다. 몇 년 뒤 병원 접수대에서 그 연필꽂이를 만났다.' },
      { label: '아주 고급스럽게 만든다', effects: { money: 300, mental: -1 }, result: '상을 받았다. 재활용 수거일에 우리 동네에서만 스무 개를 보았다.' }
    ]);
  ds('ds_color', '빨간색이 보이지 않는 사람', 24, 60, 14,
    '새로 만든 지하철 안내도를 본 동료가 말했다. "저는 이 두 노선이 같은 색으로 보여요." 매일 같이 일한 사람이었다. 색을 구별하기 어렵다는 말은 처음 들었다.', [
      { label: '색 말고 모양으로도 알 수 있게 바꾼다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, bond: 3 }, result: '노선마다 무늬를 넣었다. 흑백으로 복사해도 읽을 수 있는 안내도가 되었다. 동료가 처음으로 혼자 길을 짚었다.' },
          onFail: { effects: { mental: -1, bond: 2 }, result: '무늬가 너무 많아 모두가 길을 잃었다. 둘이 한참 웃고 처음부터 다시 했다.' } } },
      { label: '왜 지금까지 말하지 않았는지 묻는다', effects: { bond: 5 }, result: '"디자이너가 색을 못 본다고 하면 좀 그렇잖아요." 그날부터 색은 둘이 함께 골랐다.' },
      { label: '두 색의 밝기를 다르게 한다', effects: { study: 2, sense: 1 }, result: '아주 조금 바꿨을 뿐인데 동료가 말했다. "어, 두 개였네요."' }
    ]);
  ds('ds_font', '내용증명', 23, 58, 14,
    '3년 전에 만든 포스터에 쓴 글꼴 때문에 내용증명이 왔다. 무료인 줄 알았다. 무료는 개인이 쓸 때만이었다. 아주 작은 글씨로 적혀 있었다. 그 글꼴로.', [
      { label: '사용료를 제대로 낸다', effects: { money: -200, mental: 1 }, result: '돈을 내고 그 글꼴을 만든 사람의 이름을 처음 찾아보았다. 혼자 3년 동안 만든 글자였다.' },
      { label: '만든 회사와 직접 이야기한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, money: -50 }, result: '실수였다는 것을 믿어 주었다. 다음 일은 그 회사와 같이 했다.' },
          onFail: { effects: { money: -400, mental: -2 }, result: '사용료에 위약금이 더해졌다. 그 뒤로 글꼴 목록을 표로 만들어 관리한다.' } } },
      { label: '직접 글꼴을 만들어 보기로 한다', effects: { sense: 4, health: -1 }, result: '한글은 11,172자였다. "뷁"까지 그리고 나서 글꼴 만드는 사람들을 존경하게 되었다.' }
    ]);
  ds('ds_ai', '1분에 백 개', 27, 64, 15,
    '의뢰인이 노트북을 돌려 보여 주었다. "인공지능한테 시켰더니 1분 만에 로고가 백 개 나왔어요." 그리고 물었다. "그런데 이 중에 뭐가 좋은 거예요?"', [
      { label: '백 개를 세 개로 줄이며 이유를 말한다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, money: 400, mental: 3 }, result: '아흔일곱 개를 버리는 이유가 곧 이 회사가 어떤 회사인지에 대한 이야기가 되었다. 의뢰인은 그 값을 냈다.' },
          onFail: { effects: { mental: -2 }, result: '의뢰인은 네 번째 것을 골랐다. 이웃 가게의 로고와 똑같다는 것은 석 달 뒤에 알게 되었다.' } } },
      { label: '"그 질문이 제 일입니다"라고 한다', effects: { social: 2, mental: 2 }, result: '의뢰인이 노트북을 덮었다. 처음부터 다시, 사장님이 왜 이 가게를 열었는지부터 들었다.' },
      { label: '배워서 시안 작업에 쓴다', effects: { study: 3, health: 1 }, result: '밤새 하던 일이 저녁 전에 끝났다. 남은 시간에 의뢰인의 가게에 직접 가 보았다.' }
    ]);
  ds('ds_credit', '남의 이름으로 나간 작업', 24, 56, 15,
    '석 달을 매달린 작업이 상을 받았다. 수상자 이름은 대표 한 명이었다. 단상 위의 대표가 "우리 팀"이라고 했다. 팀은 객석 뒤쪽에서 박수를 치고 있었다.', [
      { label: '만든 사람들의 이름을 넣어 달라고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, mental: 4, fame: 3 }, result: '홈페이지에 일곱 명의 이름이 올라갔다. 그중 가장 어린 직원이 그 화면을 액자에 넣었다.' },
          onFail: { effects: { mental: -3 }, result: '"원래 다 회사 이름으로 나가는 거야." 원래라는 말은 참 편리했다.' } } },
      { label: '내 포트폴리오에 맡은 부분을 정확히 적는다', effects: { study: 1, fame: 2, mental: 1 }, result: '"글자 간격과 뒷면." 다음 의뢰인이 그 줄을 읽고 말했다. "뒷면이 제일 좋던데요."' },
      { label: '팀끼리 따로 시상식을 연다', effects: { bond: 5, money: -10 }, result: '종이컵으로 트로피를 만들었다. 수상 소감은 다들 준비해 온 것처럼 길었다.' }
    ], { flagIn: { drFrom: [undefined, 'ppt', 'major', 'sns', 'friend'] } });
  ds('ds_trash', '쓰레기통에서 만난 작업', 25, 66, 14,
    '공원 쓰레기통에 내가 만든 과자 봉지가 있었다. 두 달 동안 파란색의 농도를 고민한 봉지였다. 만들어지고, 뜯기고, 여기까지 오는 데 10분이면 됐을 것이다.', [
      { label: '10분을 위한 두 달도 좋다고 생각한다', effects: { mental: 4, sense: 1 }, result: '누군가 그 10분에 즐거웠다면 됐다. 봉지를 잘 접어 다시 넣었다.' },
      { label: '오래 남는 것을 만들어 보기로 한다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 4, sense: 3 }, result: '산길 이정표를 맡았다. 나무가 썩지 않는 한 사람들이 내 화살표를 따라 걷는다.' },
          onFail: { effects: { mental: -1 }, result: '비석 디자인을 제안받았다. 너무 오래 남는 일이라 조금 생각해 보기로 했다.' } } },
      { label: '봉지를 집에 가져와 모은다', effects: { sense: 2, mental: 1 }, result: '상자 하나가 가득 찼다. 해마다 다른 색이 층층이 쌓였다.' }
    ], { stageYears: { min: 3 } });
  ds('ds_junior', '새벽 두 시의 신입', 30, 62, 15,
    '새벽 두 시에 일정표를 보니 신입이 아직 일하고 있었다. 내가 저녁에 "천천히 해도 돼요"라고 보낸 파일이었다. 신입은 그 말을 "오늘 안에"로 읽은 모양이었다.', [
      { label: '전화해서 퇴근하라고 한다', effects: { bond: 3, social: 1 }, result: '"정말요?" 그 물음이 오래 남았다. 다음 날부터 마감에는 날짜와 시간을 적었다.' },
      { label: '저녁 일곱 시 이후에는 파일을 보내지 않는다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, health: 2, social: 2 }, result: '처음 두 주는 어색했다. 석 달 뒤에는 결과물이 좋아졌다. 다들 잔 얼굴이었다.' },
          onFail: { effects: { mental: -2 }, result: '의뢰인의 "내일 아침까지요"가 규칙을 사흘 만에 부쉈다.' } } },
      { label: '나도 그랬다고 이야기해 준다', effects: { bond: 2, mental: -1 }, result: '말하고 나서 후회했다. 내가 그랬다는 것이 이 아이도 그래야 하는 이유는 아니었다.' }
    ]);
  ds('ds_launch', '돌려놓으세요', 27, 60, 15,
    '2년을 준비한 새 화면이 공개되었다. 첫날 의견이 사천 개 왔다. 제일 많은 말은 "돌려놓으세요"였다. 두 번째는 "누가 만들었나요"였다.', [
      { label: '사천 개를 다 읽는다', effects: { study: 3, mental: -2, social: 1 }, result: '사흘이 걸렸다. 같은 말이 세 가지였다. 세 가지를 고치자 의견이 사십 개로 줄었다.' },
      { label: '왜 바꿨는지 글을 써서 올린다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, mental: 2 }, result: '글 끝에 "불편하게 해 드려 죄송합니다. 고치고 있습니다"라고 적었다. 처음으로 "수고하세요"라는 답이 달렸다.' },
          onFail: { effects: { mental: -3 }, result: '글이 길었다. "그래서 언제 돌려놔요?"' } } },
      { label: '두 달만 기다려 본다', effects: { mental: 1 }, result: '두 달 뒤 조금 고치자 다시 의견이 왔다. "이전 게 좋았는데 돌려놓으세요." 이전 것은 그때 욕먹던 그 화면이었다.' }
    ]);
  ds('ds_weekend', '주말의 스케치북', 28, 54, 13,
    '주말마다 아무도 시키지 않은 그림을 그렸다. 수정 요청이 없는 유일한 작업이었다. 우연히 본 출판사 편집자가 말했다. "이걸로 책을 내죠."', [
      { label: '디자인을 그만두고 그림을 그린다', proStage: 'illustrator', effects: { sense: 3, mental: 3 }, result: '명함의 직업을 바꿨다. 첫 달에 온 메일은 이랬다. "토끼 귀를 조금만 줄여 주세요." 수정은 어디에나 있었다.' },
      { label: '일하면서 책 한 권만 낸다', check: { id: 'check_draw',
          onSuccess: { effects: { fame: 5, money: 300, health: -1 }, result: '표지 디자인도 내가 했다. 나에게 시안을 일곱 번 퇴짜 놓았다.' },
          onFail: { effects: { mental: -1 }, result: '평일의 내가 주말의 나를 다 써 버렸다. 책은 아직 열 쪽이다.' } } },
      { label: '아무에게도 팔지 않는다', effects: { mental: 4 }, result: '스케치북은 마흔 권이 되었다. 세상에서 유일하게 마감이 없는 일이었다.' }
    ]);
  ds('ds_kid', '아이가 만든 단추', 28, 54, 40,
    '재택근무를 하는데 아이가 종이를 내밀었다. 네모 하나에 "누르지 마세요"라고 적혀 있었다. 아이가 나를 빤히 보았다.', [
      { label: '누른다', effects: { bond: 5, mental: 4 }, result: '아이가 까르르 웃으며 바닥을 굴렀다. 내가 만든 어떤 단추보다 반응이 좋았다.' },
      { label: '"왜 누르면 안 돼?" 하고 묻는다', effects: { bond: 4, study: 1 }, result: '"그러면 누르고 싶잖아." 다음 날 회의에서 그 말을 그대로 했다. 다들 받아 적었다.' },
      { label: '나도 하나 만들어 준다', effects: { bond: 4, sense: 1 }, result: '"안아 주기" 단추였다. 하루에 서른 번쯤 눌렸다. 고장 나지 않았다.' }
    ], { kidAge: [4, 9] });
  ds('ds_jury', '마흔 개의 졸업 작품', 38, 66, 14,
    '대학 졸업 전시의 심사를 맡았다. 마흔 개의 작품 앞에 마흔 명이 서 있었다. 다들 며칠은 못 잔 얼굴이었다. 한 학생의 작품에는 설명이 없었다. "아직 못 정했어요."', [
      { label: '못 정한 것을 함께 이야기한다', effects: { bond: 4, social: 2 }, result: '20분을 이야기했다. 학생이 마지막에 말했다. "아, 이게 그거였네요." 제목이 그 자리에서 붙었다.' },
      { label: '마흔 명 모두에게 한 줄씩 적어 준다', effects: { bond: 5, health: -1 }, result: '좋은 점만 적는 것이 나쁜 점보다 어려웠다. 몇 년 뒤 면접에서 그 쪽지를 꺼낸 사람이 있었다.' },
      { label: '설명 없는 작품에 상을 주자고 한다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '다른 심사위원들이 다시 보러 갔다. 돌아와서 모두 고개를 끄덕였다. 그 학생은 시상식에 늦게 왔다. 자고 있었다고 했다.' },
          onFail: { effects: { mental: -1, social: 1 }, result: '"설명이 없으니 채점할 칸이 없네요." 명함을 주고 왔다. 채점표에는 없는 상이었다.' } } }
    ]);
  ds('ds_old_work', '오래된 화살표', 48, 68, 18,
    '병원에서 길을 잃었다. 바닥의 초록색 화살표를 따라갔더니 정확히 도착했다. 화살표의 꼬리 모양이 낯익었다. 젊을 때 내가 그린 것이었다.', [
      { label: '화살표를 따라 처음부터 다시 걸어 본다', effects: { mental: 5, health: 1 }, result: '앞에 링거를 끌고 가는 사람이 있었다. 그 사람도 내 화살표를 보고 있었다. 나란히 걸었다.' },
      { label: '낡은 곳을 다시 칠해 주겠다고 한다', effects: { bond: 4, mental: 3 }, result: '병원에서는 누구인지도 모르고 고마워했다. 주말에 붓을 들고 가서 닳은 꼬리를 채웠다.' },
      { label: '지금이라면 어떻게 할지 그려 본다', check: { id: 'check_design',
          onSuccess: { effects: { sense: 3, fame: 3 }, result: '꼬리를 1센티미터 줄였다. 그것 말고는 고칠 것이 없었다. 젊은 나에게 처음으로 고개를 숙였다.' },
          onFail: { effects: { mental: 2 }, result: '열 개를 그렸지만 바닥의 것이 제일 나았다. 조금 분하고 많이 기뻤다.' } } }
    ], { stageYears: { min: 18 } });
  ds('ds_last', '마지막 파일', 69, 69, 1,
    '마지막 작업을 넘겼다. 파일 정리를 하다 보니 첫 작업 파일이 나왔다. 글자 간격이 엉망이었다. 파일 이름은 "대박"이었다.', [
      { label: '첫 파일을 열어 간격만 고친다', effects: { mental: 5, sense: 2 }, milestone: { icon: '📐', text: '첫 작업을 고치는 것으로 일을 마쳤다' }, result: '아주 오랜만의 수정이었다. 아무도 요청하지 않은 수정은 처음이었다.' },
      { label: '후배들이 쓸 수 있게 모두 나눠 준다', effects: { bond: 5, mental: 4 }, milestone: { icon: '📐', text: '평생의 작업 파일을 후배들에게 나눠 주었다' }, result: '폴더 이름은 "마음대로"로 했다. 다음 해에 내 화살표가 낯선 도시에 나타났다.' },
      { label: '"대박"이라는 이름을 그대로 둔다', effects: { mental: 6 }, milestone: { icon: '📐', text: '첫 파일의 이름을 그대로 두고 일을 마쳤다' }, result: '돌아보니 맞는 이름이었다. 컴퓨터를 끄는 소리가 오늘따라 작았다.' }
    ], null, true);

  // ── 출신별 ──
  const from = (stage, key, id, title, ageMin, ageMax, weight, text, choices) => add(stage, id, title, ageMin, ageMax, weight, text, choices,
    key === 'artist' ? { flags: { has: ['proPivot'], not: ['drFrom', 'inService'] } } : { flagIs: { drFrom: key } });
  // 작가 출신
  from('illustrator', 'artist', 'il_ar_brush', '의뢰받은 그림', 24, 60, 22,
    '전시를 함께 하던 작가가 내 삽화를 보고 말했다. "요즘은 이런 거 하는구나." "이런 거"라는 말이 하루 종일 따라다녔다.', [
      { label: '"이런 거 재미있어"라고 한다', effects: { mental: 4, bond: 1 }, result: '말하고 보니 정말이었다. 벽에 걸린 그림보다 가방에 들어 있는 그림이 더 많이 돌아다녔다.' },
      { label: '그 작가에게 삽화 한 장을 부탁한다', effects: { bond: 4, social: 1 }, result: '그 작가가 마감 전날 새벽에 전화했다. "이거 왜 이렇게 어려워?"' },
      { label: '캔버스를 다시 꺼내 본다', check: { id: 'check_draw',
          onSuccess: { effects: { sense: 4, mental: 2 }, result: '낮에는 의뢰를, 밤에는 아무도 시키지 않은 것을 그렸다. 두 그림이 서로를 닮아 갔다.' },
          onFail: { effects: { mental: -2 }, result: '물감이 다 굳어 있었다. 굳은 물감을 그린 삽화가 다음 달 잡지에 실렸다.' } } }
    ]);
  from('illustrator', 'artist', 'il_ar_owner', '예전에 판 그림', 26, 64, 20,
    '동화책 일로 간 집의 거실에 내 그림이 걸려 있었다. 작가 시절에 판 그림이었다. 집주인은 내가 그린 사람인 줄 몰랐다. "이 그림 때문에 이 집에 이사 왔어요. 벽이 딱 맞아서."', [
      { label: '내가 그렸다고 말한다', effects: { bond: 4, mental: 5 }, result: '집주인은 의자에 앉더니 한참 나를 보았다. 그날 회의는 세 시간이 늦어졌고 아무도 시계를 보지 않았다.' },
      { label: '말하지 않고 오래 본다', effects: { mental: 4, sense: 2 }, result: '햇빛이 드는 시간에 제일 좋은 그림이었다. 작업실에서는 몰랐던 일이었다.' },
      { label: '그림에 얽힌 이야기를 묻는다', effects: { bond: 3, sense: 2 }, result: '아이가 저 그림 속 창문에 이름을 붙였다고 했다. 그 이름이 이번 동화의 주인공이 되었다.' }
    ]);
  from('designer', 'artist', 'ds_ar_client', '정답이 있는 그림', 24, 58, 22,
    '작가일 때는 "왜 이렇게 그렸나요?"라고 물었다. 디자이너가 되니 "언제까지 되나요?"라고 물었다. 처음 한 달은 그 질문이 서운했다.', [
      { label: '"목요일이요"라고 답한다', effects: { social: 3, mental: 2 }, result: '목요일에 끝나는 일이 있다는 것이 이렇게 홀가분한 줄 몰랐다. 금요일에는 잠을 잤다.' },
      { label: '왜 이렇게 했는지도 함께 적어 보낸다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 4, sense: 1 }, result: '의뢰인이 그 글을 벽에 붙여 두었다. 다음부터는 언제인지보다 왜인지를 먼저 물었다.' },
          onFail: { effects: { mental: -1 }, result: '"글이 멋지네요. 그런데 전화번호가 빠졌어요."' } } },
      { label: '사무실 구석에 이젤을 놓는다', effects: { sense: 3, bond: 1 }, result: '점심시간마다 10분씩 그렸다. 1년 뒤 그림 한 장이 완성되었고 온 사무실이 박수를 쳤다.' }
    ]);
  from('designer', 'artist', 'ds_ar_color', '물감의 이름', 25, 60, 18,
    '색을 고르는 회의에서 다들 숫자로 말했다. 나만 "비 오기 전의 하늘색"이라고 했다. 회의실이 잠깐 조용해졌다. 누군가 물었다. "그게 몇 번이에요?"', [
      { label: '실제로 비 오기 전에 데리고 나간다', effects: { bond: 4, sense: 2 }, result: '옥상에 일곱 명이 올라갔다. "아, 저거." 다음부터 우리 팀의 색에는 번호와 이름이 둘 다 있었다.' },
      { label: '색의 이름을 상품 이름으로 제안한다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, money: 300 }, result: '"비 오기 전" 우산이 나왔다. 맑은 날에도 팔렸다.' },
          onFail: { effects: { mental: -1 }, result: '"고객이 비를 싫어하면 어떡하죠?" 우산 회사였다.' } } },
      { label: '색 번호를 외운다', effects: { study: 3 }, result: '삼백 개를 외웠다. 그래도 혼자 있을 때는 이름으로 불렀다.' }
    ]);
  // 그림 계정
  from('illustrator', 'sns', 'il_sn_count', '좋아요 세 개', 22, 46, 24,
    '사흘을 그린 그림에는 좋아요가 세 개 달렸다. 밥 먹다가 냅킨에 그린 만두에는 이만 개가 달렸다. 냅킨은 이미 버렸다.', [
      { label: '만두를 더 그린다', effects: { fame: 5, sense: -1, money: 200 }, result: '한 달 동안 만두만 그렸다. 만두 회사에서 연락이 왔고 나는 만두를 못 먹게 되었다.' },
      { label: '사흘 그린 그림을 다시 올린다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '그리는 과정을 함께 올렸다. 이번에는 사람들이 오래 보았다. "사흘이 보이네요"라는 말이 달렸다.' },
          onFail: { effects: { mental: -1 }, result: '좋아요가 네 개가 되었다. 늘어난 하나는 이모였다.' } } },
      { label: '숫자를 안 보이게 설정한다', effects: { mental: 4, sense: 1 }, result: '그림이 다시 그림으로 보였다. 첫 이백 장을 그리던 때와 같았다.' }
    ]);
  from('illustrator', 'sns', 'il_sn_first_fan', '이백 일 동안 본 사람', 23, 54, 20,
    '그림 장터에서 누군가 공책을 내밀었다. 내가 계정에 올린 첫 이백 장이 인쇄되어 붙어 있었다. "병원에 있을 때 하루에 한 장씩 기다렸어요. 이백 일 동안이요."', [
      { label: '이백한 번째 장에 그림을 그려 준다', effects: { bond: 5, mental: 5 }, result: '그날의 점심을 그렸다. 첫 그림과 같은 라면이었다. 그 사람이 웃으며 울었다.' },
      { label: '다시 하루 한 장을 시작한다', effects: { mental: 4, sense: 2, health: -1 }, result: '바쁜 날은 동그라미 하나만 올렸다. 동그라미에도 누군가 "오늘도 봤어요"라고 적었다.' },
      { label: '병동에 그림을 걸 수 있는지 알아본다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 4, fame: 3, mental: 3 }, result: '복도에 한 달에 한 번 새 그림을 건다. 간호사가 말했다. "바뀌는 날을 다들 알고 있어요."' },
          onFail: { effects: { bond: 2 }, result: '규정 때문에 벽에는 걸 수 없었다. 대신 엽서 백 장을 안내대에 놓고 왔다.' } } }
    ]);
  // 친구의 동화
  from('illustrator', 'friend', 'il_fr_second', '두 번째 동화', 23, 52, 24,
    '친구가 두 번째 동화를 보내왔다. 첫 책은 육백 권이 팔렸고 창고에 천사백 권이 남아 있었다. 친구가 말했다. "이번엔 진짜 좋아." 지난번에도 그렇게 말했다.', [
      { label: '다시 함께 만든다', check: { id: 'check_draw',
          onSuccess: { effects: { fame: 6, bond: 4, mental: 3 }, result: '정말 좋았다. 두 번째 책이 팔리자 첫 번째 책도 창고에서 나왔다.' },
          onFail: { effects: { bond: 3, mental: -1 }, result: '이번에는 칠백 권이었다. "백 권 늘었네." 둘이 축하의 짜장면을 먹었다.' } } },
      { label: '이야기를 조금 고치자고 한다', effects: { bond: 1, study: 2, social: 1 }, result: '이틀 동안 다퉜고 사흘째에 마지막 장면이 바뀌었다. 둘 다 자기 생각이었다고 믿는다.' },
      { label: '창고의 책을 학교에 보낸다', effects: { bond: 4, mental: 2 }, result: '천사백 권이 스물여덟 학교로 갔다. 가을에 그림 편지가 상자로 왔다.' }
    ]);
  from('illustrator', 'friend', 'il_fr_teacher', '미술실의 냄새', 24, 56, 20,
    '그림을 배우던 곳에 오랜만에 가 보았다. 문을 열자 물감 냄새가 그대로였다. 선생님이 책꽂이에서 내 그림책을 꺼냈다. 세 권이나 있었다.', [
      { label: '그때 그만둔 이야기를 한다', effects: { mental: 4, bond: 3 }, result: '"그만둔 게 아니라 좀 쉰 거지." 선생님은 내 빈 이젤 자리를 아직도 내 이름으로 불렀다.' },
      { label: '아이들 옆에서 같이 그린다', effects: { sense: 3, bond: 2 }, result: '옆자리 아이가 내 그림을 보고 말했다. "처음치고는 잘하시네요."' },
      { label: '책 세 권에 사인을 한다', effects: { bond: 4, mental: 2 }, result: '한 권에는 지각해서 죄송했다고 적었다. 선생님이 안경을 벗고 웃으셨다.' }
    ]);
  // 발표 자료를 만들던 회사원
  from('designer', 'ppt', 'ds_pp_table', '표를 그리는 사람', 23, 48, 24,
    '새 동료들은 다들 디자인을 전공했다. 처음 듣는 말이 회의마다 나왔다. 그런데 의뢰인이 복잡한 표를 내밀자 모두가 조용해졌다. 표는 내가 늘 보던 것처럼 익숙했다.', [
      { label: '그 표를 맡는다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 5, mental: 4 }, result: '서른두 줄을 다섯 줄로 줄였다. 의뢰인이 말했다. "우리 회사에서 일하신 적 있으세요?" 비슷한 곳에는 있었다.' },
          onFail: { effects: { mental: -2 }, result: '줄이다 보니 제일 중요한 숫자가 빠졌다. 예전 부장님의 얼굴이 떠올랐다.' } } },
      { label: '모르는 말을 적어 두고 물어본다', effects: { study: 3, bond: 2 }, result: '공책이 두 권째일 때 신입이 나에게 물었다. "자간이 뭐예요?" 대답할 수 있었다.' },
      { label: '표 그리는 법을 동료들에게 가르친다', effects: { bond: 4, social: 2 }, result: '대신 색 쓰는 법을 배웠다. 다들 자기가 남는 장사를 했다고 생각했다.' }
    ]);
  from('designer', 'ppt', 'ds_pp_boss', '부장님의 전화', 24, 56, 20,
    '예전 회사의 부장님에게서 전화가 왔다. "자네, 잘 지내나? 다른 게 아니고… 발표가 내일인데." 뒤에서 여러 사람이 숨을 죽이는 소리가 들렸다.', [
      { label: '정식으로 의뢰하시라고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 400, social: 2, mental: 2 }, result: '부장님은 처음으로 나에게 "님"을 붙였다. 견적서는 그날 안에 결재가 났다. 그 회사 역사상 가장 빠른 결재였다.' },
          onFail: { effects: { mental: 1 }, result: '"예전엔 그냥 해 줬잖아." 예전에는 월급을 받았다.' } } },
      { label: '10분 만에 고치는 법을 알려 준다', effects: { bond: 3, social: 2 }, result: '"글자를 반으로 줄이세요. 한 번 더요." 다음 날 통과했다는 문자가 왔다. 춤추는 그림이 붙어 있었다.' },
      { label: '이번 한 번만 해 드린다', effects: { bond: 2, health: -1 }, result: '이번 한 번은 네 번까지 이어졌다. 네 번째에 한우 세트가 왔다.' }
    ]);
  // 디자인과
  from('designer', 'major', 'ds_mj_classmate', '동기의 포스터', 23, 46, 24,
    '출근길 지하철역에 커다란 포스터가 붙어 있었다. 졸업 전시에서 옆자리였던 동기가 만든 것이었다. 나는 어제 하루 종일 전단지의 전화번호 크기를 맞췄다.', [
      { label: '사진을 찍어 동기에게 보낸다', effects: { bond: 4, mental: 2 }, result: '"그거 스물여섯 번 고쳤어…" 답장이 새벽 세 시에 왔다. 다음 주에 만나 찜질방에서 나란히 열 시간을 잤다.' },
      { label: '내 전단지를 다시 꺼내 본다', check: { id: 'check_design',
          onSuccess: { effects: { sense: 3, mental: 3, fame: 2 }, result: '전화번호를 제일 크게 바꿨다. 그 가게의 전화가 사흘 동안 쉬지 않고 울렸다. 포스터가 못 하는 일이었다.' },
          onFail: { effects: { mental: -2 }, result: '다시 봐도 전단지였다. 그래도 전화번호 줄은 정확히 맞아 있었다.' } } },
      { label: '다른 출구로 나간다', effects: { mental: -1, health: 1 }, result: '3번 출구에도 붙어 있었다. 4번 출구에도 있었다. 좋은 포스터였다.' }
    ]);
  from('designer', 'major', 'ds_mj_prof', '교수님의 빨간 펜', 24, 54, 20,
    '전시장에서 대학 때 교수님을 만났다. 내 과제마다 빨간 펜으로 "왜?"라고만 적던 분이었다. 교수님이 내 작업 앞에 서 계셨다. 주머니에서 펜을 꺼내셨다.', [
      { label: '먼저 "왜냐하면요" 하고 설명한다', check: { id: 'check_design',
          onSuccess: { effects: { mental: 5, fame: 2 }, result: '교수님은 끝까지 듣고 펜을 다시 넣으셨다. 그게 A라는 것을 나는 안다.' },
          onFail: { effects: { mental: 1, study: 1 }, result: '절반쯤에서 말이 막혔다. 교수님이 방명록에 적고 가셨다. "왜?"' } } },
      { label: '그 펜을 달라고 한다', effects: { bond: 4, mental: 3 }, result: '잉크가 거의 없는 펜이었다. 지금도 시안을 볼 때 손에 쥔다. 쓰지는 않는다.' },
      { label: '그때 왜 "왜?"만 적으셨는지 묻는다', effects: { bond: 3, study: 2 }, result: '"학생이 마흔 명이라 길게 쓸 시간이 없었어." 지금까지 깊은 뜻을 찾고 있었다.' }
    ]);
  // 회사에서 독립
  from('designer', 'studio', 'ds_st_alone', '대표이자 막내', 31, 60, 26,
    '세금 신고, 견적서, 정수기 고장, 시안 세 개. 하루에 하는 일 중 디자인은 한 시간 반이었다. 거래처가 물었다. "담당자분 바꿔 주시겠어요?" 목소리를 조금 바꿔서 다시 받았다.', [
      { label: '직원을 한 명 뽑는다', effects: { bond: 3, money: -300, mental: 2 }, result: '책상이 두 개가 되었다. 점심 메뉴를 묻는 사람이 생긴 것이 제일 좋았다.' },
      { label: '맡는 일을 절반으로 줄인다', effects: { money: -200, health: 3, sense: 2 }, result: '거절하는 메일을 쓰는 데 하루가 걸렸다. 남은 일은 모두 좋아하는 일이었다.' },
      { label: '다른 1인 스튜디오들과 사무실을 나눈다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, social: 3, money: 200 }, result: '대표 다섯 명이 한 방에 모였다. 정수기는 여전히 고장이었지만 같이 때리니 고쳐졌다.' },
          onFail: { effects: { mental: -1 }, result: '대표만 다섯 명이라 설거지할 사람이 없었다. 석 달 만에 흩어졌다.' } } }
    ]);
  from('designer', 'studio', 'ds_st_old_office', '예전 회사와의 경쟁', 32, 62, 22,
    '발표 대기실에서 예전 회사 팀을 만났다. 팀장은 내 옆자리에 앉던 사람이었다. 그쪽은 여덟 명이 왔고 나는 혼자였다. 노트북 배경 화면이 아직 같았다.', [
      { label: '혼자라서 할 수 있는 이야기를 한다', check: { id: 'check_design',
          onSuccess: { effects: { fame: 6, money: 600, mental: 4 }, result: '"맡기시면 지금 말하는 제가 직접 합니다." 이겼다. 예전 동료가 나가면서 등을 툭 쳤다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '졌다. 발표는 정말 좋았다. 내가 남겨 두고 온 양식을 쓰고 있었다.' } } },
      { label: '함께 하자고 제안한다', effects: { bond: 4, social: 3, money: 200 }, result: '큰 것은 회사가, 까다로운 것은 내가 했다. 의뢰인은 우리가 원래 한 팀인 줄 알았다.' },
      { label: '끝나고 옛 동료들과 밥을 먹는다', effects: { bond: 5 }, result: '여덟 명이 회사 욕을 했고 나는 대표 욕을 했다. 대표는 나였다.' }
    ]);
})(window.GAME_DATA.events);
